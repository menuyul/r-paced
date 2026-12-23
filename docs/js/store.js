/* Keadaan aplikasi. Disimpan di perangkat; bentuk data dinormalkan saat dibaca. */
const KEY = 'rpaced-v1';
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
  if (obj(v.user) && ['guru', 'peneliti'].includes(v.user.role)) s.user = { name: String(v.user.name || 'Pengguna'), role: v.user.role };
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

let gagal = false;
export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
    gagal = false;
  } catch {
    if (!gagal) dispatchEvent(new CustomEvent('gagal-simpan'));
    gagal = true;
  }
}
export function load() {
  let v = null;
  try { v = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { /* data rusak: mulai dari kosong, kunci lama ditimpa saat menyimpan */ }
  Object.assign(S, normal(v));
}
export const cadangan = () => JSON.stringify(S, null, 2);
export function hapusSemua() {
  try { localStorage.removeItem(KEY); localStorage.removeItem('rpaced-dev-notes'); } catch { /* penyimpanan diblokir */ }
  Object.assign(S, awal());
  ui.refs = {}; ui.err = {};
}
/* Tab lain mengubah data: pakai versi terbaru agar tidak saling menimpa. */
addEventListener('storage', e => {
  if (e.key !== KEY) return;
  load();
  dispatchEvent(new CustomEvent('data-berubah'));
});
