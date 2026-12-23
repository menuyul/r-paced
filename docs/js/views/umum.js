import { VERSI, KONTRIBUSI_AKTIF, NOMOR_ETIK, LAMA_SIMPAN } from '../config.js';
import { ARAH, PILAR, PRIN } from '../model.js';
import { S, ui } from '../store.js';
import { esc } from '../util.js';
import { bisaPasang, terpasang, iosSafari } from '../pwa.js';
import { diagram, infoPanel, motionLogo } from './gambar.js';
import { kotakSumbangan } from './bersama.js';

export const BRAND = '<i aria-hidden="true"><b style="background:var(--soc)"></b><b style="background:var(--sch)"></b><b style="background:var(--tea)"></b><b style="background:var(--cls)"></b></i>R-PACED';
const ikon = d => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IK = {
  beranda: ikon('<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>'),
  kerja: ikon('<path d="M4 18c5 0 7-10 16-12"/><path d="M4 20c6 0 9-6 16-8"/>'),
  tentang: ikon('<rect x="4" y="9" width="3" height="11" rx="1.5"/><rect x="10.5" y="4" width="3" height="16" rx="1.5"/><rect x="17" y="11" width="3" height="9" rx="1.5"/>')
};
export const homeOf = () => (S.user ? `${S.user.role}-beranda` : 'depan');

export const topbar = cur => {
  if (!S.user) return `<header class="top"><div class="wrap"><a class="brand" href="#depan" aria-label="R-PACED, ke halaman depan">${BRAND}</a><a class="btn sm" href="#depan">Masuk</a></div></header>`;
  const g = S.user.role === 'guru', p = S.user.role;
  const menu = [[`${p}-beranda`, 'Beranda', IK.beranda], [p, g ? 'Petakan pace' : 'Rancang penelitian', IK.kerja], [`${p}-tentang`, 'Tentang R-PACED', IK.tentang]];
  const c = { 'guru-hasil': 'guru', 'peneliti-analisis': 'peneliti', 'peneliti-rencana': 'peneliti' }[cur] || cur;
  return `<header class="top"><div class="wrap">
   <a class="brand" href="#${homeOf()}" aria-label="R-PACED, ke beranda">${BRAND}</a>
   <nav class="main" aria-label="Menu ${p}">${menu.map(([h, t, i]) => `<a href="#${h}" ${c === h ? 'aria-current="page"' : ''}>${i}${t}</a>`).join('')}</nav>
   <span class="who"><a class="akun" href="#akun" aria-label="Akun ${p}: ${esc(S.user.name)}" ${cur === 'akun' ? 'aria-current="page"' : ''}><span class="pill ${g ? 'g' : 'p'}">Akun ${p}</span><span class="nm">${esc(S.user.name)}</span></a></span>
  </div></header>`;
};
export const footer = () => `<footer class="band foot"><div class="wrap"><span>R-PACED Model: Teachers' Pedagogical Transformation at the Pace of Society</span><button class="link" type="button" data-aksi="kutip">Cara mengutip R-PACED</button><a href="#tentang-data">Tentang data</a></div></footer>`;
export const halaman = (cur, isi, kelas = '') => `${topbar(cur)}<main id="isi" ${kelas ? `class="${kelas}"` : ''}>${isi}</main>${footer()}`;
export const loading = t => `<div class="loading" role="status"><div class="lbar"><b></b></div><h2 style="margin-top:18px">${t}</h2><p class="mut">Biasanya 10 sampai 60 detik. Jangan tutup halaman ini.</p></div>`;
export const labelContoh = o => (o?.demo ? '<span class="status">Contoh hasil, bukan bacaan atas isian Anda. Isinya dibuat untuk isian contoh.</span>' : '');

const peran = () => `<fieldset class="field" style="border:0;padding:0;margin:0 0 6px"><legend style="font-weight:700;margin-bottom:8px">Masuk sebagai</legend>
   <div class="seg">
    <label><input type="radio" name="mrole" value="guru"><span class="ic" style="background:var(--tea)"></span><span>Guru<small>Petakan pace saya</small></span></label>
    <label><input type="radio" name="mrole" value="peneliti"><span class="ic" style="background:var(--soc)"></span><span>Peneliti<small>Rancang penelitian</small></span></label>
   </div></fieldset>
  <div class="err" id="merr" role="alert"></div>`;
