// Where accounts and the online copy of heroes live (supabase/README.md). Leave url and key empty and the game shows
// nothing about accounts. These two may be public: what a player can see or do is decided in the database.
// NEVER put a secret key (sb_secret_...), a database password or a mail key here.
window.ONLINE = {
  // check and human: Cloudflare Turnstile, so that robots cannot ask for sign-in codes. human is the site key, which may be public
  // too; empty: no check. NEVER put the secret key of Turnstile here: that one only goes into Supabase.
  test: { url: 'https://pgjqlsbpfcqeizhglivq.supabase.co', key: 'sb_publishable_VgcIkpnx2EYgROnoBdDuiA_RsWEeCIj', check: 'https://test.ysmund.app/check', human: '0x4AAAAAAHKDOTvYorLeUwj9' },   // project ysmund-test: the test version, the app for now, and the game on your own computer
  live: { url: '', key: '', check: 'https://play.ysmund.app/check', human: '' }    // project ysmund-live: the release (tools/build.mjs decides)
};
