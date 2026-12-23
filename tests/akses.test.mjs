import test from 'node:test';
import assert from 'node:assert/strict';
import { uraikanEmail, periksaDomain, sandiAcak, emailMesin } from '../docs/js/akses.js';

test('banyak email diuraikan, digabung, dan yang salah dilaporkan', () => {
  const r = uraikanEmail('Ani@Gmail.com, budi@uny.ac.id;\nAni <ani@gmail.com> rusak@ x/y@z.com');
  assert.deepEqual(r.sah, ['ani@gmail.com', 'budi@uny.ac.id']);
  assert.deepEqual(r.salah, ['rusak@', 'x/y@z.com']);
});
test('domain umum ditolak', () => {
  assert.equal(periksaDomain(' @UNY.ac.id ').domain, 'uny.ac.id');
  assert.ok(periksaDomain('gmail.com').galat);
  assert.ok(periksaDomain('bukan domain').galat);
});
test('kredensial mesin acak dan emailnya sah', () => {
  assert.notEqual(sandiAcak(), sandiAcak());
  assert.ok(sandiAcak().length >= 32);
  assert.equal(uraikanEmail(emailMesin('Sistem Sekolah!')).sah.length, 1);
});
