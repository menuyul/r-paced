import { GSTEPS, KCOL, KNAME, NODES } from '../model.js';
import { S, ui } from '../store.js';
import { aiSiap } from '../ai.js';
import { esc, terisi } from '../util.js';
import { halaman, labelContoh, loading } from './umum.js';
import { kartuLaporan, kotakSumbangan } from './bersama.js';

export const jump = (w, nama, cur, res = '') => `<nav class="jump" aria-label="Lompat ke langkah">${nama.map((n, i) => `<button type="button" class="jb ${i === cur ? 'cur' : ''}" data-aksi="langkah" data-arg="${w}:${i}" ${i === cur ? 'aria-current="step"' : ''}>${i + 1}. ${esc(n)}</button>`).join('')}${res}</nav>`;
export const sisiGuru = () => `<h2 style="font-size:21px">Isian Anda</h2><ul class="tick">${GSTEPS.map(s => { const y = terisi(S.g.t, s.k); return `<li><span class="dot" style="background:${y ? 'var(--sch)' : 'var(--line)'}"></span>${esc(s.t)}<span class="mut small">${y ? 'terisi' : 'belum'}</span></li>`; }).join('')}</ul>
 <p class="small mut" style="margin-top:14px">AI membaca isian Anda dengan kartu model R-PACED, lalu menyusun peta posisi reflektif dan rekomendasi beralasan. Hasilnya bahan refleksi, bukan nilai. Isian yang kosong tetap boleh.</p>`;
const jumlah = () => GSTEPS.filter(x => terisi(S.g.t, x.k)).length;

export const beranda = () => {
  const a = S.g.ai, n = jumlah();
  const kartu = a
    ? `${labelContoh(a)}<h2>${esc(a.judul)}</h2>${a.penjelasan ? `<p style="margin:0">${esc(a.penjelasan)}</p>` : ''}<div class="ctrl"><a class="btn" href="#guru-hasil">Lihat peta saya</a><a class="btn ghost" href="#guru">Perbarui cerita saya</a></div>`
    : `<h2>Belum ada peta pace</h2><p style="margin:0">Ceritakan kondisi Anda di lima isian dengan kata-kata sendiri. Dari situ disusun peta reflektif dan rekomendasi. Sekitar 7 menit.</p><div class="ctrl"><a class="btn" href="#guru">${n ? 'Lanjutkan isian' : 'Mulai petakan pace'}</a></div>`;
  return halaman('guru-beranda', `<section class="band welcome"><div class="wrap"><span class="pill g">Akun guru</span><h1>Selamat datang, ${esc(S.user.name)}</h1><p class="mut" style="margin:0">Ruang kerja untuk memetakan pace Anda memakai AI dalam mengajar.</p></div></section>
  <section class="band"><div class="wrap"><div class="hcards">
   <article class="hcard wide mine"><span class="k">Peta pace saya</span>${kartu}</article>
   <article class="hcard"><span class="k">Isian saya</span><h2>${n} dari ${GSTEPS.length} terisi</h2><ul class="flow6">${GSTEPS.map(x => `<li><span class="dot" style="background:${terisi(S.g.t, x.k) ? 'var(--sch)' : 'var(--line)'}"></span>${esc(x.t)}<span class="small mut">${terisi(S.g.t, x.k) ? 'terisi' : 'belum'}</span></li>`).join('')}</ul></article>
   <article class="hcard"><span class="k">Pengingat</span><h2>AI membantu, Anda yang memutuskan</h2><p style="margin:0">Periksa kebenaran jawaban AI, sesuaikan dengan siswa Anda, dan tahan bila belum tepat. Pace yang baik adalah pace yang sesuai, bukan yang paling cepat.</p></article>
   ${kotakSumbangan('hcard wide')}${kartuLaporan()}
  </div></div></section>`);
};

