import { GSTEPS, ORDER, RSTEPS } from './model.js';
import { DEMO_G, SAMPLE_GT, SAMPLE_R } from './contoh.js';
import { S, ui, save, load, hapusSemua, cadangan, risetBaru, bukaAkun, tutupAkun, perluTanyaSalin } from './store.js';
import { siapkan, pantau, masukGoogle, masihBerizin, keluarGoogle, hapusAkunGoogle, adminSaya, pesanGalatMasuk } from './auth.js';
import { $, salin, tenang, terisi, toast, unduh } from './util.js';
import { aiSiap, analisis, pesanGalat } from './ai.js';
import { cariRujukan } from './rujukan.js';
import { olahGuru, kemajuan } from './olah.js';
import * as R from './rencana.js';
import * as umum from './views/umum.js';
import * as guru from './views/guru.js';
import * as pen from './views/peneliti.js';
import * as bersama from './views/bersama.js';
import { infoPanel } from './views/gambar.js';
import { mulaiPwa, pasang } from './pwa.js';

/* ---------- rute ---------- */
let dev = null, bolehDev = false, adm = null;
const RUTE = {
  depan: [umum.depan, 'Mulai'],
  tentang: [() => umum.tentang(''), 'Tentang R-PACED'],
  'guru-tentang': [() => umum.tentang('guru'), 'Tentang R-PACED'],
  'peneliti-tentang': [() => umum.tentang('peneliti'), 'Tentang R-PACED'],
  'tentang-data': [umum.tentangData, 'Tentang data'],
  akun: [umum.akun, 'Akun', '*'],
  'guru-beranda': [guru.beranda, 'Beranda guru', 'guru'],
  guru: [guru.isian, 'Petakan pace', 'guru'],
  'guru-hasil': [guru.hasil, 'Peta pace saya', 'guru'],
  'peneliti-beranda': [pen.beranda, 'Beranda peneliti', 'peneliti'],
  peneliti: [pen.isian, 'Rancang penelitian', 'peneliti'],
  'peneliti-analisis': [pen.analisis, 'Analisis penelitian', 'peneliti'],
  'peneliti-rencana': [pen.rencana, 'Rencana penelitian', 'peneliti'],
  laporan: [bersama.laporan, 'Laporan bersama', '*'],
  admin: [() => (adm ? adm.admin() : umum.loading('Memuat halaman admin…')), 'Kelola pengguna'],
  dev: [() => (bolehDev && dev ? dev.dev() : umum.loading('Memeriksa akses…')), 'Menu developer']
};
const rute = () => {
  const h = location.hash.slice(1), r = RUTE[h];
  if (!r) return umum.homeOf();
  if (h === 'depan' && S.user) return umum.homeOf();
  if (r[2] && !S.user) return 'depan';
  if (r[2] && r[2] !== '*' && r[2] !== S.user.role) {
    setTimeout(() => toast(`Halaman itu untuk akun ${r[2]}. Ganti peran di menu Akun.`), 50);
    return umum.homeOf();
  }
  return h;
};

let kini = '';
function render() {
  const h = rute(), pindah = h !== kini;
  if (location.hash.slice(1) !== h) history.replaceState(null, '', '#' + h);
  if (pindah) berhenti();
  kini = h;
  if (h === 'depan' || S.user?.uid) siapkan().catch(() => {}); // siap sebelum diketuk, agar popup tidak diblokir
  const fokus = pindah ? null : document.activeElement?.id;
  let html;
  try { html = RUTE[h][0](); } catch (e) { console.error(e); html = umum.pemulihan(); }
  document.body.classList.toggle('publik', !S.user);
  $('#app').innerHTML = html;
  document.title = RUTE[h][1].includes('R-PACED') ? RUTE[h][1] : `${RUTE[h][1]} · R-PACED`;
  if (pindah) {
    scrollTo(0, 0);
    const j = $('main h1');
    if (j && h !== 'depan') { j.tabIndex = -1; j.focus({ preventScroll: true }); }
  } else if (fokus) document.getElementById(fokus)?.focus({ preventScroll: true });
  if (S.user?.uid && /beranda|akun|laporan/.test(h)) bersama.muat();
  if (h === 'admin' && pindah) muatAdmin();
  if (h === 'dev') muatDev(pindah);
}
const go = h => { if (location.hash === '#' + h) render(); else location.hash = h; };
/* Render ulang tanpa menggeser posisi baca. */
const segar = () => { const y = scrollY; render(); scrollTo(0, y); };
const gulir = (id, posisi = 'start') => document.getElementById(id)?.scrollIntoView({ block: posisi, behavior: tenang() ? 'auto' : 'smooth' });

