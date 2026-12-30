// Move an entire night atomically, retaining traces, status and profiles together.
const fs = require('node:fs'),
  path = require('node:path');
const valid = /^night-\d+$/;
function size(dir) {
  let bytes = 0;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, e.name);
    if (e.isDirectory()) bytes += size(file);
    else if (e.isFile()) bytes += fs.statSync(file).size;
  }
  return bytes;
}
function archive(root, args) {
  const [action = 'list', id, apply] = args,
    cold = path.join(root, '.archive');
  const ids = (dir) =>
    fs.existsSync(dir)
      ? fs
          .readdirSync(dir, { withFileTypes: true })
          .filter((e) => e.isDirectory() && valid.test(e.name))
          .map((e) => e.name)
          .sort()
          .reverse()
      : [];
  const running = (dir) => fs.existsSync(path.join(dir, 'pid'));
  if (action === 'list')
    return [root, cold].flatMap((dir) =>
      ids(dir).map((name) => {
        const folder = path.join(dir, name);
        return {
          id: name,
          archived: dir === cold,
          running: running(folder),
          MB: Math.round((size(folder) / 2 ** 20) * 100) / 100,
        };
      }),
    );
  if (action === 'keep') {
    if (!/^[1-9]\d*$/.test(id) || (apply && apply !== '--apply')) throw Error('keep N [--apply]');
    return ids(root)
      .slice(Number(id))
      .flatMap((name) => {
        const dir = path.join(root, name),
          file = path.join(dir, 'status.json');
        if (
          running(dir) ||
          !fs.existsSync(file) ||
          !['Tijdslimiet', 'Voltooid'].includes(JSON.parse(fs.readFileSync(file)).stop)
        )
          return [];
        return apply ? archive(root, ['move', name]) : [{ id: name, preview: true }];
      });
  }
  if (!['move', 'restore'].includes(action) || !valid.test(id) || apply) throw Error('move/restore night-ID');
  const [from, to] = action === 'move' ? [root, cold] : [cold, root];
  const src = path.join(from, id),
    dst = path.join(to, id);
  if (!ids(from).includes(id) || fs.existsSync(dst) || !fs.existsSync(path.join(src, 'manifest.json')))
    throw Error('Ontbrekend experiment of doel bestaat al');
  fs.mkdirSync(to, { recursive: true });
  if (fs.lstatSync(cold).isSymbolicLink()) throw Error('Archief mag geen symlink zijn');
  // Use the runner lock to also exclude a concurrent resume.
  const lock = path.join(src, 'pid');
  fs.writeFileSync(lock, String(process.pid), { flag: 'wx' });
  try {
    fs.renameSync(src, dst);
  } catch (e) {
    fs.unlinkSync(lock);
    throw e;
  }
  fs.unlinkSync(path.join(dst, 'pid'));
  return [{ id, archived: to === cold }];
}
if (require.main === module)
  console.table(archive(path.resolve(__dirname, '../../playtests/ai/nights'), process.argv.slice(2)));
module.exports = { archive };
