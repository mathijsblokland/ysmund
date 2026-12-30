// De enige plek die ElevenLabs aanroept. Elke aanroep kost credits, dus: altijd een vaste lengte (40 credits per seconde),
// één tegelijk, nooit vanzelf, en nooit over je daglimiet of je tegoed heen.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { MAX, WERK, bewaarKosten, kosten } from './bron.mjs';

const API = process.env.YSMUND_ELEVEN || 'https://api.elevenlabs.io', SLEUTEL = join(WERK, 'sleutel'), MODEL = 'eleven_text_to_sound_v3';
export const PER_SECONDE = 40;
export const prijs = (sec) => Math.ceil(sec * PER_SECONDE - 1e-6);
const sleutel = () => process.env.ELEVENLABS_API_KEY || (existsSync(SLEUTEL) ? readFileSync(SLEUTEL, 'utf8').trim() : '');
const vandaag = () => new Date().toLocaleDateString('sv');
let bezig = false, stand = null, gezien = 0;

function uitleg(code, tekst) {
  let d = {}; try { d = JSON.parse(tekst).detail || {}; } catch {} const soort = d.status || d.code || '';
  if (/quota|credit/.test(soort) || code === 402) return 'Je tegoed bij ElevenLabs is op, of je plan staat dit niet toe.';
  if (/missing_permissions/.test(soort)) return 'Deze sleutel mag geen geluidseffecten maken. Zet bij ElevenLabs het recht Sound Effects aan.';
  if (code === 401) return 'ElevenLabs herkent de sleutel niet.';
  if (code === 429) return 'ElevenLabs is druk. Wacht even en probeer het opnieuw.';
  return `ElevenLabs gaf fout ${code}. ${typeof d.message === 'string' ? d.message.slice(0, 200) : ''}`;
}
// Tegoed en plan. Een sleutel zonder het recht "User" mag dit niet lezen; dan telt alleen onze eigen daglimiet.
async function account(vers) {
  if (!sleutel()) return null; if (!vers && stand && Date.now() - gezien < 60000) return stand;
  const r = await fetch(`${API}/v1/user/subscription`, { headers: { 'xi-api-key': sleutel() }, signal: AbortSignal.timeout(15000) }); const t = await r.text(); gezien = Date.now();
  if (!r.ok) { if (r.status === 401 && !/missing_permissions/.test(t)) throw new Error(uitleg(401, t)); return (stand = { plan: '', over: null }); }
  const d = JSON.parse(t); return (stand = { plan: d.tier || '', over: Math.max(0, d.character_limit - d.character_count), totaal: d.character_limit, nieuw: d.next_character_count_reset_unix || null });
}
export async function overzicht() {
  const k = kosten(); let a = null, fout = ''; try { a = await account(); } catch (e) { fout = e.name === 'TimeoutError' || e.message === 'fetch failed' ? 'ElevenLabs is niet bereikbaar.' : e.message; }
  return { sleutel: !!sleutel(), account: a, fout, vandaag: k.dag[vandaag()] || 0, limiet: k.limiet, bezig };
}
export async function zetSleutel(s) {
  stand = null; if (!s) { rmSync(SLEUTEL, { force: true }); return; }
  if (!/^[\w-]{20,200}$/.test(s)) throw new Error('Dit lijkt geen sleutel van ElevenLabs.');
  mkdirSync(WERK, { recursive: true }); writeFileSync(SLEUTEL, s, { mode: 0o600 });
  try { await account(true); } catch (e) { rmSync(SLEUTEL, { force: true }); throw e; }
}
export function zetLimiet(n) { n = Math.floor(+n); if (!(n >= 0 && n <= 1e6)) throw new Error('Geef een getal van 0 of hoger.'); bewaarKosten({ ...kosten(), limiet: n }); }
export async function maak({ tekst, sec, rond, trouw }) {
  tekst = String(tekst || '').trim(); sec = Math.round(+sec * 10) / 10;
  if (tekst.length < 3) throw new Error('Schrijf eerst een opdracht.'); if (tekst.length > MAX) throw new Error(`De opdracht is ${tekst.length} tekens lang; ElevenLabs neemt er hoogstens ${MAX} aan. Maak hem korter.`);
  if (!(sec >= 0.5 && sec <= 30)) throw new Error('De lengte moet tussen 0,5 en 30 seconden liggen.');
  if (!sleutel()) throw new Error('Vul eerst je sleutel van ElevenLabs in.'); if (bezig) throw new Error('Er wordt al een geluid gemaakt.');
  bezig = true;
  try {
    const kost = prijs(sec), k = kosten(), op = k.dag[vandaag()] || 0; if (op + kost > k.limiet) throw new Error(`Dit gaat over je daglimiet: ${op} van ${k.limiet} credits gebruikt, dit kost er ${kost}.`);
    const a = await account(true).catch((e) => { if (/herkent/.test(e.message)) throw e; return null; }); if (a && a.over !== null && a.over < kost) throw new Error(`Je hebt nog ${a.over} credits, en dit kost er ${kost}.`);
    let r; try { r = await fetch(`${API}/v1/sound-generation?output_format=mp3_44100_128`, { method: 'POST', signal: AbortSignal.timeout(120000), headers: { 'xi-api-key': sleutel(), 'Content-Type': 'application/json' }, body: JSON.stringify({ text: tekst, duration_seconds: sec, loop: !!rond, prompt_influence: Math.min(1, Math.max(0, Number.isFinite(+trouw) ? +trouw : 0.4)), model_id: MODEL }) }); }
    catch (e) { if (e.name === 'TimeoutError') tel(kost); throw new Error(e.name === 'TimeoutError' ? 'ElevenLabs gaf geen antwoord. Kijk op hun site of het toch credits kostte; ik tel ze voor de zekerheid mee.' : 'ElevenLabs is niet bereikbaar. Er zijn geen credits gebruikt.'); }
    if (!r.ok) throw new Error(uitleg(r.status, await r.text()));
    const echt = Number(r.headers.get('character-cost')) || kost; tel(echt); const geluid = Buffer.from(await r.arrayBuffer()); if (geluid.length < 500) throw new Error('ElevenLabs gaf een leeg geluid terug.');
    stand = null; return { geluid, kost: echt, plan: (a && a.plan) || '' };
  } finally { bezig = false; }
}
function tel(n) { const k = kosten(); k.dag[vandaag()] = (k.dag[vandaag()] || 0) + n; bewaarKosten(k); }
