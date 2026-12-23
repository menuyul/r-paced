/* Sumbangan isian dan laporan bersama. Keadaan di sini berasal dari server dan tidak disimpan di perangkat. */
import { dataSaya, pesanGalatMasuk } from '../auth.js';
import { KONTRIBUSI_AKTIF } from '../config.js';
import { SAMPLE_GT } from '../contoh.js';
import { olahLaporan, siapkanKontribusi } from '../laporan.js';
import { ARAH, KCOL, KNAME } from '../model.js';
import { S } from '../store.js';
import { $, esc, toast, tglPanjang } from '../util.js';
import { halaman } from './umum.js';

const kosong = uid => ({ uid, sumbangan: undefined, laporan: undefined, sibuk: false });
let B = kosong('');

/* Bagian halaman yang bergantung pada data server digambar ulang sendiri, agar isian lain tidak terganggu. */
function gambar() {
  document.querySelectorAll('[data-bersama]').forEach(el => { el.innerHTML = ISI[el.dataset.bersama](); });
}
const wadah = k => `<div data-bersama="${k}">${ISI[k]()}</div>`;

export async function muat() {
  const uid = S.user?.uid;
  if (!uid) { B = kosong(''); return; }
  if (B.uid === uid) return;
  const x = B = kosong(uid);
  try {
    const data = await dataSaya(uid);
    if (!data) throw Object.assign(new Error('sesi'), { code: 'sesi' });
    const [l, s] = await Promise.all([data.laporanTerbit(), KONTRIBUSI_AKTIF ? data.kontribusiSaya(uid) : null]);
    x.laporan = l.length ? olahLaporan(l[0]) : null;
    x.sumbangan = s;
  } catch (e) {
    console.warn('Laporan bersama belum termuat:', e.code || e.message);
    x.uid = ''; // dicoba lagi pada kunjungan berikutnya
    x.laporan = null;
  }
  if (B === x) gambar();
}

async function kirim(tugas, pesan) {
  if (B.sibuk) return;
  if (!navigator.onLine) { toast('Anda sedang luring. Sambungkan internet dulu.'); return; }
  const x = B;
  x.sibuk = true;
  gambar();
  try {
    const data = await dataSaya(x.uid);
    if (!data) throw Object.assign(new Error('sesi'), { code: 'sesi' });
    await tugas(data);
    x.sumbangan = await data.kontribusiSaya(x.uid);
    toast(pesan);
  } catch (e) {
    console.warn('Sumbangan:', e.code || e.message);
    toast(pesanGalatMasuk(e) || 'Belum berhasil. Coba sekali lagi.');
  }
  x.sibuk = false;
  if (B === x) gambar();
}
export function bagikan() {
  if (!B.sumbangan && !$('#setujuBagi')?.checked) { toast('Centang persetujuan dulu'); $('#setujuBagi')?.focus(); return; }
  const isian = siapkanKontribusi(S.g.t, SAMPLE_GT);
  if (!isian) { toast('Belum ada isian Anda sendiri. Isian contoh tidak bisa dibagikan.'); return; }
  kirim(d => d.bagikan(B.uid, isian), 'Terima kasih. Salinan isian Anda sudah dikirim.');
}
export const tarik = () => kirim(d => d.tarik(B.uid), 'Sumbangan Anda sudah ditarik dari server');

/* ---------- tampilan ---------- */
const tombol = (aksi, teks, kelas = '') => `<button type="button" class="${kelas}" data-aksi="${aksi}" ${B.sibuk ? 'disabled' : ''}>${teks}</button>`;
function isiKotak() {
  if (B.sumbangan === undefined) return '<p class="mut">Memeriksa sumbangan Anda… Perlu sambungan internet.</p>';
  if (B.sumbangan) {
    const t = B.sumbangan.diperbarui?.toDate?.();
    return `<p>Salinan isian Anda sudah disumbangkan${t ? ` pada ${esc(tglPanjang(t))}` : ''}. Perubahan isian sesudah itu tidak terkirim sendiri.</p>
     <div class="ctrl">${tombol('bagikan', 'Kirim ulang isian terbaru', 'ghost')}${tombol('tarikSumbangan', 'Tarik sumbangan saya', 'danger')}</div>`;
  }
  return `<p>Salinan lima isian Anda dianalisis oleh AI (Claude, diproses di luar Indonesia) bersama isian guru lain menjadi satu laporan. Nama dan email tidak ikut dikirim. Email, tautan, dan nomor panjang di dalam tulisan dihapus, tetapi nama orang atau sekolah yang Anda tulis tidak. Anda bisa menariknya kapan saja. <a href="#tentang-data">Tentang data</a></p>
   <label class="check"><input type="checkbox" id="setujuBagi"><span>Saya setuju salinan isian saya dipakai untuk laporan bersama. Ini pilihan; semua fitur tetap bisa dipakai tanpa ini.</span></label>
   <div class="ctrl">${tombol('bagikan', 'Sumbangkan isian saya')}</div>`;
}
const labelAI = l => `<span class="status">Disusun AI, ditinjau peneliti. Instrumen dalam tahap validasi.</span><p class="small mut" style="margin:8px 0 0">Dari ${l.jumlah} isian guru yang bersedia berbagi, ${esc(tanggal(l.id))}. Bukan bacaan atas isian Anda, bukan penilaian, dan bukan bukti tentang siswa.</p>`;
const tanggal = id => tglPanjang(new Date(`${id}T00:00:00`));
function isiKartu() {
  const l = B.laporan;
  if (!l) return '';
  return `<article class="hcard wide bersama"><span class="k">Laporan bersama</span>${labelAI(l)}<p style="margin:8px 0 0">${esc(l.ringkasan)}</p><div class="ctrl"><a class="btn" href="#laporan">Baca laporan</a></div></article>`;
}

