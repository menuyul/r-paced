import test from 'node:test';
import assert from 'node:assert/strict';
import { batasPekan, satuanPeta, batasSatuan, seninDepan, olahGuru, olahPaham, olahPeran, olahRoadmap, olahSimulasi, semuaPekan, pekanPerFase, awalPekan } from '../docs/js/olah.js';

test('batas waktu dikonversi ke pekan', () => {
  assert.equal(batasPekan({ batas: 6, satuan: 'bulan' }), 26);
  assert.equal(batasPekan({ batas: '', satuan: 'bulan' }), 0);
  assert.equal(satuanPeta({ batas: 6, satuan: 'bulan' }), 'minggu');
  assert.equal(satuanPeta({ batas: 3, satuan: 'tahun' }), 'bulan');
  assert.equal(batasSatuan({ batas: 3, satuan: 'tahun' }), 37);
});
test('seninDepan selalu Senin dan sesudah hari ini', () => {
  for (let i = 1; i <= 14; i++) {
    const d = new Date(2026, 11, i), s = new Date(seninDepan(d) + 'T00:00');
    assert.equal(s.getDay(), 1);
    assert.ok(s > d && s - d <= 7 * 864e5);
  }
});
test('tanggal pekan ke-2 tujuh hari sesudah pekan ke-1', () => {
  assert.equal(awalPekan({ mulai: '2026-12-28' }, 2).getDate(), 4);
});
test('hasil AI kosong atau rusak tidak membuat galat', () => {
  for (const v of [null, undefined, {}, [], 'x', { fase: 'x', topik: 5, konstruk: [null], risiko: [null], alur: null }]) {
    olahGuru(v); olahPaham(v); olahPeran(v); olahSimulasi(v);
    const rm = olahRoadmap(v, { batas: 6, satuan: 'bulan' });
    semuaPekan(rm); pekanPerFase(rm);
  }
});
test('konstruk di luar model dibuang dan R tidak menjadi konstruk', () => {
  const g = olahGuru({ konstruk: [{ kode: 'DC' }, { kode: 'XX' }, { kode: 'R' }] });
  assert.deepEqual(g.konstruk.map(k => k.kode), ['DC']);
});
test('roadmap yang melebihi batas dipadatkan', () => {
  const rm = olahRoadmap({ fase: [{ nama: 'A', mulai: 1, selesai: 20, kegiatan: ['a'] }, { nama: 'B', mulai: 21, selesai: 40, kegiatan: ['b'] }] }, { batas: 10, satuan: 'minggu' });
  assert.equal(rm.total, 10);
  assert.ok(rm.fase.every(f => f.selesai <= 10 && f.mulai <= f.selesai));
  assert.match(rm.penyesuaian, /dipadatkan otomatis dari 40 menjadi 10/);
});
test('fase tumpang tindih: setiap pekan muncul tepat sekali', () => {
  const rm = olahRoadmap({ fase: [{ nama: 'A', mulai: 1, selesai: 6, kegiatan: ['a'] }, { nama: 'B', mulai: 4, selesai: 9, kegiatan: ['b'] }] }, {});
  const ke = pekanPerFase(rm).flatMap(g => g.pekan.map(w => w.ke)).sort((a, b) => a - b);
  assert.deepEqual(ke, [1, 2, 3, 4, 5, 6, 7, 8, 9]);
});
