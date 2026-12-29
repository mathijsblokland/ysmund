// Backups of the online database, and putting one back (supabase/BACKUP.md; .github/workflows/backup.yml and restore.yml).
//   node tools/database.mjs backup <file>                          makes a backup, encrypted
//   node tools/database.mjs check <file>                           puts it in an empty database inside this program and counts; nothing online changes
//   node tools/database.mjs restore <file> --fill --project test       puts back only what is missing online
//   node tools/database.mjs restore <file> --replace --project test    heroes and accounts as they were then; what is newer than the backup stays
// Needs in the environment: BACKUP_PASSWORD, and for backup and restore DATABASE (the address of the session pooler,
// as Supabase shows it) and DATABASE_PASSWORD. Never type those behind the command: they would stay in your history.
// Only the rows are in it: the tables themselves are made by supabase/migrations.
import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync, gzipSync } from 'node:zlib';

const root = dirname(dirname(fileURLToPath(import.meta.url))), PAGE = 200;
// Every table, in the order in which they go back. key: what makes a row the same row. when: which rows may go back (x: the
// row in the backup). keep: a row that is online stays as it is, also with --replace. empty: only into an empty table, as
// these numbers were cut loose from the player and could count twice, or belong to someone who switched the counting off.
const LIVES = 'exists (select 1 from auth.users u where u.id = x.user_id)';
export const TABLES = [
  { name: 'private.removed', key: 'user_id', keep: true },
  { name: 'auth.users', key: 'id', keep: true, when: 'not exists (select 1 from private.removed r where r.user_id = x.id)' },
  { name: 'auth.identities', key: 'id', keep: true, when: LIVES },
  { name: 'public.profiles', key: 'user_id', when: LIVES },
  { name: 'private.admins', key: 'user_id', keep: true, when: LIVES },
  { name: 'public.heroes', key: 'user_id, id', when: 'exists (select 1 from public.profiles p where p.user_id = x.user_id)' },
  { name: 'public.hero_backups', key: 'id', keep: true, when: 'exists (select 1 from public.heroes h where h.user_id = x.user_id and h.id = x.hero_id and h.deleted_at is null)' },
  { name: 'private.days', key: 'day', keep: true },
  { name: 'private.guests', key: 'id', empty: true },
  { name: 'private.leftovers', key: 'id', empty: true }
];
const OURS = t => !t.startsWith('auth.');
const COLUMNS = `select a.attname as name, format_type(a.atttypid, a.atttypmod) as type, a.attgenerated <> '' as made from pg_attribute a where a.attrelid = to_regclass($1) and a.attnum > 0 and not a.attisdropped order by a.attnum`;
const columns = async (db, t) => (await db.query(COLUMNS, [t])).rows, q = c => '"' + c.replace(/"/g, '""') + '"';
const count = async (db, t) => Number((await db.query(`select count(*) n from ${t}`)).rows[0].n);
// Our tables in the database that this file does not know: then a backup would silently miss something.
export const unknown = async db => (await db.query(`select n.nspname || '.' || c.relname as t from pg_class c join pg_namespace n on n.oid = c.relnamespace where c.relkind in ('r', 'p') and n.nspname in ('public', 'private') order by 1`)).rows.map(r => r.t).filter(t => !TABLES.some(x => x.name === t));

// ---------- the file: compressed and encrypted (AES-256-GCM, so a damaged file or a wrong password is noticed) ----------
const MAGIC = Buffer.from('YSMUND1\n'), lock = (word, salt) => { if (String(word || '').length < 20) throw new Error('BACKUP_PASSWORD is missing or shorter than 20 characters.'); return scryptSync(word, salt, 32, { N: 32768, r: 8, p: 1, maxmem: 1 << 27 }); };
export function pack(text, word) { const salt = randomBytes(16), iv = randomBytes(12), c = createCipheriv('aes-256-gcm', lock(word, salt), iv), body = Buffer.concat([c.update(gzipSync(text)), c.final()]); return Buffer.concat([MAGIC, salt, iv, c.getAuthTag(), body]); }
export function unpack(file, word) {
  if (!file.subarray(0, 8).equals(MAGIC)) throw new Error('This is not a backup of Ysmund.');
  const d = createDecipheriv('aes-256-gcm', lock(word, file.subarray(8, 24)), file.subarray(24, 36)); d.setAuthTag(file.subarray(36, 52)); let body;
  try { body = Buffer.concat([d.update(file.subarray(52)), d.final()]); } catch (e) { throw new Error('The backup does not open: a wrong BACKUP_PASSWORD, or the file is damaged.'); }
  return gunzipSync(body);
}

// ---------- making one ----------
// One line of JSON per table, followed by its rows as Postgres writes them: numbers and times stay exactly as they were.
export async function backup(db, at = new Date()) {
  const more = await unknown(db); if (more.length) throw new Error(`Tables that tools/database.mjs does not know: ${more.join(', ')}. Add them to TABLES.`);
  const parts = []; await db.query('begin isolation level repeatable read read only');   // one moment for all tables
  try {
    parts.push(JSON.stringify({ game: 'ysmund', format: 1, at: at.toISOString() }));
    for (const t of TABLES) {
      const cols = (await columns(db, t.name)).filter(c => !c.made); if (!cols.length) throw new Error(`${t.name} is not in this database. Run: npx supabase db push --remote`);
      const lines = []; await db.query(`declare rows_ no scroll cursor for select to_jsonb(x)::text j from (select ${cols.map(c => q(c.name)).join(', ')} from ${t.name}) x`);
      for (;;) { const { rows } = await db.query(`fetch ${PAGE} from rows_`); for (const r of rows) lines.push(r.j); if (rows.length < PAGE) break; }
      await db.query('close rows_'); parts.push(JSON.stringify({ table: t.name, columns: cols.map(({ name, type }) => ({ name, type })), rows: lines.length }), ...lines);
    }
    await db.query('commit');
  } catch (e) { await db.query('rollback').catch(() => {}); throw e; }
  parts.push(JSON.stringify({ end: true })); return Buffer.from(parts.join('\n') + '\n');
}
export function open(text) {
  const tables = []; let from = 0, head = null, end = false;
  const line = () => { const to = text.indexOf(10, from); if (to < 0) return null; const l = text.toString('utf8', from, to); from = to + 1; return l; };
  head = JSON.parse(line() || '{}'); if (head.game !== 'ysmund' || head.format !== 1) throw new Error('This backup was made by another version of tools/database.mjs.');
  for (let l; (l = line()) != null;) { const t = JSON.parse(l), rows = []; if (t.end) { end = true; break; } for (let i = 0; i < t.rows; i++) { const r = line(); if (r == null) throw new Error('The backup stops halfway.'); rows.push(r); } tables.push({ name: t.table, columns: t.columns, rows }); }
  if (!end) throw new Error('The backup stops halfway.'); return { at: head.at, tables };
}

// ---------- putting one back ----------
// All or nothing: with any mistake the database stays as it was. Answers per table: in the backup, before and after.
export async function restore(db, saved, { replace = false } = {}) {
  const left = saved.tables.filter(s => !TABLES.some(t => t.name === s.name)); if (left.length) throw new Error(`The backup has tables that this version does not know: ${left.map(t => t.name).join(', ')}`);
  const report = []; await db.query('begin');
  try {
    await db.query(`set local session_replication_role = replica`);   // no triggers: nothing is counted twice and every hero keeps its place
    for (const t of TABLES) {
      const s = saved.tables.find(x => x.name === t.name), now = await columns(db, t.name); if (!now.length) throw new Error(`${t.name} is not in this database. Run first: npx supabase db push --remote`);
      const before = await count(db, t.name); if (!s) { report.push({ table: t.name, backup: 0, before, after: before }); continue; }
      const gone = s.columns.filter(c => !now.some(n => n.name === c.name && !n.made)).map(c => c.name); if (gone.length && OURS(t.name)) throw new Error(`${t.name} has no ${gone.join(', ')}. The database is older than the backup. Run first: npx supabase db push --remote`);
      if (t.empty && before) { report.push({ table: t.name, backup: s.rows.length, before, after: before, skipped: true }); continue; }
      const cols = s.columns.map(c => c.name).filter(c => !gone.includes(c)), keys = t.key.split(', '), rest = cols.filter(c => !keys.includes(c));
      const same = replace && !t.keep ? `on conflict (${t.key}) do update set ${rest.map(c => `${q(c)} = excluded.${q(c)}`).join(', ')}` : 'on conflict do nothing';
      for (let i = 0; i < s.rows.length; i += PAGE)
        await db.query(`insert into ${t.name} (${cols.map(q).join(', ')}) overriding system value select ${cols.map(c => 'x.' + q(c)).join(', ')} from jsonb_populate_recordset(null::${t.name}, $1::jsonb) x ${t.when ? 'where ' + t.when : ''} ${same}`, ['[' + s.rows.slice(i, i + PAGE).join(',') + ']']);
      report.push({ table: t.name, backup: s.rows.length, before, after: await count(db, t.name) });
    }
    await db.query(`select setval(pg_get_serial_sequence('public.hero_backups', 'id'), greatest((select coalesce(max(id), 0) from public.hero_backups), nextval(pg_get_serial_sequence('public.hero_backups', 'id'))))`);
    await db.query('commit');
  } catch (e) { await db.query('rollback').catch(() => {}); throw e; }
  return report;
}
// Puts the backup in an empty Postgres inside this program: the real tables (supabase/migrations), and the few of Supabase itself.
export async function check(saved, dir = join(root, 'supabase', 'migrations')) {
  const { PGlite } = await import('@electric-sql/pglite'), db = new PGlite();
  try {
    await db.exec(`create role anon; create role authenticated; create role service_role; create schema auth; create function auth.uid() returns uuid language sql stable as $$ select null::uuid $$;`);
    for (const s of saved.tables.filter(s => !OURS(s.name))) await db.exec(`create table ${s.name} (${s.columns.map(c => `${q(c.name)} ${c.type}${c.name === 'id' ? ' primary key' : ''}`).join(', ')})`);
    for (const f of readdirSync(dir).filter(f => f.endsWith('.sql')).sort()) await db.exec(readFileSync(join(dir, f), 'utf8'));
    const report = await restore(db, saved); const bad = report.filter(r => r.after !== r.backup); if (bad.length) throw new Error('Not everything came back: ' + bad.map(r => `${r.table} ${r.after} of ${r.backup}`).join(', '));
    // Links between tables were not looked at while putting back; look now.
    for (const t of ['public.profiles', 'private.admins']) if (Number((await db.query(`select count(*) n from ${t} x where not ${LIVES}`)).rows[0].n)) throw new Error(`${t} has rows without an account.`);
    return report;
  } finally { await db.close(); }
}

// ---------- the command ----------
export function address(text, password) {
  const m = String(text || '').trim().match(/^postgres(?:ql)?:\/\/([^:/@]+)(?::.*)?@([^:/@]+):(\d+)\/([\w-]+)/); if (!m) throw new Error('DATABASE is not an address like postgresql://postgres.abc:[YOUR-PASSWORD]@aws-0-eu-central-1.pooler.supabase.com:5432/postgres');
  if (!password) throw new Error('DATABASE_PASSWORD is missing.');
  return { user: m[1], host: m[2], port: Number(m[3]), database: m[4], password, ssl: { ca: readFileSync(join(root, 'supabase', 'ca.crt'), 'utf8') }, connectionTimeoutMillis: 20000, application_name: 'ysmund-backup' };
}
async function connect() { const { default: pg } = await import('pg'), db = new pg.Client(address(process.env.DATABASE, process.env.DATABASE_PASSWORD)); await db.connect(); return db; }
const NAMES = { 'auth.users': 'Accounts', 'auth.identities': 'Inlogmanieren', 'public.profiles': 'Profielen', 'private.admins': 'Beheerders', 'public.heroes': 'Helden', 'public.hero_backups': 'Eerdere saves', 'private.days': 'Dagcijfers', 'private.guests': 'Helden zonder account', 'private.leftovers': 'Losgemaakte cijfers', 'private.removed': 'Verwijderde accounts' };
const tell = (report, short) => { for (const r of report) console.log(`${NAMES[r.table].padEnd(24)}${String(r.backup).padStart(8)} in de backup${short ? '' : `   ${String(r.before).padStart(8)} → ${r.after}${r.skipped ? '   overgeslagen: daar staan al cijfers' : ''}`}`); };
async function main([what, file, ...opts]) {
  const word = process.env.BACKUP_PASSWORD, get = () => open(unpack(readFileSync(file), word));
  if (what === 'backup' && file) {
    lock(word, randomBytes(16)); const db = await connect(); let text; try { text = await backup(db); } finally { await db.end(); }
    const out = pack(text, word); writeFileSync(file, out); console.log(`✓ Backup gemaakt: ${(out.length / 1e6).toFixed(2)} MB`);
  } else if (what === 'check' && file) { const saved = get(), r = await check(saved); console.log(`Backup van ${saved.at}`); tell(r, true); console.log('✓ De backup opent, en alles kwam terug in een lege database.'); }
  else if (what === 'restore' && file && opts.includes('--fill') !== opts.includes('--replace')) {
    const project = opts[opts.indexOf('--project') + 1]; if (!opts.includes('--project') || !project || project.startsWith('--')) throw new Error('Say which project: --project test');
    const saved = get(); await check(saved); const db = await connect(); let r; try { r = await restore(db, saved, { replace: opts.includes('--replace') }); } finally { await db.end(); }
    console.log(`Backup van ${saved.at}, teruggezet in ${project}`); tell(r); console.log('✓ Klaar.');
  } else { console.error('Usage: node tools/database.mjs backup <file> | check <file> | restore <file> --fill|--replace --project <name>   (supabase/BACKUP.md)'); process.exit(1); }
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv.slice(2)).catch(e => { console.error('✗ ' + e.message); process.exit(1); });
