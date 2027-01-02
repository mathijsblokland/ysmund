// Only rendered options, the journal and previous choices enter this policy.
const routes = ['Licht herstellen', 'Waarheid vinden', 'Rimeborn beschermen', 'Wacht steunen'];
function strategy(persona, seed = 0) {
  const route = routes[seed % 4],
    recent = [],
    explored = new Set();
  let chapter = 1,
    target = '',
    budget = 0,
    worldTurns = 0;
  return function observe(s, objective, urgent, combat) {
    const ui = s.visible || {};
    if (s.world) {
      worldTurns++;
      chapter = Math.max(chapter, /saltmere|skerry|silver|exchange|corvane|crown/i.test(objective) ? 3 : 2);
      if (/greyhold|brann|seam|hollow/i.test(objective)) target = 'Greyhold';
      if (/saltmere|exchange|skerry|corvane/i.test(objective)) target = 'Saltmere';
    }
    const repeat = recent.filter((x) => x.place === s.place).length;
    const looping = s.world && repeat >= 5 && !combat;
    const locks = (ui.locks || []).filter(
      (x) => x.main || /needs?|requires?|closed|night|until|crowns/i.test(x.text),
    );
    const blocked =
      locks.find((x) => x.main) ||
      locks.find((x) =>
        objective
          .toLowerCase()
          .split(/\W+/)
          .some((w) => w.length > 5 && x.text.toLowerCase().includes(w)),
      );
    const intent = { route, chapter, target, looping, blocked: blocked?.text };
    function rate(a, i, add) {
      if (combat || ui.hero || ui.journal) return;
      const l = a.label,
        key = s.place + '|' + l;
      const count = recent.filter((x) => x.key === key).length;
      if (!s.world) {
        if (!a.choice || urgent || (ui.nights == null && !s.body?.match(/beacon|jorik|hedda|quartermaster/i)))
          return;
        if (budget < 9 && !explored.has(key)) {
          if (
            route === routes[1] &&
            /quartermaster|confront him|supply ledger|watchtower|claw mark|take jorik|gossip/i.test(l)
          )
            add(147, 'bewijs verzamelen');
          if (
            route === routes[2] &&
            /rimeborn camp|watchtower|open hands|old tongue|ice feather|halt the attack|show your proof/i.test(
              l,
            )
          )
            add(144, 'vrede zoeken');
          if (
            route === routes[3] &&
            /watchtower|join the attack|march with the watch|charge with the watch/i.test(l)
          )
            add(145, 'Wacht steunen');
        }
        return;
      }
      if (worldTurns <= 32 && ['merchant', 'crafter'].includes(persona) && (a.main || a.choice)) return;
      if (a.main && count < 2) add(142 - count * 45, 'zichtbare hoofdroute');
      if (
        blocked &&
        /closed|night|tomorrow/i.test(blocked.text) &&
        /rent a bed|wait until|sleep/i.test(l) &&
        !count
      )
        add(90, 'wachten tot opening');
      if (blocked && /crowns|gold/i.test(blocked.text) && /sell|trade|work/i.test(l) && !count)
        add(55, 'geld voor voorwaarde');
      if (target && l === target && !count) add(104, 'reis naar questdoel');
      if (target && a.id === 'mapgo' && l.includes(target)) add(130, 'bestemming bevestigen');
      if (target && /travel|map/i.test(l) && !a.main && !s.actions.some((x) => x.main) && !count && looping)
        add(56, 'route hervatten');
      if (a.choice && !count) {
        if (
          chapter === 2 &&
          /promise brann|down into|enter the hollow|go deeper|doran|new seam|ask brann|miners|crystal/i.test(
            l,
          )
        )
          add(62, 'mijn onderzoeken');
        if (
          chapter === 3 &&
          /skerry|silver|cargo papers|ledgers|salt exchange|jorik|manifest|lighthouse/i.test(l)
        )
          add(65, 'aanwijzing volgen');
        if ((persona === 'explorer' || persona === 'exploiter') && !explored.has(key))
          add(21, 'andere route');
      }
      if (looping) {
        if (count >= 2 && !a.nav && a.kind !== 'advance') add(-58 * count, 'lus doorbreken');
        if (!count && /leave|back to|return|break camp|pack up/i.test(l)) add(84, 'andere uitweg');
      }
      const offer = ui.offers?.[i];
      if (offer?.route && offer.price > 0) {
        if (s.gold - offer.price < 5 || offer.margin <= 0) add(-100, 'reisreserve of marge ontbreekt');
        else if (offer.margin > 0 && persona !== 'merchant')
          add(Math.min(40, offer.margin * 7), 'verwachte marge');
      }
      if (
        /buy a (mule cart|covered wagon)/i.test(l) &&
        s.gold < Number(l.match(/(\d+) crowns/i)?.[1] || 0) + 5
      )
        add(-150, 'reserve bewaren');
    }
    return {
      intent,
      rate,
      record(a) {
        const key = s.place + '|' + a.label;
        if (!s.world && a.choice && /quartermaster|jorik|watchtower|attack|camp|claw mark/i.test(a.label))
          budget++;
        explored.add(key);
        recent.push({ place: s.place, key });
        if (recent.length > 26) recent.shift();
      },
    };
  };
}
module.exports = { strategy };