export const isian = () => {
  const i = S.g.step, st = GSTEPS[i], node = NODES[st.node], akhir = i === GSTEPS.length - 1;
  return halaman('guru', `<div class="wrap wiz"><form id="fGuru" class="fade" novalidate>
   <span class="status">Instrumen dalam tahap validasi. Tidak ada jawaban benar atau salah.</span>
   <div style="margin-top:18px">${jump('g', GSTEPS.map(x => x.t), i, S.g.ai ? '<a class="jb res" href="#guru-hasil">Lihat peta</a>' : '')}</div>
   <p class="mut small" style="margin:0">Langkah ${i + 1} dari ${GSTEPS.length}</p>
   <h1 style="font-size:clamp(28px,4vw,40px)">${st.t}${st.code ? ` <span class="mut" style="font-weight:600;font-size:.55em">${st.code}</span>` : ''}</h1>
   ${st.code ? `<button type="button" class="what" id="whatBtn" data-aksi="apaIni" aria-expanded="false" aria-controls="whatDef" style="min-height:44px">Apa ini?</button><div class="def" id="whatDef" hidden>${esc(node.d)} <span class="mut">(${esc(node.s)})</span></div>` : ''}
   <div class="field" style="margin-top:14px"><label for="gt">${esc(st.q)}</label><p class="hint" id="gth">${esc(st.ex)}</p>
   <textarea id="gt" data-isi="g:${st.k}" rows="7" maxlength="4000" style="min-height:190px" aria-describedby="gth gerr">${esc(S.g.t[st.k] || '')}</textarea></div>
   <div class="ctrl" style="margin-top:0"><button type="button" class="link" data-aksi="contohGuru" data-arg="${st.k}">Isi dengan contoh</button><button type="button" class="link" data-aksi="kosongGuru" data-arg="${st.k}">Kosongkan</button></div>
   <div class="err" id="gerr" role="alert"></div>
   <div class="nav">${i ? '<button type="button" class="ghost" data-aksi="mundur" data-arg="g">Kembali</button>' : '<span></span>'}<span class="saved">Tersimpan otomatis</span><button type="submit">${akhir ? (aiSiap() ? 'Lihat peta pace saya' : 'Simpan isian') : 'Lanjut'}</button></div>
  </form><aside class="side" id="sisi" aria-label="Isian Anda">${sisiGuru()}</aside></div>`, 'band');
};