const muatGaya = href => {
  const css = Object.assign(document.createElement('link'), { rel: 'stylesheet', href });
  const siap = new Promise(ok => { css.onload = css.onerror = ok; });
  document.head.append(css);
  return siap;
};
async function muatAdmin() {
  if (!adm) {
    const siap = muatGaya('css/admin.css');
    const m = await import('./views/admin.js');
    await siap;
    m.pasang({ segar, keluar: () => { bolehDev = false; if (!S.user?.uid) S.user = null; segar(); } });
    adm = m;
    render();
  }
  adm.buka();
}
/* Menu developer hanya untuk admin. Selain itu diarahkan ke halaman depan. */
async function muatDev(pindah) {
  if (!bolehDev) {
    bolehDev = Boolean(await adminSaya().catch(() => null));
    if (kini !== 'dev') return;
    if (!bolehDev) { go(umum.homeOf()); toast('Menu developer hanya untuk admin'); return; }
    if (dev) render();
  }
  if (!dev) {
    const siap = muatGaya('css/dev.css');
    const m = await import('./views/dev.js');
    await siap;
    m.devPasang({ render, go });
    dev = m;
    render();
    pindah = true;
  }
  if (pindah && kini === 'dev') setTimeout(dev.devTampil, 30);
}

/* ---------- animasi alur model ---------- */
let idx = -1;
function berhenti() {
  clearInterval(ui.timer);
  ui.timer = null;
  idx = -1;
  const s = $('#dsvg');
  s?.classList.remove('play');
  s?.querySelectorAll('.dim').forEach(e => e.classList.remove('dim'));
  if ($('#play')) $('#play').textContent = 'Putar alur model';
}
function pilihNode(k) {
  ui.node = k;
  document.querySelectorAll('#dsvg .node').forEach(n => n.classList.toggle('sel', n.dataset.n === k));
  $('#info').outerHTML = infoPanel(k);
}
function melangkah() {
  if (!$('#dsvg') || ++idx >= ORDER.length) { berhenti(); return; }
  document.querySelectorAll('#dsvg [data-s]').forEach(e => e.classList.toggle('dim', +e.dataset.s > idx));
  pilihNode(ORDER[idx]);
}
function putar() {
  if (ui.timer) { berhenti(); return; }
  if (tenang()) { pilihNode(ORDER[(ORDER.indexOf(ui.node) + 1) % ORDER.length]); return; }
  $('#dsvg').classList.add('play');
  $('#play').textContent = 'Jeda alur';
  melangkah();
  ui.timer = setInterval(melangkah, 2600);
}

