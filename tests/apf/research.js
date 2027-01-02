// Observer only. Never feed save data or these diagnostics into player scoring.
function research(run, initial) {
  const d = (run.research = {
    milestones: {},
    episodes: [],
    usage: {},
    windows: [],
    repeat: 0,
    idle: 0,
    advice: [],
  });
  const open = {},
    seen = new Map(),
    history = [],
    cycles = new Map();
  let last = initial;
  function count(key, n = 1) {
    d.usage[key] = (d.usage[key] || 0) + n;
  }
  function observe(s, step, e) {
    if (!s.cls) return;
    const mark = (k, v) => {
      if (v) d.milestones[k] ??= step;
    };
    if (!run.journey.sandbox) {
      mark('Held', true);
      mark('Proef gehaald', s.stats?.passed > 0);
      mark('Sparkstone', s.items?.sparkstone);
      mark('Sparkrune', s.rune);
      mark('Beacon', s.scene === 'beacon');
      mark('Silence verslagen', s.fight === 'silence' && s.victory);
      mark('Finale', s.scene === 'finale');
      mark('H1 door', run.journey.end && !run.journey.terminal);
    }
    mark('Wereld', s.city);
    mark('Handel', run.journey.firstTrade);
    mark('Winst', run.journey.firstProfitableSale);
    mark('Kar verbeterd', s.city && s.cart && s.cart !== 'handcart');
    for (const [k, bad, good] of [
      ['HP', s.hp <= 3, s.hp >= 6],
      ['Goud', s.gold <= 2, s.gold >= 10],
      ...Object.entries(s.rep || {}).map(([id, n]) => ['Rep ' + id, n < 0, n >= 0]),
    ]) {
      if (bad && !open[k]) {
        open[k] = { k, from: step };
        d.episodes.push(open[k]);
      }
      if (good && open[k]) {
        open[k].to = step;
        delete open[k];
      }
    }
    for (const id of s.perks || []) if (!step || !last.perks?.includes(id)) count('Talent geleerd · ' + id);
    for (const id of Object.keys(s.edges || {})) if (!last.edges?.[id]) count('Gevechtsbonus · ' + id);
    for (const id of Object.values(s.gear || {}))
      if (id && (!step || !Object.values(last.gear || {}).includes(id))) count('Uitrusting · ' + id);
    const point = {
      step,
      gold: s.gold,
      hp: s.hp,
      xp: s.xp,
      level: s.level,
      deals: s.stats?.deals || 0,
      profit: s.stats?.tradeProfit || 0,
      quests: Object.values(s.quests || {}).filter((x) => x === 'done').length,
    };
    history[step] = point;
    if (e) {
      const event = run.metrics.events.at(-1);
      if (event?.step === step) {
        for (const [id, n] of Object.entries(event.items)) if (n < 0) count('Item uit voorraad · ' + id, -n);
        for (const [id, n] of Object.entries(event.made)) if (n > 0) count('Recept · ' + id, n);
      }
      if (e.same) d.idle++;
      const key = e.after;
      if (step - (seen.get(key) ?? -Infinity) <= 12) {
        d.repeat++;
        d.lastRepeat = step;
      }
      seen.set(key, step);
      for (const span of [50, 100, 500]) {
        const a = history[step - span];
        if (
          a &&
          (step - span === history.findIndex(Boolean) ||
            (run.log[a.step]?.choices > 1 && a.step % 10 === 0) ||
            run.journey.arrival?.step === a.step)
        ) {
          d.windows.push({
            from: a.step,
            span,
            action: run.log[a.step]?.action,
            ...Object.fromEntries(
              Object.keys(point)
                .filter((k) => k !== 'step')
                .map((k) => [k, point[k] - a[k]]),
            ),
          });
        }
      }
      // Repeated same-day gains with unchanged inputs, including free stock.
      if (last.cls && !s.fight) {
        const id = JSON.stringify([
          s.city,
          s.scene,
          s.day,
          e.action,
          s.level,
          s.gear,
          s.cart,
          s.quests,
          s.conditions,
        ]);
        const prev = cycles.get(id);
        const stock = (x) =>
          Object.fromEntries(
            ['items', 'goods', 'materials', 'rep'].flatMap((k) =>
              Object.entries(x[k] || {}).map(([i, n]) => [k + '.' + i, n]),
            ),
          );
        const now = { ...stock(s), gold: s.gold, xp: s.xp, hp: s.hp };
        let streak = 0;
        if (prev && step - prev.step <= 60) {
          const gains = Object.fromEntries(
            [...new Set([...Object.keys(now), ...Object.keys(prev.now)])]
              .map((k) => [k, (now[k] || 0) - (prev.now[k] || 0)])
              .filter(([, n]) => n),
          );
          if (Object.values(gains).every((n) => n > 0) && Object.keys(gains).some((k) => k !== 'hp')) {
            streak = prev.streak + 1;
            if (streak === 3) {
              const path = run.metrics.events.filter((x) => x.step > prev.step);
              const kind = path.some((x) => x.stats.crafted || Object.keys(x.made).length)
                ? 'Craft'
                : path.some((x) => x.stats.deals)
                  ? 'Handel'
                  : /expedition|dispatch|claim/i.test(e.action)
                    ? 'Expeditie/beloning'
                    : 'Herhaling';
              run.notes.push({
                type: 'farm',
                step,
                from: prev.step,
                text:
                  kind +
                  ' zonder gemeten verlies binnen één dag · ' +
                  JSON.stringify(gains) +
                  ' · ' +
                  e.action,
              });
            }
          }
        }
        cycles.set(id, { step, now, streak });
      }
    }
    last = s;
  }
  observe(initial, 0);
  return (s, e) => observe(s, e.step, e);
}
function advise(r) {
  const d = r.research,
    m = d.milestones;
  const add = (step, text) => d.advice.push({ step, text });
  for (const n of r.notes)
    if (n.type === 'farm')
      add(n.step, 'Herhaal vanaf ' + n.from + ' en controleer kosten en cooldown · ' + n.text);
  if (d.repeat >= 10 && d.repeat >= r.log.length * 0.25)
    add(
      d.lastRepeat,
      'Controleer navigatie van de agent · ' + d.repeat + ' schermherhalingen binnen 12 stappen',
    );
  if (r.journey.terminal && !m.Sparkstone && !m.Sparkrune)
    add(
      r.journey.end.step,
      'Bekijk de laatste route vóór het einde · geen Sparkstone of Sparkrune geregistreerd',
    );
  for (const x of d.episodes)
    if (x.to == null && r.log.length - x.from >= 30)
      add(x.from, 'Controleer herstelopties voor ' + x.k + ' · minstens 30 stappen zonder herstel');
}
module.exports = { research, advise };
