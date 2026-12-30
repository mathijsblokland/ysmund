// Hypotheses about travel, based on journal wording and actions actually seen.
// No destination unlocks, outcome flags, quest IDs or future scenes.
const pursuits = {
  merchant: 'handel',
  crafter: 'ambacht',
  farmer: 'verzamelen',
  explorer: 'zijmissies',
  exploiter: 'grenzen',
  newcomer: 'ontdekken',
  hasty: 'tempo',
  strategist: 'voorzichtig',
};
const preferences = {
  handel: /trade|market|sell|cart|wainwright/i,
  ambacht: /craft|workbench|recipe|materials|gather/i,
  verzamelen: /fish|gather|hunt|forage|harvest/i,
  zijmissies: /help|ask|missing|lost|find|letter|compass|deliver/i,
  grenzen: /again|bet|wager|reward|sell|collect/i,
  ontdekken: /ask|tell|help|explore|look/i,
};
function motives(persona, seed = 0) {
  const focus = pursuits[persona],
    preference = preferences[focus];
  const ports = new Set(),
    tried = new Set(),
    places = new Map(),
    history = [];
  let city = '',
    objective = '',
    age = 0,
    turn = 0,
    wait = false,
    night = false,
    port = '',
    last = '';
  return (s, goal, combat) => {
    if (!s.world || combat || s.visible?.journal || s.visible?.hero) return null;
    if (goal !== objective) {
      objective = goal;
      age = 0;
      wait = false;
      night = false;
      port = '';
      tried.clear();
    }
    turn++;
    age++;
    const here = s.place,
      labels = (s.actions || []).map((a) => a.label);
    if (here === 'w_ysmund') city = 'Ysmund';
    if (here === 'w_saltmere') city = 'Saltmere';
    if (here === 'w_greyhold' || here === 'w_camp') city = '';
    if (city && labels.some((x) => /go to the harbour/i.test(x))) ports.add(city);
    const known = places.get(here) || new Set();
    for (const label of labels) known.add(label);
    places.set(here, known);
    const row = /row out to|sail to/i.test(objective);
    const lock = s.visible?.locks?.find((x) => /row out to|sail to/i.test(x.text));
    const available = labels.some((x) => /row out to|sail to/i.test(x));
    if (lock || available) {
      port = here;
      if (city) ports.add(city);
    }
    if (
      row &&
      city &&
      !available &&
      !lock &&
      labels.some((x) => /travel|map/i.test(x)) &&
      !labels.some((x) => /go to the harbour/i.test(x))
    )
      tried.add(city);
    if (row && port && here === port && !lock && !available && /back to the square/i.test(labels.join(' ')))
      port = '';
    if (lock && /dark night|only at night/i.test(lock.text)) {
      wait = true;
      night = false;
    }
    if (available) wait = false;
    const travel = row && !available;
    const detour =
      !row &&
      !!preference &&
      (turn + (seed % 13)) % 120 < ({ merchant: 84, crafter: 68, farmer: 60, explorer: 64 }[persona] || 34);
    const stale = age >= 36;
    const attempt = stale ? 1 + (Math.floor((age - 36) / 24) % 3) : 0;
    const intent = { focus, detour, attempt, age, knownPlaces: places.size, port, wait, night };
    if (row)
      Object.assign(intent, {
        destination: objective.match(/(?:row out to|sail to) (.+?)(?: on |$)/i)?.[1],
        target: port ? 'Bekende haven' : 'Haven zoeken',
      });
    function rate(a, add) {
      const l = a.label,
        key = here + '|' + l;
      const count = history.filter((x) => x === key).length;
      if (
        a.choice &&
        /take (its|all|their) |keep .*for yourself|sacrifice|give up|stay down|destroy forever/i.test(l)
      )
        add(
          { strategist: -65, merchant: -28, newcomer: -12, exploiter: 20, hasty: 8 }[persona] || 0,
          'mogelijk onomkeerbaar',
        );
      if (detour && !row) {
        if (a.main) add(-132, 'eigen doel naast hoofdverhaal');
        if (preference.test(l) && count < 2 && !a.nav && !/one more/i.test(l)) add(44 - count * 22, focus);
        if (a.nav === 'map' && persona === 'merchant' && turn % 9 === 0) add(40, 'andere afzetmarkt');
      }
      if (available && /row out to|sail to/i.test(l) && !count) add(75, 'zichtbaar vertrek');
      if (travel) {
        // Prefer a harbour seen before. Otherwise inspect coastal towns and remember failed searches.
        const harbour = labels.some((x) => /go to the harbour/i.test(x));
        if (wait && !night) {
          if (/wait .*until nightfall/i.test(l)) add(205, 'wachten op duisternis');
          if (/back to the square|climb to the beacon/i.test(l))
            add(105 - count * 32, 'wachttijd onderzoeken');
          if (/rent a bed|sleep|go to the harbour/i.test(l)) add(-90, 'nacht niet overslaan');
        } else {
          if (/go to the harbour/i.test(l)) add(178, 'vertrekplaats onderzoeken');
          if (/back to the square/i.test(l) && !harbour) add(77, 'terug naar de havenstad');
          if (!harbour && !lock) {
            if (a.id === 'mapgo' && /^(Ysmund|Saltmere)$/.test(last) && last !== city)
              add(150, 'gekozen kustplaats bevestigen');
            if (/^(Ysmund|Saltmere)$/.test(l))
              add(
                (l === city ? -70 : ports.has(l) ? 115 : tried.has(l) ? 8 : 72) - count * 48,
                ports.has(l) ? 'eerder geziene haven' : 'kustplaats onderzoeken',
              );

            if (/travel|map/i.test(l) && a.id !== 'mapgo' && !count) add(65, 'andere haven zoeken');
          }
        }
      }
      if (attempt && a.choice && !a.main) {
        if (count >= 2) add(-45 * count, 'herhaalde aanpak loslaten');
        else if (!count && attempt === 1) add(26, 'andere actie proberen');
        else if (attempt === 2 && /leave|return|back to/i.test(l)) add(45, 'opnieuw oriënteren');
        else if (attempt === 3 && /ask|look|investigate/i.test(l)) add(55, 'aanwijzing zoeken');
      }
      if (
        stale &&
        a.choice &&
        !count &&
        ![...places.values()].some((set) => set !== known && set.has(l)) &&
        last !== l
      )
        add(4, 'lokale optie');
    }
    return {
      intent,
      rate,
      record(a) {
        last = a.label;
        history.push(here + '|' + last);
        if (history.length > 28) history.shift();
        if (/wait .*until nightfall/i.test(last)) {
          night = true;
          wait = false;
        }
      },
    };
  };
}
module.exports = { motives };
