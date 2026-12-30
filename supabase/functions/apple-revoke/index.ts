// The address of apple.js on Supabase. Only for who is signed in (verify_jwt). How to set it up: supabase/README.md.
import { revoke } from './apple.js';

const headers = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type', 'Content-Type': 'application/json' };
const env = (name: string) => Deno.env.get(name) || '';

Deno.serve(async (request: Request) => {
  if (request.method === 'OPTIONS') return new Response('{}', { headers });
  try {
    const { code } = await request.json(); if (typeof code !== 'string' || !code || code.length > 2000) return new Response('{"error":"code"}', { status: 400, headers });
    await revoke(code, { team: env('APPLE_TEAM_ID'), key: env('APPLE_KEY_ID'), secret: env('APPLE_PRIVATE_KEY'), app: env('APPLE_APP_ID') || 'app.ysmund.beacon' });
    return new Response('{"revoked":true}', { headers });
  } catch (e) {
    console.error(String((e as Error).message));   // what Apple said; never the code or the key
    return new Response('{"error":"apple"}', { status: 502, headers });
  }
});