/* ---------- analisis ---------- */
async function jalankan(kunci, slot, tugas, terima) {
  if (ui.busy) return;
  ui.busy = kunci;
  ui.err[slot] = '';
  render();
  try {
    if (!navigator.onLine) throw Object.assign(new Error('luring'), { code: 'luring' });
    terima(await analisis(tugas));
    save();
  } catch (e) { ui.err[slot] = pesanGalat(e); }
  ui.busy = null;
  render();
}
function petaGuru(contoh) {
  if (contoh) { S.g.ai = { ...olahGuru(DEMO_G), demo: true }; save(); render(); scrollTo(0, 0); return; }
  jalankan('g', 'g', 'guru', v => { S.g.ai = { ...olahGuru(v), demo: false }; });
}
const BAGIAN = { 1: 'r-sec-1', 2: 'r-sec-2', 4: 'r-sec-4' };
function tahap(n, opsi) {
  if (opsi === 'contoh') { ui.err.r = ''; R.contohTahap[n](); save(); segar(); gulir(BAGIAN[n]); return; }
  const terima = { 1: v => R.terimaPaham(v, { lagi: opsi === 'lagi' }), 2: v => R.terimaRencana(v), 4: v => R.terimaSimulasi(v) }[n];
  jalankan('r' + n, 'r', ['', 'paham', 'rencana', '', 'simulasi'][n], terima).then(() => gulir(BAGIAN[n]));
}
function bukaTopik(ada) {
  ui.err.r = '';
  go('peneliti-rencana');
  if (!ada && aiSiap()) tahap(2);
}
async function rujukan(key) {
  const t = key === 'own' ? S.r.ownMap : S.r.paham?.topik[+key];
  if (!t || ui.refs[key]?.muat) return;
  ui.refs[key] = { muat: true };
  segar();
  try { ui.refs[key] = { karya: await cariRujukan(t) }; } catch {
    ui.refs[key] = { err: navigator.onLine ? 'Crossref belum bisa dihubungi. Coba lagi sebentar.' : 'Anda sedang luring. Sambungkan internet, lalu coba lagi.' };
  }
  if (kini === 'peneliti-analisis') segar();
}

/* ---------- akun ---------- */
const tanyaSalin = () => new Promise(ok => {
  const d = $('#dlgSalin');
  d.returnValue = '';
  d.addEventListener('close', () => ok(d.returnValue === 'ya'), { once: true });
  d.showModal();
});
let sedangMasuk = false;
async function masuk() {
  const role = $('input[name=mrole]:checked')?.value, err = $('#merr');
  if (!role) { err.textContent = 'Pilih peran dulu: guru atau peneliti.'; $('input[name=mrole]').focus(); return; }
  if (!navigator.onLine) { err.textContent = 'Anda sedang luring. Sambungkan internet untuk masuk dengan Google.'; return; }
  if (sedangMasuk) return;
  sedangMasuk = true;
  err.textContent = '';
  try {
    const akun = await masukGoogle(role);
    const salin = perluTanyaSalin(akun.uid) && await tanyaSalin();
    bukaAkun(akun, role, salin);
    go(role + '-beranda');
  } catch (e) {
    console.warn('Masuk gagal:', e.code || e.message);
    if ($('#merr')) $('#merr').textContent = pesanGalatMasuk(e);
  } finally { sedangMasuk = false; }
}
/* Akses bisa dicabut kapan saja: periksa ulang saat aplikasi dibuka dan saat kembali daring.
   Galat jaringan bukan penolakan, agar pengguna tetap bisa bekerja saat luring. */
async function periksaAkses() {
  const uid = S.user?.uid;
  if (!uid || !navigator.onLine) return;
  const izin = await masihBerizin(uid).catch(e => { console.warn('Akses belum bisa diperiksa:', e.code || e.message); return null; });
  if (izin !== false || S.user?.uid !== uid) return;
  tutupAkun();
  akhiriSesi();
  kini = '';
  go('depan');
  toast('Akses akun ini sudah dicabut. Hubungi admin R-PACED.');
}
async function hapusAkun() {
  const uid = S.user?.uid;
  $('#dlgHapusAkun').close();
  if (!uid) return;
  try {
    await hapusAkunGoogle(uid);
  } catch (e) {
    console.warn('Hapus akun gagal:', e.code || e.message);
    const p = pesanGalatMasuk(e);
    if (p) toast(p);
    return;
  }
  hapusSemua(uid);
  kini = '';
  go('depan');
  toast('Akun dan datanya di browser ini sudah dihapus');
}
/* Data lokal ditutup lebih dulu, agar keluar tetap berhasil saat luring. */
const akhiriSesi = () => keluarGoogle().catch(e => console.warn('Sesi Google belum ditutup:', e.message));
pantau(u => {
  if (!S.user?.uid || u?.uid === S.user.uid) return;
  tutupAkun();
  kini = '';
  go('depan');
  toast('Sesi akun berakhir. Masuk lagi untuk membuka isian Anda.');
});

