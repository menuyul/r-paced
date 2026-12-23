/* Pemasangan aplikasi, pembaruan versi, dan status luring. */
import { $ } from './util.js';

let tawaran = null;
export const terpasang = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
export const bisaPasang = () => tawaran !== null;
export const iosSafari = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export async function pasang() {
  if (!tawaran) return;
  const t = tawaran;
  tawaran = null;
  await t.prompt();
}

export function mulaiPwa(saatBerubah) {
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); tawaran = e; saatBerubah(); });
  addEventListener('appinstalled', () => { tawaran = null; saatBerubah(); });

  const pita = () => { $('#luring').hidden = navigator.onLine; };
  addEventListener('online', pita);
  addEventListener('offline', pita);
  pita();

  if (!('serviceWorker' in navigator)) return;
  const adaSebelumnya = !!navigator.serviceWorker.controller;
  let dimuat = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!adaSebelumnya || dimuat) return;
    dimuat = true;
    location.reload();
  });
  const tawarkan = sw => {
    const s = $('#versiBaru');
    s.hidden = false;
    $('button', s).onclick = () => { s.hidden = true; sw.postMessage('pakai-sekarang'); };
  };
  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(reg => {
    if (reg.waiting && navigator.serviceWorker.controller) tawarkan(reg.waiting);
    reg.addEventListener('updatefound', () => {
      const baru = reg.installing;
      baru?.addEventListener('statechange', () => { if (baru.state === 'installed' && navigator.serviceWorker.controller) tawarkan(baru); });
    });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
  }).catch(e => console.warn('Mode luring tidak aktif:', e.message));
}
