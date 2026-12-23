// Chapter 1: what the Quest Journal shows. Steps, rewards and "your choices shaped this" per quest.
// Each step: [text, done(S)]. A step is shown once the step before it is done.
// Each choice: [when(S), what you did, what it changed].
(function () {
  const C = window.CHAPTERS[1];
  const has = (S, item) => (S.items[item] || 0) > 0;
  const q = (S, id) => (S.quests || {})[id];
  const done = (S, id) => q(S, id) === 'done';
  const f = k => S => !!S.flags[k];

  C.main = {
    title: 'The Dark Beacon', type: 'Main quest', glyph: 'B', colour: '#B8752A', where: 'Ysmund',
    text: S => S.act === 1 ? 'You came north to Ysmund on the last ship before the ice. The beacon on the cliff has burned for three hundred years. Lately its keeper looks worried.'
      : S.act === 2 ? 'On Lantern Night the beacon went dark. With it gone, the Pale Silence comes off the sea, and nobody knows how many nights the harbour has left.'
      : 'The longest night is over. Ysmund counts what it lost and what it kept. Finish what you still want to do here, say your goodbyes, and set out for Greyhold.',
    steps: [
      ['Arrive in Ysmund', () => true],
      ['Find your feet in town before Lantern Night', S => S.act >= 2],
      ['Learn what the Pale Silence is', S => S.flags.stilte_kennis || S.act >= 3],
      ['Find out who put the beacon out', S => S.flags.confession || S.flags.suspect_jorik || S.act >= 3],
      ['Find a way to light it again', S => S.flags.sparkrune_learned || has(S, 'sparkstone') || S.act >= 3],
      ['Light the beacon before the nights run out', S => S.act >= 3],
      ['Set out for Greyhold when you are ready: choose it in the streets of Ysmund', S => S.scene === 'chapter_end']
    ],
    choices: [
      [f('hedda_ally'), 'Stood with Commander Hedda', '+ Watch'],
      [f('mira_partner'), 'Made a deal with Mira Saltfinger', '+ Quay'],
      [f('mira_no'), 'Turned Mira down', '− Quay'],
      [f('camp_spared'), 'Spared the Rimeborn camp', '+ Rimeborn'],
      [f('rime_ally'), 'Won the Rimeborn as allies', 'Help at the beacon'],
      [f('war'), 'Chose the raid on Hvitmark', '− Rimeborn'],
      [f('confession'), 'Got a confession', 'You know the truth'],
      [S => S.flags.jorik_jailed && S.flags.jorik_when === 'before', 'Handed Jorik to Commander Hedda', 'The attack was called off'],
      [S => S.flags.jorik_jailed && S.flags.jorik_when !== 'before', 'Handed Jorik to Commander Hedda', '+ Watch']
    ],
    reward: 'The fate of Ysmund'
  };

  const side = {
    q_wolves: { type: 'Side quest', glyph: 'W', colour: '#3F7778', where: 'The Watchtower · Icewood road',
      steps: [['Drive off the frost wolves on the Icewood road. Slipping past them is not enough', f('wolves_cleared')], ['Report to Commander Hedda', S => done(S, 'q_wolves')]],
      choices: [[f('fought_wolves'), 'Fought the wolves yourself', 'Arms'], [f('fake_claw'), 'Found a claw that was never a wolf’s', 'New clue']],
      reward: '20 crowns · +2 Watch' },
    q_cask: { type: 'Side quest', glyph: 'G', colour: '#3F7778', where: 'The Frozen Kettle · Icewood road',
      steps: [["Find Greta's supply sled on the Icewood road", S => has(S, 'cloudberry_cask') || done(S, 'q_cask')], ['Bring the cloudberry cask to Greta', S => done(S, 'q_cask')]],
      choices: [[f('free_rooms'), 'Brought Greta her wine', 'Free rooms at the Kettle']],
      reward: '15 crowns · free rooms · a recipe' },
    q_compass: { type: 'Personal', glyph: 'R', colour: '#8E3524', where: 'The harbour · the Grey Tern',
      steps: [["Search the wreck of the Grey Tern for the captain's compass", S => has(S, 'brass_compass') || done(S, 'q_compass')], ['Give Rurik his brother’s compass', S => done(S, 'q_compass')]],
      choices: [[f('rurik_friend'), 'Gave Rurik the compass', 'Rurik is your friend · + Watch']],
      reward: 'A friend at the harbour · +1 Watch' },
    q_lies: { type: 'Side quest', glyph: 'L', colour: '#5E4C8E', where: 'The Sunken Quay',
      steps: [['Free Lies from her debt to Mira', S => done(S, 'q_lies')]],
      choices: [[f('lies_friend'), 'Got Lies free of Mira', 'Lies owes you · + Quay']],
      reward: 'A friend in the Quay' },
    q_ilvi: { type: 'Side quest', glyph: 'I', colour: '#3F7778', where: 'The harbour · the Ice Shrine',
      steps: [['Find Ilvi. She talked about candles in the ice: look at the Ice Shrine, beyond the Icewood', f('ilvi_found')], ['Decide where Ilvi belongs', S => done(S, 'q_ilvi')]],
      choices: [[f('ilvi_home'), 'Brought Ilvi home to her father', '+ Watch · a blessing'], [f('ilvi_seer'), 'Let Ilvi stay with the Seer', 'She learns the old runes']],
      reward: 'Depends on your choice' }
  };
  for (const id in side) Object.assign(C.quests[id], side[id]);
})();
