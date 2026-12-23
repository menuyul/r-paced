/* Uji firestore.rules pada emulator (tanpa paket tambahan). Perlu Java.
   npx firebase-tools emulators:exec --only firestore --project demo-rpaced "node tests/aturan.emulator.mjs" */
import assert from 'node:assert/strict';

const ASAL = `http://${process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080'}`;
const DB = 'projects/demo-rpaced/databases/(default)';
const b = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const token = (uid, email, provider, terverifikasi = true) => `${b({ alg: 'none', typ: 'JWT' })}.${b({
  sub: uid, user_id: uid, aud: 'demo-rpaced', iss: 'https://securetoken.google.com/demo-rpaced', iat: 0, exp: 9999999999,
  email, email_verified: terverifikasi, firebase: { sign_in_provider: provider }
})}.`;

const nilai = v => typeof v === 'boolean' ? { booleanValue: v } : v instanceof Date ? { timestampValue: v.toISOString() } : { stringValue: v };
const fields = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, nilai(v)]));
const req = async (siapa, method, url, body) => (await fetch(`${ASAL}/v1/${url}`, {
  method, headers: siapa ? { authorization: `Bearer ${siapa}` } : {}, body: body && JSON.stringify(body)
})).status;

/* tulis(siapa, jalur, data, kolomWaktu): kolomWaktu diisi waktu server, seperti serverTimestamp(). */
const tulis = (siapa, jalur, data, waktu) => req(siapa, 'POST', `${DB}/documents:commit`, { writes: [{
  update: { name: `${DB}/documents/${jalur}`, fields: fields(data) },
  updateMask: { fieldPaths: Object.keys(data) },
  ...(waktu && { updateTransforms: [{ fieldPath: waktu, setToServerValue: 'REQUEST_TIME' }] })
}] });
const baca = (siapa, jalur) => req(siapa, 'GET', `${DB}/documents/${jalur}`);
const hapus = (siapa, jalur) => req(siapa, 'DELETE', `${DB}/documents/${jalur}`);

const admin = token('adm', 'admin@r-paced.test', 'password');
const mesin = token('msn', 'mesin@r-paced.test', 'password');
const tamu = token('g1', 'tamu@gmail.com', 'google.com');
const ani = token('g2', 'ani@gmail.com', 'google.com');
const uny = token('g3', 'budi@uny.ac.id', 'google.com');
const belumVerifikasi = token('g4', 'ani@gmail.com', 'google.com', false);
const sandiAni = token('p1', 'ani@gmail.com', 'password');

const boleh = async (p, s) => assert.equal(await p, 200, `harus boleh: ${s}`);
const tolak = async (p, s) => assert.equal(await p, 403, `harus ditolak: ${s}`);
const profil = email => ({ nama: 'Uji', email, peran: 'guru' });
const undang = (s, alamat, aktif = true) => tulis(s, `undangan/${alamat}`, { aktif, catatan: '', dibuatOleh: s === mesin ? 'msn' : 'adm' }, 'dibuatPada');

await fetch(`${ASAL}/emulator/v1/${DB}/documents`, { method: 'DELETE' });
await boleh(tulis('owner', 'staf/adm', { jenis: 'admin', nama: 'Admin', aktif: true }), 'admin pertama lewat console');
await boleh(tulis('owner', 'staf/msn', { jenis: 'mesin', nama: 'Mesin', aktif: true }), 'akun mesin');

await tolak(baca(null, 'undangan/ani@gmail.com'), 'tanpa login membaca undangan');
await tolak(tulis(tamu, 'pengguna/g1', profil('tamu@gmail.com'), 'terakhir'), 'Google tanpa undangan');
await tolak(undang(tamu, 'tamu@gmail.com'), 'pengguna mengundang diri sendiri');
await boleh(undang(admin, 'ani@gmail.com'), 'admin mengundang');
await boleh(tulis(ani, 'pengguna/g2', profil('ani@gmail.com'), 'terakhir'), 'pengguna diundang');
await tolak(tulis(belumVerifikasi, 'pengguna/g4', profil('ani@gmail.com'), 'terakhir'), 'email belum terverifikasi');
await tolak(tulis(sandiAni, 'pengguna/p1', profil('ani@gmail.com'), 'terakhir'), 'kata sandi memakai email yang diundang');
await tolak(tulis(sandiAni, 'staf/p1', { jenis: 'admin', nama: 'x', aktif: true }), 'kata sandi tanpa dokumen staf');
await tolak(baca(ani, 'undangan/lain@gmail.com'), 'membaca undangan orang lain');

