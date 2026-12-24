// Achievements in the Quest Journal. Each has three steps (bronze, silver, gold): `at`.
// `n` counts how far you are; it reads the hero's stats (S.stats) and other progress.
// Groups are shown in this order. Names and texts are in data/lang-en.js (achievements).
(function () {
  const st = k => S => (S.stats || {})[k] || 0;
  const lvl = c => S => (window.H && H.craftLevel ? H.craftLevel(S, c) : 1);
  window.ACHIEVEMENTS = {
    groups: ['battle', 'road', 'trade', 'craft', 'crew', 'tavern', 'story'],
    list: [
      { id: 'slayer', group: 'battle', icon: 'sword', at: [5, 25, 100], n: st('fights') },
      { id: 'giant', group: 'battle', icon: 'swords', at: [1, 2, 4], n: st('bosses') },
      { id: 'back_up', group: 'battle', icon: 'heart', at: [1, 3, 10], n: st('deaths') },
      { id: 'survivor', group: 'battle', icon: 'shield', at: [5, 20, 50], n: st('eventsWon') },
      { id: 'wanderer', group: 'road', icon: 'map', at: [5, 20, 60], n: st('journeys') },
      { id: 'longroad', group: 'road', icon: 'compass', at: [10, 50, 150], n: st('roadDays') },
      { id: 'cartographer', group: 'road', icon: 'flag', at: [3, 4, 5], n: S => Object.keys(S.visited || {}).length },
      { id: 'merchant', group: 'trade', icon: 'coin', at: [10, 50, 150], n: st('deals') },
      { id: 'profiteer', group: 'trade', icon: 'coin', at: [100, 500, 2000], n: st('tradeProfit') },
      { id: 'courier', group: 'trade', icon: 'scroll', at: [1, 5, 20], n: st('orders') },
      { id: 'stallholder', group: 'trade', icon: 'pack', at: [20, 100, 400], n: st('madeSold') },
      { id: 'cook', group: 'craft', icon: 'flame', at: [2, 4, 6], n: lvl('cooking') },
      { id: 'alchemist', group: 'craft', icon: 'flask', at: [2, 4, 6], n: lvl('alchemy') },
      { id: 'smith', group: 'craft', icon: 'hammer', at: [2, 4, 6], n: lvl('smithing') },
      { id: 'tanner', group: 'craft', icon: 'hood', at: [2, 4, 6], n: lvl('leatherwork') },
      { id: 'runecarver', group: 'craft', icon: 'diamondgem', at: [2, 4, 6], n: lvl('runecraft') },
      { id: 'inventor', group: 'craft', icon: 'book', at: [8, 15, 21], n: S => Object.keys(S.recipes || {}).length },
      { id: 'maker', group: 'craft', icon: 'hammer', at: [5, 25, 100], n: st('crafted') },
      { id: 'iron_gut', group: 'tavern', icon: 'flask', at: [1, 5, 15], n: st('drinkWins') },
      { id: 'regular', group: 'tavern', icon: 'coin', at: [5, 20, 60], n: st('tavernGames') },
      { id: 'captain', group: 'crew', icon: 'hero', at: [1, 5, 12], n: st('hired') },
      { id: 'farewells', group: 'crew', icon: 'heart', at: [1, 3, 6], n: st('farewells') },
      { id: 'explorer', group: 'crew', icon: 'eye', at: [1, 5, 15], n: st('searches') },
      { id: 'sharp', group: 'story', icon: 'deck', at: [10, 50, 150], n: st('passed') },
      { id: 'seasoned', group: 'story', icon: 'star', at: [3, 6, 10], n: S => S.level || 1 },
      { id: 'questor', group: 'story', icon: 'quests', at: [3, 8, 15], n: S => Object.values(S.quests || {}).filter(v => v === 'done').length },
      { id: 'sleuth', group: 'story', icon: 'eye', at: [5, 10, 15], n: S => { let n = 0; for (const k in window.CHAPTERS) (window.CHAPTERS[k].clues || []).forEach(c => { if (S.flags[c]) n++; }); return n; } }
    ]
  };
})();