export const depan = () => `<main class="gate" id="isi">
 <section class="stage" aria-label="R-PACED">${motionLogo()}<p class="wm">R-PACED</p><p class="tg">Teachers' Pedagogical Transformation at the Pace of Society</p></section>
 <section class="panel"><form id="fMasuk" novalidate>
  <h1 style="font-size:clamp(28px,4vw,38px)">Mulai</h1>
  <p class="mut">Khusus yang sudah diundang. Pilih peran, lalu masuk dengan email Google yang didaftarkan.</p>
  ${peran()}
  <button type="submit" style="width:100%;justify-content:center;margin-top:14px">Masuk dengan Google</button>
  <p class="small mut" style="margin:10px 0 0">Google memberikan nama, email, foto, dan ID akun ke layanan Firebase. Isian Anda tidak dikirim${KONTRIBUSI_AKTIF ? ', kecuali bila Anda memilih menyumbangkannya' : ''}.</p>
  <div class="alt"><a href="#tentang">Apa itu R-PACED?</a><a href="#tentang-data">Tentang data</a><a href="#admin">Masuk sebagai admin</a></div>
 </form></section></main>`;

/* ---------- tentang ---------- */
const INTRO = {
  guru: 'R-PACED membantu Anda melihat pace (laju dan ritme) memakai AI dalam mengajar. Bukan untuk menilai cepat atau lambat, tetapi untuk melihat apakah pace Anda sesuai dengan kesiapan Anda, kebutuhan siswa, dan dukungan sekolah.',
  peneliti: 'R-PACED adalah model transformasi pedagogis guru pada pace masyarakat. Di platform ini, setiap penelitian dikaitkan dengan pilar R-PACED, sementara desain dan keputusan akhir tetap milik peneliti.'
};
const intro = p => `<section class="band welcome"><div class="wrap"><span class="pill ${p === 'guru' ? 'g' : 'p'}">Untuk ${p}</span><h1>Tentang R-PACED</h1><p class="lead" style="margin:0;max-width:62ch">${INTRO[p]}</p></div></section>`;
const model = tingkat => `<section class="hero band"><div class="wrap">
 <${tingkat} style="color:#fff;max-width:20ch">Transformasi mengajar yang mengikuti pace guru dan siswa.</${tingkat}>
 <p style="font-size:19px">R-PACED memandang pace (laju dan ritme mengadopsi AI) bukan sebagai lomba cepat. Yang penting adalah kesesuaian pace dengan kesiapan guru, kebutuhan siswa, dan dukungan sekolah. Ketuk bagian mana pun pada diagram untuk membaca maknanya.</p>
 <div class="grid" style="margin-top:20px">
  <div><p class="small swipe" style="color:#c3c9db;margin:0 0 8px">Geser ke samping untuk melihat seluruh diagram.</p><div class="dia" tabindex="0" role="group" aria-label="Diagram model, bisa digeser">${diagram(ui.node)}</div>
   <div class="ctrl"><button type="button" id="play" data-aksi="putar">Putar alur model</button><button type="button" class="ghost" data-aksi="kutip">Cara mengutip R-PACED</button></div>
   <details class="txt"><summary>Baca alur model sebagai teks</summary><ol>
    <li><b>Pace of society</b>: perkembangan AI, kebijakan, dan Society 5.0 menekan seluruh lapisan sekolah.</li>
    <li><b>Foundation of pace</b>: Professional Learning and Development (D) dan School Ecosystem Support (E) mengubah tekanan menjadi kesempatan belajar.</li>
    <li><b>Capacity and pedagogy</b>: Digital Pedagogy (P, sisi sosial) dan Digital Capacity (C, sisi teknis) bertemu di pedagogical mediation (M1).</li>
    <li><b>M1</b> mengatur pace: mempercepat, menyesuaikan, atau menahan AI, menuju AI Teaching Transformation (A).</li>
    <li><b>Responsive learning experience</b> (R) di kelas menjadi arah seluruh proses.</li>
    <li><b>Pace check</b>: paced transformation, atau pace gap (lagging atau dragged along).</li>
    <li><b>M3 reflection feedback</b> mengembalikan pengalaman praktik menjadi fondasi berikutnya.</li>
   </ol><p class="small">Sumber: Disertasi, 2026, Gambar 4.8 dan 4.9. Jalur statistik PLS-SEM tidak ditampilkan pada gambar substantif ini.</p></details>
  </div>
  ${infoPanel(ui.node)}
 </div></div></section>`;