await boleh(tulis(admin, 'domain/uny.ac.id', { dibuatOleh: 'adm' }, 'dibuatPada'), 'admin membuka domain');
await tolak(tulis(admin, 'domain/gmail.com', { dibuatOleh: 'adm' }, 'dibuatPada'), 'domain email umum');
await boleh(tulis(uny, 'pengguna/g3', profil('budi@uny.ac.id'), 'terakhir'), 'lewat domain');
await boleh(undang(admin, 'budi@uny.ac.id', false), 'mencabut pengguna domain');
await tolak(tulis(uny, 'pengguna/g3', profil('budi@uny.ac.id'), 'terakhir'), 'dicabut walau domain diizinkan');

await boleh(tulis(admin, 'undangan/ani@gmail.com', { aktif: false, diubahOleh: 'adm' }, 'diubahPada'), 'cabut undangan');
await tolak(tulis(ani, 'pengguna/g2', profil('ani@gmail.com'), 'terakhir'), 'setelah dicabut');

await boleh(undang(mesin, 'baru@gmail.com'), 'mesin mengundang');
await boleh(baca(mesin, 'pengguna/g2'), 'mesin membaca pengguna');
await tolak(tulis(mesin, 'staf/x', { jenis: 'admin', nama: 'x', aktif: true }), 'mesin membuat admin');
await tolak(tulis(mesin, 'domain/contoh.ac.id', { dibuatOleh: 'msn' }, 'dibuatPada'), 'mesin membuka domain');
await tolak(hapus(mesin, 'undangan/baru@gmail.com'), 'mesin menghapus undangan');

await tolak(tulis(admin, 'staf/adm', { aktif: false }), 'admin menonaktifkan diri');
await tolak(hapus(admin, 'staf/adm'), 'admin menghapus diri');
await boleh(tulis(admin, 'staf/msn', { aktif: false }), 'admin menonaktifkan mesin');
await tolak(undang(mesin, 'lagi@gmail.com'), 'mesin nonaktif');

/* ---------- sumbangan isian dan laporan bersama ---------- */
const nilai2 = v => Array.isArray(v) ? { arrayValue: { values: v.map(nilai2) } }
  : typeof v === 'number' ? { integerValue: String(v) }
  : v && typeof v === 'object' ? { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, nilai2(x)])) } }
  : nilai(v);
const tulis2 = (siapa, jalur, data, waktu, opsi = {}) => req(siapa, 'POST', `${DB}/documents:commit`, { writes: [{
  update: { name: `${DB}/documents/${jalur}`, fields: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, nilai2(v)])) },
  ...(opsi.ganti ? {} : { updateMask: { fieldPaths: Object.keys(data) } }),
  ...(waktu && { updateTransforms: [{ fieldPath: waktu, setToServerValue: 'REQUEST_TIME' }] })
}] });
const terbitSaja = async siapa => (await fetch(`${ASAL}/v1/${DB}/documents:runQuery`, {
  method: 'POST', headers: { authorization: `Bearer ${siapa}` },
  body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'laporan' }], where: { fieldFilter: { field: { fieldPath: 'status' }, op: 'EQUAL', value: { stringValue: 'terbit' } } } } })
})).status;

const analis = token('an1', 'analis@mesin.r-paced.test', 'password');
const cici = token('g5', 'cici@gmail.com', 'google.com');
await boleh(tulis(admin, 'staf/an1', { jenis: 'analis', nama: 'Analis', email: 'analis@mesin.r-paced.test', aktif: true, dibuatOleh: 'adm' }, 'dibuatPada'), 'admin membuat analis');
await boleh(undang(admin, 'cici@gmail.com'), 'undang cici');

const isian = { dc: 'a', dp: 'b', pld: '', ses: '', need: '', urut: 1 };
await boleh(tulis2(cici, 'kontribusi/g5', isian, 'diperbarui'), 'guru menyumbang');
await boleh(baca(cici, 'kontribusi/g5'), 'membaca sumbangan sendiri');
await tolak(baca(ani, 'kontribusi/g5'), 'membaca sumbangan orang lain');
await tolak(baca(admin, 'kontribusi/g5'), 'admin membaca sumbangan lewat aplikasi');
await tolak(baca(analis, 'kontribusi/g5'), 'akun analis membaca sumbangan');
await tolak(tulis2(cici, 'kontribusi/g9', isian, 'diperbarui'), 'menyumbang atas nama orang lain');
await tolak(tulis2(tamu, 'kontribusi/g1', isian, 'diperbarui'), 'tanpa undangan menyumbang');
await tolak(tulis2(cici, 'kontribusi/g5', { ...isian, email: 'x@y.id' }, 'diperbarui'), 'kolom tambahan');
await tolak(tulis2(cici, 'kontribusi/g5', { ...isian, dc: 'x'.repeat(1501) }, 'diperbarui'), 'isian terlalu panjang');
await boleh(tulis2(admin, 'kontribusi/uji-01', isian, 'diperbarui'), 'admin mengisi data uji');
await tolak(tulis2(admin, 'kontribusi/g7', isian, 'diperbarui'), 'admin menyumbang atas nama guru');
await boleh(hapus(admin, 'kontribusi/uji-01'), 'admin menghapus data uji');
await boleh(undang(admin, 'kontribusi-cabut@gmail.com'), 'pelengkap');
await boleh(tulis(admin, 'undangan/cici@gmail.com', { aktif: false, diubahOleh: 'adm' }, 'diubahPada'), 'cabut cici');
await tolak(tulis2(cici, 'kontribusi/g5', isian, 'diperbarui'), 'menyumbang setelah dicabut');
await boleh(hapus(cici, 'kontribusi/g5'), 'menarik sumbangan tetap boleh setelah dicabut');
await boleh(tulis(admin, 'undangan/cici@gmail.com', { aktif: true, diubahOleh: 'adm' }, 'diubahPada'), 'aktifkan cici');

