// Reputation: what each faction gives you, and the ways to win them. Shown on the sheet under Reputation
// (Quest Journal). Player texts only: no numbers. The rules of standing are in data/rules.js (repRules).
//
// gives:  [{ at, t }]  at this standing (−3 Hostile … 4 Devoted) they give you t. The first you do not have yet is "Next".
// win:    [{ t, where, kind }]  kind: 'job' (work you can do again), 'trade' (at their market), 'once' (one time;
//         done(S) says you did it) or 'quest' (q: the quest id; until you have found it, it shows as a secret).
// lose:   [{ t, where }]  what costs you with them, next to what the game works out itself: their rival, a theft
//         that is noticed, an order delivered late, and a friend who stays away too long (js/engine.js repWays).
window.REPUTATION = {
  // How far back the pale mark on the bar looks, in days: where you stood then, and why it moved since.
  lately: 3,
  factions: {
    watch: {
      who: 'Commander Hedda Holm and her guards keep order in Ysmund, from the Watch House by the gate.',
      gives: [
        { at: 1, t: 'Hedda shares the salve her patrols carry.' },
        { at: 2, t: 'The Watch stands by you when it counts.' }
      ],
      win: [
        { kind: 'job', t: 'Stand a night watch on the walls', where: 'The Watch House, Ysmund · every few days' },
        { kind: 'job', t: 'Bring in road reavers for the bounty', where: 'The Watch House, after a fight with reavers' },
        { kind: 'once', t: 'Clear the Greyhold pass of rovers', where: 'Ask Hedda for work on the roads', done: S => !!S.flags.hedda_paid },
        { kind: 'quest', q: 'q_wedding', where: 'Ysmund' },
        { kind: 'quest', q: 'q_leak', where: 'Ysmund' }
      ],
      lose: []
    },
    quay: {
      who: 'Mira Saltfinger’s smugglers, under the old pier in Ysmund.',
      gives: [
        { at: 0, t: 'The smugglers sell you their tricks at night.' },
        { at: 1, t: 'Mira’s people let you in on their deals.' },
        { at: 2, t: 'The Quay stands by you when it counts.' }
      ],
      win: [
        { kind: 'trade', t: 'Trade at the Harbour Market', where: 'Ysmund · steady trade wins them' },
        { kind: 'trade', t: 'Deliver orders for the Harbour Market', where: 'Ysmund' },
        { kind: 'quest', q: 'q_compass', where: 'Ysmund' },
        { kind: 'quest', q: 'q_leak', where: 'Ysmund' }
      ],
      lose: []
    },
    rimeborn: {
      who: 'The clans of Hvitmark, beyond the Icewood. Siv speaks for them.',
      gives: [
        { at: 0, t: 'A place to sleep by the fire in Hvitmark.' },
        { at: 1, t: 'Siv and the hunters share their ways, and Aslak will scout for you.' },
        { at: 2, t: 'Siv shows you how the clans make their cloaks.' }
      ],
      win: [
        { kind: 'trade', t: 'Trade at the Clan Fires', where: 'Hvitmark Camp · steady trade wins them' },
        { kind: 'trade', t: 'Deliver orders for the Clan Fires', where: 'Hvitmark Camp' },
        { kind: 'quest', q: 'q_hunt', where: 'Hvitmark Camp' },
        { kind: 'quest', q: 'q_verdict', where: 'Hvitmark Camp' },
        { kind: 'quest', q: 'q_wedding', where: 'Ysmund' }
      ],
      lose: []
    },
    guild: {
      who: 'The miners and smiths of Greyhold, and the clerks who count their ore.',
      gives: [
        { at: 1, t: 'The Guild smith teaches you to forge a silver blade.' }
      ],
      win: [
        { kind: 'trade', t: 'Trade at the Guild Market', where: 'Greyhold · steady trade wins them' },
        { kind: 'trade', t: 'Deliver orders for the Guild Market', where: 'Greyhold' },
        { kind: 'quest', q: 'q_quiet', where: 'Greyhold' }
      ],
      lose: []
    },
    merchants: {
      who: 'The merchant houses of Saltmere, and their brokers at the Salt Exchange.',
      gives: [
        { at: 1, t: 'Their good word helps you when you bargain.' }
      ],
      win: [
        { kind: 'trade', t: 'Trade at the Salt Exchange', where: 'Saltmere · steady trade wins them' },
        { kind: 'trade', t: 'Deliver orders for the Salt Exchange', where: 'Saltmere' },
        { kind: 'quest', q: 'q_double', where: 'Saltmere' }
      ],
      lose: [
        { t: 'Being caught cheating at the inn tables', where: 'Any inn' }
      ]
    }
  }
};