const prinsip = () => `<section class="band"><div class="wrap"><h2>Lima prinsip</h2>
 <div class="prin" style="margin-top:18px">${PRIN.map((p, i) => `<div><b>${i + 1}</b>${esc(p[0])}</div>`).join('')}</div>
 <p class="small mut" style="margin-top:14px">Sumber: Disertasi, 2026, Subbab 5.2.1.2. Generasi guru dipakai sebagai lensa pembanding, bukan penentu pace.</p></div></section>`;
const pilar = () => `<section class="band" style="padding-bottom:0"><div class="wrap"><h2>Enam pilar untuk mengaitkan penelitian</h2><p class="mut">Setiap penelitian di platform ini punya satu pilar utama dan paling banyak dua pilar pendukung.</p>
 <div class="pilars" style="margin-top:14px">${Object.entries(PILAR).map(([k, [n, c, col]]) => `<div class="pl utama" style="--pc:var(${col})"><span class="L">${k}</span><span class="n">${n}</span><span class="c">${c}</span></div>`).join('')}</div>
 <h3 style="margin-top:22px">Lima arah penelitian lanjutan (Tabel 4.19)</h3><ol>${ARAH.map(a => `<li><b>${esc(a.t)}</b> <span class="mut small">${esc(a.k)}</span></li>`).join('')}</ol></div></section>`;
export const tentang = p => halaman(p ? `${p}-tentang` : 'tentang', p === 'peneliti' ? intro(p) + model('h2') + pilar() + prinsip() : p === 'guru' ? intro(p) + model('h2') + prinsip() : model('h1') + prinsip());

/* ---------- data dan akun ---------- */
export const tentangData = () => halaman('tentang-data', `<div class="wrap" style="max-width:820px">
 <h1>Tentang data</h1><p class="lead">Di versi uji coba ini, isian Anda hanya ada di browser perangkat ini.</p>
 <div class="scroll"><table><tbody>
  <tr><th scope="row">Apa yang disimpan</th><td>Di perangkat: nama panggilan, peran, email, ID akun, isian, dan rencana. Di server (Google Firestore, Jakarta): email yang diundang beserta catatan admin, serta nama, email, peran, dan waktu terakhir masuk Anda.</td></tr>
  <tr><th scope="row">Akun Google</th><td>Hanya untuk masuk. Nama, email, foto profil, dan ID akun disimpan oleh Google Firebase Authentication, yang juga mencatat alamat IP. Admin R-PACED bisa melihat daftar akun, tetapi tidak isiannya. Anda bisa menghapus akun di menu Akun.</td></tr>
  ${KONTRIBUSI_AKTIF ? `<tr><th scope="row">Sumbangan isian (pilihan)</th><td>Hanya bila guru mencentang persetujuan: salinan lima isian disimpan di Google Firestore (Jakarta) dengan ID akun, tanpa nama dan email. Seminggu sekali isian itu diproses oleh Claude (Anthropic, di luar Indonesia) menjadi laporan gabungan yang ditinjau peneliti sebelum terbit. Pemilik proyek bisa melihat salinan itu. Disimpan ${esc(LAMA_SIMPAN)}, atau sampai ditarik. Menarik sumbangan tidak mengubah laporan yang sudah terbit. Persetujuan etik: ${esc(NOMOR_ETIK)}.</td></tr>` : ''}
  <tr><th scope="row">Di mana</th><td>Di penyimpanan browser perangkat ini. ${KONTRIBUSI_AKTIF ? 'Isian tidak dikirim ke server, kecuali salinan yang Anda pilih untuk disumbangkan.' : 'Isian tidak dikirim ke server mana pun, dan pembuat situs tidak bisa melihatnya.'}</td></tr>
  <tr><th scope="row">Siapa yang bisa melihat</th><td>Siapa pun yang memakai browser yang sama. Bila perangkat dipakai bersama, hapus data setelah selesai.</td></tr>
  <tr><th scope="row">Yang keluar dari perangkat</th><td>Kata kunci topik, hanya saat Anda menekan "Cari rujukan dasar" (dikirim ke Crossref) atau membuka pencarian web. ${KONTRIBUSI_AKTIF ? 'Salinan isian, hanya bila guru menyumbangkannya. ' : ''}Saat masuk, aplikasi memuat kode dari Google dan memeriksa akses Anda di server. Penyedia hosting (GitHub) mencatat kunjungan seperti situs pada umumnya.</td></tr>
  <tr><th scope="row">Berapa lama</th><td>Isian: sampai Anda menghapusnya, atau browser membersihkan data situs. Akun dan profil: sampai Anda menghapus akun. Email di daftar undangan disimpan sampai dihapus admin.</td></tr>
  <tr><th scope="row">Dasar hukum dan etik</th><td>UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi. Aplikasi ini belum mengumpulkan data penelitian. Halaman ini akan diperbarui sebelum isian disimpan secara daring.</td></tr>
 </tbody></table></div>
 <div class="ctrl"><button type="button" class="ghost" data-aksi="unduhData">Unduh data saya</button><button type="button" class="danger" data-aksi="hapusData">Hapus data saya</button></div>
</div>`, 'band');

