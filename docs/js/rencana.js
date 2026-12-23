/* Logika rencana peneliti: topik aktif, rencana tersimpan per topik, dan penelitian yang ditetapkan. */
import { S, save } from './store.js';
import { klon } from './util.js';
import { batasSatuan, olahPaham, olahPeran, olahRoadmap, olahSimulasi, satuanPeta, seninDepan } from './olah.js';
import { DEMO_R1, DEMO_R2, DEMO_R4, demoRoadmap } from './contoh.js';

export const topikAktif = () => { const r = S.r; return r.pick === -1 ? (r.ownMap || { judul: r.own }) : r.pick == null ? null : r.paham?.topik?.[r.pick] || null; };
export const kunciTopik = () => { const r = S.r; return r.pick === -1 ? 'own:' + r.own.trim() : 't:' + (r.paham?.topik?.[r.pick]?.judul || r.pick); };
export const milikSaya = () => S.r.mine != null && S.r.pick != null && S.r.mine.key === kunciTopik();

/* Simpan hasil kerja topik yang sedang dibuka ke daftar rencana. */
export function simpanRencana() {
  const r = S.r;
  if (r.pick == null || !(r.role || r.roadmap)) return;
  const k = kunciTopik();
  r.plans[k] = klon({ role: r.role, roadmap: r.roadmap, sim: r.sim, ambil: r.ambil, done: r.done, mulai: r.mulai, ownMap: r.ownMap, topik: topikAktif() || {} });
  if (milikSaya() && r.roadmap) r.mine.plan = klon(r.plans[k]);
}
const kosongkan = r => Object.assign(r, { role: null, roadmap: null, sim: null, ambil: [], done: {} });

/* Buka topik ke-i (-1 = topik sendiri). Mengembalikan true bila rencananya sudah ada. */
export function bukaTopik(i) {
  const r = S.r;
  simpanRencana();
  r.pick = i;
  const c = klon(r.plans[kunciTopik()]);
  if (c) {
    Object.assign(r, { role: c.role, roadmap: c.roadmap, sim: c.sim, ambil: c.ambil || [], done: c.done || {} });
    if (c.mulai) r.mulai = c.mulai;
  } else kosongkan(r);
  if (i === -1) r.ownMap = c?.ownMap || null;
  save();
  return !!c;
}
export function pakaiTopikSendiri(judul) {
  const r = S.r;
  simpanRencana();
  kosongkan(r);
  r.own = judul;
  r.pick = null;
  return bukaTopik(-1);
}
/* Buka rencana dari beranda berdasarkan kuncinya. */
export function bukaRencana(k) {
  const r = S.r;
  simpanRencana();
  if (r.mine?.key === k) r.plans[k] = klon(r.mine.plan);
  const c = r.plans[k];
  if (!c) return false;
  if (k.startsWith('own:')) { r.pick = null; r.own = k.slice(4); return bukaTopik(-1); }
  if (!r.paham) r.paham = { pemahaman: '', topik: [], demo: !!c.role?.demo };
  let i = r.paham.topik.findIndex(t => 't:' + t.judul === k);
  if (i < 0) { r.paham.topik.push(klon(c.topik)); i = r.paham.topik.length - 1; }
  r.pahamOk = true;
  r.pick = null;
  return bukaTopik(i);
}
export function tetapkan(judul, catatan) {
  const r = S.r, tp = topikAktif(), lama = milikSaya() ? r.mine : null, g = r.role?.integrasi;
  if (g && !g.ok) { g.ok = true; g.ubah = false; }
  r.mine = { key: kunciTopik(), judul: judul || tp?.judul || r.own, catatan, tanggal: lama?.tanggal || new Date().toISOString(), topik: klon(tp || { judul: r.own }), own: r.pick === -1 ? r.own : '', plan: null, edit: false };
  simpanRencana();
  save();
  return !lama;
}

/* ---------- menerima hasil (dari AI atau contoh) ---------- */
export function terimaPaham(v, { lagi = false, demo = false } = {}) {
  const r = S.r, baru = { ...olahPaham(v), demo };
  if (!baru.topik.length) throw new Error('kosong');
  simpanRencana();
  if (lagi) {
    r.lama = [...r.lama, ...(r.paham?.topik || []).map(t => t.judul)].slice(-20);
    baru.pemahaman = r.paham?.pemahaman || baru.pemahaman;
    r.pahamOk = true;
  } else { r.lama = []; r.pahamOk = false; }
  r.paham = baru;
  r.pick = null; r.open = null; r.showKor = false;
  kosongkan(r);
}
export function terimaRencana(v, { demo = false } = {}) {
  const r = S.r, role = { ...olahPeran(v?.peran), demo };
  r.mulai ||= seninDepan();
  const roadmap = { ...olahRoadmap(v?.roadmap, r), demo };
  if (!role.intinya || !roadmap.fase.length) throw new Error('kosong');
  /* Pilar yang sudah ditetapkan peneliti tidak ditimpa usulan baru. */
  const g = r.role?.integrasi;
  if (g?.oleh === 'peneliti') Object.assign(role.integrasi, { utama: g.utama, pendukung: [...g.pendukung], ok: true, oleh: 'peneliti', ai: { utama: g.utama, pendukung: [...g.pendukung] } });
  if (r.pick === -1) r.ownMap = v?.peta_topik?.judul ? v.peta_topik : { judul: r.own };
  Object.assign(r, { role, roadmap, sim: null, ambil: [], done: {} });
  simpanRencana();
}
export function terimaSimulasi(v, { demo = false } = {}) {
  S.r.sim = { ...olahSimulasi(v), demo };
  simpanRencana();
}
export const contohTahap = {
  1: () => terimaPaham(DEMO_R1, { demo: true }),
  2: () => terimaRencana({ peran: DEMO_R2, roadmap: demoRoadmap(batasSatuan(S.r), satuanPeta(S.r)) }, { demo: true }),
  4: () => terimaSimulasi(DEMO_R4, { demo: true })
};
