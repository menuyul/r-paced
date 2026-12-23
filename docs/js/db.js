/* Akses Firestore (Lite, tanpa cache lokal). `f` adalah modul firestore-lite, `db` instance milik sesi yang memanggil. */
export function sambungan(f, db) {
  const ref = (...p) => f.doc(db, ...p);
  const ambil = async (...p) => { const s = await f.getDoc(ref(...p)); return s.exists() ? s.data() : null; };
  const daftar = async nama => (await f.getDocs(f.collection(db, nama))).docs.map(d => ({ id: d.id, ...d.data() }));

  /* Undangan lebih dulu: yang dicabut tetap ditolak walau domainnya diizinkan. */
  async function cekIzin(email) {
    const e = email.toLowerCase(), u = await ambil('undangan', e);
    if (u) return u.aktif === true;
    return (await ambil('domain', e.split('@')[1])) !== null;
  }

  async function aturUndangan(oleh, email, aktif, catatan) {
    const lama = await ambil('undangan', email);
    if (lama) return f.updateDoc(ref('undangan', email), { aktif, ...(catatan && { catatan }), diubahOleh: oleh, diubahPada: f.serverTimestamp() });
    return f.setDoc(ref('undangan', email), { aktif, catatan: catatan || '', dibuatOleh: oleh, dibuatPada: f.serverTimestamp() });
  }

  const laporanTerbit = async () => (await f.getDocs(f.query(f.collection(db, 'laporan'), f.where('status', '==', 'terbit'))))
    .docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => b.id.localeCompare(a.id));
  const idUji = i => `uji-${String(i + 1).padStart(2, '0')}`;

  return {
    kontribusiSaya: uid => ambil('kontribusi', uid),
    bagikan: (uid, isian) => f.setDoc(ref('kontribusi', uid), { ...isian, urut: Date.now(), diperbarui: f.serverTimestamp() }),
    tarik: uid => f.deleteDoc(ref('kontribusi', uid)),
    isiUji: daftarIsian => Promise.all(daftarIsian.map((x, i) => f.setDoc(ref('kontribusi', idUji(i)), { ...x, urut: i + 1, diperbarui: f.serverTimestamp() }))),
    hapusUji: jumlah => Promise.all(Array.from({ length: jumlah }, (_, i) => f.deleteDoc(ref('kontribusi', idUji(i))))),
    laporanTerbit,
    catatanLaporan: id => ambil('laporan', id, 'admin', 'catatan'),
    terbitkan: (oleh, id) => f.updateDoc(ref('laporan', id), { status: 'terbit', diterbitkanOleh: oleh, diterbitkanPada: f.serverTimestamp() }),
    tarikLaporan: id => f.updateDoc(ref('laporan', id), { status: 'draf' }),
    hapusLaporan: async id => { await f.deleteDoc(ref('laporan', id, 'admin', 'catatan')); await f.deleteDoc(ref('laporan', id)); },
    cekIzin,
    aturUndangan,
    daftar,
    catatPengguna: (uid, { email, nama, peran }) => f.setDoc(ref('pengguna', uid), { email: email.toLowerCase(), nama: nama.slice(0, 60), peran, terakhir: f.serverTimestamp() }),
    hapusPengguna: uid => f.deleteDoc(ref('pengguna', uid)),
    staf: uid => ambil('staf', uid),
    simpanStaf: (uid, data) => f.setDoc(ref('staf', uid), data),
    stafBaru: (oleh, uid, { jenis, nama, email }) => f.setDoc(ref('staf', uid), { jenis, nama, email, aktif: true, dibuatOleh: oleh, dibuatPada: f.serverTimestamp() }),
    aktifkanStaf: ({ id, ...data }, aktif) => f.setDoc(ref('staf', id), { ...data, aktif }),
    tambahDomain: (oleh, d) => f.setDoc(ref('domain', d), { dibuatOleh: oleh, dibuatPada: f.serverTimestamp() }),
    hapusDomain: d => f.deleteDoc(ref('domain', d))
  };
}
