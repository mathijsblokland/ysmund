(() => {
  const health = location.pathname === '/health',
    box = document.getElementById('compact');
  function make(tag, text) {
    const e = document.createElement(tag);
    if (text != null) e.textContent = text;
    return e;
  }
  const fmt = (x) => (Number.isFinite(x) ? x.toLocaleString('nl-NL', { maximumFractionDigits: 1 }) : '–');
  const pct = (n, total) => (total ? fmt((n * 100) / total) + '%' : '–');
  const picker = make('select'),
    title = make('label', 'Experiment '),
    content = make('div'),
    warning = make('p');
  title.append(picker);
  const link = make('a', health ? 'Statistieken bekijken →' : 'Game Health bekijken →');
  link.href = health ? '/stats' : '/health';
  const head = make('header');
  head.append(title, link);
  box.append(head, warning, content);
  warning.textContent = 'Samenvattingen laden…';
  let current = health ? 'latest' : '',
    seq = 0,
    last = '';
  async function update() {
    if (document.hidden) return;
    const token = ++seq;
    try {
      const response = await fetch('/overview?' + new URLSearchParams({ experiment: current }));
      const d = await response.json();
      if (token !== seq) return;
      if (!response.ok) throw Error(d.error);
      warning.textContent = d.unreadable ? d.unreadable + ' onleesbare sessies overgeslagen' : '';
      const rev = JSON.stringify(d);
      if (rev === last) return;
      last = rev;
      picker.replaceChildren(new Option('Alle experimenten', ''), new Option('Laatste nachtrun', 'latest'));
      for (const id of d.experiments)
        picker.add(
          new Option(id === 'Los' ? 'Losse sessies' : new Date(+id.slice(6)).toLocaleString('nl-NL'), id),
        );
      picker.value = current;
      const { totals: t, averages: a } = d;
      const avg = (k) => fmt(a[k]?.sum / a[k]?.n);
      const summary = make(
        'p',
        (d.scope || 'Alle experimenten') +
          ' · ' +
          fmt(d.total) +
          ' sessies · ' +
          fmt(t.steps) +
          ' stappen · ' +
          fmt(t.failed) +
          ' mislukt',
      );
      if (!d.total) {
        content.replaceChildren(summary, make('p', 'Nog geen afgeronde sessies in deze selectie.'));
        return;
      }
      const cards = make('div');
      cards.className = 'quick-grid';
      const metrics = health
        ? [
            ['H1 gehaald', pct(t.h1, t.story), t.h1, t.story],
            ['H2 door', pct(t.h2, t.tracked), t.h2, t.tracked],
            ['H3 gehaald', pct(t.h3, t.tracked), t.h3, t.tracked],
            ['Handel gestart', pct(t.trade, t.story), t.trade, t.story],
          ]
        : [
            ['Gem. goud', avg('gold')],
            ['Gem. stappen', avg('steps')],
            ['Gem. missies', avg('missions')],
            ['Gem. level', avg('level')],
          ];
      for (const [label, value, n, total] of metrics) {
        const card = make('div');
        card.append(make('span', label), make('strong', value));
        if (total != null) {
          const bar = make('progress');
          bar.max = total || 1;
          bar.value = n;
          card.append(bar, make('span', fmt(n) + ' van ' + fmt(total)));
        }
        cards.append(card);
      }
      const detail = make(
        'p',
        health
          ? 'Per hoofdstuk tellen alleen bruikbare verhaalruns met de bijbehorende metingen mee.'
          : 'Gemiddelden per bruikbare sessie met een gemeten waarde. Training en evaluatie zijn samengevoegd.',
      );
      if (health)
        detail.append(
          make(
            'p',
            fmt(t.terminal) +
              ' definitieve H2-eindes · ' +
              fmt(t.craft) +
              ' sessies met crafting · ' +
              (t.sideMeasured
                ? fmt(t.side) + ' van ' + fmt(t.sideMeasured) + ' met afgeronde zijmissie'
                : 'zijmissies niet apart gemeten'),
          ),
        );
      const flags = make(
        'p',
        fmt(t.limits) + ' keer staplimiet bereikt · ' + fmt(t.farms) + ' sessies met mogelijke farms',
      );
      const issues = make('div');
      issues.append(make('h2', 'Aandachtspunten · ' + fmt(d.groups) + ' groepen'));
      for (const x of d.issues) {
        const row = make('p'),
          ex = make('a', 'Voorbeeld →');
        ex.href = '/#' + x.id;
        row.append(
          make('b', fmt(x.count) + ' × ' + x.type + ' · '),
          document.createTextNode(x.text + ' '),
          ex,
        );
        issues.append(row);
      }
      if (!d.groups) issues.append(make('p', 'Geen meldingen in deze selectie.'));
      const players = make('div');
      players.append(make('h2', 'Voortgang per speelstijl'));
      for (const p of d.players) {
        const row = make('div');
        row.className = 'player-line';
        row.append(
          make('b', p.name),
          make('span', fmt(p.n) + ' sessies'),
          make('span', 'H1 ' + pct(p.h1, p.story)),
          make('span', 'H2 ' + pct(p.h2, p.tracked)),
        );
        players.append(row);
      }
      content.replaceChildren(summary, cards, detail, flags, issues, players);
    } catch (e) {
      warning.textContent = 'Overzicht laden mislukt · ' + e.message;
    }
  }
  picker.onchange = () => {
    current = picker.value;
    update();
  };
  const expand = document.getElementById('expand');
  expand.onclick = () => {
    document.getElementById('expanded').hidden = false;
    expand.hidden = true;
    window.loadDetails(picker.value);
  };
  update();
  setInterval(update, 15000);
})();