export const akun = () => {
  const lain = S.user.role === 'guru' ? 'peneliti' : 'guru';
  const pasang = terpasang() ? '<p class="mut">Aplikasi sudah terpasang di perangkat ini.</p>'
    : bisaPasang() ? '<p>Buka R-PACED langsung dari layar utama, juga saat luring.</p><button type="button" data-aksi="pasang">Pasang aplikasi</button>'
      : iosSafari() ? '<p>Di iPhone atau iPad: ketuk tombol <b>Bagikan</b>, lalu pilih <b>Tambah ke Layar Utama</b>. Data di aplikasi terpasang terpisah dari data di Safari.</p>'
        : '<p>Buka menu browser Anda, lalu pilih <b>Pasang aplikasi</b> atau <b>Tambahkan ke layar utama</b>.</p>';
  return halaman('akun', `<div class="wrap" style="max-width:720px"><h1>Akun</h1>
  ${S.user.uid ? `<section class="set"><h2>Akun Google</h2><p style="overflow-wrap:anywhere">Masuk sebagai <b>${esc(S.user.email)}</b>.</p></section>` : '<section class="set"><h2>Pratinjau admin</h2><p>Halaman ini dibuka dari menu developer, tanpa akun pengguna.</p></section>'}
  <section class="set"><h2>Profil</h2><form id="fNama"><div class="field"><label for="anama">Nama panggilan</label><input id="anama" maxlength="60" autocomplete="nickname" value="${esc(S.user.name)}"></div><button type="submit" class="ghost">Simpan nama</button></form></section>
  <section class="set"><h2>Peran</h2><p>Anda masuk sebagai <b>${S.user.role}</b>. Isian guru dan peneliti disimpan terpisah.</p><button type="button" class="ghost" data-aksi="gantiPeran" data-arg="${lain}">Ganti ke akun ${lain}</button></section>
  <section class="set"><h2>Pasang di perangkat</h2>${pasang}</section>
  ${kotakSumbangan('set')}
  <section class="set"><h2>Data saya</h2><p>Isian hanya ada di browser ini. <a href="#tentang-data">Baca tentang data</a></p><div class="ctrl" style="margin-top:0"><button type="button" class="ghost" data-aksi="unduhData">Unduh data saya</button><button type="button" class="danger" data-aksi="hapusData">Hapus data saya</button></div></section>
  <section class="set"><h2>Keluar</h2><p>Isian tetap tersimpan di perangkat ini dan muncul lagi saat Anda masuk${S.user.uid ? ' dengan akun yang sama' : ''}.</p><button type="button" class="ghost" data-aksi="keluar">Keluar</button></section>
  ${S.user.uid ? '<section class="set"><h2>Hapus akun</h2><p>Menghapus akun R-PACED Anda dan isiannya di browser ini.</p><button type="button" class="danger" data-aksi="hapusAkun">Hapus akun</button></section>' : ''}
  <p class="small mut">Versi ${VERSI}</p></div>`, 'band');
};

export const pemulihan = () => `<main class="band" id="isi"><div class="wrap" style="max-width:640px"><h1>Halaman ini gagal ditampilkan</h1><p>Isian Anda masih tersimpan di perangkat ini. Muat ulang halaman. Bila tetap gagal, unduh data Anda sebagai cadangan sebelum menghapusnya.</p>
 <div class="ctrl"><button type="button" data-aksi="muatUlang">Muat ulang</button><button type="button" class="ghost" data-aksi="unduhData">Unduh data saya</button><button type="button" class="danger" data-aksi="hapusData">Hapus data saya</button></div></div></main>`;
