/* Fungsi murni untuk laporan bersama: menyamarkan isian sebelum disumbangkan dan merapikan laporan sebelum ditampilkan. */
import { ARAH, KNAME } from './model.js';

export const KUNCI = ['dc', 'dp', 'pld', 'ses', 'need'];
export const BATAS = 1500;

/* Menghapus alamat email, tautan, dan deretan angka panjang (nomor telepon, NIP, NIK). */
export const samarkan = teks => String(teks ?? '')
  .replace(/[^\s@<>()]+@[^\s@<>()]+\.[a-z]{2,}/gi, '[email]')
  .replace(/\bhttps?:\/\/\S+|\bwww\.\S+/gi, '[tautan]')
  .replace(/\+?\d(?:[\s.-]?\d){7,}/g, '[nomor]');

/* Isian kosong dan isian yang sama persis dengan contoh tidak disumbangkan. null bila tidak ada yang tersisa. */
export function siapkanKontribusi(isian, contoh = {}) {
  const out = {};
  for (const k of KUNCI) {
    const x = String(isian?.[k] ?? '').trim();
    out[k] = x && x !== String(contoh[k] ?? '').trim() ? samarkan(x).slice(0, BATAS) : '';
  }
  return KUNCI.some(k => out[k]) ? out : null;
}

const arr = v => (Array.isArray(v) ? v : []);
const str = v => (typeof v === 'string' ? v : '');
export const olahLaporan = d => ({
  id: str(d?.id), status: d?.status === 'terbit' ? 'terbit' : 'draf', jumlah: Number.isInteger(d?.jumlah) ? d.jumlah : 0, ringkasan: str(d?.ringkasan),
  guru: {
    pola: arr(d?.guru?.pola).map(x => ({ judul: str(x?.judul), uraian: str(x?.uraian) })).filter(x => x.judul),
    saran: arr(d?.guru?.saran).map(x => ({ judul: str(x?.judul), alasan: str(x?.alasan), langkah_pertama: str(x?.langkah_pertama), konstruk: str(x?.konstruk) })).filter(x => x.judul),
    refleksi: arr(d?.guru?.refleksi).map(str).filter(Boolean)
  },
  peneliti: {
    konstruk: arr(d?.peneliti?.konstruk).filter(x => KNAME[x?.kode]).map(x => ({ kode: x.kode, uraian: str(x.uraian) })),
    celah: arr(d?.peneliti?.celah).filter(x => ARAH[x?.arah]).map(x => ({ arah: x.arah, uraian: str(x.uraian), pertanyaan: str(x.pertanyaan) }))
  }
});
