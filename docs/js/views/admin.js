/* Kelola pengguna. Dimuat hanya saat #admin dibuka. Tombol memakai data-adm, formulir berawalan "adm". */
import { uraikanEmail, periksaDomain, sandiAcak, emailMesin, pesanUndangan } from '../akses.js';
import { adminSaya, masukAdmin, keluarAdmin, aturUlangSandi, buatAkun, pesanGalatMasuk } from '../auth.js';
import { $, esc, salin, toast, tglPanjang } from '../util.js';
import { olahLaporan } from '../laporan.js';
import { bagianGuru, bagianPeneliti } from './bersama.js';
import { BRAND } from './umum.js';

const TAB = { undangan: 'Undangan', domain: 'Domain', pengguna: 'Pengguna', laporan: 'Laporan', staf: 'Admin & mesin' };
/* Pratinjau yang dibuka dan hapus yang menunggu ketukan kedua. */
let lihat = null, yakin = '';
let saya, tab = 'undangan', data = null, galat = '', sibuk = false, rahasia = null, app;
export const pasang = a => { app = a; };

export async function buka() {
  galat = '';
  try {
    saya = await adminSaya();
    if (saya) await muatData();
  } catch (e) { saya ??= null; galat = pesanGalatMasuk(e); }
  app.segar();
}
const muatData = async () => {
  const nama = ['undangan', 'domain', 'pengguna', 'staf'];
  const isi = await Promise.all(nama.map(n => saya.data.daftar(n)));
  data = Object.fromEntries(nama.map((n, i) => [n, isi[i].sort((a, b) => a.id.localeCompare(b.id))]));
  /* Terpisah: bila aturan Firestore yang baru belum dipasang, tab lain tetap bisa dipakai. */
  data.laporan = await saya.data.daftar('laporan').then(l => l.sort((a, b) => b.id.localeCompare(a.id)), () => null);
};
const pratinjau = () => {
  const l = olahLaporan(lihat.l);
  return `<section class="pratinjau" aria-label="Pratinjau laporan ${esc(l.id)}"><h2>Pratinjau ${esc(l.id)} (${l.status})</h2><p class="lead">${esc(l.ringkasan)}</p>
   ${lihat.mutu.length ? `<div class="remind"><b>Catatan mutu data (hanya admin)</b><ul>${lihat.mutu.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
   <h3>Dilihat guru</h3>${bagianGuru(l)}<h3 style="margin-top:32px">Dilihat peneliti</h3>${bagianPeneliti(l)}</section>`;
};

/* Satu tindakan pada satu waktu; daftar dimuat ulang setelahnya. */
async function jalankan(tugas, pesan) {
  if (sibuk) return false;
  sibuk = true;
  galat = '';
  let ok = false;
  try {
    await tugas();
    await muatData();
    ok = true;
    if (pesan) toast(pesan);
  } catch (e) { console.warn('Admin:', e.code || e.message); galat = pesanGalatMasuk(e); }
  sibuk = false;
  app.segar();
  return ok;
}

/* ---------- tampilan ---------- */
const kepala = () => `<header class="top"><div class="wrap"><a class="brand" href="#depan" aria-label="R-PACED, ke halaman depan">${BRAND}</a>${saya ? '<button type="button" class="ghost sm" data-adm="keluar">Keluar admin</button>' : '<a class="btn ghost sm" href="#depan">Halaman depan</a>'}</div></header>`;
const bingkai = isi => `${kepala()}<main id="isi" class="band"><div class="wrap adm">${isi}</div></main>`;
const pesan = () => `<div class="err" role="alert">${esc(galat)}</div>`;
const tombol = (aksi, arg, teks, kelas = 'ghost sm') => `<button type="button" class="${kelas}" data-adm="${aksi}" data-arg="${esc(arg)}">${teks}</button>`;
const baris = (judul, rincian, aksi = '') => `<li data-cari="${esc((judul + ' ' + rincian).toLowerCase())}"><div><b>${esc(judul)}</b><span>${esc(rincian)}</span></div><div class="aksi">${aksi}</div></li>`;
const daftar = (isi, kosong) => (isi.length ? `<ul class="daftar">${isi.join('')}</ul>` : `<p class="mut">${kosong}</p>`);
const tgl = t => (t?.toDate ? tglPanjang(t.toDate()) : '');
const bidang = (id, label, atribut = '') => `<div class="field"><label for="${id}">${label}</label><input id="${id}" ${atribut}></div>`;

const formMasuk = () => bingkai(`<h1>Masuk admin</h1><p class="mut">Khusus pengelola R-PACED. Guru dan peneliti masuk dengan Google di halaman depan.</p>
 <form id="admMasuk" novalidate>${bidang('admEmail', 'Email admin', 'type="email" autocomplete="username"')}${bidang('admSandi', 'Kata sandi', 'type="password" autocomplete="current-password"')}
  ${pesan()}<div class="ctrl"><button type="submit">Masuk sebagai admin</button><button type="button" class="link" data-adm="lupa">Lupa kata sandi</button></div></form>`);

const bagian = {
  undangan: () => `<form id="admUndang"><div class="field"><label for="admBanyak">Email yang diundang</label><textarea id="admBanyak" rows="3" placeholder="satu email per baris, boleh banyak"></textarea></div>
    ${bidang('admCatatan', 'Catatan (opsional)', 'maxlength="200" placeholder="misalnya: Guru SDN 1, gelombang 1"')}
    <div class="ctrl"><button type="submit">Undang</button><button type="button" class="ghost" data-adm="salinPesan" data-arg="">Salin pesan undangan</button></div></form>
    <h2>Daftar undangan (${data.undangan.length})</h2>${bidang('admCari', 'Cari email atau catatan', 'type="search"')}
    ${daftar(data.undangan.map(u => baris(u.id, [u.aktif ? 'Aktif' : 'Dicabut', u.catatan, tgl(u.dibuatPada)].filter(Boolean).join(' · '),
      u.aktif ? tombol('salinPesan', u.id, 'Salin pesan') + tombol('cabut', u.id, 'Cabut', 'danger sm') : tombol('aktifkan', u.id, 'Aktifkan lagi'))), 'Belum ada undangan. Tambahkan email di atas.')}`,
  domain: () => `<p>Semua akun Google dengan domain ini boleh masuk tanpa undangan. Email yang dicabut di tab Undangan tetap ditolak.</p>
    <form id="admDomain">${bidang('admNamaDomain', 'Domain', 'placeholder="uny.ac.id" autocapitalize="off"')}<div class="ctrl"><button type="submit">Izinkan domain</button></div></form>
    <h2>Domain diizinkan</h2>${daftar(data.domain.map(d => baris(d.id, tgl(d.dibuatPada), tombol('hapusDomain', d.id, 'Hapus', 'danger sm'))), 'Belum ada domain. Hanya email yang diundang yang bisa masuk.')}`,
  pengguna: () => {
    const izin = new Map(data.undangan.map(u => [u.id, u.aktif])), dom = new Set(data.domain.map(d => d.id));
    return `<h2>Sudah pernah masuk (${data.pengguna.length})</h2>${bidang('admCari', 'Cari nama atau email', 'type="search"')}
    ${daftar(data.pengguna.map(p => {
      const aktif = izin.has(p.email) ? izin.get(p.email) : dom.has(p.email.split('@')[1]);
      return baris(p.email, [p.nama, p.peran, aktif ? 'Punya akses' : 'Akses dicabut', `Terakhir ${tgl(p.terakhir)}`].join(' · '),
        aktif ? tombol('cabut', p.email, 'Cabut akses', 'danger sm') : tombol('aktifkan', p.email, 'Beri akses lagi'));
    }), 'Belum ada yang masuk.')}`;
  },
  laporan: () => (data.laporan === null ? '<p>Laporan belum bisa dibaca. Pasang firestore.rules yang baru di Firebase console, lalu muat ulang.</p>'
    : `<p>Draf dibuat oleh tugas terjadwal. Baca dulu seluruhnya sebelum menerbitkan: pastikan tidak ada nama orang atau sekolah, klaim berlebihan, atau saran yang tidak pantas.</p>
    ${daftar(data.laporan.map(l => baris(l.id, `${l.status === 'terbit' ? 'Terbit' : 'Draf'} · ${l.jumlah} isian`,
      tombol('pratinjau', l.id, lihat?.l.id === l.id ? 'Tutup' : 'Pratinjau')
      + (l.status === 'terbit' ? tombol('tarikLaporan', l.id, 'Tarik') : tombol('terbitkan', l.id, 'Terbitkan', 'sm'))
      + tombol('hapusLaporan', l.id, yakin === l.id ? 'Ketuk lagi untuk menghapus' : 'Hapus', 'danger sm'))), 'Belum ada laporan.')}
    ${lihat ? pratinjau() : ''}
    <h2>Data uji</h2><p>Dua belas isian karangan untuk mencoba tugas terjadwal. Hapus lagi sebelum guru mulai menyumbang, agar tidak tercampur.</p>
    <div class="ctrl">${tombol('isiUji', '', 'Isi 12 data uji')}${tombol('hapusUji', '', 'Hapus data uji', 'danger sm')}</div>`),
  staf: () => `${rahasia ? `<div class="remind" role="status"><b>Salin sekarang. Kata sandi ini hanya tampil sekali.</b><code>RPACED_EMAIL=${esc(rahasia.email)}<br>RPACED_SANDI=${esc(rahasia.sandi)}</code><div class="ctrl">${tombol('salinRahasia', '', 'Salin kredensial')}${tombol('tutupRahasia', '', 'Sudah disimpan')}</div></div>` : ''}
    <form id="admStaf"><fieldset class="field"><legend>Jenis akun</legend><label><input type="radio" name="admJenis" value="mesin" checked> Mesin (hanya mengelola undangan)</label><label><input type="radio" name="admJenis" value="analis"> Analis (hanya membuat draf laporan)</label><label><input type="radio" name="admJenis" value="admin"> Admin (akses penuh)</label></fieldset>
    ${bidang('admNama', 'Nama', 'maxlength="60" placeholder="misalnya: Sistem sekolah"')}
    ${bidang('admEmailBaru', 'Email (hanya untuk admin)', 'type="email" autocomplete="off"')}
    <div class="ctrl"><button type="submit">Buat akun</button></div></form>
    <h2>Akun admin dan mesin</h2>${daftar(data.staf.map(s => baris(s.nama || s.email || s.id, [s.jenis, s.aktif ? 'Aktif' : 'Nonaktif', s.email].filter(Boolean).join(' · '),
      s.id === saya.uid ? '<span class="pill">Anda</span>'
        : (s.jenis !== 'admin' && s.aktif ? tombol('gantiKunci', s.id, 'Ganti kredensial') : '') + (s.jenis === 'admin' && s.email ? tombol('aturUlang', s.email, 'Kirim atur ulang sandi') : '') + tombol('saklarStaf', s.id, s.aktif ? 'Nonaktifkan' : 'Aktifkan', s.aktif ? 'danger sm' : 'ghost sm'))), '')}`
};

export function admin() {
  if (saya === undefined) return bingkai('<p role="status">Memeriksa akses admin…</p>');
  if (!saya) return formMasuk();
  return bingkai(`<h1>Kelola pengguna</h1><p class="mut">Masuk sebagai ${esc(saya.email)}. <a href="#dev">Menu developer</a></p>
   <div class="tabadm" role="group" aria-label="Bagian kelola">${Object.entries(TAB).map(([k, v]) => `<button type="button" class="${k === tab ? '' : 'ghost'} sm" aria-pressed="${k === tab}" data-adm="tab" data-arg="${k}">${v}</button>`).join('')}</div>
   ${pesan()}${data ? bagian[tab]() : `<div class="ctrl">${tombol('muatUlang', '', 'Muat ulang daftar')}</div>`}`);
}

/* ---------- tindakan ---------- */
async function buatStaf(jenis, nama, email) {
  const sandi = sandiAcak();
  const uid = await buatAkun(email, sandi);
  await saya.data.stafBaru(saya.uid, uid, { jenis, nama, email });
  if (jenis !== 'admin') rahasia = { email, sandi };
  else await aturUlangSandi(email);
}
const AKSI = {
  tab: k => { tab = k; galat = ''; app.segar(); },
  muatUlang: () => jalankan(async () => {}),
  keluar: async () => { await keluarAdmin(); saya = null; data = rahasia = null; galat = ''; app.keluar(); },
  lupa: async () => {
    const email = $('#admEmail').value.trim();
    if (!email) { galat = 'Isi email admin dulu.'; app.segar(); return; }
    try { await aturUlangSandi(email); toast('Bila email terdaftar, tautan atur ulang sudah dikirim.'); } catch (e) { galat = pesanGalatMasuk(e); app.segar(); }
  },
  pratinjau: async id => {
    if (lihat?.l.id === id) { lihat = null; app.segar(); return; }
    const c = await saya.data.catatanLaporan(id).catch(() => null);
    lihat = { l: data.laporan.find(x => x.id === id), mutu: (c?.mutu || []).map(String) };
    app.segar();
  },
  terbitkan: id => jalankan(() => saya.data.terbitkan(saya.uid, id), 'Laporan terbit untuk guru dan peneliti'),
  tarikLaporan: id => jalankan(() => saya.data.tarikLaporan(id), 'Laporan ditarik menjadi draf'),
  hapusLaporan: id => {
    if (yakin !== id) { yakin = id; app.segar(); return; }
    yakin = '';
    lihat = null;
    return jalankan(() => saya.data.hapusLaporan(id), 'Laporan dihapus');
  },
  isiUji: async () => { const { DATA_UJI } = await import('../datauji.js'); return jalankan(() => saya.data.isiUji(DATA_UJI), 'Data uji terisi'); },
  hapusUji: async () => { const { DATA_UJI } = await import('../datauji.js'); return jalankan(() => saya.data.hapusUji(DATA_UJI.length), 'Data uji dihapus'); },
  salinPesan: email => salin(pesanUndangan(email)),
  cabut: email => jalankan(() => saya.data.aturUndangan(saya.uid, email, false), 'Akses dicabut'),
  aktifkan: email => jalankan(() => saya.data.aturUndangan(saya.uid, email, true), 'Akses diberikan lagi'),
  hapusDomain: d => jalankan(() => saya.data.hapusDomain(d), 'Domain dihapus'),
  saklarStaf: id => { const s = data.staf.find(x => x.id === id); return jalankan(() => saya.data.aktifkanStaf(s, !s.aktif), s.aktif ? 'Akun dinonaktifkan' : 'Akun diaktifkan'); },
  gantiKunci: id => {
    const s = data.staf.find(x => x.id === id);
    return jalankan(async () => { await buatStaf(s.jenis, s.nama, emailMesin(s.nama)); await saya.data.aktifkanStaf(s, false); }, 'Kredensial baru dibuat, yang lama dinonaktifkan');
  },
  aturUlang: email => jalankan(() => aturUlangSandi(email), 'Tautan atur ulang dikirim'),
  salinRahasia: () => salin(`RPACED_EMAIL=${rahasia.email}\nRPACED_SANDI=${rahasia.sandi}`),
  tutupRahasia: () => { rahasia = null; app.segar(); }
};

const KIRIM = {
  async admMasuk() {
    if (sibuk) return;
    sibuk = true;
    galat = '';
    try {
      saya = await masukAdmin($('#admEmail').value.trim(), $('#admSandi').value);
      await muatData();
    } catch (e) { galat = pesanGalatMasuk(e); }
    sibuk = false;
    app.segar();
  },
  async admUndang() {
    const { sah, salah } = uraikanEmail($('#admBanyak').value), catatan = $('#admCatatan').value.trim();
    if (salah.length || !sah.length) { toast(salah.length ? `Periksa penulisan: ${salah.join(', ')}` : 'Tulis minimal satu email'); return; }
    await jalankan(async () => { for (const e of sah) await saya.data.aturUndangan(saya.uid, e, true, catatan); }, `${sah.length} email diundang`);
  },
  async admDomain() {
    const r = periksaDomain($('#admNamaDomain').value);
    if (r.galat) { galat = r.galat; app.segar(); return; }
    await jalankan(() => saya.data.tambahDomain(saya.uid, r.domain), `${r.domain} diizinkan`);
  },
  async admStaf() {
    const jenis = $('input[name=admJenis]:checked').value, nama = $('#admNama').value.trim();
    const email = jenis !== 'admin' ? emailMesin(nama) : $('#admEmailBaru').value.trim().toLowerCase();
    if (!nama) { toast('Nama akun belum diisi'); return; }
    if (!uraikanEmail(email).sah.length) { toast('Isi email admin yang benar'); return; }
    await jalankan(() => buatStaf(jenis, nama, email), jenis !== 'admin' ? 'Akun dibuat' : 'Admin dibuat. Email atur kata sandi dikirim.');
  }
};

document.addEventListener('click', e => { const b = e.target.closest('[data-adm]'); if (b) AKSI[b.dataset.adm](b.dataset.arg); });
document.addEventListener('submit', e => { KIRIM[e.target.id]?.(); });
/* Menyaring tanpa menggambar ulang, agar fokus tetap di kolom cari. */
document.addEventListener('input', e => {
  if (e.target.id !== 'admCari') return;
  const q = e.target.value.trim().toLowerCase();
  document.querySelectorAll('.daftar li').forEach(li => { li.hidden = !li.dataset.cari.includes(q); });
});
