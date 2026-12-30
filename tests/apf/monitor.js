const fs = require('node:fs'),
  path = require('node:path');
const unzip = require('node:util').promisify(require('node:zlib').gunzip);
const { summary, statistics } = require('./report');
const read = (file) => JSON.parse(fs.readFileSync(file));
const list = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir) : []);
const nightId = /^night-\d+$/;
const taskId = /^[a-z]+-\d+-\d+$/;
function monitor(base, register) {
  const root = path.join(base, 'nights'),
    cache = new Map();
  const nights = () =>
    list(root)
      .filter((x) => nightId.test(x))
      .sort()
      .reverse();
  function catalog() {
    const entries = [],
      unreadable = [];
    for (const file of list(base).filter((x) => /^[a-f0-9-]{36}\.json$/.test(x)))
      entries.push({ id: file.slice(0, -5), file: path.join(base, file) });
    for (const experiment of nights()) {
      const dir = path.join(root, experiment);
      for (const task of list(dir).filter((x) => taskId.test(x))) {
        const folder = path.join(dir, task);
        entries.push({
          experiment,
          task,
          id: experiment + '-' + task,
          file: path.join(folder, 'summary.json'),
          trace: path.join(folder, 'trace.json.gz'),
        });
      }
    }
    const ids = new Set(entries.map((e) => e.id));
    for (const id of cache.keys()) if (!ids.has(id)) cache.delete(id);
    const rows = [];
    for (const e of entries)
      try {
        let item = cache.get(e.id);
        if (!item) {
          const raw = read(e.file),
            m = e.task ? raw : summary(raw);
          const {
            journey,
            audit,
            research,
            ledger,
            visited,
            items,
            locations,
            quests,
            notes,
            recipes,
            fights,
            training,
            ...brief
          } = m;
          if (typeof m.date !== 'string') throw Error('date');
          const generation = (training || raw.training)?.generation;
          const meta = {
            id: e.id,
            experiment: e.experiment || 'Los',
            task: e.task,
            generation: generation ?? '–',
          };
          const signals = {
            story: m.start !== 'world' && !!research?.milestones,
            tracked: !!audit,
            h1: !!research?.milestones?.['H1 door'],
            h2:
              audit?.h2Continued ??
              (!!audit?.h2End && !(audit?.worldStop === 'Definitief einde' && !audit.h3Start)),
            terminal:
              audit?.terminal?.chapter === 2 ||
              (!audit?.terminal &&
                !!audit?.h2End &&
                audit?.worldStop === 'Definitief einde' &&
                !audit.h3Start),
            side: audit?.sideQuests?.length,
            craft: !!(recipes?.length || raw.metrics?.ledger?.crafted),
            h3: audit?.h3Continued ?? !!audit?.h3End,
            trade: !!research?.milestones?.Handel,
            notes: (notes || raw.notes || []).map((n) => ({
              type: n.type,
              text: String(n.text).slice(0, 220),
            })),
          };
          item = {
            ...e,
            meta,
            signals,
            brief: { ...brief, ...meta, trainingKey: (training || raw.training)?.key },
          };
          cache.set(e.id, item);
        }
        rows.push(item);
      } catch {
        unreadable.push(e.id);
      }
    rows.sort((a, b) => b.brief.date.localeCompare(a.brief.date));
    return { rows, unreadable };
  }
  async function analytics(skip = new Set()) {
    const { rows, unreadable } = catalog(),
      added = [];
    for (const item of rows) {
      if (skip.has(item.id)) continue;
      try {
        if (!item.stats) {
          const raw = item.trace
            ? JSON.parse(await unzip(await fs.promises.readFile(item.trace)))
            : read(item.file);
          const row = register(statistics(raw));
          item.stats = { ...row, ...item.meta };
        }
        added.push(item.stats);
      } catch {
        unreadable.push(item.id);
      }
    }
    return { rows: added, ids: rows.map((x) => x.id), unreadable };
  }
  function live() {
    const result = [];
    for (const id of nights()) {
      const dir = path.join(root, id);
      try {
        const s = read(path.join(dir, 'status.json'));
        if (s.stop && result.length) continue;
        const manifest = read(path.join(dir, 'manifest.json'));
        const active = { ...s.active };
        if (!s.stop) {
          if (!s.active)
            for (const stage of list(dir).filter((x) => x.startsWith('.partial-'))) {
              try {
                const p = read(path.join(dir, stage, 'progress.json'));
                if (p.updated >= s.started && s.running.includes(p.task)) active[p.task] = p;
              } catch {}
            }
          try {
            const pid = Number(fs.readFileSync(path.join(dir, 'pid')));
            if (!(pid > 0)) throw Error();
            process.kill(pid, 0);
          } catch {
            s.stop = 'Geen actief proces';
          }
        }
        const until = s.stop ? s.updated : Date.now();
        const elapsed = until - s.started;
        const count =
          s.sessionCompleted ??
          list(dir).filter(
            (x) =>
              taskId.test(x) &&
              fs.statSync(path.join(dir, x, 'summary.json'), { throwIfNoEntry: false })?.mtimeMs >= s.started,
          ).length;
        result.push({
          ...s,
          active,
          stepsLimit: manifest.steps,
          rate: elapsed > 0 ? (count * 3600000) / elapsed : 0,
          remaining: s.stop ? 0 : Math.max(0, s.deadline - until),
        });
      } catch {
        continue;
      }
    }
    return result;
  }
  return { catalog, analytics, live };
}
module.exports = { monitor };
