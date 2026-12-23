/* Aturan isian kelola pengguna, tanpa jaringan. Penegakan sebenarnya ada di firestore.rules. */
export const DOMAIN_UMUM = ['gmail.com', 'googlemail.com', 'yahoo.com', 'yahoo.co.id', 'outlook.com', 'hotmail.com', 'live.com', 'icloud.com'];
const EMAIL = /^[^@\s/]+@[^@\s/]+\.[a-z]{2,}$/;

/* Banyak email sekaligus: dipisah baris, koma, titik koma, atau spasi. Bentuk "Nama <email>" ikut terbaca. */
export function uraikanEmail(teks) {
  const sah = new Set(), salah = [];
  for (const x of String(teks).split(/[\s,;]+/)) {
    const e = x.replace(/^<|>$/g, '').toLowerCase();
    if (!e) continue;
    if (EMAIL.test(e)) sah.add(e);
    else if (e.includes('@')) salah.push(x);
  }
  return { sah: [...sah], salah };
}

export function periksaDomain(teks) {
  const d = String(teks).trim().toLowerCase().replace(/^.*@/, '');
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(d)) return { galat: 'Tulis nama domain saja, misalnya uny.ac.id.' };
  if (DOMAIN_UMUM.includes(d)) return { galat: `${d} dipakai siapa saja, jadi tidak bisa diizinkan sebagai domain. Undang per email.` };
  return { domain: d };
}

const acak = n => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(n)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const sandiAcak = () => acak(24);
export const emailMesin = nama => `mesin-${String(nama).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24) || 'api'}-${acak(6).toLowerCase().replace(/[^a-z0-9]/g, '0')}@mesin.r-paced.biz.id`;

export const pesanUndangan = email => `Anda diundang ke R-PACED.\nBuka https://r-paced.biz.id, pilih peran, lalu "Masuk dengan Google" memakai ${email || 'email yang diundang'}.`;
