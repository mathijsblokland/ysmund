// Interpret English UI copy. No save flags, future branches, deck order or hidden quest steps.
const ambitions = {
  merchant: 'handelsroute en kar',
  crafter: 'nieuwe recepten',
  explorer: 'onbekende locaties',
  strategist: 'veilig doorreizen',
  farmer: 'opbrengst per dag',
  exploiter: 'herhaalbare opbrengst',
  newcomer: 'verhaal en uitleg',
  hasty: 'snelle voortgang',
};
function planner(persona, config) {
  const goals = config.reference ? null : require('./motives').motives(persona, config.seed);
  const guide = require('./strategy').strategy(persona, config.seed);
  let weapon = 'Arms',
    destination = '';
  let supply = false,
    skill = 0;
  let objective = '',
    lastRead = -100,
    turn = 0,
    nights = null,
    prepared = false,
    phase = '',
    readPhase = '',
    arcane = false,
    upgraded = false;
  const history = [],
    seen = new Set(),
    clues = new Set();
  return function assess(s, { weak, combat, creating, peak }) {
    turn++;
    const ui = s.visible || {},
      body = s.body || '';
    if (ui.journal) {
      lastRead = turn;
      readPhase = phase;
    }
    if (ui.journal && ui.openMain < 0) objective = ui.objective || '';
    if (ui.objective) objective = ui.objective;
    if (ui.nights != null) nights = ui.nights;
    if (/You have the Sparkstone|You know the Sparkrune|could light the Beacon now/i.test(body))
      prepared = true;
    if (/Mira.{0,65}(stone|spark)|stone.{0,65}(Mira|Quay)/i.test(body)) clues.add('quay');
    if (/seer|Ottelien/i.test(body)) clues.add('shrine');
    if (/Mule Cart: 10 crates|Covered Wagon: 14 crates/i.test(body)) upgraded = true;
    const ready = prepared || s.actions.some((a) => /Climb to the Beacon|Run for the Beacon/i.test(a.label));
    const previous = phase;
    phase = s.world
      ? 'wereld'
      : creating
        ? 'held'
        : ready
          ? 'baken'
          : nights != null
            ? 'deadline'
            : 'voorbereiden';
    if (previous !== phase && phase === 'wereld') {
      objective = '';
      prepared = false;
      nights = null;
    }
    const urgent = nights != null && nights <= 2 && !s.world;
    const canRead =
      !creating &&
      !combat &&
      s.hp != null &&
      s.actions.some((a) => a.choice) &&
      !ui.journal &&
      (readPhase !== phase || turn - lastRead > (s.world ? 28 : 42)) &&
      turn - lastRead > 4 &&
      !urgent;
    const goal = combat
      ? 'overleven'
      : s.world
        ? ambitions[persona]
        : ready
          ? 'baken ontsteken'
          : nights != null
            ? 'steen of rune vinden'
            : 'Lantern Night bereiken';
    const plan = guide(s, objective, urgent, combat);
    const personal = goals?.(s, objective, combat);
    const intent = {
      ...plan.intent,
      ...personal?.intent,
      phase,
      goal,
      objective,
      nights: s.world ? null : nights,
      long: s.world ? ambitions[persona] : 'H1 afronden',
    };
    const repeated = history.filter((x) => x.place === s.place).length;
    function rate(a, i, visits) {
      const label = a.label,
        why = [];
      let value = 0;
      function add(n, reason) {
        value += n;
        why.push(reason);
      }
      if (config.buildClass && /^Raise /.test(label) && s.actions.some((x) => x.id === 'rname'))
        add(
          label === ['Raise Lore', 'Raise Persuasion', 'Raise Stealth'][skill] ? 160 : -180,
          'gelijke vaardigheid',
        );
      if (creating) {
        if (
          config.buildClass &&
          !a.id &&
          [config.buildClass, 'Human', 'Sailor', 'Raise Arms'].some((k) => label.startsWith(k))
        )
          add(100, 'vaste bouwproef');
        return { value, why };
      }
      if (ui.journal) {
        if (ui.openMain === i) add(550, 'hoofdquest uitklappen');
        if (a.nav === 'story') add(300, 'opdracht gelezen');
        return { value, why };
      }
      if (ui.hero) {
        if (i === ui.raise) add(290, 'vaardigheid verhogen');
        if (/^\d+\+/.test(label))
          add(110 + (label.includes(weapon) ? 48 : 0) + parseInt(label, 10), 'sterkste aanval verbeteren');
        if (a.nav === 'story' && ui.raise < 0 && !s.actions.some((x) => /^\d+\+/.test(x.label)))
          add(185, 'punt besteed');
        return { value, why };
      }
      if (
        !combat &&
        !creating &&
        a.nav === 'hero' &&
        /^\d+/.test(label) &&
        s.actions.some((x) => x.choice) &&
        visits < 9
      )
        add(195, 'ongebruikt vaardigheidspunt');
      if (canRead && a.nav === 'quests') add(220, 'actuele hoofdopdracht lezen');
      plan.rate(a, i, (n, why) => {
        if (
          personal?.intent.destination &&
          ['reis naar questdoel', 'bestemming bevestigen', 'route hervatten'].includes(why)
        )
          return;
        add(n, why);
      });
      personal?.rate(a, add);
      if (!a.nav && a.choice && !combat) {
        const words = objective.toLowerCase().match(/[a-z]{5,}/g) || [];
        if (
          words.some(
            (w) =>
              !['before', 'night', 'about', 'again', 'where', 'ready', 'learn'].includes(w) &&
              label.toLowerCase().includes(w),
          )
        )
          add(18, 'past bij dagboek');
        const odds = label.match(/(\d+) vs (\d+)/);
        if (odds) add(Math.max(-14, Math.min(14, (+odds[1] - odds[2]) * 5)), 'zichtbare vaardigheid');
        if (!seen.has(label) && (persona === 'explorer' || persona === 'exploiter')) add(13, 'nieuwe keuze');
        if (!s.world) {
          if (/find out who/i.test(objective) && /quartermaster|jorik|witness/i.test(label) && !urgent)
            add(35, 'dader onderzoeken');
          if (
            /learn what the Pale/i.test(objective) &&
            /ask.*silence|shrine|watchtower/i.test(label) &&
            !urgent
          )
            add(27, 'Pale Silence onderzoeken');
          if (/light it again/i.test(objective) && /stone|rune|quay/i.test(label))
            add(25, 'licht herstellen');
          if (/light the beacon before/i.test(objective) && /return to Ysmund|back to town/i.test(label))
            add(42, 'terug voor het baken');

          if (!supply && !urgent && s.gold >= 8 && /Buy a healing draught/i.test(label))
            add(92, 'genezing voor eindstrijd');
          if (
            !supply &&
            nights == null &&
            s.day < 3 &&
            s.gold >= 8 &&
            /Quartermaster.s Store/i.test(label) &&
            !visits
          )
            add(32, 'voorraad voor eindstrijd');
          if (supply && /buy a healing draught/i.test(label)) add(-55, 'voorraad gekocht');
          if (/Go to Lantern Night/i.test(label)) add(90, 'feest toegankelijk');
          if (/set out for Greyhold|begin the journey/i.test(label)) add(125, 'hoofdstuk afronden');
          if (/stand up and face/i.test(label)) add(125, 'tweede kans');
          if (/stay down|keep the sparkstone/i.test(label) && persona !== 'exploiter')
            add(-90, 'verhaal stopt mogelijk');
          if (/Light the Beacon with/i.test(label)) add(125, 'rune gebruiken');
          if (/Set the Sparkstone|Run for the Beacon|Climb to the Beacon/i.test(label))
            add(105, 'baken bereikbaar');
          if (/ask.*(pale silence|sparkrune|glowing stone)/i.test(label)) add(83, 'informatie of oplossing');
          if (/teach you the sparkrune/i.test(label)) add(45, 'rune leren');
          if (nights != null && !ready) {
            if (/sunken quay/i.test(label))
              add(53 + (clues.has('quay') ? 20 : 0) - visits * 15, 'steen zoeken');
            if (/to the shrine/i.test(label))
              add((arcane ? 90 : 32) + (clues.has('shrine') ? 10 : 0) - visits * 20, 'rune zoeken');
            if (/doorman|black shell|go inside|sea stories|sneak in|slip in|fight your way in/i.test(label))
              add(40, 'toegang zoeken');
            if (/buy the stone|persuade her|lift the pouch|watch raids|take it by force/i.test(label))
              add(/force/i.test(label) ? 28 : 68, 'steen bemachtigen');
            if (/rent a bed|arm-wrestle|knucklebones|buy and sell/i.test(label) && (!weak || urgent))
              add(-75, 'nacht of omweg vermijden');
            if (urgent && /\d+ night/i.test(label) && !/shrine|quay/i.test(label))
              add(-60, 'laatste nachten bewaren');
            if (urgent && /return to Ysmund|back to town|leave/i.test(label) && !why.length)
              add(12, 'terug naar de route');
          }
          if (nights == null && s.day < 3 && /icewood|hunt|sled|grey tern|rent a bed/i.test(label))
            add(8, 'voorbereiden voor het feest');
          if (s.day >= 3 && nights == null && /rent a bed|arm-wrestle/i.test(label) && visits > 0)
            add(-65, 'terug naar het feest');
          if (/drink mulled wine/i.test(label) && s.hp < peak) add(60, 'herstellen voor de finale');
        } else {
          if (
            /buy a (mule cart|covered wagon)/i.test(label) &&
            s.gold >= Number(label.match(/(\d+) crowns/i)?.[1] || 0) + 5
          )
            add(120, 'kar verbeteren met reserve');
          if (!upgraded && s.gold >= 45 && /wainwright|wheelwright|cartwright|Hallvard/i.test(label))
            add(88, 'kar kopen');
          if (
            persona === 'crafter' &&
            /cook and craft|craftcook|gather|forage|teach you|materials|workbench/i.test(label)
          )
            add(48 - visits * 8, 'recept of materiaal');
        }
      }
      if (s.world && persona === 'merchant') {
        const offer = ui.offers?.[i];
        if (offer?.margin != null)
          add(Math.max(-85, Math.min(38, offer.margin * 9)), 'zichtbare marge ' + offer.margin + ' per krat');
        if (destination && label === destination) add(62, 'bekende afzetmarkt');
      }
      if (
        s.world &&
        /brann|new seam|mine/i.test(objective) &&
        /mine|brann|new seam/i.test(label) &&
        a.choice &&
        visits < 2
      )
        add(30, 'hoofdstuk 2 onderzoeken');
      if (
        s.world &&
        /saltmere|silver/i.test(objective) &&
        /saltmere|silver|salt exchange/i.test(label) &&
        visits < 2
      )
        add(30, 'hoofdstuk 3 onderzoeken');
      if (s.world && persona === 'crafter' && ui.recipes?.includes(i) && !visits) add(63, 'ongetest recept');
      if (s.world && persona === 'merchant' && !upgraded && s.gold >= 45 && label === 'Ysmund')
        add(44, 'reis voor kar');
      if (combat) {
        const hit = label.match(/(\d+) vs (\d+) · (\d+) damage/);
        if (hit)
          add(
            Math.round(Math.min(0.95, Math.max(0.1, 0.55 + 0.16 * (hit[1] - hit[2]))) * hit[3] * 7),
            'verwachte schade',
          );
        if (s.hp < peak * 0.65 && /healing draught|heal yourself|drink.*potion/i.test(label))
          add(82, 'levens behouden');
      }
      if (!combat && !a.nav && !['advance', 'return'].includes(a.kind)) {
        const n = history.filter((x) => x.place === s.place && x.label === label).length;
        if (n >= 2) add(-35 * n, 'herhaling doorbreken');
      }
      if (
        !combat &&
        repeated >= 6 &&
        a.nav === 'story' &&
        !s.actions.some((x) => x.choice || x.kind === 'advance')
      )
        add(75, 'terug uit menu');
      if (!combat && repeated >= 8 && (/leave|return|back to/i.test(label) || a.id === 'crleave'))
        add(45, 'locatie verlaten');
      return { value, why };
    }
    return {
      intent,
      rate,
      record(a) {
        plan.record(a);
        personal?.record(a);
        if (creating) {
          for (const [name, stat] of Object.entries({
            Mage: 'Arcana',
            Ranger: 'Survival',
            Fighter: 'Arms',
            Alchemist: 'Craft',
            Rogue: 'Stealth',
          }))
            if (a.label.startsWith(name)) weapon = stat;
        }
        const offer = ui.offers?.[s.actions.indexOf(a)];
        if (offer?.margin > 0 && offer.route)
          destination =
            ['Ysmund', 'Hvitmark Camp', 'Saltmere', 'Greyhold', 'The Drowned Spire'].find((name) =>
              offer.route.includes(name),
            ) || '';
        if (a.id === 'mapgo') destination = '';
        if (/^Raise /.test(a.label)) skill++;
        if (/Buy a healing draught/i.test(a.label)) supply = true;
        if (/^(Mage|Raise Arcana)/i.test(a.label)) arcane = true;
        history.push({ place: s.place, label: a.label });
        if (history.length > 18) history.shift();
        seen.add(a.label);
      },
    };
  };
}
module.exports = { planner, ambitions };
