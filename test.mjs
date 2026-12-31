// 가짜 데이터만 사용. GitHub 안에서 띄운 로컬 Supabase에만 접속해요.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const URL_ = process.env.API_URL, KEY = process.env.ANON_KEY;
if (!/^http:\/\/(127\.0\.0\.1|localhost)/.test(URL_ || '')) throw new Error('local Supabase only');
const C = execFileSync('docker', ['ps', '-qf', 'name=supabase_db']).toString().trim().split('\n')[0];
const psql = (sql, ...a) => execFileSync('docker', ['exec', '-i', C, 'psql', '-U', 'postgres', '-d', 'postgres', '-qAt', '-v', 'ON_ERROR_STOP=1', ...a], { input: sql }).toString().trim();
const file = f => readFileSync(f, 'utf8');
let failed = 0;
const check = (name, ok) => { console.log((ok ? 'PASS ' : 'FAIL ') + name); if (!ok) failed++; };

async function call(path, { token, method = 'GET', body, prefer } = {}) {
  const r = await fetch(URL_ + path, { method, headers: { apikey: KEY, Authorization: 'Bearer ' + (token || KEY), 'Content-Type': 'application/json', ...(prefer ? { Prefer: prefer } : {}) }, body: body && JSON.stringify(body) });
  const t = await r.text();
  return { ok: r.ok, status: r.status, json: t ? JSON.parse(t) : null };
}
async function user(n) {
  const r = await call('/auth/v1/signup', { method: 'POST', body: { email: n + '@test.local', password: 'fake-password-123' } });
  if (!r.ok) throw new Error('signup ' + r.status);
  return { token: r.json.access_token, id: r.json.user.id };
}
// 앱(live.js)과 같은 방식으로 저장
const photo = (u, id) => call('/rest/v1/photos?on_conflict=id', { token: u.token, method: 'POST', prefer: 'resolution=ignore-duplicates,return=minimal', body: { id, data: 'data:fake,' + id } });
const item = (u, id, o) => call('/rest/v1/items?on_conflict=id', { token: u.token, method: 'POST', prefer: 'resolution=merge-duplicates,return=minimal', body: { id, kind: o.kind || 'arc', owner: o.owner || u.id, shared: !!o.shared, private: !!o.private, data: o.data, deleted: !!o.deleted } });
const sees = async (u, id) => { const r = await call('/rest/v1/photos?select=id&id=eq.' + id, { token: u && u.token }); return r.ok && r.json.length === 1; };

psql(file('schema.sql'));
psql("notify pgrst, 'reload schema'");
await new Promise(r => setTimeout(r, 3000));
const [A, B, C3, D] = [await user('a'), await user('b'), await user('c'), await user('d')];
for (const u of [A, B, C3]) check('join', (await call('/rest/v1/rpc/join_group', { token: u.token, method: 'POST', body: { invite: 'test-invite' } })).ok);

for (const id of ['ph_priv', 'ph_pub', 'ph_alb']) check('upload ' + id, (await photo(A, id)).ok);
check('save private', (await item(A, 'i1', { private: true, data: { src: 'ph:ph_priv' } })).ok);
check('save public', (await item(A, 'i2', { data: { src: 'ph:ph_pub' } })).ok);
check('save album', (await item(A, 'i3', { data: { pics: ['ph:ph_alb'] } })).ok);
check('before fix: friend can read private photo (the gap)', await sees(B, 'ph_priv'));

psql(file('apply_1a.sql'));
psql(file('apply_1a.sql'));
psql("notify pgrst, 'reload schema'");
await new Promise(r => setTimeout(r, 3000));

check('owner reads private', await sees(A, 'ph_priv'));
check('friend cannot read private', !(await sees(B, 'ph_priv')));
check('friend reads public', await sees(B, 'ph_pub'));
check('friend reads album', await sees(B, 'ph_alb'));
check('outsider reads nothing', !(await sees(D, 'ph_pub')));
check('logged out reads nothing', !(await sees(null, 'ph_pub')));

await item(B, 'x1', { private: true, data: { src: 'ph:ph_priv' } });
check('trick: own record pointing at private photo', !(await sees(B, 'ph_priv')));
await item(B, 'x2', { kind: 'ev', shared: true, data: { src: 'ph:ph_priv' } });
check('trick: shared record pointing at private photo', !(await sees(B, 'ph_priv')) && !(await sees(C3, 'ph_priv')));

check('friend adds photo to shared event', (await item(A, 'e1', { kind: 'ev', shared: true, data: {} })).ok && (await photo(B, 'ph_ev')).ok && (await item(B, 'e1', { kind: 'ev', shared: true, owner: A.id, data: { src: 'ph:ph_ev' } })).ok);
check('others read shared event photo', (await sees(A, 'ph_ev')) && (await sees(C3, 'ph_ev')));

check('uploading the same picture again works', (await photo(B, 'ph_priv')).ok && (await photo(A, 'ph_pub')).ok);
await photo(B, 'ph_mine'); await item(B, 'b1', { private: true, data: { src: 'ph:ph_mine' } });
check('own private photo stays mine', (await sees(B, 'ph_mine')) && !(await sees(C3, 'ph_mine')) && !(await sees(A, 'ph_mine')));

await item(A, 'i2', { private: true, data: { src: 'ph:ph_pub' } });
check('public -> private hides photo', !(await sees(C3, 'ph_pub')));
await item(A, 'i2', { data: { src: 'ph:ph_pub' } });
check('private -> public shows photo', await sees(C3, 'ph_pub'));

// 백업 -> 비우기 -> 복원 (가짜 데이터)
const sum = () => psql("select md5(concat((select json_agg(t order by uid) from members t)::text,(select json_agg(t order by id) from items t)::text,(select json_agg(t order by id) from photos t)::text))");
const before = sum();
execFileSync('docker', ['exec', '-i', C, 'sh', '-c', 'cat > /tmp/backup.json'], { input: psql(file('backup.sql')) });
let refused = false;
try { psql(file('restore.sql'), '-v', 'file=/tmp/backup.json'); } catch { refused = true; }
check('restore refuses when data exists', refused && sum() === before);
psql('truncate items, photos, members, settings');
psql(file('restore.sql'), '-v', 'file=/tmp/backup.json');
check('restored data identical', sum() === before);
check('permissions after restore', (await sees(B, 'ph_pub')) && !(await sees(B, 'ph_priv')));

psql(file('fallback.sql'));
check('fallback: owner only', (await sees(A, 'ph_priv')) && !(await sees(B, 'ph_priv')) && !(await sees(B, 'ph_pub')));

console.log(failed ? failed + ' FAILED' : 'ALL PASSED');
process.exit(failed ? 1 : 0);
