/* Login Google (OIDC) lewat Firebase Authentication. SDK baru dimuat saat diperlukan; isian pengguna tidak pernah dikirim. */
import { FIREBASE } from './config.js';

const SDK = 'https://www.gstatic.com/firebasejs/13.5.1';
export const authAktif = () => FIREBASE !== null;

let janji = null, m = null, auth = null, pemantau = () => {};
export const pantau = f => { pemantau = f; };

export function siapkan() {
  janji ||= Promise.all([import(`${SDK}/firebase-app.js`), import(`${SDK}/firebase-auth.js`)]).then(([app, a]) => {
    m = a;
    auth = a.getAuth(app.initializeApp(FIREBASE));
    auth.languageCode = 'id';
    a.onAuthStateChanged(auth, u => pemantau(u));
  }).catch(e => { janji = null; throw Object.assign(new Error(e.message), { code: 'sdk' }); });
  return janji;
}

const google = () => {
  const p = new m.GoogleAuthProvider();
  p.setCustomParameters({ prompt: 'select_account' });
  return p;
};

/* Bila SDK sudah siap, popup dibuka langsung dari ketukan pengguna agar tidak diblokir browser. */
export async function masukGoogle() {
  if (!auth) await siapkan();
  const { user } = await m.signInWithPopup(auth, google());
  return { uid: user.uid, nama: (user.displayName || '').split(' ')[0] || 'Pengguna', email: user.email || '' };
}

export async function keluarGoogle() {
  await siapkan();
  await m.signOut(auth);
}

/* Firebase meminta login yang masih baru sebelum akun boleh dihapus. */
export async function hapusAkunGoogle(uid) {
  if (!auth) await siapkan();
  await auth.authStateReady();
  const u = auth.currentUser;
  if (u?.uid !== uid) throw Object.assign(new Error('sesi'), { code: 'sesi' });
  await m.reauthenticateWithPopup(u, google());
  await m.deleteUser(u);
}

/* Pesan kosong berarti pengguna sendiri yang membatalkan. */
export const pesanGalatMasuk = e => ({
  'auth/popup-closed-by-user': '',
  'auth/cancelled-popup-request': '',
  'auth/popup-blocked': 'Browser memblokir jendela masuk Google. Izinkan pop-up untuk situs ini, lalu ketuk lagi.',
  'auth/network-request-failed': 'Google belum bisa dihubungi. Periksa internet, lalu coba lagi.',
  'auth/unauthorized-domain': 'Alamat situs ini belum diizinkan untuk masuk dengan Google.',
  'auth/operation-not-allowed': 'Masuk dengan Google belum diaktifkan di situs ini.',
  'auth/user-mismatch': 'Akun Google yang dipilih berbeda. Pilih akun yang sedang dipakai.',
  sesi: 'Sesi akun sudah berakhir. Keluar, masuk lagi, lalu ulangi.',
  sdk: 'Layanan masuk Google belum termuat. Periksa internet, lalu muat ulang halaman.'
}[e?.code] ?? 'Belum berhasil masuk dengan Google. Coba sekali lagi.');
