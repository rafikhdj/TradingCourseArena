// Read-only verification after applying the SQL migration.
// node --env-file=.env.local scripts/verify-brainteaser-content.cjs --expect-updated
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
(async () => {
  const config = JSON.parse(fs.readFileSync(path.join(root, 'app.json'), 'utf8')).expo.extra;
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL || config.supabaseUrl;
  const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || config.supabaseAnonKey;
  if (!url || !key) throw Error('Configure EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY.');
  const response = await fetch(url + '/rest/v1/questions?topic=eq.brainteaser&select=*&order=id.asc', {
    headers: { apikey: key, Authorization: 'Bearer ' + key, Prefer: 'count=exact' }, signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw Error('Supabase read failed (HTTP ' + response.status + ').');
  const questions = await response.json();
  const patches = JSON.parse(fs.readFileSync(path.join(root, 'artifacts/brainteasers/approved-content-20261212.json'), 'utf8'));
  const equal = (q, target) => q && Object.keys(target).every(k => JSON.stringify(q[k]) === JSON.stringify(target[k]));
  const updated = patches.filter(p => equal(questions.find(q => q.id === p.id), p.after));
  const unchanged = patches.filter(p => equal(questions.find(q => q.id === p.id), p.before));
  const mismatches = patches.filter(p => !equal(questions.find(q => q.id === p.id), p.after) && !equal(questions.find(q => q.id === p.id), p.before));
  console.log(JSON.stringify({ expected: patches.length, updated: updated.length, unchanged: unchanged.length,
    conflicts: mismatches.map(p => p.id), awaitingCompletion: questions.filter(q => q.theme === 'audit:incomplete').length }, null, 2));
  if (process.argv.includes('--expect-updated') && updated.length !== patches.length) process.exitCode = 1;
})().catch(error => { console.error(error.message); process.exitCode = 1; });
