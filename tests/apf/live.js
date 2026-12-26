(() => {
  const box = document.getElementById('live');
  const make = (tag, text) => {
    const n = document.createElement(tag);
    if (tag === 'strong') n.style.cssText = 'font-size:1rem;display:inline';
    n.textContent = text;
    return n;
  };
  let loading = false;
  async function update() {
    if (loading || document.hidden) return;
    loading = true;
    try {
      const response = await fetch('/live');
      if (!response.ok) throw Error();
      const batches = await response.json();
      const content = document.createDocumentFragment();
      const expanded = new Set([...box.querySelectorAll('details[open]')].map((e) => e.dataset.batch));
      for (const b of batches) {
        const eta = b.remaining
          ? Math.ceil(b.remaining / 60000) + ' min tot tijdslimiet'
          : 'Laatste taken afronden';
        const title = make(
          'strong',
          b.id + ' · ' + (b.stop || b.running.length + ' / ' + b.workers + ' workers actief'),
        );
        const line = make(
          'p',
          [
            b.completed + ' afgerond',
            Math.round(b.rate) + ' runs/uur sinds start of hervatting',
            b.stop ? '' : eta,
            'Verversing elke 5 s',
          ]
            .filter(Boolean)
            .join(' · '),
        );
        content.append(title, line);
        const detail = make('details');
        detail.dataset.batch = b.id;
        detail.open = expanded.has(b.id);
        detail.append(make('summary', 'Prestaties en workers'));
        content.append(detail);
        if (b.performance) {
          const info = make(
            'p',
            [
              b.performance + (b.auto ? ' · automatisch' : ' · handmatig'),
              b.stepsPerSecond + ' bruikbare stappen/s',
              'Doel ' + b.workers + ' van ' + b.cap + ' workers',
              b.reason,
              b.cpuPercent != null ? 'CPU systeem ' + b.cpuPercent + '%' : '',
              'Workers samen ' + b.workerMB + ' MiB',
              'Geschat beschikbaar ' + b.availableMB + ' MiB',
              b.pressure ? 'Geheugendruk' : '',
            ]
              .filter(Boolean)
              .join(' · '),
          );
          if (!b.stop) detail.append(info);
          else
            detail.append(
              make(
                'p',
                b.performance +
                  ' · ' +
                  b.stepsPerSecond +
                  ' bruikbare stappen/s · ' +
                  b.changes +
                  ' aanpassingen',
              ),
            );
        }
        if (!b.stop)
          for (const task of b.running) {
            const p = b.active[task];
            const row = make('div', '');
            row.style.cssText =
              'border-left:3px solid #ca9944;padding:6px 12px;margin:6px 0;overflow-wrap:anywhere';
            row.append(make('strong', task));
            if (p) {
              row.append(' · ' + p.mode + ' · generatie ' + p.generation + ' · seed ' + p.seed);
              const bar = make('progress', '');
              bar.max = b.stepsLimit;
              bar.value = p.step;
              bar.style.cssText = 'display:block;width:100%;height:8px;accent-color:#59b9a2;margin:5px 0';
              row.append(
                bar,
                [
                  p.step + ' / ' + b.stepsLimit + ' stappen',
                  p.place,
                  'HP ' + (p.hp ?? '–'),
                  'Goud ' + (p.gold ?? '–'),
                  'Level ' + (p.level ?? '–'),
                  Date.now() - p.updated > 12000 ? 'Verouderde meting' : '',
                ]
                  .filter(Boolean)
                  .join(' · '),
              );
            } else row.append(' · wacht op meetgegevens of oudere worker');
            detail.append(row);
          }
        for (const error of b.errors || []) content.append(make('p', 'Workerfout · ' + error));
      }
      box.replaceChildren(content);
    } catch {
      box.textContent = 'Workerstatus tijdelijk niet beschikbaar.';
    } finally {
      loading = false;
    }
  }
  update();
  setInterval(update, 5000);
})();
