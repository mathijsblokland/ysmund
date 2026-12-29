// Chapter 1, The Dark Beacon: how the chapter works. What happens in it stands in the story files (data/story, chapter: 1).
window.CHAPTERS = window.CHAPTERS || {};
(function () {
  const active = (S, id) => (S.quests || {})[id] === 'active';
  const shuffled = l => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const C = window.CHAPTERS[1] = { id: 1, title: 'The Dark Beacon', place: 'Ysmund', start: 'intro',
    maxNights: 6,          // act 2: so many nights before the Silence reaches the harbour
    hub: S => S.act === 1 ? 'town' : S.act === 3 ? 'aftermath' : 'square',      // the middle of the town: go: '@town'
    scenes: {}, encounters: {}, quests: {}, clues: [], echoes: [],
    // A new hero: each event of data/story/ysmund-events.js comes once, in a new order.
    init: S => { S.wolvesV = 1; S.decks = { city: shuffled(C.deal.city), road: shuffled(C.deal.road) }; },
    // Slipping past the wolves used to count as driving them off. Saves where that is all that happened: they are still there.
    migrate: [S => { if (S.wolvesV) return; S.wolvesV = 1; const m = k => (S.mem || {})['icewood#' + k];
      if (active(S, 'q_wolves') && S.flags.wolves_cleared && !S.flags.fought_wolves && m('Circle round them, downwind') && !['Calm them with a warming rune', 'Soothe them like a hunter would', 'Drive them off with a burning branch'].some(m)) S.flags.wolves_cleared = false; }] };
})();
