const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'),
  path = require('node:path');
const { execFileSync, spawn } = require('node:child_process');
const { setTimeout: wait } = require('node:timers/promises');
const json = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
function fixture(t) {
  const temp = fs.realpathSync(fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'apf git ')));
  t.after(() => fs.rmSync(temp, { recursive: true, force: true }));
  const root = path.join(temp, 'player'),
    output = path.join(root, 'playtests/ai');
  const env = { ...process.env, TMPDIR: temp, TEMP: temp, TMP: temp };
  for (const k of ['GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE', 'GIT_PREFIX', 'APF_RESULTS']) delete env[k];
  const cwd = { cwd: root, env };
  const git = (...args) => execFileSync('git', args, { ...cwd, stdio: 'pipe', encoding: 'utf8' }).trim();
  for (const part of [
    '.gitignore',
    'tests/apf',
    'tests/game.js',
    'tests/personas.js',
    'tests/aiplay.js',
    'data',
    'js',
    'index.html',
  ])
    fs.cpSync(path.resolve(__dirname, '..', part), path.join(root, part), { recursive: true });
  fs.symlinkSync(path.resolve(__dirname, '../node_modules'), path.join(root, 'node_modules'), 'junction');
  git('init', '-b', 'primary');
  git('config', 'user.name', 'Test');
  git('config', 'user.email', 'test@example.invalid');
  git('config', 'commit.gpgsign', 'false');
  fs.writeFileSync(path.join(root, 'obsolete'), 'old');
  git('add', '.');
  git('commit', '-m', 'base');
  git('switch', '-c', 'other');
  fs.appendFileSync(path.join(root, 'js/engine.js'), '\n// Other branch');
  git('rm', 'tests/apf/nightly.js');
  git('commit', '-am', 'other');
  git('switch', 'primary');
  const run = (...args) => {
    const child = spawn(process.execPath, args, { ...cwd, stdio: ['ignore', 'pipe', 'pipe'] });
    let output = '';
    for (const stream of [child.stdout, child.stderr]) stream.on('data', (d) => (output += d));
    const done = new Promise((resolve) =>
      child.on('close', (code, signal) => resolve({ code, signal, output })),
    );
    t.after(() => {
      if (child.exitCode === null && !child.signalCode) child.kill('SIGKILL');
    });
    return { child, done };
  };
  return { root, output, git, run, cwd };
}
async function until(get) {
  for (let i = 0; i < 1200; i++) {
    const value = get();
    if (value) return value;
    await wait(50);
  }
  throw Error('Timed out waiting for runner');
}
async function ok(proc) {
  const r = await proc.done;
  assert.equal(r.code, 0, r.output);
}
test('aiplay preserves index and dirty files, matches direct seed and removes its detached tree', async (t) => {
  const { root, output, git, run, cwd } = fixture(t);
  const file = path.join(root, 'js/engine.js');
  fs.appendFileSync(file, '\n// staged');
  git('add', 'js/engine.js');
  fs.appendFileSync(file, '\n// working');
  fs.unlinkSync(path.join(root, 'obsolete'));
  fs.writeFileSync(path.join(root, 'data/extra.js'), '// untracked');
  const index = git('write-tree'),
    head = git('rev-parse', 'HEAD');
  const direct = JSON.parse(
    execFileSync(
      process.execPath,
      ['-e', "require('./tests/aiplay').play({steps:12,seed:123}).then(r=>console.log(JSON.stringify(r)))"],
      { ...cwd, encoding: 'utf8' },
    ),
  );
  const proc = run('tests/aiplay.js', '--steps', '12', '--seed', '123', '--delay', '80');
  const dir = path.join(output, 'snapshots');
  const manifest = await until(() => {
    const name = fs.existsSync(dir) && fs.readdirSync(dir)[0];
    if (name && fs.existsSync(path.join(dir, name, 'manifest.json')))
      return json(path.join(dir, name, 'manifest.json'));
  });
  const tree = manifest.snapshot;
  assert.equal(manifest.commit, head);
  assert.equal(git('-C', tree, 'branch', '--show-current'), '');
  assert.equal(fs.readFileSync(path.join(tree, 'js/engine.js'), 'utf8'), fs.readFileSync(file, 'utf8'));
  assert.equal(fs.existsSync(path.join(tree, 'obsolete')), false);
  assert.equal(
    fs.realpathSync(path.join(tree, 'node_modules')),
    fs.realpathSync(path.join(root, 'node_modules')),
  );
  fs.appendFileSync(file, '\nthrow Error("checkout changed")');
  await ok(proc);
  const trace = json(
    path.join(
      output,
      fs.readdirSync(output).find((x) => x.endsWith('.json')),
    ),
  );
  assert.equal(manifest.build, direct.metrics.build);
  assert.equal(manifest.policy, direct.metrics.policy);
  assert.deepEqual(trace.log, direct.log);
  assert.deepEqual(trace.end, direct.end);
  assert.equal(trace.score, direct.score);
  assert.equal(git('write-tree'), index);
  assert.equal(git('rev-parse', 'HEAD'), head);
  assert.ok(!fs.existsSync(tree));
});
test('nightly isolates replacement workers, pauses, reuses, rebuilds and rejects mismatched fingerprints', async (t) => {
  const { root, output, git, run } = fixture(t);
  const nights = path.join(output, 'nights');
  fs.writeFileSync(path.join(root, 'data/dirty.js'), '// dirty input');
  const proc = run('tests/apf/nightly.js', '--workers', '1', '--steps', '5', '--seed', '123');
  const id = await until(
    () =>
      fs.existsSync(nights) &&
      fs.readdirSync(nights).find((x) => fs.existsSync(path.join(nights, x, 'manifest.json'))),
  );
  const dir = path.join(nights, id),
    file = path.join(dir, 'manifest.json'),
    pause = path.join(dir, 'pause');
  const manifest = json(file);
  const count = () => fs.readdirSync(dir).filter((x) => /^[a-z]+-\d+-\d+$/.test(x)).length;
  git('switch', 'other');
  fs.writeFileSync(path.join(root, 'js/engine.js'), 'throw Error("checkout changed")');
  fs.unlinkSync(path.join(root, 'data/dirty.js'));
  await until(() => count() >= 2);
  fs.writeFileSync(pause, '');
  await ok(proc);
  assert.equal(json(path.join(dir, 'status.json')).stop, 'Gepauzeerd');
  assert.ok(fs.existsSync(manifest.snapshot));
  const resume = (...args) => run('playtests/ai/resume.cjs', '--resume', id, '--workers', '1', ...args);
  const firstTask = fs.readdirSync(dir).find((x) => /^[a-z]+-0-0$/.test(x));
  const trace = JSON.parse(
    require('node:zlib').gunzipSync(fs.readFileSync(path.join(dir, firstTask, 'trace.json.gz'))),
  );
  assert.equal(trace.metrics.build, manifest.build);
  assert.equal(trace.metrics.policy, manifest.policy);
  assert.equal(trace.options.seed, 123);
  assert.ok(!fs.existsSync(path.join(manifest.snapshot, 'playtests/ai/nights')));
  const before = count(),
    second = resume();
  await until(() => count() > before);
  fs.writeFileSync(pause, '');
  await ok(second);
  assert.equal(json(file).snapshot, manifest.snapshot);
  fs.rmSync(manifest.snapshot, { recursive: true, force: true });
  fs.writeFileSync(file, JSON.stringify({ ...manifest, policy: 'bad' }));
  const failed = await resume().done;
  assert.notEqual(failed.code, 0);
  assert.match(failed.output, /policy/);
  assert.ok(fs.existsSync(pause));
  fs.writeFileSync(file, JSON.stringify(manifest));
  await ok(resume('--hours', '0.001'));
  const rebuilt = json(file);
  assert.notEqual(rebuilt.snapshot, manifest.snapshot);
  assert.equal(rebuilt.build, manifest.build);
  assert.equal(rebuilt.policy, manifest.policy);
  assert.equal(json(path.join(dir, 'status.json')).errors.length, 0);
  assert.equal(git('worktree', 'list', '--porcelain').match(/^worktree /gm).length, 1);
  assert.equal(git('branch', '--show-current'), 'other');
});
test('a crash preserves the worktree until its last manifest disappears', async (t) => {
  const { output, run } = fixture(t);
  const proc = run('tests/aiplay.js', '--steps', '50', '--delay', '500');
  const dir = path.join(output, 'snapshots');
  const file = await until(() => {
    const name = fs.existsSync(dir) && fs.readdirSync(dir)[0];
    if (name && fs.existsSync(path.join(dir, name, 'manifest.json')))
      return path.join(dir, name, 'manifest.json');
  });
  const { snapshot } = json(file);
  proc.child.kill('SIGKILL');
  await proc.done;
  const sweep = () => run('-e', "require('./tests/apf/snapshot').sweep()");
  await ok(sweep());
  assert.ok(fs.existsSync(snapshot));
  fs.unlinkSync(file);
  await ok(sweep());
  assert.ok(!fs.existsSync(snapshot));
});

test('Game fingerprint covers nested story and craft scripts independently of the policy', (t) => {
  const { root, cwd } = fixture(t);
  const measure = () => JSON.parse(execFileSync(process.execPath, ['-e',
    "const {build,policy}=require('./tests/apf/metrics');console.log(JSON.stringify({build,policy}))",
  ], cwd));
  const baseline = measure();
  for (const script of ['data/story/chapter-1/dark-beacon.js', 'data/crafts/cooking.js']) {
    const file = path.join(root, script);
    const original = fs.readFileSync(file);
    fs.appendFileSync(file, '\n// changed content\n');
    const changed = measure();
    assert.notEqual(changed.build, baseline.build, script);
    assert.equal(changed.policy, baseline.policy);
    fs.writeFileSync(file, original);
  }
  assert.deepEqual(measure(), baseline);
});
