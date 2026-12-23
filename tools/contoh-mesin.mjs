/* Mesin ke mesin: kelola undangan R-PACED. Lihat API-MESIN.md.
   RPACED_EMAIL=... RPACED_SANDI=... node tools/contoh-mesin.mjs daftar | undang <email> [catatan] | cabut <email> */
import { FIREBASE } from '../docs/js/config.js';

const { RPACED_EMAIL: email, RPACED_SANDI: password } = process.env;
const [perintah, sasaran = '', catatan = ''] = process.argv.slice(2);
const alamat = sasaran.toLowerCase();
const gagal = pesan => { console.error(pesan); process.exit(1); };
if (!email || !password) gagal('Isi RPACED_EMAIL dan RPACED_SANDI (dibuat di halaman admin).');
if (!['daftar', 'undang', 'cabut'].includes(perintah) || (perintah !== 'daftar' && !alamat.includes('@')))
  gagal('Pakai: daftar | undang <email> [catatan] | cabut <email>');

const masuk = await (await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${FIREBASE.apiKey}`, {
  method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password, returnSecureToken: true })
})).json();
if (!masuk.idToken) gagal(`Gagal masuk: ${masuk.error?.message}`);

const DB = `projects/${FIREBASE.projectId}/databases/(default)`;
const api = async (jalur, opsi) => {
  const r = await fetch(`https://firestore.googleapis.com/v1/${jalur}`, { ...opsi, headers: { authorization: `Bearer ${masuk.idToken}`, 'content-type': 'application/json' } });
  return { status: r.status, isi: await r.json() };
};
const dok = `${DB}/documents/undangan/${encodeURIComponent(alamat)}`;

if (perintah === 'daftar') {
  let halaman = '';
  do {
    const { status, isi } = await api(`${DB}/documents/undangan?pageSize=300&pageToken=${halaman}`);
    if (status !== 200) gagal(`Gagal: ${isi.error?.message}`);
    for (const d of isi.documents ?? []) console.log(decodeURIComponent(d.name.split('/').pop()), d.fields.aktif.booleanValue ? 'aktif' : 'dicabut');
    halaman = isi.nextPageToken ?? '';
  } while (halaman);
} else {
  const ada = await api(dok);
  if (![200, 404].includes(ada.status)) gagal(`Gagal: ${ada.isi.error?.message}`);
  const baru = ada.status === 404;
  const fields = { aktif: { booleanValue: perintah === 'undang' }, [baru ? 'dibuatOleh' : 'diubahOleh']: { stringValue: masuk.localId } };
  if (baru || catatan) fields.catatan = { stringValue: catatan };
  const { status, isi } = await api(`${DB}/documents:commit`, { method: 'POST', body: JSON.stringify({ writes: [{
    update: { name: `${DB}/documents/undangan/${alamat}`, fields },
    updateMask: { fieldPaths: Object.keys(fields) },
    updateTransforms: [{ fieldPath: baru ? 'dibuatPada' : 'diubahPada', setToServerValue: 'REQUEST_TIME' }]
  }] }) });
  if (status !== 200) gagal(`Gagal: ${isi.error?.message}`);
  console.log(`${alamat}: ${perintah === 'undang' ? 'diundang' : 'dicabut'}`);
}
