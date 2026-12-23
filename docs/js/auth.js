/* Dua cara masuk lewat Firebase Authentication:
   - Google (pengguna), hanya bila diundang atau domainnya diizinkan;
   - email dan kata sandi (admin), pada instance terpisah dengan sesi per tab.
   SDK baru dimuat saat diperlukan. Izin yang sebenarnya ditegakkan oleh firestore.rules. */
import { FIREBASE, KONTRIBUSI_AKTIF } from './config.js';
import { sambungan } from './db.js';

const SDK = 'https://www.gstatic.com/firebasejs/13.5.1';
const galat = code => Object.assign(new Error(code), { code });

let modul = null;
const muat = () => (modul ||= Promise.all(['app', 'auth', 'firestore-lite'].map(n => import(`${SDK}/firebase-${n}.js`)))
  .then(([app, a, f]) => ({ app, a, f }))
  .catch(e => { modul = null; throw Object.assign(galat('sdk'), { message: e.message }); }));

const sisi = {};
function buka({ app, a, f }, nama, persistence) {
  return (sisi[nama] ||= (() => {
    const inst = app.initializeApp(FIREBASE, nama);
    const auth = persistence
      ? a.initializeAuth(inst, { persistence: a[persistence], popupRedirectResolver: a.browserPopupRedirectResolver })
      : a.getAuth(inst);
    auth.languageCode = 'id';
    return { auth, data: sambungan(f, f.getFirestore(inst)) };
  })());
}

/* ---------- pengguna (Google) ---------- */
let m = null, utama = null, pemantau = () => {};
export const pantau = fn => { pemantau = fn; };

export async function siapkan() {
  const x = await muat();
  if (utama) return;
  m = x;
  utama = buka(x, '[DEFAULT]');
  x.a.onAuthStateChanged(utama.auth, u => pemantau(u));
}

const google = () => {
  const p = new m.a.GoogleAuthProvider();
  p.setCustomParameters({ prompt: 'select_account' });
  return p;
};

/* Bila SDK sudah siap, popup dibuka langsung dari ketukan pengguna agar tidak diblokir browser. */
export async function masukGoogle(peran) {
  if (!utama) await siapkan();
  const hasil = await m.a.signInWithPopup(utama.auth, google());
  const { user } = hasil;
  const akun = { uid: user.uid, nama: (user.displayName || '').split(' ')[0] || 'Pengguna', email: user.email || '' };
  try {
    if (!await utama.data.cekIzin(akun.email)) throw galat('tidak-diundang');
  } catch (e) {
    /* Akun yang baru saja terbentuk untuk orang tanpa undangan tidak disimpan. */
    if (e.code === 'tidak-diundang' && m.a.getAdditionalUserInfo(hasil)?.isNewUser) await m.a.deleteUser(user).catch(() => m.a.signOut(utama.auth));
    else await m.a.signOut(utama.auth);
    throw e;
  }
  await utama.data.catatPengguna(akun.uid, { ...akun, peran }).catch(e => console.warn('Profil belum tercatat:', e.code));
  return akun;
}

/* true atau false dari server. null bila tidak ada sesi Google untuk uid ini. Galat jaringan dilempar. */
export async function masihBerizin(uid) {
  await siapkan();
  await utama.auth.authStateReady();
  const u = utama.auth.currentUser;
  return u?.uid === uid ? utama.data.cekIzin(u.email) : null;
}

export async function keluarGoogle() {
  await siapkan();
  await m.a.signOut(utama.auth);
}

/* Akses data atas nama pengguna yang sedang masuk. null bila tidak ada sesi Google untuk uid ini. */
export async function dataSaya(uid) {
  await siapkan();
  await utama.auth.authStateReady();
  return utama.auth.currentUser?.uid === uid ? utama.data : null;
}

