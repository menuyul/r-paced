/* Pintu ke analisis AI di server. Aktif setelah backend tersambung (lihat config.js). */
import { FIREBASE } from './config.js';

export const aiSiap = () => FIREBASE !== null;
export async function analisis() {
  throw Object.assign(new Error('AI belum tersambung'), { code: 'belum_siap' });
}
export const pesanGalat = e => ({
  belum_siap: 'Analisis AI belum aktif di situs ini.',
  kuota: 'Batas analisis hari ini sudah tercapai. Coba lagi besok.',
  luring: 'Anda sedang luring. Isian tetap tersimpan; coba lagi saat internet tersambung.'
}[e?.code] || 'Analisis belum berhasil. Isian Anda tetap tersimpan. Coba sekali lagi.');
