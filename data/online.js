// Where accounts and the online copy of heroes live (supabase/README.md). Leave url and key empty and the game shows
// nothing about accounts. These two may be public: what a player can see or do is decided in the database.
// NEVER put a secret key (sb_secret_...), a database password or a mail key here.
window.ONLINE = {
  test: { url: 'https://pgjqlsbpfcqeizhglivq.supabase.co', key: 'sb_publishable_VgcIkpnx2EYgROnoBdDuiA_RsWEeCIj' },   // project ysmund-test: the test version, the app for now, and the game on your own computer
  live: { url: '', key: '' }    // project ysmund-live: the release (tools/build.mjs decides)
};
