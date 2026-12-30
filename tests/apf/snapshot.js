// Bootstrap before loading any game code. Also runs from playtests/ai/resume.cjs.
const fs = require('node:fs'),
  path = require('node:path'),
  os = require('node:os');
const { execFileSync } = require('node:child_process');
const { createHash, randomUUID } = require('node:crypto');
const root = path.resolve(__dirname, '../..'),
  output = path.join(root, 'playtests/ai');
const tmp = fs.realpathSync(os.tmpdir());
const prefix = 'ysmund-apf-' + createHash('sha256').update(root).digest('hex').slice(0, 16) + '-';
const read = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const oid = /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/;
function git(args, cwd = root, index) {
  const env = { ...process.env };
  for (const k of ['GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE', 'GIT_PREFIX', 'GIT_COMMON_DIR'])
    delete env[k];
  if (index) env.GIT_INDEX_FILE = index;
  return execFileSync('git', ['-c', 'core.hooksPath=' + os.devNull, ...args], {
    cwd,
    env,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
}
function alive(pid) {
  if (!Number.isSafeInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return e.code !== 'ESRCH';
  }
}
function managed(parent) {
  return (
    path.dirname(parent) === tmp &&
    path.basename(parent).startsWith(prefix) &&
    /^[a-zA-Z0-9]{6}$/.test(path.basename(parent).slice(prefix.length)) &&
    fs.lstatSync(parent).isDirectory() &&
    read(path.join(parent, 'owner.json')).root === root
  );
}
function remove(parent) {
  if (!managed(parent)) throw Error('Onbekende snapshotmap');
  const checkout = path.join(parent, 'project');
  if (fs.existsSync(checkout)) {
    if (!fs.lstatSync(checkout).isDirectory() || git(['rev-parse', '--show-toplevel'], checkout) !== checkout)
      throw Error('Onbekende werkmap ' + checkout);
    git(['worktree', 'remove', '--force', checkout]);
  }
  fs.rmSync(parent, { recursive: true, force: true });
}
function sweep() {
  const references = new Set();
  const registered = new Set(
    git(['worktree', 'list', '--porcelain', '-z'])
      .split('\0')
      .filter((x) => x.startsWith('worktree '))
      .map((x) => x.slice(9)),
  );
  for (const sub of ['nights', 'nights/.archive', 'snapshots']) {
    const dir = path.join(output, sub);
    if (!fs.existsSync(dir)) continue;
    for (const name of fs.readdirSync(dir)) {
      const file = path.join(dir, name, 'manifest.json');
      if (fs.existsSync(file)) references.add(read(file).snapshot);
    }
  }
  // A temp cleaner may have deleted the checkout without updating Git's registry.
  for (const checkout of registered) {
    const parent = path.dirname(checkout);
    if (
      path.dirname(parent) === tmp &&
      path.basename(parent).startsWith(prefix) &&
      path.basename(checkout) === 'project' &&
      !fs.existsSync(checkout)
    ) {
      git(['worktree', 'remove', '--force', checkout]);
    }
  }
  for (const name of fs.readdirSync(tmp)) {
    if (!name.startsWith(prefix)) continue;
    const parent = path.join(tmp, name);
    if (references.has(path.join(parent, 'project')) && fs.existsSync(path.join(parent, 'project'))) continue;
    try {
      if (managed(parent) && !alive(read(path.join(parent, 'owner.json')).pid)) remove(parent);
    } catch (e) {
      console.warn('Snapshot overgeslagen:', e.message);
    }
  }
}
function create(previous) {
  if (tmp === root || tmp.startsWith(root + path.sep)) throw Error('Kies een TMPDIR buiten de repository');
  const parent = fs.mkdtempSync(path.join(tmp, prefix));
  const snapshot = path.join(parent, 'project');
  fs.writeFileSync(path.join(parent, 'owner.json'), JSON.stringify({ root, pid: process.pid }));
  try {
    const commit = previous?.commit ?? git(['rev-parse', 'HEAD']);
    if (!oid.test(commit)) throw Error('Ongeldige commit');
    let tree = previous?.snapshotTree;
    if (!previous) {
      // Capture working bytes in an independent index. No stash, branch or user index changes.
      const index = path.join(parent, 'index');
      const original = path.resolve(root, git(['rev-parse', '--git-path', 'index']));
      if (fs.existsSync(original)) fs.copyFileSync(original, index);
      else git(['read-tree', commit], root, index);
      git(
        [
          'add',
          '-A',
          '--',
          '.',
          ':(exclude,glob)**/node_modules/**',
          ':(exclude,glob)**/node_modules',
          ':(exclude,glob)**/playtests/ai/**',
        ],
        root,
        index,
      );
      tree = git(['write-tree'], root, index);
      if (git(['rev-parse', 'HEAD']) !== commit)
        throw Error('HEAD gewijzigd tijdens het maken van de snapshot');
    }
    if (!oid.test(tree)) throw Error('Geen opgeslagen snapshot-tree');
    git(['worktree', 'add', '--detach', '--no-checkout', snapshot, commit]);
    git(['read-tree', '--reset', '-u', tree], snapshot);
    fs.symlinkSync(path.join(root, 'node_modules'), path.join(snapshot, 'node_modules'), 'junction');
    return { snapshot, commit, snapshotTree: tree };
  } catch (e) {
    remove(parent);
    throw Error('Snapshot kon niet worden opgebouwd: ' + (e.stderr || e.message));
  }
}
function verify(info, prior) {
  const { snapshot, commit, snapshotTree } = info;
  if (
    !managed(path.dirname(snapshot)) ||
    path.basename(snapshot) !== 'project' ||
    fs.realpathSync(snapshot) !== snapshot ||
    git(['rev-parse', '--show-toplevel'], snapshot) !== snapshot ||
    git(['rev-parse', 'HEAD'], snapshot) !== commit
  )
    throw Error('Ongeldige snapshot of afwijkende commit');
  if (!oid.test(snapshotTree) || git(['write-tree'], snapshot) !== snapshotTree)
    throw Error('Snapshot-index gewijzigd');
  const dependencies = path.join(snapshot, 'node_modules');
  if (
    !fs.lstatSync(dependencies).isSymbolicLink() ||
    fs.realpathSync(dependencies) !== fs.realpathSync(path.join(root, 'node_modules'))
  )
    throw Error('De koppeling naar node_modules is gewijzigd.');
  if (prior) {
    try {
      git(['diff-files', '--quiet'], snapshot);
    } catch {
      throw Error('Snapshotbestanden gewijzigd. Hervatten afgebroken.');
    }
  }
  const { build, policy } = require(path.join(snapshot, 'tests/apf/metrics.js'));
  if (prior && (build !== prior.build || policy !== prior.policy || prior.node !== process.version))
    throw Error('Snapshot komt niet overeen met manifest.json. Controleer build, policy en Node-versie.');
  return { build, policy };
}
async function launch(nightly, args) {
  const pos = nightly ? args.indexOf('--resume') : -1;
  const resume = pos >= 0 ? args[pos + 1] : null;
  if (pos >= 0 && (!/^night-\d+$/.test(resume) || args.lastIndexOf('--resume') !== pos))
    throw Error('Geef één geldige nachtrun');
  if (resume && args.includes('--benchmark')) throw Error('--benchmark en --resume kunnen niet samen');
  if (git(['rev-parse', '--show-toplevel']) !== root)
    throw Error('Start de playtest in de oorspronkelijke Git-werkmap.');
  if (!fs.existsSync(path.join(root, 'node_modules')))
    throw Error('node_modules ontbreekt. Installeer de afhankelijkheden met npm ci.');
  const previous = resume ? read(path.join(output, 'nights', resume, 'manifest.json')) : null;
  if (previous && (!previous.snapshot || !previous.snapshotTree || previous.id !== resume))
    throw Error('Geen geldige snapshot in manifest.json. Gebruik de oorspronkelijke runnerversie.');
  try {
    sweep();
  } catch (e) {
    console.warn('Opschonen overgeslagen:', e.message);
  }
  const reuse = previous && fs.existsSync(previous.snapshot);
  const info = reuse
    ? { snapshot: previous.snapshot, commit: previous.commit, snapshotTree: previous.snapshotTree }
    : create(previous);
  const parent = path.dirname(info.snapshot);
  let fingerprints;
  try {
    fingerprints = verify(info, previous);
  } catch (e) {
    if (!reuse) remove(parent);
    throw e;
  }
  process.env.APF_RESULTS = output;
  const runner = require(path.join(info.snapshot, nightly ? 'tests/apf/nightly.js' : 'tests/aiplay.js'));
  let standalone;
  if (!nightly || args.includes('--benchmark')) {
    const dir = path.join(output, 'snapshots', randomUUID());
    fs.mkdirSync(dir, { recursive: true });
    standalone = path.join(dir, 'manifest.json');
    fs.writeFileSync(
      standalone,
      JSON.stringify({
        ...info,
        ...fingerprints,
        node: process.version,
        kind: nightly ? 'benchmark' : 'aiplay',
        created: new Date().toISOString(),
      }),
    );
  }
  if (nightly && !resume) {
    fs.mkdirSync(output, { recursive: true });
    const file = path.join(output, 'resume.cjs');
    fs.copyFileSync(__filename, file + '.' + process.pid);
    fs.renameSync(file + '.' + process.pid, file);
  }
  const result = await runner.main(args, info);
  if (!process.exitCode && (standalone || result === 'Voltooid' || result === 'Tijdslimiet')) {
    remove(parent);
  }
}
function start(nightly) {
  launch(nightly, process.argv.slice(2)).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
module.exports = { start, sweep };
if (require.main === module) {
  if (!process.argv.slice(2).includes('--resume')) throw Error('Gebruik --resume night-ID');
  start(true);
}
