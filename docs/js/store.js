/* Keadaan aplikasi. Disimpan di perangkat; bentuk data dinormalkan saat dibaca. */
/* KEY berisi isian tanpa akun (mode coba lama); tiap akun Google punya kunci sendiri. AKTIF menyimpan uid akun yang sedang masuk. */
const KEY = 'rpaced-v1';
const AKTIF = 'rpaced-aktif';
const kunci = uid => (uid ? `${KEY}:${uid}` : KEY);
const obj = v => v && typeof v === 'object' && !Array.isArray(v);

export const guruBaru = () => ({ step: 0, t: {}, ai: null });
export const risetBaru = () => ({
  step: 0, jenis: '', sub: '', t: {}, sasaran: [], batas: '', satuan: 'bulan', mulai: '',
  koreksi: '', paham: null, pahamOk: false, lama: [], showKor: false,
  pick: null, own: '', ownMap: null, showOwn: false, semua: false, open: null,
  role: null, roadmap: null, sim: null, ambil: [], done: {}, plans: {}, mine: null
});
const awal = () => ({ user: null, g: guruBaru(), r: risetBaru() });

export const S = awal();
/* Keadaan sementara yang tidak disimpan. */
export const ui = { busy: null, err: {}, node: 'm1', refs: {}, timer: null };

export function normal(v) {
  const s = awal();
  if (!obj(v)) return s;
  /* Hanya akun yang punya uid yang dianggap masuk; sesi mode coba lama tidak berlaku lagi. */
  if (obj(v.user) && ['guru', 'peneliti'].includes(v.user.role) && typeof v.user.uid === 'string' && v.user.uid)
    s.user = { name: String(v.user.name || 'Pengguna'), role: v.user.role, uid: v.user.uid, email: String(v.user.email || '') };
  for (const k of ['g', 'r']) {
    if (!obj(v[k])) continue;
    for (const [n, bawaan] of Object.entries(s[k])) {
      const x = v[k][n];
      if (x === undefined) continue;
      if (Array.isArray(bawaan) ? !Array.isArray(x) : obj(bawaan) && !obj(x)) continue;
      s[k][n] = x;
    }
  }
  s.g.step = Math.min(4, Math.max(0, +s.g.step || 0));
  s.r.step = Math.min(3, Math.max(0, +s.r.step || 0));
  if (s.r.paham && !Array.isArray(s.r.paham.topik)) s.r.paham = null;
  if (s.r.mine && !(s.r.mine.key && s.r.mine.plan?.roadmap)) s.r.mine = null;
  return s;
}

const baca = k => {
  try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; /* data rusak atau penyimpanan diblokir: mulai dari kosong */ }
};
const uidAktif = () => { try { return localStorage.getItem(AKTIF) || ''; } catch { return ''; } };
const buang = (...k) => { try { k.forEach(x => localStorage.removeItem(x)); } catch { /* penyimpanan diblokir */ } };
const ganti = data => { Object.assign(S, data); ui.refs = {}; ui.err = {}; };

let gagal = false;
export function save() {
  try {
    localStorage.setItem(kunci(S.user?.uid), JSON.stringify(S));
    gagal = false;
  } catch {
    if (!gagal) dispatchEvent(new CustomEvent('gagal-simpan'));
    gagal = true;
  }
}
export function load() {
  const uid = uidAktif(), s = normal(baca(kunci(uid)));
  if (uid && s.user?.uid !== uid) { buang(AKTIF); load(); return; }
  Object.assign(S, s);
}

const adaIsian = s => [s.g.t, s.r.t].some(t => Object.values(t).some(x => String(x).trim()))
  || Boolean((s.g.ai && !s.g.ai.demo) || s.r.paham || s.r.mine || Object.keys(s.r.plans).length);
/* Ditanyakan hanya saat akun ini belum punya data di browser ini. */
export const perluTanyaSalin = uid => !baca(kunci(uid)) && adaIsian(normal(baca(KEY)));

export function bukaAkun({ uid, nama, email }, role, salin) {
  const lama = baca(kunci(uid));
  const s = normal(lama ?? (salin ? baca(KEY) : null));
  s.user = { name: lama?.user?.name || nama, role, uid, email };
  ganti(s);
  save();
  try { localStorage.setItem(AKTIF, uid); } catch { /* penyimpanan diblokir: sesi hanya selama halaman terbuka */ }
}
/* Kembali ke keadaan tanpa akun. Data akun tetap tersimpan di kuncinya. */
export function tutupAkun() {
  buang(AKTIF);
  ganti(normal(baca(KEY)));
  S.user = null;
}

export const cadangan = () => JSON.stringify(S, null, 2);
export function hapusSemua(uid = S.user?.uid) {
  buang(kunci(uid), 'rpaced-dev-notes');
  if (uid) tutupAkun();
  else ganti(awal());
}
/* Tab lain mengubah data atau akun: pakai versi terbaru agar tidak saling menimpa. */
addEventListener('storage', e => {
  if (e.key !== AKTIF && e.key !== kunci(uidAktif())) return;
  load();
  dispatchEvent(new CustomEvent('data-berubah'));
});