/* Firebase meminta login yang masih baru sebelum akun boleh dihapus. */
export async function hapusAkunGoogle(uid) {
  if (!utama) await siapkan();
  await utama.auth.authStateReady();
  const u = utama.auth.currentUser;
  if (u?.uid !== uid) throw galat('sesi');
  await m.a.reauthenticateWithPopup(u, google());
  /* Sumbangan isian harus hilang bersama akunnya; bila gagal saat fitur aktif, akun tidak dihapus. */
  await utama.data.tarik(uid).catch(e => { if (KONTRIBUSI_AKTIF) throw e; console.warn('Sumbangan belum terhapus:', e.code); });
  await utama.data.hapusPengguna(uid).catch(e => console.warn('Catatan profil belum terhapus:', e.code));
  await m.a.deleteUser(u);
}

/* ---------- admin (email dan kata sandi) ---------- */
let admin = null, am = null;
export async function siapkanAdmin() {
  am = await muat();
  admin = buka(am, 'admin', 'browserSessionPersistence');
}
const profilAdmin = async u => {
  const s = await admin.data.staf(u.uid);
  return s?.aktif === true && s.jenis === 'admin' ? { uid: u.uid, email: u.email, nama: s.nama || u.email, data: admin.data } : null;
};
export async function adminSaya() {
  await siapkanAdmin();
  await admin.auth.authStateReady();
  return admin.auth.currentUser ? profilAdmin(admin.auth.currentUser) : null;
}
export async function masukAdmin(email, sandi) {
  await siapkanAdmin();
  const { user } = await am.a.signInWithEmailAndPassword(admin.auth, email, sandi);
  const p = await profilAdmin(user).catch(async e => { await am.a.signOut(admin.auth); throw e; });
  if (!p) { await am.a.signOut(admin.auth); throw galat('bukan-admin'); }
  return p;
}
export const keluarAdmin = () => am.a.signOut(admin.auth);
export const aturUlangSandi = async email => { await siapkanAdmin(); await am.a.sendPasswordResetEmail(admin.auth, email); };

/* Akun baru dibuat pada instance sementara agar sesi admin tidak tergantikan. */
export async function buatAkun(email, sandi) {
  const { auth } = buka(am, 'buat', 'inMemoryPersistence');
  const { user } = await am.a.createUserWithEmailAndPassword(auth, email, sandi);
  await am.a.signOut(auth);
  return user.uid;
}

/* ---------- pesan ---------- */
/* Pesan kosong berarti pengguna sendiri yang membatalkan. */
export const pesanGalatMasuk = e => ({
  'tidak-diundang': 'Email ini belum diundang. Minta undangan ke admin R-PACED.',
  'bukan-admin': 'Akun ini bukan admin.',
  'auth/popup-closed-by-user': '',
  'auth/cancelled-popup-request': '',
  'auth/popup-blocked': 'Browser memblokir jendela masuk Google. Izinkan pop-up untuk situs ini, lalu ketuk lagi.',
  'auth/network-request-failed': 'Google belum bisa dihubungi. Periksa internet, lalu coba lagi.',
  'auth/unauthorized-domain': 'Alamat situs ini belum diizinkan untuk masuk dengan Google.',
  'auth/operation-not-allowed': 'Cara masuk ini belum diaktifkan di Firebase.',
  'auth/user-mismatch': 'Akun Google yang dipilih berbeda. Pilih akun yang sedang dipakai.',
  'auth/invalid-credential': 'Email atau kata sandi salah.',
  'auth/invalid-email': 'Penulisan email belum benar.',
  'auth/missing-password': 'Kata sandi belum diisi.',
  'auth/too-many-requests': 'Terlalu banyak percobaan. Tunggu beberapa menit, lalu coba lagi.',
  'auth/email-already-in-use': 'Email ini sudah punya akun. Pakai email lain.',
  unavailable: 'Server belum bisa dihubungi. Periksa internet, lalu coba lagi.',
  'permission-denied': 'Akses ditolak oleh server. Periksa apakah aturan Firestore sudah dipasang.',
  'not-found': 'Database Firestore belum dibuat.',
  sesi: 'Sesi akun sudah berakhir. Keluar, masuk lagi, lalu ulangi.',
  sdk: 'Layanan masuk belum termuat. Periksa internet, lalu muat ulang halaman.'
}[e?.code] ?? 'Belum berhasil. Coba sekali lagi.');
