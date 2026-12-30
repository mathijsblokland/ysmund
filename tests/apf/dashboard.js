const http = require('node:http'),
  fs = require('node:fs'),
  path = require('node:path');
const { spawn } = require('node:child_process');
const { base, options } = require('../aiplay');
const { summary, statistics } = require('./report');
const host = '127.0.0.1:4178';
let job,
  status = 'Klaar';
fs.mkdirSync(base, { recursive: true });
const cache = new Map();
const agentDir = path.join(base, 'agents'),
  issueFile = path.join(base, 'issues.json');
function issues() {
  return fs.existsSync(issueFile) ? JSON.parse(fs.readFileSync(issueFile)) : {};
}
function save(file, data) {
  fs.writeFileSync(file + '.tmp', JSON.stringify(data));
  fs.renameSync(file + '.tmp', file);
}
function agentFile(key) {
  if (typeof key !== 'string' || !/^[a-z0-9-]{1,140}$/.test(key)) throw Error('Ongeldig profiel');
  return path.join(agentDir, key + '.json');
}
function register(row) {
  for (const f of row.findings) {
    const fingerprint = [
      f.type,
      f.place,
      f.text.split('\n')[0].replace(/\b\d+ms/g, '#ms'),
      f.type === 'controle' ? f.action : '',
    ];
    f.issue = require('node:crypto')
      .createHash('sha256')
      .update(JSON.stringify(fingerprint))
      .digest('hex')
      .slice(0, 16);
  }
  return row;
}
function read(id) {
  if (!/^[a-f0-9-]{36}$/.test(id)) throw Error('Onbekende sessie');
  return JSON.parse(fs.readFileSync(path.join(base, id + '.json')));
}
function start(args) {
  if (job) throw Error('Er draait al een sessie');
  status = 'Bezig…';
  job = spawn(process.execPath, [require.resolve('../aiplay'), ...args], {
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let error = '';
  job.stderr.on('data', (d) => (error = (error + d).slice(-600)));
  job.stdout.on('data', (d) => (status = 'Bezig · ' + String(d).slice(-400)));
  job.on('error', (e) => (error = e.message));
  job.on('close', (code, signal) => {
    status = signal
      ? 'Gestopt'
      : code
        ? error || 'Fout'
        : args.includes('--replay')
          ? 'Replay bevestigd'
          : 'Klaar';
    job = null;
  });
}
http
  .createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; style-src 'unsafe-inline'; frame-ancestors 'none'",
    );
    const send = (data) => {
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(data));
    };
    try {
      if (req.headers.host !== host) throw Error('Host');
      const url = req.url;
      if (req.method === 'POST') {
        if (req.headers.origin !== 'http://' + host || req.headers['content-type'] !== 'application/json')
          throw Error('Origin');
        let body = '';
        for await (const part of req) {
          body += part;
          if (body.length > (url === '/restore' ? 8 * 1024 * 1024 : 2048)) throw Error('Te groot');
        }
        const o = JSON.parse(body);
        if (url === '/nightReplay') {
          start(['--replay', require('./health').trace(o.id, o.task)]);
        } else if (url === '/restore') {
          if (job || !require('./learning').validProfile(o))
            throw Error('Controleer het profiel en stop actieve sessies');
          const file = agentFile(o.key);
          if (fs.existsSync(file)) throw Error('Profiel bestaat al. Archiveer het eerst.');
          fs.mkdirSync(agentDir, { recursive: true });
          save(file, o);
        } else if (url === '/issue') {
          if (
            !/^[a-f0-9]{16}$/.test(o.id) ||
            !['Open', 'Onderzoek', 'Opgelost', 'Genegeerd'].includes(o.status)
          )
            throw Error('Ongeldige melding');
          const states = issues();
          states[o.id] = { status: o.status, updated: new Date().toISOString() };
          save(issueFile, states);
        } else if (url === '/archive') {
          if (job) throw Error('Stop eerst de training');
          const file = agentFile(o.key);
          fs.renameSync(file, file + '.' + Date.now() + '.bak');
        } else if (url === '/stop') job?.kill();
        else if (url === '/replay') {
          read(o.id);
          start(['--replay', path.join(base, o.id + '.json')]);
        } else if (url === '/run') {
          const args = [];
          for (const k of ['persona', 'mode', 'engine', 'steps', 'runs', 'start', 'delay', 'seed']) {
            if (k === 'mode' && !o.mode) continue;
            if (k === 'seed' && !o.seed) continue;
            if (typeof o[k] !== 'string' || o[k].startsWith('--')) throw Error(k);
            args.push('--' + k, o[k]);
          }
          options({ ...o, browser: !!o.browser, live: !!o.live });
          if (o.browser) args.push('--browser');
          if (o.live) args.push('--live');
          start(args);
        } else throw Error('Route');
        return send({});
      }
      if (require('./health').serve(url, res, send)) return;
      if (url === '/profiles') {
        const agents = fs.existsSync(agentDir)
          ? fs
              .readdirSync(agentDir)
              .filter((x) => x.endsWith('.json'))
              .map((x) => JSON.parse(fs.readFileSync(agentFile(x.slice(0, -5)))))
          : [];
        return send(agents);
      }
      if (['/agents', '/agents.js', '/insights.js'].includes(url)) {
        res.setHeader(
          'Content-Type',
          url === '/agents' ? 'text/html; charset=utf-8' : 'application/javascript',
        );
        return res.end(
          fs.readFileSync(path.join(__dirname, url === '/agents' ? 'agents.html' : url.slice(1))),
        );
      }
      if (url === '/analytics') {
        const rows = [],
          unreadable = [];
        for (const file of fs.readdirSync(base).filter((f) => /^[a-f0-9-]{36}\.json$/.test(f))) {
          try {
            rows.push(register(statistics(read(file.slice(0, -5)))));
          } catch {
            unreadable.push(file);
          }
        }
        return send({
          states: issues(),
          rows: rows.sort((a, b) => b.date.localeCompare(a.date)),
          unreadable,
        });
      }
      if (url === '/stats' || url === '/stats.js') {
        res.setHeader(
          'Content-Type',
          url === '/stats' ? 'text/html; charset=utf-8' : 'application/javascript',
        );
        return res.end(fs.readFileSync(path.join(__dirname, url === '/stats' ? 'stats.html' : 'stats.js')));
      }
      if (url === '/list') {
        for (const f of fs.readdirSync(base).filter((f) => /^[a-f0-9-]{36}\.json$/.test(f))) {
          const id = f.slice(0, -5);
          if (!cache.has(id)) cache.set(id, summary(read(id)));
        }
        return send({
          status,
          busy: !!job,
          rows: [...cache.values()].sort((a, b) => b.date.localeCompare(a.date)),
        });
      }
      if (/^\/[a-f0-9-]{36}\.(md|json|png)$/.test(url)) {
        res.setHeader('Content-Type', url.endsWith('png') ? 'image/png' : 'text/plain; charset=utf-8');
        return res.end(fs.readFileSync(path.join(base, url.slice(1))));
      }
      if (url !== '/' && url !== '/ui.js') throw Error('Route');
      res.setHeader('Content-Type', url === '/' ? 'text/html; charset=utf-8' : 'application/javascript');
      res.end(fs.readFileSync(path.join(__dirname, url === '/' ? 'index.html' : 'ui.js')));
    } catch (e) {
      res.statusCode = 400;
      send({ error: e.message });
    }
  })
  .listen(4178, '127.0.0.1', () => console.log('http://' + host));
