import test from 'node:test';
import assert from 'node:assert/strict';

const isi = new Map();
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: { getItem: k => isi.get(k) ?? null, setItem: (k, v) => isi.set(k, String(v)), removeItem: k => isi.delete(k) }
});
globalThis.addEventListener = () => {};
const { S, normal, save, load, bukaAkun, tutupAkun, hapusSemua, perluTanyaSalin } = await import('../docs/js/store.js');

const A = { uid: 'a1', nama: 'Ani', email: 'ani@example.com' };
const B = { uid: 'b2', nama: 'Budi', email: 'budi@example.com' };
const mulaiCoba = () => { isi.clear(); load(); S.user = { name: 'Tamu', role: 'guru' }; S.g.t = { dp: 'isian coba' }; save(); S.user = null; save(); };

test('normal mempertahankan uid akun, mode coba tanpa uid', () => {
  assert.equal(normal({ user: { name: 'x', role: 'guru', uid: 'a1' } }).user.uid, 'a1');
  assert.equal('uid' in normal({ user: { name: 'x', role: 'guru' } }).user, false);
});
test('isian mode coba hanya disalin bila diminta', () => {
  mulaiCoba();
  assert.equal(perluTanyaSalin('a1'), true);
  bukaAkun(A, 'guru', false);
  assert.deepEqual(S.g.t, {});
  mulaiCoba();
  bukaAkun(A, 'guru', true);
  assert.equal(S.g.t.dp, 'isian coba');
  assert.equal(perluTanyaSalin('a1'), false);
});
test('data dua akun tidak tercampur dan sesi bertahan setelah dimuat ulang', () => {
  mulaiCoba();
  bukaAkun(A, 'guru', false); S.g.t.dp = 'milik A'; save();
  tutupAkun();
  assert.equal(S.user, null);
  assert.equal(S.g.t.dp, 'isian coba');
  bukaAkun(B, 'peneliti', false);
  assert.deepEqual(S.g.t, {});
  tutupAkun();
  bukaAkun(A, 'guru', false);
  load();
  assert.equal(S.user.uid, 'a1');
  assert.equal(S.g.t.dp, 'milik A');
});
test('menghapus data akun tidak menyentuh akun lain atau mode coba', () => {
  mulaiCoba();
  bukaAkun(B, 'guru', false); S.g.t.dp = 'milik B'; save(); tutupAkun();
  bukaAkun(A, 'guru', false);
  tutupAkun(); // sesi bisa berakhir lebih dulu daripada penghapusan data
  hapusSemua('a1');
  assert.equal(isi.has('rpaced-v1:a1'), false);
  assert.equal(isi.has('rpaced-v1:b2'), true);
  assert.equal(S.user, null);
  assert.equal(S.g.t.dp, 'isian coba');
});
