// Optional local llama.cpp executable. No shell, API key, downloads or hosted inference.
const exec = require('node:util').promisify(require('node:child_process').execFile);
module.exports = async (persona, screen, log) => {
  if (!process.env.APF_GGUF) throw Error('Stel APF_GGUF in op een lokaal modelbestand');
  const prompt = [
    persona.who,
    'Choose one zero-based action index. Reply with just the number.',
    JSON.stringify(log.slice(-6).map((x) => x.action)),
    JSON.stringify(screen),
    'Index:',
  ].join('\n');
  const { stdout } = await exec(
    'llama-cli',
    ['-m', process.env.APF_GGUF, '-no-cnv', '--no-display-prompt', '-n', '6', '-p', prompt],
    { timeout: 90000 },
  );
  const match = stdout.match(/^\s*(\d+)\b/);
  if (!match || !screen.actions[+match[1]]) throw Error('Geen geldig actienummer van llama-cli');
  return +match[1];
};