/* ---------- aksi tombol: data-aksi="nama" data-arg="..." ---------- */
const AKSI = {
  kutip: () => $('#dlgCite').showModal(),
  salinKutipan: () => salin($('#citeTxt').textContent.trim()),
  tutupKutip: () => $('#dlgCite').close(),
  putar,
  keIsi: () => { const m = $('main'); m.tabIndex = -1; m.focus(); },
  muatUlang: () => location.reload(),
  pasang: () => pasang().then(segar),
  unduhData: () => unduh('data-r-paced.json', cadangan()),
  hapusData: () => $('#dlgHapus').showModal(),
  batalHapus: () => $('#dlgHapus').close(),
  yaHapus: () => {
    const akun = S.user?.uid;
    $('#dlgHapus').close();
    hapusSemua();
    if (akun) akhiriSesi();
    kini = '';
    go('depan');
    toast('Data Anda di browser ini sudah dihapus');
  },
  keluar: () => {
    if (S.user.uid) { tutupAkun(); akhiriSesi(); } else { S.user = null; save(); }
    go('depan');
    toast('Anda sudah keluar. Isian tetap tersimpan di perangkat ini.');
  },
  hapusAkun: () => $('#dlgHapusAkun').showModal(),
  batalHapusAkun: () => $('#dlgHapusAkun').close(),
  yaHapusAkun: hapusAkun,
  bagikan: () => bersama.bagikan(),
  tarikSumbangan: () => bersama.tarik(),
  gantiPeran: p => { S.user.role = p; save(); go(p + '-beranda'); },
  langkah: a => { const [w, i] = a.split(':'); S[w].step = +i; save(); render(); scrollTo(0, 0); },
  langkahKe: a => { const [w, i] = a.split(':'); S[w].step = +i; save(); go(w === 'g' ? 'guru' : 'peneliti'); },
  mundur: w => { S[w].step--; save(); render(); scrollTo(0, 0); },
  apaIni: (_, b) => { const d = $('#whatDef'); d.hidden = !d.hidden; b.setAttribute('aria-expanded', String(!d.hidden)); },

  contohGuru: k => { S.g.t[k] = SAMPLE_GT[k]; save(); segar(); },
  kosongGuru: k => { S.g.t[k] = ''; save(); segar(); $('#gt').focus(); },
  petaGuru: a => petaGuru(a === 'contoh'),
  tutupContohGuru: () => { S.g.ai = null; save(); go('guru'); },
  salinPeta: () => salin(guru.teksPeta(S.g.ai)),

  contohRiset: () => { Object.assign(S.r, { jenis: SAMPLE_R.jenis, sub: SAMPLE_R.sub, t: { ...SAMPLE_R.t }, sasaran: [...SAMPLE_R.sasaran], batas: 6, satuan: 'bulan' }); save(); segar(); },
  kosongRiset: () => { Object.assign(S.r, { jenis: '', sub: '', t: {}, sasaran: [], batas: '', mulai: '' }); save(); segar(); },
  /* Menutup contoh hanya membuang hasil contoh; isian profil dan rencana bukan contoh tetap ada. */
  tutupContohRiset: () => {
    const { step, jenis, sub, t, sasaran, batas, satuan, mulai, own, plans, mine } = S.r;
    const nyata = Object.fromEntries(Object.entries(plans).filter(([, p]) => !p.roadmap?.demo));
    Object.assign(S.r, risetBaru(), { step, jenis, sub, t, sasaran, batas, satuan, mulai, own, plans: nyata, mine: mine?.plan?.roadmap?.demo ? null : mine });
    ui.refs = {};
    save();
    render();
    scrollTo(0, 0);
  },
  tahap: a => { const [n, o] = a.split(':'); tahap(+n, o); },
  ke: a => {
    const [hal, id] = a.split(':'), mau = hal === 'a' ? 'peneliti-analisis' : 'peneliti-rencana';
    const s = () => { if (document.getElementById(id)) gulir(id); else toast('Tahap ini terbuka setelah tahap sebelumnya selesai'); };
    if (kini === mau) s(); else { go(mau); setTimeout(s, 60); }
  },
  setujuPaham: () => { S.r.pahamOk = true; S.r.showKor = false; save(); segar(); gulir('r-sec-t'); },
  koreksi: () => { S.r.showKor = !S.r.showKor; save(); segar(); $('#rkor')?.focus(); },
  berdampingan: () => { S.r.semua = !S.r.semua; save(); segar(); },
  topikSendiri: () => { S.r.showOwn = true; save(); segar(); $('#rown').focus(); },
  pakaiSendiri: () => {
    const v = $('#rown').value.trim();
    if (!v) { toast('Tulis topik Anda dulu'); $('#rown').focus(); return; }
    const ada = R.pakaiTopikSendiri(v);
    S.r.ownMap ||= { judul: v };
    save();
    bukaTopik(ada);
  },
  petaTopik: i => { S.r.open = S.r.open === +i ? null : +i; save(); segar(); },
  pilihTopik: i => bukaTopik(R.bukaTopik(+i)),
  bukaRencana: k => { if (R.bukaRencana(k)) bukaTopik(true); else toast('Rencana ini sudah tidak ada'); },
  bukaSaya: () => { if (R.bukaRencana(S.r.mine.key)) bukaTopik(true); },
  rujukan,
  salinRencana: () => salin(pen.teksRencana()),
  pilar: a => {
    const g = S.r.role?.integrasi;
    if (!g) return;
    if (a === 'setuju') Object.assign(g, { ok: true, oleh: 'ai' });
    if (a === 'ubah') g.ubah = true;
    if (a === 'batal') g.ubah = false;
    if (a === 'simpan') {
      const utama = $('input[name=pUtama]:checked')?.value || g.utama;
      const pendukung = [...document.querySelectorAll('input[name=pPend]:checked')].map(x => x.value).filter(x => x !== utama);
      if (pendukung.length > 2) { toast('Pilar pendukung paling banyak 2'); return; }
      const sama = utama === g.ai.utama && pendukung.join() === g.ai.pendukung.join();
      Object.assign(g, { utama, pendukung, ok: true, oleh: sama ? 'ai' : 'peneliti', ubah: false });
      toast('Pilar disimpan');
    }
    R.simpanRencana();
    save();
    segar();
    gulir('pilarbox', 'nearest');
  },
  saya: a => {
    const m = S.r.mine;
    if (a === 'tetapkan') toast(R.tetapkan($('#mjudul').value.trim(), $('#mcat').value.trim()) ? 'Ditetapkan sebagai penelitian Anda' : 'Perubahan disimpan');
    if (a === 'ubah') m.edit = true;
    if (a === 'tutup') m.edit = false;
    if (a === 'batalkan') { S.r.mine = null; toast('Penetapan dibatalkan. Rencananya tetap tersimpan.'); }
    save();
    segar();
    gulir('r-sec-5');
    if (a === 'ubah') $('#mjudul').focus({ preventScroll: true });
  }
};
document.addEventListener('click', e => {
  const nd = e.target.closest('#dsvg .node');
  if (nd) { berhenti(); pilihNode(nd.dataset.n); return; }
  const b = e.target.closest('[data-aksi]');
  if (!b) return;
  if (b.tagName === 'A') e.preventDefault();
  AKSI[b.dataset.aksi](b.dataset.arg, b);
});
document.addEventListener('keydown', e => {
  const nd = e.target.closest?.('#dsvg .node');
  if (nd && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); berhenti(); pilihNode(nd.dataset.n); }
});