/* Dipakai halaman laporan dan pratinjau admin. */
export const bagianGuru = l => `<h2>Pola yang sering muncul</h2><div class="cards">${l.guru.pola.map(p => `<article class="card"><h3>${esc(p.judul)}</h3><p style="margin:0">${esc(p.uraian)}</p></article>`).join('')}</div>
 <h2 style="margin-top:32px">Saran yang bisa dicoba</h2><p class="mut">Periksa dulu kecocokannya dengan siswa dan sekolah Anda.</p><div class="cards">${l.guru.saran.map(r => `<article class="card">${r.konstruk ? `<span class="k">terkait ${esc(r.konstruk)}</span>` : ''}<h3>${esc(r.judul)}</h3><p class="small" style="margin:0">${esc(r.alasan)}</p>${r.langkah_pertama ? `<p class="why"><b>Langkah pertama:</b> ${esc(r.langkah_pertama)}</p>` : ''}</article>`).join('')}</div>
 <h2 style="margin-top:32px">Pertanyaan untuk direnungkan</h2><ul>${l.guru.refleksi.map(q => `<li>${esc(q)}</li>`).join('')}</ul>`;
export const bagianPeneliti = l => `<h2>Pola per konstruk</h2><div class="kgrid">${l.peneliti.konstruk.map(k => `<article class="kcard" style="border-top-color:var(${KCOL[k.kode]})"><span class="k">${KNAME[k.kode]} · ${k.kode}</span><p style="margin:6px 0 0">${esc(k.uraian)}</p></article>`).join('')}</div>
 <h2 style="margin-top:32px">Celah penelitian (Tabel 4.19)</h2><div class="cards">${l.peneliti.celah.map(c => `<article class="card"><span class="k">${esc(ARAH[c.arah].t)}</span><p style="margin:0">${esc(c.uraian)}</p>${c.pertanyaan ? `<p class="why"><b>Pertanyaan yang bisa diteliti:</b> ${esc(c.pertanyaan)}</p>` : ''}</article>`).join('')}</div>`;

function isiLaporan() {
  const l = B.laporan;
  if (l === undefined) return '<p class="mut" role="status">Memuat laporan…</p>';
  if (!l) return `<p>Belum ada laporan yang diterbitkan${navigator.onLine ? '' : ', atau Anda sedang luring'}.</p>`;
  return `${labelAI(l)}<p class="lead" style="margin-top:14px">${esc(l.ringkasan)}</p>${S.user.role === 'guru' ? bagianGuru(l) : bagianPeneliti(l)}`;
}
const ISI = { kotak: isiKotak, kartu: isiKartu, laporan: isiLaporan };

export const kartuLaporan = () => (S.user?.uid ? wadah('kartu') : '');
/* Kosong selama fitur belum dinyalakan, atau bagi akun tanpa sesi Google (pratinjau admin). */
export const kotakSumbangan = (kelas, judul = 'h2') => (KONTRIBUSI_AKTIF && S.user?.uid && S.user.role === 'guru'
  ? `<section class="${kelas}"><${judul}>Sumbang isian untuk laporan bersama</${judul}>${wadah('kotak')}</section>` : '');
export const laporan = () => halaman('laporan', `<div class="wrap" style="max-width:920px"><h1>Laporan bersama</h1>${S.user.uid ? wadah('laporan') : '<p>Halaman ini untuk pengguna yang sudah masuk. Pratinjau laporan ada di halaman admin, tab Laporan.</p>'}</div>`, 'band');