const lap = { status: 'draf', jumlah: 12, ringkasan: 'r', guru: { pola: [] }, peneliti: { celah: [] } };
await tolak(tulis2(cici, 'laporan/2026-12-21', lap, 'dibuatPada'), 'guru membuat laporan');
await tolak(tulis2(mesin, 'laporan/2026-12-21', lap, 'dibuatPada'), 'mesin nonaktif membuat laporan');
await tolak(tulis2(analis, 'laporan/2026-12-21', { ...lap, status: 'terbit' }, 'dibuatPada'), 'analis menerbitkan langsung');
await tolak(tulis2(analis, 'laporan/2026-12-21', { ...lap, jumlah: 9 }, 'dibuatPada'), 'kurang dari 10 isian');
await tolak(tulis2(analis, 'laporan/bebas', lap, 'dibuatPada'), 'nama dokumen bukan tanggal');
await boleh(tulis2(analis, 'laporan/2026-12-21', lap, 'dibuatPada'), 'analis membuat draf');
await boleh(tulis2(analis, 'laporan/2026-12-21/admin/catatan', { mutu: ['satu'] }), 'analis menulis catatan');
await tolak(tulis2(analis, 'laporan/2026-12-21', { ...lap, ringkasan: 'ganti' }, 'dibuatPada'), 'analis mengubah draf');
await tolak(tulis2(analis, 'laporan/2026-12-21', { status: 'terbit' }), 'analis menerbitkan');
await tolak(hapus(analis, 'laporan/2026-12-21'), 'analis menghapus');
await tolak(baca(analis, 'laporan/2026-12-21'), 'analis membaca laporan lewat aturan');
await tolak(tulis2(analis, 'undangan/x@gmail.com', { aktif: true, catatan: '', dibuatOleh: 'an1' }, 'dibuatPada'), 'analis mengundang');
await tolak(baca(analis, 'pengguna/g2'), 'analis membaca pengguna');
await tolak(baca(analis, 'staf/adm'), 'analis membaca admin');
await tolak(tulis2(analis, 'staf/x', { jenis: 'admin', nama: 'x', aktif: true }), 'analis membuat admin');
await tolak(baca(cici, 'laporan/2026-12-21'), 'guru membaca draf');
assert.equal(await terbitSaja(cici), 200, 'query laporan terbit boleh');
await tolak(baca(cici, 'laporan/2026-12-21/admin/catatan'), 'guru membaca catatan admin');
await boleh(baca(admin, 'laporan/2026-12-21/admin/catatan'), 'admin membaca catatan');
await boleh(tulis2(admin, 'laporan/2026-12-21', { status: 'terbit', diterbitkanOleh: 'adm' }, 'diterbitkanPada'), 'admin menerbitkan');
await boleh(baca(cici, 'laporan/2026-12-21'), 'guru membaca yang terbit');
await tolak(baca(tamu, 'laporan/2026-12-21'), 'tanpa undangan membaca laporan');
await tolak(baca(null, 'laporan/2026-12-21'), 'tanpa login membaca laporan');
await tolak(baca(cici, 'laporan/2026-12-21/admin/catatan'), 'catatan tetap tertutup setelah terbit');
await tolak(tulis2(admin, 'laporan/2026-12-21', { ringkasan: 'ganti' }), 'admin mengubah isi laporan');
await boleh(tulis2(admin, 'laporan/2026-12-21', { status: 'draf' }), 'admin menarik');
await tolak(baca(cici, 'laporan/2026-12-21'), 'setelah ditarik');
console.log('Semua uji aturan lulus.');
