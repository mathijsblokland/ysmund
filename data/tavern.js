// The games at the inns: only the numbers and the names of your rivals. The texts stand in
// data/story/open-world/places/inn-games.js, the rules in js/tavern.js.
// Every inn gives you one evening a week: up to `games` games on one day, and the stake doubles every game (5, 10, 20),
// against a better rival each time. After that the table is closed to you until `week` days after that day.
// No xp, like any repeat choice. So it is a gamble, never a way to earn a living.
window.TAVERN = {
  games: 3, week: 7, stake: 5,

  // The drinking contest (the Frozen Kettle, Ysmund). rival: the skill of the one who takes you on, by stake.
  drink: { rival: { 5: 1, 10: 2, 20: 3 }, rivals: ['Big Sigrun', 'Old Harald', 'Tor the Cooper', 'Ragna Two-Mugs', 'Einar the Net-Mender'],
    start: 1 },                        // the first round's difficulty; every round is 1 harder

  // Goblin's Eye (the Lamp and Pick, Greyhold): three throws. The rival aims at the inner ring every time.
  eye: { rival: { 5: 2, 10: 3, 20: 4 }, rivals: ['Hagga Stonehand', 'Brakk the Lamp-Boy', 'Old Mother Coal', 'Torvi Two-Knives'],
    throws: 3, rings: { outer: 1, inner: 2, eye: 4 },      // what a hit is worth
    rivalAims: 5, rivalPoints: 2, jackpot: 3 },            // hit the eye twice and win: three times your stake

  // Dragon's Dice (the Striped Sail, Saltmere): pays = what you get back, times your stake. A bet you changed after the
  // first die pays `changed` on low and high: knowing the first die is worth a lot, and the house knows it.
  dice: { rival: {}, rivals: ['the Felari dealer'], pays: { low: 2, high: 2, seven: 4, doubles: 5 }, changed: 1.5, cheatPays: 2 },

  // Arm wrestling (the hunters' fire, Hvitmark): best of three. The rival's skill is how hard each round is.
  arm: { rival: { 5: 3, 10: 4, 20: 5 }, rivals: ['Hrafn of the Long Spear', 'Ylva Bear-Arm', 'Snorri the Quiet', 'Kettil Frostbeard'], wins: 2 }
};
