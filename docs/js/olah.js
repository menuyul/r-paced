/* Fungsi murni: membersihkan hasil AI, menghitung waktu, dan menyusun roadmap. Diuji di tests/olah.test.mjs. */
import { BULAN, COMPS2, K2P, KNAME, MEKA, PILAR } from './model.js';

const arr = v => (Array.isArray(v) ? v : []);
const str = v => (typeof v === 'string' ? v : '');
const teks = v => arr(v).map(str).filter(Boolean);
const pilih = (v, daftar, bawaan) => (daftar.includes(v) ? v : bawaan);
const nomor = (x, d) => { const n = Math.round(+x); return Number.isFinite(n) && n > 0 ? n : d; };
const TINGKAT = ['tinggi', 'sedang', 'rendah'];

/* ---------- waktu ---------- */
export const batasPekan = r => {
  const b = +r.batas || 0;
  if (b <= 0) return 0;
  return Math.max(1, Math.round(r.satuan === 'minggu' ? b : r.satuan === 'tahun' ? b * 52 : b * 4.33));
};
export const satuanPeta = r => { const L = batasPekan(r); return L > 78 || (!L && r.jenis === 'dosen') ? 'bulan' : 'minggu'; };
export const batasSatuan = r => { const L = batasPekan(r); return !L ? 0 : satuanPeta(r) === 'minggu' ? L : Math.ceil(L / 4.33); };
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const seninDepan = (d = new Date()) => { const x = new Date(d); x.setDate(x.getDate() + ((8 - x.getDay()) % 7 || 7)); return iso(x); };
export const tglMulai = r => { const [y, m, d] = (r.mulai || seninDepan()).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
export const awalPekan = (r, i) => { const d = tglMulai(r); d.setDate(d.getDate() + 7 * (i - 1)); return d; };
export const fmtTgl = d => `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`;
export const labelPeriode = (r, i, u) => {
  if (u === 'bulan') { const d = tglMulai(r); d.setDate(1); d.setMonth(d.getMonth() + i - 1); return `${BULAN[d.getMonth()]} ${d.getFullYear()}`; }
  const a = awalPekan(r, i), b = new Date(a);
  b.setDate(b.getDate() + 6);
  return `${a.getDate()} ${BULAN[a.getMonth()]} sampai ${b.getDate()} ${BULAN[b.getMonth()]}`;
};
export const tglSelesai = (r, total, u) => {
  if (u === 'minggu') { const d = awalPekan(r, total); d.setDate(d.getDate() + 6); return d; }
  const d = tglMulai(r);
  d.setMonth(d.getMonth() + total);
  d.setDate(d.getDate() - 1);
  return d;
};

/* ---------- pembersih hasil AI ---------- */
export const olahGuru = o => ({
  pola: str(o?.pola), judul: str(o?.judul) || 'Peta posisi reflektif', penjelasan: str(o?.penjelasan),
  konstruk: arr(o?.konstruk).filter(k => KNAME[k?.kode]).map(k => ({ kode: k.kode, kondisi: str(k.kondisi), bacaan: str(k.bacaan), bukti: str(k.bukti) })),
  refleksi_siswa: teks(o?.refleksi_siswa),
  rekomendasi: arr(o?.rekomendasi).map(r => ({ jenis: str(r?.jenis), judul: str(r?.judul), alasan: str(r?.alasan), langkah_pertama: str(r?.langkah_pertama), konstruk: str(r?.konstruk) })).filter(r => r.judul),
  catatan_m1: str(o?.catatan_m1), kata_kunci_pencarian: teks(o?.kata_kunci_pencarian).slice(0, 5)
});
export const olahTopik = t => ({
  judul: str(t?.judul), masalah_inti: str(t?.masalah_inti), sasaran: str(t?.sasaran), metode_cocok: str(t?.metode_cocok),
  alasan_metode: str(t?.alasan_metode), kaitan_roadmap: str(t?.kaitan_roadmap), celah: str(t?.celah), kelayakan: str(t?.kelayakan),
  kata_kunci: teks(t?.kata_kunci).slice(0, 4)
});
export const olahPaham = o => ({ pemahaman: str(o?.pemahaman), topik: arr(o?.topik).map(olahTopik).filter(t => t.judul).slice(0, 5) });

const olahPilar = (g, komp) => {
  const P = Object.keys(PILAR);
  const utama = P.includes(g?.utama) ? g.utama : arr(komp).map(x => K2P[x?.kode]).find(Boolean) || 'A';
  const pendukung = [...new Set(arr(g?.pendukung).filter(x => P.includes(x) && x !== utama))].slice(0, 2);
  const a = g?.arah;
  const arah = a !== null && a !== '' && a !== undefined && Number.isInteger(+a) && +a >= 0 && +a <= 4 ? +a : null;
  return {
    utama, pendukung, arah, mekanisme: [...new Set(arr(g?.mekanisme).filter(x => MEKA[x]))],
    alasan: str(g?.alasan), kontribusi: str(g?.kontribusi), ai: { utama, pendukung: [...pendukung] }, ok: false, oleh: 'ai', ubah: false
  };
};
export const olahPeran = o => ({
  integrasi: olahPilar(o?.integrasi, o?.komponen), intinya: str(o?.intinya), analogi: str(o?.analogi),
  dipakai: arr(o?.dipakai).map(d => ({ bagian: str(d?.bagian), untuk: str(d?.untuk), contoh: str(d?.contoh) })).filter(d => d.bagian || d.untuk).slice(0, 5),
  komponen: arr(o?.komponen).filter(k => COMPS2[k?.kode]).map(k => ({ kode: k.kode, peran: str(k.peran) })),
  transformasi: { status: pilih(o?.transformasi?.status, ['penuh', 'sebagian', 'tidak'], 'sebagian'), penjelasan: str(o?.transformasi?.penjelasan), tidak_tertangkap: str(o?.transformasi?.tidak_tertangkap) },
  tambahan_opsional: arr(o?.tambahan_opsional).map(t => ({ saran: str(t?.saran), beban: str(t?.beban) })).filter(t => t.saran).slice(0, 3),
  catatan: str(o?.catatan)
});
export const olahRoadmap = (o, r) => {
  const fase = arr(o?.fase).map(x => ({
    nama: str(x?.nama) || 'Fase', mulai: nomor(x?.mulai, 1), selesai: nomor(x?.selesai, 1), kegiatan: teks(x?.kegiatan),
    cara: str(x?.cara), luaran: str(x?.luaran), rpaced: str(x?.rpaced)
  })).slice(0, 12);
  fase.forEach(x => { if (x.selesai < x.mulai) x.selesai = x.mulai; });
  fase.sort((a, b) => a.mulai - b.mulai);
  const total = Math.max(1, ...fase.map(x => x.selesai));
  const pekan = arr(o?.pekan).map(w => ({ ke: nomor(w?.ke, 0), target: str(w?.target), bukti: str(w?.bukti) }))
    .filter(w => w.ke > 0 && w.ke <= total && w.target).sort((a, b) => a.ke - b.ke);
  const rm = { metode: str(o?.metode), satuan: satuanPeta(r), total, ringkasan: str(o?.ringkasan), penyesuaian: str(o?.penyesuaian), fase, pekan };
  const Lu = batasSatuan(r);
  return Lu && total > Lu ? padatkan(rm, Lu) : rm;
};
export const olahSimulasi = o => ({
  risiko: arr(o?.risiko).map(x => ({ judul: str(x?.judul), tingkat: pilih(x?.tingkat, TINGKAT, 'sedang'), kapan: str(x?.kapan), tanda_awal: str(x?.tanda_awal), dampak: str(x?.dampak), antisipasi: str(x?.antisipasi) })).filter(x => x.judul).slice(0, 8),
  molor: o?.molor ? { tingkat: pilih(o.molor.tingkat, TINGKAT, 'sedang'), perkiraan: str(o.molor.perkiraan), fase_rawan: teks(o.molor.fase_rawan), cadangan: str(o.molor.cadangan), jika_molor: str(o.molor.jika_molor) } : null,
  alur: arr(o?.alur).map(a => ({ tahap: str(a?.tahap), gambaran: str(a?.gambaran) })).filter(a => a.tahap),
  instrumen: { nama: str(o?.instrumen?.nama), jenis: str(o?.instrumen?.jenis), petunjuk: str(o?.instrumen?.petunjuk), butir: arr(o?.instrumen?.butir).map(b => ({ teks: str(b?.teks), komponen: str(b?.komponen) })).filter(b => b.teks) },
  data: { keterangan: str(o?.data?.keterangan), kolom: arr(o?.data?.kolom).map(str), baris: arr(o?.data?.baris).map(b => arr(b).map(x => String(x ?? ''))) },
  hasil: arr(o?.hasil).map(h => ({ temuan: str(h?.temuan), cara_membaca: str(h?.cara_membaca) })).filter(h => h.temuan),
  catatan_batas: str(o?.catatan_batas)
});

/* ---------- roadmap ---------- */
/* Satu entri untuk setiap pekan atau bulan; yang tidak diisi AI diturunkan dari kegiatan fasenya. */
export function semuaPekan(rm) {
  const ada = {}, out = [];
  (rm.pekan || []).forEach(w => { ada[w.ke] ||= w; });
  for (let k = 1; k <= rm.total; k++) {
    if (ada[k]) { out.push(ada[k]); continue; }
    const f = rm.fase.find(x => k >= x.mulai && k <= x.selesai);
    if (!f) { out.push({ ke: k, target: 'Cadangan waktu', bukti: '' }); continue; }
    const n = f.selesai - f.mulai + 1, i = Math.min(f.kegiatan.length - 1, Math.floor((k - f.mulai) * f.kegiatan.length / n));
    out.push({ ke: k, target: f.kegiatan[i] || f.nama, bukti: k === f.selesai ? f.luaran : '' });
  }
  return out;
}
/* Setiap pekan masuk ke tepat satu fase agar tidak ada kotak centang ganda saat fase tumpang tindih. */
export function pekanPerFase(rm) {
  const grup = rm.fase.map(f => ({ nama: f.nama, pekan: [] })), sisa = [];
  for (const w of semuaPekan(rm)) {
    let i = -1;
    rm.fase.forEach((f, n) => { if (w.ke >= f.mulai && w.ke <= f.selesai) i = n; });
    (i < 0 ? sisa : grup[i].pekan).push(w);
  }
  if (sisa.length) grup.push({ nama: 'Cadangan waktu', pekan: sisa });
  return grup.filter(g => g.pekan.length);
}
export function padatkan(rm, Lu) {
  if (!rm.fase.length) return rm;
  const sk = x => Math.min(Lu, Math.max(1, Math.round(x * Lu / rm.total)));
  let prev = 0;
  const fase = rm.fase.map(f => {
    let mulai = sk(f.mulai), selesai = sk(f.selesai);
    if (mulai <= prev && f.mulai > 1) mulai = Math.min(Lu, prev + 1);
    selesai = Math.max(mulai, selesai);
    prev = selesai;
    return { ...f, mulai, selesai };
  });
  fase[fase.length - 1].selesai = Lu;
  const per = {};
  semuaPekan(rm).forEach(w => (per[sk(w.ke)] ||= []).push(w));
  const pekan = Object.keys(per).map(Number).sort((a, b) => a - b).map(ke => ({
    ke, target: per[ke].map(x => x.target).join('; '), bukti: per[ke].map(x => x.bukti).filter(Boolean).join('; ')
  }));
  const catatan = `Jadwal dipadatkan otomatis dari ${rm.total} menjadi ${Lu} ${rm.satuan} agar muat dalam batas waktu Anda; periksa kembali beban tiap ${rm.satuan === 'minggu' ? 'pekan' : 'bulan'}.`;
  return { ...rm, fase, total: Lu, pekan, penyesuaian: `${rm.penyesuaian ? rm.penyesuaian + ' ' : ''}${catatan}` };
}
export const teksPilar = g => (g ? `${g.utama} ${PILAR[g.utama][0]} (utama)${g.pendukung.length ? ', pendukung: ' + g.pendukung.map(x => `${x} ${PILAR[x][0]}`).join(', ') : ''}` : '');
export const kemajuan = m => {
  const rm = m?.plan?.roadmap;
  const W = rm ? semuaPekan(rm) : [];
  return { d: W.filter(w => m.plan.done?.[w.ke]).length, n: W.length, u: rm?.satuan === 'bulan' ? 'bulan' : 'pekan' };
};
