// Judge completed decisions separately from observations used for choosing them.
const bonuses = {
  Sparkstone: 50,
  Sparkrune: 50,
  Beacon: 50,
  'Silence verslagen': 100,
  'H1 door': 200,
  Wereld: 50,
  Winst: 75,
  'Kar verbeterd': 100,
};
function outcomes(run, first) {
  let last = first,
    source,
    days = 0,
    net = 0;
  const paid = new Set(),
    causes = new Map();
  const a = (run.audit = {
    deaths: [],
    journal: 0,
    phases: {},
    cycles: [],
    objectives: [],
    income: [],
    days: 0,
    net: 0,
  });
  return (s, e) => {
    const { step, intent } = e,
      p = run.options.persona;
    const control = run.options.mode === 'reference';
    a.sideQuests ??= [];
    const completed = (s.side || []).filter(
      (id) => !(first.side || []).includes(id) && !a.sideQuests.includes(id),
    );
    a.sideQuests.push(...completed);
    if (s.passed && !a.terminal) {
      const cause =
        run.log
          .slice(-10)
          .reverse()
          .find((x) => !x.nav && !['advance', 'return', 'menu'].includes(x.kind)) || e;
      a.terminal = {
        chapter: s.passedChapter || (s.city ? (a.h3Start ? 3 : 2) : 1),
        title: s.passed,
        step,
        choice: cause.step,
        action: cause.action,
      };
      if (!control && s.city && p !== 'exploiter' && p !== 'explorer') {
        cause.failureState = cause.state;
        e.reward -= p === 'strategist' ? 80 : 30;
      }
    }
    if (s.city) {
      if (s.quests?.q_hollow) a.h2Start ??= step;
      if (s.quests?.q_crown) a.h3Start ??= step;
      if (s.chapters?.includes(2)) a.h2End ??= step;
      if (s.chapters?.includes(3)) a.h3End ??= step;
      a.worldStop = s.passed ? 'Definitief einde' : s.scene;
    }
    if (a.h2End === step) a.h2Continued = !s.passed;
    if (a.h3End === step) a.h3Continued = !s.passed;
    const incentives = control
      ? { h2Start: 35, h2End: 210, h3Start: 50, h3End: 250 }
      : { h2Start: 35, h2End: s.passed ? 0 : 55, h3Start: 120, h3End: s.passed ? 0 : 95 };
    if (!control && completed.length) e.reward += p === 'explorer' ? 48 : 18;
    for (const [key, bonus] of Object.entries(incentives)) if (a[key] === step) e.reward += bonus;
    if (intent?.looping && e.prior >= 2 && e.kind !== 'advance') e.reward -= 3;
    if (intent) {
      a.phases[intent.phase] ??= step;
      if (intent.objective && !a.objectives.includes(intent.objective)) a.objectives.push(intent.objective);
      if (intent.nights != null) {
        a.firstClock ??= intent.nights;
        a.lastClock = intent.nights;
      }
    }
    if (e.nav === 'quests') a.journal++;
    if (!e.nav && !/^(Continue|Draw a card|Next|Story|Later)$/i.test(e.action)) source = e;
    if (s.cls && last.cls) {
      const delta = s.gold - last.gold;
      days += s.city && !last.city ? 0 : Math.max(0, (s.day || 0) - (last.day || 0));
      net += delta;
      a.days = days;
      a.net = net;
      a.perDay = days ? net / days : null;
      if (delta && source) {
        const cause = source.action
          .replace(/\(\d+ crowns\)/g, '')
          .split('Test ·')[0]
          .trim();
        const key = source.place + '|' + cause;
        if (delta > 0) a.income.push({ step, choice: source.step, cause, delta });
        const prev = causes.get(key);
        if (prev && delta > 0 && net > prev.net && days > prev.days) {
          const cycle = {
            from: prev.step,
            step,
            choice: source.step,
            cause,
            days: days - prev.days,
            gold: net - prev.net,
          };
          cycle.perDay = cycle.gold / cycle.days;
          a.cycles.push(cycle);
          if (!paid.has(key) && a.cycles.filter((x) => x.cause === cause).length >= 2) {
            paid.add(key);
            run.notes.push({
              ...cycle,
              type: 'farm',
              text:
                'Herhaalde netto goudgroei rond ' + cause + ' · controleer ook andere inkomsten en verbruik',
            });
            if (p === 'exploiter') e.reward += 20;
          }
        }
        if (!prev || days > prev.days) causes.set(key, { step: source.step, days, net });
      }
      if ((s.stats?.deaths || 0) > (last.stats?.deaths || 0) || (!last.passed && s.passed && last.fight)) {
        const attack = run.log
          .slice(-12)
          .reverse()
          .find((x) => x.intent?.goal === 'overleven' && /damage/i.test(x.action));
        const death = { step, fight: last.fight || last.scene, choice: attack?.step };
        a.deaths.push(death);
        if (attack) e.failureState = attack.state;
      }
    }
    const milestones = run.research.milestones;
    for (const [name, n] of Object.entries(bonuses))
      if (milestones[name] === step) {
        if (name === 'Wereld' && run.journey.sandbox) continue;
        e.reward += n;
      }
    if (run.journey.terminal && run.journey.end.step === step) e.reward -= 80;
    const event = run.metrics.events.at(-1);
    if (event?.step === step) {
      if (p === 'farmer' && event.gold > 0 && !event.stats.deals) e.reward += Math.min(event.gold, 8);
      if (p === 'crafter' && Object.keys(event.made).length) e.reward += 20;
      if (p === 'merchant' && event.stats.tradeProfit)
        e.reward += Math.max(-20, Math.min(20, event.stats.tradeProfit));
      if (p === 'strategist' && event.hp < 0) e.reward -= 2;
    }
    if (p === 'hasty' && milestones['H1 door'] === step) e.reward += Math.max(0, 100 - step / 5);
    if (p === 'newcomer' && e.nav === 'quests' && a.journal === 1) e.reward += 4;
    if (e.same) e.reward -= 4;
    last = s;
  };
}
function diagnose(r) {
  const a = r.audit,
    j = r.journey;
  if (!a) return;
  const ms = r.research.milestones;
  a.exit = j.sandbox
    ? 'Sandbox'
    : j.arrival
      ? 'Open wereld'
      : j.end && !j.terminal
        ? 'H1 voltooid'
        : !j.end
          ? 'Geen einde · ' + r.stop
          : j.outcome === 'The Frost Lord'
            ? 'Alternatief einde'
            : ms.Beacon
              ? 'Einde bij Beacon'
              : 'Einde voor Beacon';
  if (j.terminal && ms.Beacon && r.log.some((x) => /stay down/i.test(x.action)))
    a.exit = 'Opgegeven bij Beacon';
  if (j.arrival && !j.sandbox) {
    const chapter = a.h3End
      ? 'H3 voltooid'
      : a.h3Start
        ? 'H3 actief'
        : a.h2End
          ? 'H2 voltooid'
          : a.h2Start
            ? 'H2 actief'
            : 'Voor H2';
    a.exit = a.terminal
      ? 'H' + a.terminal.chapter + ' definitief · ' + a.terminal.title
      : chapter + ' · ' + r.stop;
  }
  for (const n of r.notes) {
    n.category = ['fout', 'uitvoering'].includes(n.type)
      ? 'Techniek'
      : n.type === 'farm'
        ? 'Economie onderzoeken'
        : /scherm|stappen zonder/i.test(n.text)
          ? 'Agent onderzoeken'
          : 'Onbeslist';
    if (n.type === 'farm' && !n.cause) {
      const income = a.income.filter((x) => x.step > n.from && x.step <= n.step).at(-1);
      if (income) {
        n.cause = income.cause;
        n.choice = income.choice;
      }
    }
  }
  a.bestCycle = a.cycles.slice().sort((x, y) => y.perDay - x.perDay)[0];
}
function brief(a) {
  if (!a) return;
  const { cycles, income, ...rest } = a;
  return { ...rest, cycleCount: cycles.length };
}
module.exports = { outcomes, diagnose, brief };