const M1 = [['Seleksi', 'Apakah tugas ini memang perlu AI, atau pengalaman langsung lebih tepat?'], ['Verifikasi', 'Apakah isinya benar dan sesuai kurikulum?'], ['Adaptasi', 'Apakah bahasanya sesuai kemampuan siswa kelas Anda?'], ['Pengendalian', 'Kapan AI dipercepat, disesuaikan, atau ditahan?']];
export const hasil = () => {
  const a = S.g.ai, e = ui.err.g;
  if (ui.busy === 'g') return halaman('guru', `<div class="wrap">${loading('AI sedang membaca isian Anda…')}</div>`, 'band');
  if (!a) {
    const isi = aiSiap()
      ? `<h1>${e ? 'Analisis belum berhasil' : 'Belum ada peta pace'}</h1>${e ? `<p class="err">${esc(e)}</p>` : '<p>Ceritakan kondisi Anda di lima isian, lalu minta AI membacanya.</p>'}<div class="ctrl"><button type="button" data-aksi="petaGuru">Analisis isian saya</button><a class="btn ghost" href="#guru">Ubah isian</a></div>`
      : `<h1>${jumlah() ? 'Isian Anda sudah tersimpan' : 'Belum ada peta pace'}</h1><p>Pembacaan oleh AI belum aktif di versi uji coba ini. Isian Anda tetap tersimpan di perangkat ini dan bisa dianalisis saat fitur itu dibuka.</p><p>Sementara itu, lihat bentuk peta pace dari isian contoh.</p><div class="ctrl"><button type="button" data-aksi="petaGuru" data-arg="contoh">Lihat contoh hasil</button><a class="btn ghost" href="#guru">Kembali ke isian</a></div>`;
    return halaman('guru', `<div class="wrap" style="max-width:720px">${isi}</div>`, 'band');
  }
  return halaman('guru', `<section class="band res-hero"><div class="wrap fade">
   ${a.demo ? labelContoh(a) + '<span class="status" style="margin-top:12px">Instrumen dalam tahap validasi. Bahan refleksi, bukan nilai.</span>' : '<span class="status">Dibaca oleh AI dari isian Anda. Instrumen dalam tahap validasi. Bahan refleksi, bukan nilai.</span>'}
   <h1 style="margin-top:18px">Peta posisi reflektif ${a.demo ? '(contoh)' : 'Anda'}</h1>
   <div class="pattern"><h2 style="font-size:21px">${esc(a.judul)}</h2><p style="margin:0">${esc(a.penjelasan)}</p></div>
   <p class="small mut">Pace gap dan paced transformation tidak diukur oleh isian ini. Sumber konsep: Disertasi, 2026, Tabel 4.17.</p>
   ${e ? `<p class="err" role="alert">${esc(e)}</p>` : ''}
   <div class="ctrl"><button type="button" data-aksi="salinPeta">Salin ringkasan</button>${a.demo ? '<button type="button" class="ghost" data-aksi="tutupContohGuru">Tutup contoh</button>' : '<button type="button" class="ghost" data-aksi="petaGuru">Analisis ulang</button>'}<a class="btn ghost" href="#guru">Ubah isian</a></div>
   <div class="kgrid" style="margin-top:28px">${a.konstruk.map(k => `<article class="kcard" style="border-top-color:var(${KCOL[k.kode]})"><span class="k">${KNAME[k.kode]} · ${k.kode}</span><h3>${esc(k.kondisi)}</h3><p>${esc(k.bacaan)}</p>${k.bukti ? `<blockquote>“${esc(k.bukti)}”</blockquote>` : ''}</article>`).join('')}</div>
  </div></section>
  <section class="band"><div class="wrap"><h2>Rekomendasi untuk dicoba</h2><p class="mut">Disusun dari kebutuhan yang ditulis. Setiap saran disertai alasannya.</p>
   <div class="cards" style="margin-top:18px">${a.rekomendasi.map(r => `<article class="card"><span class="k">${esc(r.jenis)}${r.konstruk ? ' · terkait ' + esc(r.konstruk) : ''}</span><h3>${esc(r.judul)}</h3><p class="small" style="margin:0">${esc(r.alasan)}</p>${r.langkah_pertama ? `<p class="why"><b>Langkah pertama:</b> ${esc(r.langkah_pertama)}</p>` : ''}</article>`).join('')}</div>
   ${a.kata_kunci_pencarian.length ? `<div class="webbox"><h2>Cari media dan referensi di web</h2><p class="mut">Setiap tombol membuka pencarian Google di tab baru. Yang dikirim hanya kata kunci itu, bukan isian Anda.</p><div class="kwlist">${a.kata_kunci_pencarian.map(k => `<a class="btn ghost sm" target="_blank" rel="noopener noreferrer" href="https://www.google.com/search?q=${encodeURIComponent(k)}">${esc(k)}</a>`).join('')}</div><p class="small mut" style="margin:0">Periksa setiap sumber sebelum dipakai (M1: verifikasi).</p></div>` : ''}
  </div></section>
  <section class="band" style="background:var(--soft)"><div class="wrap"><h2>Sebelum memakai keluaran AI: empat langkah M1</h2>${a.catatan_m1 ? `<p style="font-size:19px">${esc(a.catatan_m1)}</p>` : ''}
   <div class="m1" style="margin-top:16px">${M1.map(([h, t]) => `<div style="background:var(--bg)"><h3>${h}</h3><p class="small" style="margin:0">${t}</p></div>`).join('')}</div>
   ${a.refleksi_siswa.length ? `<h3 style="margin-top:32px">Untuk diamati pada siswa (unsur R, tidak dinilai)</h3><ul>${a.refleksi_siswa.map(q => `<li>${esc(q)}</li>`).join('')}</ul>` : ''}
   <h3 style="margin-top:28px">Kembali lagi untuk siklus refleksi (M3)</h3><div class="cycle"><span>Praktik</span>·<span>Respons siswa</span>·<span>Refleksi</span>·<span>Fondasi lebih kuat</span></div>
   <p style="margin-top:14px">Coba satu rekomendasi selama empat sampai enam minggu, lalu perbarui isian Anda untuk melihat perubahannya.</p>
  </div></section>`);
};
export const teksPeta = a => `Peta posisi reflektif R-PACED${a.demo ? ' (CONTOH, bukan hasil isian saya)' : ''}\n${a.judul}\n${a.penjelasan}\n\n${a.konstruk.map(k => `${KNAME[k.kode]}: ${k.kondisi}. ${k.bacaan}`).join('\n')}\n\nRekomendasi:\n${a.rekomendasi.map(r => `- ${r.judul}: ${r.alasan} Langkah pertama: ${r.langkah_pertama}`).join('\n')}`;
