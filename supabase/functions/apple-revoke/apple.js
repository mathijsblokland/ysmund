// Tells Apple that a player deleted the account, so that Ysmund disappears from the apps that use their Apple Account.
// Apple wants this from every app with "Sign in with Apple". The game asks the player to confirm with Apple once more and
// sends the code of that moment (js/online.js), so we never keep a key to somebody's Apple Account.
// keys: { team, key, secret (the text of the .p8 file), app (the bundle ID) }. No Deno in here: tests/apple.test.js runs it.
const b64 = x => btoa(typeof x === 'string' ? x : String.fromCharCode(...new Uint8Array(x))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export async function clientSecret({ team, key, secret, app }, now = Date.now()) {
  const der = Uint8Array.from(atob(secret.replace(/-----[A-Z ]+-----|\\n|\s/g, '')), c => c.charCodeAt(0));
  const signer = await crypto.subtle.importKey('pkcs8', der, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']), iat = Math.floor(now / 1000);
  const text = b64(JSON.stringify({ alg: 'ES256', kid: key })) + '.' + b64(JSON.stringify({ iss: team, iat, exp: iat + 300, aud: 'https://appleid.apple.com', sub: app }));
  return text + '.' + b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, signer, new TextEncoder().encode(text)));
}
export async function revoke(code, keys, send = fetch) {
  const client_secret = await clientSecret(keys), post = async (path, more) => {
    const r = await send('https://appleid.apple.com/auth/' + path, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ client_id: keys.app, client_secret, ...more }).toString() });
    if (!r.ok) throw new Error(`apple ${path} ${r.status} ${((await r.json().catch(() => ({}))) || {}).error || ''}`.trim()); return r;
  };
  const { refresh_token } = await (await post('token', { grant_type: 'authorization_code', code })).json(); if (!refresh_token) throw new Error('apple token: no refresh_token');
  await post('revoke', { token: refresh_token, token_type_hint: 'refresh_token' });
}
