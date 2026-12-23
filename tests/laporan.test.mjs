import test from 'node:test';
import assert from 'node:assert/strict';
import { samarkan, siapkanKontribusi, olahLaporan, BATAS } from '../docs/js/laporan.js';
import { KONTRIBUSI_AKTIF, NOMOR_ETIK, LAMA_SIMPAN } from '../docs/js/config.js';
import { SAMPLE_GT } from '../docs/js/contoh.js';
import { DATA_UJI } from '../docs/js/datauji.js';

test('email, tautan, dan nomor panjang disamarkan; angka pendek tidak', () => {
  const x = samarkan('Hubungi bu.ani@sdn1.sch.id atau 0812-3456-7890, +62 812 3456 7890, NIP 198501012010012001, lihat https://contoh.id/x?a=1. Kelas 4, 28 siswa, tahun 2026.');
  assert.doesNotMatch(x, /ani@|3456|1985|contoh\.id/);
  assert.match(x, /Kelas 4, 28 siswa, tahun 2026\./);
});
test('isian contoh dan isian kosong tidak disumbangkan', () => {
  assert.equal(siapkanKontribusi(SAMPLE_GT, SAMPLE_GT), null);
  assert.equal(siapkanKontribusi({ dc: '   ' }, SAMPLE_GT), null);
  const k = siapkanKontribusi({ ...SAMPLE_GT, dp: 'x'.repeat(3000) }, SAMPLE_GT);
  assert.equal(k.dc, '');
  assert.equal(k.dp.length, BATAS);
  assert.deepEqual(Object.keys(k), ['dc', 'dp', 'pld', 'ses', 'need']);
});
test('laporan rusak tidak membuat galat dan konstruk asing dibuang', () => {
  for (const v of [null, {}, { guru: 'x', peneliti: { celah: 5 } }]) olahLaporan(v);
  const l = olahLaporan({ peneliti: { konstruk: [{ kode: 'DC' }, { kode: 'R' }], celah: [{ arah: 9 }, { arah: 0 }] } });
  assert.deepEqual(l.peneliti.konstruk.map(k => k.kode), ['DC']);
  assert.equal(l.peneliti.celah.length, 1);
});
test('sumbangan hanya boleh menyala bila nomor etik dan lama simpan terisi', () => {
  if (KONTRIBUSI_AKTIF) assert.ok(NOMOR_ETIK.trim() && LAMA_SIMPAN.trim());
});
test('data uji cukup untuk batas 10 dan memenuhi panjang', () => {
  assert.ok(DATA_UJI.length >= 10);
  assert.ok(DATA_UJI.every(x => Object.values(x).every(v => v.length <= BATAS)));
});
