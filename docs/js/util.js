export const $ = (s, el = document) => el.querySelector(s);
const PETA = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => PETA[c]);
export const klon = v => (v == null ? v : JSON.parse(JSON.stringify(v)));
export const terisi = (o, k) => (o?.[k] || '').trim().length > 0;
export const tenang = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

let jeda;
export function toast(pesan) {
  const t = $('#toast');
  t.textContent = pesan;
  t.classList.add('show');
  clearTimeout(jeda);
  jeda = setTimeout(() => t.classList.remove('show'), Math.max(2600, pesan.length * 60));
}

export async function salin(teks) {
  try {
    await navigator.clipboard.writeText(teks);
    toast('Tersalin');
  } catch {
    toast('Tidak bisa menyalin. Pilih teksnya, lalu salin manual.');
  }
}

export function unduh(nama, isi, jenis = 'application/json') {
  const url = URL.createObjectURL(new Blob([isi], { type: jenis }));
  const a = Object.assign(document.createElement('a'), { href: url, download: nama });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const tglPanjang = iso => {
  const d = new Date(iso);
  return Number.isNaN(+d) ? '' : d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
};
