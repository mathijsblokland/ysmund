// Independent deterministic stream. Never advance the game's Fate or the legacy policy RNG.
function temperament(persona, seed = 0) {
  let state = seed ^ 0x52ca173;
  function sample() {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  }
  const level = persona === 'newcomer' ? 0 : persona === 'strategist' ? 2 : 1;
  const attention = (persona === 'hasty' ? 0.45 : 0.72 + level * 0.1) + sample() * 0.05;
  const span = 25 + level * 30 + Math.floor(sample() * 20);
  const risk = Math.round(6 * sample() - 4) + (persona === 'hasty' ? 3 : 0);
  const patience = persona === 'hasty' ? 5 : 6 + level;
  const preference = ['trade', 'choice', 'supplies', 'recipe'][Math.floor(sample() * 4)];
  let repeat = 0,
    last = '',
    turn = 0;
  return function next(screen) {
    const stamp = JSON.stringify([screen.facts?.heading, screen.actions.map((a) => a?.label)]);
    repeat = stamp === last ? repeat + 1 : 0;
    last = stamp;
    const bored = repeat >= 3;
    return {
      level,
      span,
      risk,
      preference,
      read: sample() < attention,
      curiosity: sample() < (persona === 'explorer' ? 0.4 : 0.1) + (bored ? 0.3 : 0) ? 6 : 0,
      bored,
      patience,
      turn: ++turn,
    };
  };
}
module.exports = { temperament };