/* ---------- isian ---------- */
let tunda;
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.isi) {
    const [w, k] = t.dataset.isi.split(':');
    S[w].t[k] = t.value;
    save();
    clearTimeout(tunda);
    tunda = setTimeout(() => { if ($('#sisi')) $('#sisi').innerHTML = kini === 'guru' ? guru.sisiGuru() : pen.sisi(); }, 400);
  } else if (t.id === 'rkor') { S.r.koreksi = t.value; save(); }
});
document.addEventListener('change', e => {
  const t = e.target, r = S.r;
  if (t.name === 'rjenis') { r.jenis = t.value; r.sub = ''; save(); segar(); return; }
  if (t.name === 'rsub') r.sub = t.value;
  else if (t.name === 'rsas') r.sasaran = [...document.querySelectorAll('input[name=rsas]:checked')].map(x => x.value);
  else if (t.id === 'rbatas') { r.batas = Math.min(120, Math.max(0, Math.round(+t.value) || 0)) || ''; t.value = r.batas; }
  else if (t.id === 'rsatuan') r.satuan = t.value;
  else if (t.id === 'rmulai') r.mulai = t.value;
  else if (t.dataset.ambil != null) {
    const i = +t.dataset.ambil;
    r.ambil = t.checked ? [...new Set([...r.ambil, i])] : r.ambil.filter(x => x !== i);
    R.simpanRencana();
  } else if (t.dataset.pekan != null) {
    if (t.checked) r.done[t.dataset.pekan] = true; else delete r.done[t.dataset.pekan];
    t.closest('.wrow').classList.toggle('ok', t.checked);
    R.simpanRencana();
    const b = pen.progresBaru();
    $('#progres').innerHTML = b;
    if ($('#progresSaya')) $('#progresSaya').innerHTML = b;
    if (r.mine && R.milikSaya()) { const g = kemajuan(r.mine); if (g.d === g.n) toast('Semua target sudah dicentang'); }
  } else return;
  save();
  if ($('#sisi') && kini === 'peneliti') $('#sisi').innerHTML = pen.sisi();
});
const KIRIM = {
  fMasuk: () => masuk(),
  fNama() {
    const v = $('#anama').value.trim();
    if (!v) { toast('Nama belum diisi'); $('#anama').focus(); return; }
    S.user.name = v;
    save();
    segar();
    toast('Nama disimpan');
  },
  fGuru() {
    const g = S.g;
    if (g.step < GSTEPS.length - 1) { g.step++; save(); render(); scrollTo(0, 0); return; }
    if (!GSTEPS.some(s => terisi(g.t, s.k))) { $('#gerr').textContent = 'Semua isian masih kosong. Tulis minimal satu bagian, atau pakai "Isi dengan contoh".'; return; }
    if (g.ai?.demo) { g.ai = null; save(); }
    go('guru-hasil');
    if (aiSiap()) petaGuru();
  },
  fRes() {
    const r = S.r;
    if (r.step === 0 && !r.jenis) { $('#rerr').textContent = 'Pilih dulu Anda meneliti sebagai apa, karena pertanyaan berikutnya menyesuaikan.'; return; }
    if (r.step < RSTEPS.length - 1) { r.step++; save(); render(); scrollTo(0, 0); return; }
    if (!['masalah', 'topik', 'interest'].some(k => terisi(r.t, k))) { $('#rerr').textContent = 'Tulis minimal minat, topik awal, atau masalah yang Anda temukan.'; return; }
    r.koreksi = '';
    save();
    go('peneliti-analisis');
    if (aiSiap()) tahap(1);
  }
};
document.addEventListener('submit', e => {
  if (e.target.getAttribute('method') === 'dialog') return; // membatalkannya membuat dialog tidak bisa ditutup
  e.preventDefault();
  KIRIM[e.target.id]?.();
});

/* ---------- mulai ---------- */
addEventListener('hashchange', render);
addEventListener('data-berubah', () => { if (!['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) segar(); });
addEventListener('gagal-simpan', () => toast('Browser ini menolak menyimpan data. Isian Anda akan hilang saat halaman ditutup.'));
addEventListener('online', periksaAkses);
load();
render();
periksaAkses();
mulaiPwa(() => { if (kini === 'akun') segar(); });
