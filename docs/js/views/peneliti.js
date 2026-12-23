import { ARAH, COMPS2, JENIS, MEKA, PILAR, RSTEPS, SASARAN } from '../model.js';
import { S, ui } from '../store.js';
import { aiSiap } from '../ai.js';
import { milikSaya, topikAktif } from '../rencana.js';
import { batasPekan, batasSatuan, fmtTgl, kemajuan, labelPeriode, pekanPerFase, semuaPekan, seninDepan, teksPilar, tglMulai, tglSelesai } from '../olah.js';
import { esc, terisi, tglPanjang } from '../util.js';
import { halaman, labelContoh, loading } from './umum.js';
import { kartuLaporan } from './bersama.js';
import { jump } from './guru.js';

const WARNA = ['--soc', '--sch', '--tea', '--cls'];
const galat = () => (ui.err.r ? `<p class="err" role="alert">${esc(ui.err.r)}</p>` : '');
const kepala = (n, t, sub) => `<span class="k">Tahap ${n}</span><h2>${t}</h2>${sub ? `<p class="mut">${sub}</p>` : ''}`;
/* Tombol analisis. Sebelum AI aktif, yang ditawarkan hanya contoh hasil, dengan penjelasan. */
const tombolAI = (tahap, label) => aiSiap()
  ? `<div class="ctrl"><button type="button" data-aksi="tahap" data-arg="${tahap}">${label}</button></div>`
  : `<div class="remind" style="max-width:720px"><b>Analisis AI belum aktif di versi uji coba ini</b>Isian Anda tetap tersimpan. Anda bisa melihat contoh hasilnya, yang dibuat untuk isian contoh.</div><div class="ctrl"><button type="button" data-aksi="tahap" data-arg="${tahap}:contoh">Lihat contoh hasil</button></div>`;

const spanduk = () => {
  const m = S.r.mine;
  if (!m) return '';
  const g = kemajuan(m);
  return `<section class="minebar" aria-label="Penelitian saya"><div class="wrap"><span class="pill m">Penelitian saya</span><p><b>${esc(m.judul)}</b><span class="small mut"> · ditetapkan ${esc(tglPanjang(m.tanggal))} · ${g.d} dari ${g.n} ${g.u} selesai</span></p><button type="button" class="sm" data-aksi="bukaSaya">Buka penelitian saya</button></div></section>`;
};
const batang = g => `<div class="prog"><div class="t" role="progressbar" aria-label="Progres" aria-valuemin="0" aria-valuemax="${g.n}" aria-valuenow="${g.d}"><b style="width:${g.n ? g.d / g.n * 100 : 0}%"></b></div><span><b>${g.d}</b> dari ${g.n} ${g.u} selesai</span></div>`;

/* ---------- beranda ---------- */
export const beranda = () => {
  const r = S.r, m = r.mine;
  const mulai = !!(r.jenis || Object.values(r.t).some(x => (x || '').trim()));
  const nx = !r.paham ? ['Isi profil penelitian', '#peneliti', mulai ? 'Profil Anda sudah terisi sebagian. Lengkapi, lalu lanjut ke analisis.' : 'Mulai dengan mengenalkan diri, roadmap, minat, dan cerita penelitian Anda.', mulai ? 'Lanjutkan isian' : 'Mulai isian']
    : !r.pahamOk ? ['Periksa pemahaman AI', '#peneliti-analisis', 'Rangkuman profil sudah ada. Periksa apakah sudah sesuai.', 'Buka analisis']
      : r.pick == null ? ['Pilih topik', '#peneliti-analisis', 'Pilih satu dari lima topik, atau tulis topik Anda sendiri.', 'Buka daftar topik']
        : ['Lanjutkan rencana', '#peneliti-rencana', 'Lanjutkan integrasi pilar, roadmap, simulasi, lalu tetapkan.', 'Buka rencana'];
  const alur = [['Profil', !!r.paham], ['Topik', r.pick != null], ['Integrasi pilar', !!r.role?.integrasi?.ok], ['Roadmap', !!r.roadmap], ['Simulasi dan peringatan', !!r.sim], ['Tetapkan', !!m]];
  const rencana = Object.entries(r.plans).filter(([, p]) => p?.roadmap);
  let kartu = '<article class="hcard wide mine"><span class="k">Penelitian saya</span><h2>Belum ada penelitian yang ditetapkan</h2><p style="margin:0">Rancang penelitian Anda, pilih topik, lalu tetapkan di Tahap 6. Setelah itu progres per pekan akan tampil di sini.</p></article>';
  if (m) {
    const g = kemajuan(m), nw = semuaPekan(m.plan.roadmap).find(w => !m.plan.done?.[w.ke]), gi = m.plan.role?.integrasi;
    kartu = `<article class="hcard wide mine"><span class="k">Penelitian saya</span>${labelContoh(m.plan.roadmap)}<h2>${esc(m.judul)}</h2>${gi ? `<p style="margin:0"><b>Pilar R-PACED:</b> ${esc(teksPilar(gi))}</p>` : ''}${batang(g)}
     ${nw ? `<div class="nextwk"><span class="k">Target berikutnya · ${g.u === 'pekan' ? 'Pekan' : 'Bulan'} ${nw.ke}</span><p style="margin:4px 0 0"><b>${esc(nw.target)}</b></p>${nw.bukti ? `<p class="small mut" style="margin:4px 0 0">Tanda selesai: ${esc(nw.bukti)}</p>` : ''}</div>` : '<p class="pok">✓ Semua target sudah dicentang</p>'}
     <div class="ctrl" style="margin-top:4px"><button type="button" data-aksi="bukaSaya">Buka penelitian saya</button></div></article>`;
  }
  return halaman('peneliti-beranda', `<section class="band welcome"><div class="wrap"><span class="pill p">Akun peneliti</span><h1>Selamat datang, ${esc(S.user.name)}</h1><p class="mut" style="margin:0">Ruang kerja untuk merancang penelitian yang terkait dengan R-PACED.</p></div></section>
  <section class="band"><div class="wrap"><div class="hcards">${kartu}
   <article class="hcard next"><span class="k">Langkah berikutnya</span><h2>${nx[0]}</h2>${r.pick != null ? `<p class="small mut" style="margin:0">Topik yang sedang dibuka: <b>${esc(topikAktif()?.judul || r.own)}</b></p>` : ''}<p style="margin:0">${nx[2]}</p>
    <ul class="flow6">${alur.map(([t, d]) => `<li><span class="dot" style="background:${d ? 'var(--sch)' : 'var(--line)'}"></span>${t}<span class="small mut">${d ? 'selesai' : 'belum'}</span></li>`).join('')}</ul>
    <div class="ctrl" style="margin-top:auto"><a class="btn" href="${nx[1]}">${nx[3]}</a>${r.paham ? '<a class="btn ghost" href="#peneliti">Ubah profil</a>' : ''}</div></article>
   <article class="hcard"><span class="k">Rencana tersimpan</span><h2>${rencana.length ? rencana.length + ' rencana topik' : 'Belum ada'}</h2>
    ${rencana.length ? `<ul class="plist">${rencana.map(([k, p]) => { const gi = p.role?.integrasi; return `<li><span><b>${esc(k.slice(k.indexOf(':') + 1))}</b><br><span class="small mut">${gi ? `Pilar ${gi.utama} · ${PILAR[gi.utama][0]}` : 'Belum ada pilar'}${p.roadmap.demo ? ' · contoh' : ''}${m?.key === k ? ' · <b class="mine-tag">penelitian saya</b>' : ''}</span></span><button type="button" class="sm ghost" data-aksi="bukaRencana" data-arg="${esc(k)}">Buka</button></li>`; }).join('')}</ul>` : '<p style="margin:0" class="mut">Rencana setiap topik yang Anda buka tersimpan di sini, jadi berganti topik tidak menghapus pekerjaan Anda.</p>'}</article>
  ${kartuLaporan()}
  </div></div></section>`);
};

/* ---------- isian profil ---------- */
const selesai = k => { const r = S.r; return k === 'siapa' ? !!r.jenis : k === 'roadmap' ? terisi(r.t, 'roadmap') && !!r.batas : k === 'interest' ? terisi(r.t, 'interest') : terisi(r.t, 'masalah') || terisi(r.t, 'topik'); };
export const sisi = () => `<h2 style="font-size:21px">Alur Menu Peneliti</h2><ul class="tick">${RSTEPS.map(s => `<li><span class="dot" style="background:${selesai(s.k) ? 'var(--sch)' : 'var(--line)'}"></span>${s.t}<span class="mut small">${selesai(s.k) ? 'terisi' : 'belum'}</span></li>`).join('')}</ul>
 <ol class="small mut" style="padding-left:20px;margin:14px 0 0"><li>AI merangkum pemahamannya tentang Anda</li><li>Lima topik relevan beserta petanya</li><li>Pilar dan integrasi R-PACED untuk topik Anda</li><li>Roadmap per pekan</li><li>Simulasi dan peringatan risiko</li><li>Tetapkan sebagai penelitian saya</li></ol>
 <p class="small mut" style="margin-top:12px">Setiap penelitian dikaitkan dengan pilar R-PACED. Keputusan akhir tetap di tangan peneliti.</p>`;
export const isian = () => {
  const r = S.r, st = r.step, j = JENIS[r.jenis];
  const ta = (k, label, hint, rows = 5) => `<div class="field"><label for="rt-${k}">${label}</label>${hint ? `<p class="hint" id="rh-${k}">${hint}</p>` : ''}<textarea id="rt-${k}" data-isi="r:${k}" rows="${rows}" maxlength="4000" ${hint ? `aria-describedby="rh-${k}"` : ''}>${esc(r.t[k] || '')}</textarea></div>`;
  const lg = t => `<legend style="font-weight:700;margin-bottom:8px">${t}</legend>`, fs = 'class="field" style="border:0;padding:0;margin:0 0 20px"';
  const badan = [
    () => `<fieldset ${fs}>${lg('Anda meneliti sebagai')}<div class="roles three">${Object.entries(JENIS).map(([k, x]) => `<label class="role"><input type="radio" name="rjenis" value="${k}" id="rj-${k}" ${r.jenis === k ? 'checked' : ''}><b>${x.t}</b><span>${x.d}</span></label>`).join('')}</div></fieldset>
     ${j ? `<fieldset ${fs}>${lg('Lebih tepatnya')}<div class="chips">${j.sub.map((s, i) => `<label class="chip"><input type="radio" name="rsub" value="${esc(s)}" id="rs-${i}" ${r.sub === s ? 'checked' : ''}>${s}</label>`).join('')}</div></fieldset>` : ''}
     ${ta('posisi', 'Ceritakan singkat tentang Anda', 'Bidang ilmu atau program studi, dan tempat Anda belajar atau bekerja (boleh umum).', 3)}`,
    () => `${ta('roadmap', j ? esc(j.road) : 'Ceritakan roadmap, kepakaran, dan rencana Anda.', 'Pertanyaan ini menyesuaikan jenis peneliti yang Anda pilih di langkah 1.', 6)}
     <fieldset ${fs}>${lg('Berapa lama waktu yang Anda punya untuk penelitian ini?')}<p class="hint">Roadmap akan disusun agar muat dalam batas ini.</p><div class="lim"><input type="number" inputmode="numeric" min="1" max="120" id="rbatas" aria-label="Lama waktu" value="${esc(r.batas)}"><select id="rsatuan" aria-label="Satuan waktu">${['minggu', 'bulan', 'tahun'].map(x => `<option ${r.satuan === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div></fieldset>
     <div class="field" style="max-width:280px"><label for="rmulai">Mulai tanggal</label><input type="date" id="rmulai" value="${esc(r.mulai || seninDepan())}"></div>`,
    () => ta('interest', 'Topik atau isu apa yang paling menarik bagi Anda?', 'Boleh lebih dari satu. Tidak harus tentang AI.', 6),
    () => `${ta('topik', 'Sudah punya topik awal?', 'Tulis topik awal Anda, atau tulis "belum".', 3)}${ta('masalah', 'Masalah apa yang Anda temukan?', 'Apa yang Anda lihat di lapangan, dengan kata-kata sendiri.', 4)}
     <fieldset ${fs}>${lg('Sasaran utama (penanda, boleh lebih dari satu)')}<div class="chips">${SASARAN.map((s, i) => `<label class="chip"><input type="checkbox" name="rsas" value="${esc(s)}" id="rsa-${i}" ${r.sasaran.includes(s) ? 'checked' : ''}>${s}</label>`).join('')}</div></fieldset>
     ${ta('fokus', 'Ceritakan fokus Anda pada sasaran itu', 'Mis. ingin mengubah apa, untuk siapa, dan hasilnya dipakai untuk apa.', 4)}`
  ][st]();
  return halaman('peneliti', `${spanduk()}<div class="band"><div class="wrap wiz"><form id="fRes" class="fade" novalidate>
   <span class="status">Kenali Anda dulu, baru kita bicarakan topik. Tulis dengan kata-kata sendiri.</span>
   <div style="margin-top:18px">${jump('r', RSTEPS.map(x => x.t), st, r.paham ? '<a class="jb res" href="#peneliti-analisis">Lihat hasil analisis</a>' : '')}</div>
   <p class="mut small" style="margin:0">Langkah ${st + 1} dari ${RSTEPS.length}</p><h1 style="font-size:clamp(28px,4vw,40px)">${RSTEPS[st].t}</h1>${badan}
   <div class="ctrl" style="margin-top:0"><button type="button" class="link" data-aksi="contohRiset">Isi semua dengan contoh</button><button type="button" class="link" data-aksi="kosongRiset">Kosongkan semua</button></div>
   <div class="err" id="rerr" role="alert"></div>
   <div class="nav">${st ? '<button type="button" class="ghost" data-aksi="mundur" data-arg="r">Kembali</button>' : '<span></span>'}<span class="saved">Tersimpan otomatis</span><button type="submit">${st < RSTEPS.length - 1 ? 'Lanjut' : aiSiap() ? 'Pahami profil saya' : 'Simpan profil'}</button></div>
  </form><aside class="side" id="sisi" aria-label="Alur">${sisi()}</aside></div></div>`);
};

/* ---------- navigasi tahap ---------- */
const navTahap = page => {
  const r = S.r;
  const T = [['Profil', !!r.paham, 'a:r-sec-1'], ['Topik', r.pick != null, 'a:r-sec-t'], ['Integrasi R-PACED', !!r.role, 'p:r-sec-2'], ['Roadmap', !!r.roadmap, 'p:r-sec-3'], ['Simulasi dan peringatan', !!r.sim, 'p:r-sec-4'], ['Tetapkan', milikSaya(), 'p:r-sec-5']];
  return `<nav class="stagenav" aria-label="Tahap analisis"><div class="wrap">${T.map(([t, d, g], i) => `<button type="button" data-aksi="ke" data-arg="${g}" class="sg ${d ? 'done' : ''} ${g[0] === page ? 'here' : ''}">${i + 1}. ${t}${d ? '<span aria-label="selesai"> ✓</span>' : ''}</button>`).join('')}</div></nav>`;
};

/* ---------- halaman analisis: profil dan topik ---------- */
const petaTopik = (t, key) => {
  const w = ui.refs[key];
  const rows = [['Masalah inti', t.masalah_inti], ['Sasaran', t.sasaran], ['Metode yang cocok', [t.metode_cocok, t.alasan_metode].filter(Boolean).join('. ')], ['Kaitan dengan roadmap', t.kaitan_roadmap], ['Celah atau kebaruan', t.celah], ['Kelayakan', t.kelayakan]].filter(x => x[1]);
  return `<dl class="tmap">${rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>
  <div class="refs">${w?.muat ? '<p class="mut small" role="status">Mencari di Crossref…</p>' : w?.err ? `<p class="err" role="alert">${esc(w.err)}</p>` : w ? (w.karya.length ? `<ul class="rlist">${w.karya.map(k => `<li><a href="${esc(k.url)}" target="_blank" rel="noopener noreferrer">${esc(k.judul)}</a><span>${esc([k.penulis, k.tahun, k.wadah].filter(Boolean).join(' · '))}</span></li>`).join('')}</ul><p class="small mut">Dicari otomatis dari kata kunci, jadi sebagian mungkin kurang relevan. Baca dan periksa sebelum dikutip.</p>` : '<p class="small">Tidak ada artikel yang cocok. Coba kata kunci lain langsung di Crossref atau Google Scholar.</p>') : ''}
  ${w?.muat ? '' : `<button type="button" class="ghost sm" data-aksi="rujukan" data-arg="${key}">${w ? 'Cari rujukan lagi' : 'Cari rujukan dasar'}</button> <span class="small mut">Kata kunci topik dikirim ke Crossref.</span>`}</div>`;
};
const BARIS = [['Masalah inti', 'masalah_inti'], ['Sasaran', 'sasaran'], ['Metode', 'metode_cocok'], ['Kaitan roadmap', 'kaitan_roadmap'], ['Celah', 'celah'], ['Kelayakan', 'kelayakan']];
const banding = T => {
  const r = S.r, tb = i => `<button type="button" class="sm ${r.pick === i ? '' : 'ghost'}" data-aksi="pilihTopik" data-arg="${i}">${r.pick === i ? 'Buka' : 'Pilih'}<span class="sr"> topik ${i + 1}</span></button>`;
  return `<div class="scroll cmptable" tabindex="0" role="group" aria-label="Tabel perbandingan topik"><table class="cmp"><thead><tr><th scope="col">Aspek</th>${T.map((t, i) => `<th scope="col">Topik ${i + 1}</th>`).join('')}</tr></thead><tbody>${[['Judul', 'judul'], ...BARIS].map(([a, k]) => `<tr><th scope="row">${a}</th>${T.map(t => `<td>${esc(t[k])}</td>`).join('')}</tr>`).join('')}<tr><th scope="row">Pilihan</th>${T.map((t, i) => `<td>${tb(i)}</td>`).join('')}</tr></tbody></table></div>
  <div class="cmpcards">${BARIS.map(([a, k]) => `<section class="card"><h3>${a}</h3>${T.map((t, i) => `<p style="margin:0"><b>Topik ${i + 1}.</b> ${esc(t[k])}</p>`).join('')}</section>`).join('')}<section class="card"><h3>Pilih topik</h3>${T.map((t, i) => `<p style="margin:8px 0 4px"><b>${i + 1}. ${esc(t.judul)}</b></p><div>${tb(i)}</div>`).join('')}</section></div>`;
};
export const analisis = () => {
  const r = S.r, P = r.paham;
  let h = navTahap('a') + spanduk();
  h += `<section class="band rsec" id="r-sec-1" style="background:var(--socf)"><div class="wrap"><h1 class="sr">Analisis penelitian</h1>${kepala(1, P?.demo ? 'Contoh pemahaman profil' : 'Yang kami pahami tentang Anda')}
   ${ui.busy === 'r1' ? loading('AI sedang memahami profil Anda…') : !P ? `${galat()}${tombolAI(1, 'Pahami profil saya')}<p><a href="#peneliti">Kembali ke isian profil</a></p>` : `${labelContoh(P)}${P.pemahaman ? `<p class="lead" style="margin-top:12px">${esc(P.pemahaman)}</p>` : ''}${galat()}
    ${r.pahamOk ? `<div class="ctrl"><a class="btn ghost sm" href="#peneliti">Ubah isian profil</a>${aiSiap() ? '<button type="button" class="link small" data-aksi="koreksi">Perbaiki pemahaman</button>' : ''}${P.demo ? '<button type="button" class="link small" data-aksi="tutupContohRiset">Tutup contoh</button>' : ''}</div>`
    : `<div class="ctrl"><button type="button" data-aksi="setujuPaham">${P.demo ? 'Tampilkan contoh topik' : 'Sudah sesuai, tampilkan topik'}</button>${aiSiap() ? '<button type="button" class="ghost" data-aksi="koreksi">Perbaiki pemahaman</button>' : ''}</div>`}
    ${r.showKor ? `<div class="field" style="margin-top:16px;max-width:760px"><label for="rkor">Apa yang kurang tepat?</label><textarea id="rkor" rows="3" maxlength="2000">${esc(r.koreksi)}</textarea><div class="ctrl"><button type="button" data-aksi="tahap" data-arg="1">Pahami ulang</button></div></div>` : ''}`}
  </div></section>`;
  if (P && r.pahamOk) {
    const T = P.topik;
    h += `<section class="band rsec" id="r-sec-t"><div class="wrap">${kepala(2, P.demo ? 'Contoh lima topik' : 'Topik yang relevan untuk Anda', 'Pilih satu untuk dilanjutkan, bandingkan berdampingan, atau tulis topik Anda sendiri.')}
     ${ui.busy === 'r1' ? '' : `<div class="ctrl" style="margin:0 0 18px"><button type="button" class="ghost" data-aksi="berdampingan">${r.semua ? 'Tampilkan sebagai kartu' : 'Bandingkan semua topik'}</button>${aiSiap() ? '<button type="button" class="ghost" data-aksi="tahap" data-arg="1:lagi">Minta 5 topik lain</button>' : ''}<button type="button" class="ghost" data-aksi="topikSendiri">Tulis topik saya sendiri</button></div>
     ${r.showOwn || r.pick === -1 ? `<div class="ownbox ${r.pick === -1 ? 'picked' : ''}"><label for="rown">Topik saya sendiri</label><textarea id="rown" rows="3" maxlength="600" placeholder="Tulis judul atau gambaran topik Anda">${esc(r.own)}</textarea>${r.pick === -1 && r.ownMap ? petaTopik(r.ownMap, 'own') : ''}<div class="ctrl"><button type="button" data-aksi="pakaiSendiri">${r.pick === -1 ? 'Buka rencana topik ini' : 'Pakai topik ini'}</button></div></div>` : ''}
     ${r.semua ? banding(T) : `<div class="tlist">${T.map((t, i) => { const k = 't:' + t.judul, ada = !!r.plans[k]; return `<article class="tcard ${r.pick === i ? 'picked' : ''}"><div class="th"><span class="num">${i + 1}</span><div><h3>${esc(t.judul)}</h3><p class="small mut" style="margin:0">${esc(t.metode_cocok)} · ${esc(t.sasaran)}${ada ? ' · <b class="saved-plan">rencana tersimpan</b>' : ''}${r.mine?.key === k ? ' · <b class="mine-tag">penelitian saya</b>' : ''}</p></div></div>
      ${r.open === i || r.pick === i ? petaTopik(t, String(i)) : ''}
      <div class="ctrl" style="margin-top:10px"><button type="button" class="sm ${r.pick === i ? '' : 'ghost'}" data-aksi="pilihTopik" data-arg="${i}">${r.pick === i ? 'Buka rencana topik ini' : ada ? 'Buka rencana tersimpan' : 'Pilih topik ini'}</button>${r.pick === i ? '' : `<button type="button" class="link small" id="pt-${i}" data-aksi="petaTopik" data-arg="${i}" aria-expanded="${r.open === i}">${r.open === i ? 'Tutup peta' : 'Lihat peta topik'}</button>`}</div></article>`; }).join('')}</div>`}`}
    </div></section>`;
  }
  return halaman('peneliti-analisis', h);
};

/* ---------- halaman rencana ---------- */
const pilarBox = ro => {
  const g = ro.integrasi, ai = `${g.ai.utama}${g.ai.pendukung.length ? ` (pendukung ${g.ai.pendukung.join(', ')})` : ''}`;
  const ubin = k => { const [n, c, col] = PILAR[k], cls = g.utama === k ? 'utama' : g.pendukung.includes(k) ? 'pend' : ''; return `<div class="pl ${cls}" style="--pc:var(${col})">${cls ? `<span class="tag">${cls === 'utama' ? 'Utama' : 'Pendukung'}</span>` : '<span class="tag" style="visibility:hidden" aria-hidden="true">-</span>'}<span class="L">${k}</span><span class="n">${n}</span><span class="c">${c}</span></div>`; };
  const pil = (nama, tipe, cek) => `<div class="chips">${Object.keys(PILAR).map(k => `<label class="chip"><input type="${tipe}" name="${nama}" value="${k}" ${cek(k) ? 'checked' : ''}>${k} · ${PILAR[k][0]}</label>`).join('')}</div>`;
  const beda = g.oleh === 'peneliti' && g.utama !== g.ai.utama;
  return `<div class="pilarbox" id="pilarbox" role="region" aria-label="Pilar R-PACED penelitian ini"><span class="k">Pilar R-PACED penelitian ini</span>
   <div class="pilars">${Object.keys(PILAR).map(ubin).join('')}</div><p class="lead" style="margin:0"><b>Pilar utama: ${g.utama} · ${PILAR[g.utama][0]}</b></p>
   ${beda ? `<div class="remind" style="margin-top:10px"><b>Penjelasan belum mengikuti pilar pilihan Anda</b>Alasan, peran, dan roadmap di halaman ini masih ditulis untuk usulan semula (pilar ${g.ai.utama}).${aiSiap() ? ' <button type="button" class="link small" data-aksi="tahap" data-arg="2">Perbarui sesuai pilar saya</button>' : ''}</div>` : `${g.alasan ? `<p style="margin:8px 0 0"><b>Mengapa:</b> ${esc(g.alasan)}</p>` : ''}${g.kontribusi ? `<p style="margin:8px 0 0"><b>Sumbangan untuk R-PACED:</b> ${esc(g.kontribusi)}</p>` : ''}`}
   <div class="pmeta">${g.arah != null ? `<span><b>Arah penelitian (Tabel 4.19):</b> ${ARAH[g.arah].t}</span>` : ''}${g.mekanisme.length ? `<span><b>Mekanisme yang disentuh:</b> ${g.mekanisme.map(m => MEKA[m]).join(', ')}</span>` : ''}</div>
   ${g.ubah ? `<div class="pedit"><fieldset style="border:0;padding:0;margin:0"><legend style="font-weight:700;margin-bottom:8px">Pilar utama (pilih satu)</legend>${pil('pUtama', 'radio', k => g.utama === k)}</fieldset><fieldset style="border:0;padding:0;margin:0"><legend style="font-weight:700;margin-bottom:8px">Pilar pendukung (boleh kosong, paling banyak 2)</legend>${pil('pPend', 'checkbox', k => g.pendukung.includes(k))}</fieldset><p class="small mut">Usulan semula: ${ai}.</p><div class="ctrl"><button type="button" data-aksi="pilar" data-arg="simpan">Simpan pilar</button><button type="button" class="ghost" data-aksi="pilar" data-arg="batal">Batal</button></div></div>`
    : g.ok ? `<div class="ctrl" style="align-items:center"><span class="pok">✓ ${g.oleh === 'peneliti' ? 'Pilar ditetapkan oleh Anda' : 'Anda menyetujui pilar usulan'}</span><button type="button" class="link small" data-aksi="pilar" data-arg="ubah">Ubah pilar</button></div>`
      : '<div class="ctrl"><button type="button" data-aksi="pilar" data-arg="setuju">Setujui pilar ini</button><button type="button" class="ghost" data-aksi="pilar" data-arg="ubah">Ubah pilar</button></div>'}</div>`;
};
const peranBox = ro => {
  const r = S.r, tf = ro.transformasi;
  return `${labelContoh(ro)}${galat()}<div style="margin-top:14px">${pilarBox(ro)}</div>
   <h3 style="margin-top:30px">Bagaimana R-PACED dipakai di penelitian Anda</h3>
   <div class="intinya"><span class="k">Intinya</span><p class="lead" style="margin:4px 0 0"><b>${esc(ro.intinya)}</b></p>${ro.analogi ? `<p style="margin:10px 0 0">${esc(ro.analogi)}</p>` : ''}</div>
   <h3 style="margin-top:22px;font-size:18px">Di bagian mana R-PACED dipakai</h3><div class="usegrid">${ro.dipakai.map(d => `<article class="use"><span class="k">${esc(d.bagian)}</span><p style="margin:4px 0 8px"><b>${esc(d.untuk)}</b></p>${d.contoh ? `<p class="ex"><span>Contohnya:</span> ${esc(d.contoh)}</p>` : ''}</article>`).join('')}</div>
   <div class="tstat ${tf.status}"><span class="k">Apakah penelitian Anda tetap bisa melihat perubahan cara guru mengajar dengan AI?</span><h3>${{ penuh: 'Ya, bisa terlihat utuh', sebagian: 'Sebagian bisa terlihat', tidak: 'Tidak menjadi fokus penelitian ini' }[tf.status]}</h3><p style="margin:0">${esc(tf.penjelasan)}</p>${tf.tidak_tertangkap ? `<p class="small" style="margin:8px 0 0"><b>Yang belum terlihat:</b> ${esc(tf.tidak_tertangkap)}</p>` : ''}</div>
   ${ro.tambahan_opsional.length ? `<h3 style="margin-top:22px">Mau ditambah? (pilihan, tidak wajib)</h3><p class="small mut">Tidak dicentang otomatis. Centang bila Anda mengambilnya.</p>${ro.tambahan_opsional.map((t, i) => `<label class="check"><input type="checkbox" id="ramb-${i}" data-ambil="${i}" ${r.ambil.includes(i) ? 'checked' : ''}><span>${esc(t.saran)}${t.beban ? ` <span class="mut small">(beban ${esc(t.beban)})</span>` : ''}</span></label>`).join('')}` : ''}
   ${ro.catatan ? `<div class="remind" style="margin-top:14px"><b>Hati-hati saat menyimpulkan</b>${esc(ro.catatan)}</div>` : ''}
   <details class="more"><summary>Detail komponen R-PACED (untuk yang ingin tahu istilahnya)</summary><div class="kline" style="margin-top:12px">${ro.komponen.map(k => `<div style="border-color:var(${COMPS2[k.kode][2]})"><b>${COMPS2[k.kode][0]}</b><span class="small mut">${COMPS2[k.kode][1]}</span> <span>${esc(k.peran)}</span></div>`).join('')}</div></details>
   ${aiSiap() ? '<div class="ctrl"><button type="button" class="ghost" data-aksi="tahap" data-arg="2">Susun ulang peran dan roadmap</button></div>' : ''}`;
};
const roadmapBox = rm => {
  const r = S.r, u = rm.satuan, U = u === 'minggu' ? 'Pekan' : 'Bulan', per = U.toLowerCase(), L = batasSatuan(r), lewat = L > 0 && rm.total > L, W = semuaPekan(rm);
  const rentang = f => `${U} ${f.mulai}${f.selesai > f.mulai ? ' sampai ' + f.selesai : ''}`;
  return `${labelContoh(rm)}<div class="fitbar ${lewat ? 'over' : ''}" style="margin-top:12px"><div><span class="k">Metode</span><b>${esc(rm.metode)}</b></div><div><span class="k">Lama</span><b>${rm.total} ${u}</b></div><div><span class="k">Jadwal</span><b>${fmtTgl(tglMulai(r))} sampai ${fmtTgl(tglSelesai(r, rm.total, u))}</b></div><div><span class="k">Batas Anda</span><b>${L ? `${esc(r.batas)} ${esc(r.satuan)}` : 'tidak diisi'}</b>${L ? `<span class="small">${lewat ? 'Melebihi batas waktu Anda' : 'Muat dalam batas waktu'}</span>` : ''}</div></div>
   <p class="small">${L ? `Batas waktu Anda sekitar ${batasPekan(r)} pekan.` : 'Anda belum mengisi batas waktu.'} <a href="#peneliti" data-aksi="langkahKe" data-arg="r:1">Ubah batas waktu</a></p>
   ${rm.ringkasan ? `<p>${esc(rm.ringkasan)}</p>` : ''}${rm.penyesuaian ? `<div class="remind"><b>Disesuaikan agar muat</b>${esc(rm.penyesuaian)}</div>` : ''}
   <div class="gantt" style="margin-top:16px">${rm.fase.map((f, i) => `<div class="grow"><div><b>${esc(f.nama)}</b><br><span class="small mut">${rentang(f)}</span></div><div class="tr" aria-hidden="true"><b style="left:${(f.mulai - 1) / rm.total * 100}%;width:${(f.selesai - f.mulai + 1) / rm.total * 100}%;background:var(${WARNA[i % 4]});color:var(--on)">${f.selesai - f.mulai + 1}</b></div></div>`).join('')}</div>
   <div class="phases">${rm.fase.map((f, i) => `<article class="phase"><span class="k">Fase ${i + 1} · ${rentang(f)}</span><h3>${esc(f.nama)}</h3><ul>${f.kegiatan.map(k => `<li>${esc(k)}</li>`).join('')}</ul>${f.cara ? `<p class="small"><b>Caranya:</b> ${esc(f.cara)}</p>` : ''}${f.luaran ? `<p class="small"><b>Luaran:</b> ${esc(f.luaran)}</p>` : ''}${f.rpaced ? `<p class="small" style="margin:0"><span class="pill p">R-PACED: ${esc(f.rpaced)}</span></p>` : ''}</article>`).join('')}</div>
   <h3 style="margin-top:32px">Peta per ${per}</h3><p class="small mut">Centang setiap ${per} yang targetnya sudah selesai. Progres tersimpan di perangkat ini.</p>
   <div id="progres">${batang({ d: W.filter(w => r.done[w.ke]).length, n: W.length, u: per })}</div>
   ${pekanPerFase(rm).map((f, i) => `<div class="wk"><h4><span class="dot" style="background:var(${WARNA[i % 4]})"></span>${esc(f.nama)}</h4>${f.pekan.map(w => `<label class="wrow ${r.done[w.ke] ? 'ok' : ''}"><input type="checkbox" data-pekan="${w.ke}" id="wk-${w.ke}" ${r.done[w.ke] ? 'checked' : ''}><span class="wn">${U} ${w.ke}<small>${labelPeriode(r, w.ke, u)}</small></span><span class="wt">${esc(w.target)}${w.bukti ? `<small>Tanda selesai: ${esc(w.bukti)}</small>` : ''}</span></label>`).join('')}</div>`).join('')}`;
};
export const progresBaru = () => { const W = semuaPekan(S.r.roadmap); return batang({ d: W.filter(w => S.r.done[w.ke]).length, n: W.length, u: S.r.roadmap.satuan === 'bulan' ? 'bulan' : 'pekan' }); };

const LV = { tinggi: 'Tinggi', sedang: 'Sedang', rendah: 'Rendah' };
const simBox = s => {
  const m = s.molor;
  return `${labelContoh(s)}${galat()}${s.risiko.length || m ? `<div class="riskwrap" style="margin-top:14px" role="region" aria-label="Peringatan potensi kendala"><h3>Peringatan: potensi kendala dan risiko molor</h3>
   ${m ? `<div class="molor ${m.tingkat}"><span class="lvl">Risiko molor: ${LV[m.tingkat]}</span><p style="margin:6px 0 0"><b>${esc(m.perkiraan)}</b></p>${m.fase_rawan.length ? `<p class="small" style="margin:6px 0 0">Fase paling rawan: ${m.fase_rawan.map(esc).join(', ')}</p>` : ''}${m.cadangan ? `<p class="small" style="margin:6px 0 0"><b>Cadangan waktu:</b> ${esc(m.cadangan)}</p>` : ''}${m.jika_molor ? `<p class="small" style="margin:6px 0 0"><b>Jika benar-benar molor:</b> ${esc(m.jika_molor)}</p>` : ''}</div>` : ''}
   <div class="risks">${s.risiko.map(x => `<article class="risk ${x.tingkat}"><span class="lvl">${LV[x.tingkat]}</span>${x.kapan ? `<span class="small mut"> · ${esc(x.kapan)}</span>` : ''}<h4>${esc(x.judul)}</h4>${x.tanda_awal ? `<p class="small"><b>Tanda awal:</b> ${esc(x.tanda_awal)}</p>` : ''}${x.dampak ? `<p class="small"><b>Dampak:</b> ${esc(x.dampak)}</p>` : ''}${x.antisipasi ? `<p class="small" style="margin:0"><b>Antisipasi:</b> ${esc(x.antisipasi)}</p>` : ''}</article>`).join('')}</div><p class="small mut">Prediksi ini bahan pertimbangan, bukan kepastian. Sesuaikan dengan kondisi Anda.</p></div>` : ''}
   <h3>Jalannya penelitian</h3><ol class="steps2">${s.alur.map(a => `<li><b>${esc(a.tahap)}</b><br>${esc(a.gambaran)}</li>`).join('')}</ol>
   ${s.instrumen.butir.length ? `<h3 style="margin-top:24px">Contoh instrumen: ${esc(s.instrumen.nama)} <span class="mut small">(${esc(s.instrumen.jenis)}, belum divalidasi)</span></h3>${s.instrumen.petunjuk ? `<p class="small">${esc(s.instrumen.petunjuk)}</p>` : ''}<table class="stack"><thead><tr><th scope="col">No</th><th scope="col">Butir</th><th scope="col">Komponen R-PACED</th></tr></thead><tbody>${s.instrumen.butir.map((b, i) => `<tr><td>${i + 1}</td><td>${esc(b.teks)}</td><td>${esc(b.komponen) || '-'}</td></tr>`).join('')}</tbody></table>` : ''}
   ${s.data.baris.length ? `<h3 style="margin-top:24px">Contoh data <span class="fik">fiktif</span></h3><p class="small">${esc(s.data.keterangan)}</p><div class="scroll" tabindex="0" role="group" aria-label="Tabel contoh data fiktif"><table><thead><tr>${s.data.kolom.map(c => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${s.data.baris.map(b => `<tr>${b.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : ''}
   ${s.hasil.length ? `<h3 style="margin-top:24px">Contoh hasil dan cara membacanya <span class="fik">fiktif</span></h3>${s.hasil.map(h => `<div class="hasil"><p style="margin:0 0 4px"><b>${esc(h.temuan)}</b></p><p class="small" style="margin:0">${esc(h.cara_membaca)}</p></div>`).join('')}` : ''}
   ${s.catatan_batas ? `<p class="small mut" style="margin-top:12px">${esc(s.catatan_batas)}</p>` : ''}${aiSiap() ? '<div class="ctrl"><button type="button" class="ghost" data-aksi="tahap" data-arg="4">Simulasikan ulang</button></div>' : ''}`;
};
const tetapkanBox = () => {
  const r = S.r, m = r.mine, saya = milikSaya(), gi = r.role?.integrasi;
  const form = (j, c, tombol) => `<div class="field"><label for="mjudul">Judul kerja penelitian</label><p class="hint">Boleh disesuaikan dengan kata-kata Anda sendiri.</p><input type="text" id="mjudul" maxlength="300" value="${esc(j)}"></div><div class="field"><label for="mcat">Catatan untuk dikembangkan nanti <span class="mut small">(boleh kosong)</span></label><textarea id="mcat" rows="3" maxlength="2000" placeholder="Mis. lokasi penelitian, pembimbing, atau bagian yang masih ingin diubah">${esc(c)}</textarea></div><div class="ctrl">${tombol}</div>`;
  let isi;
  if (saya && !m.edit) {
    isi = `<span class="pill m">Ini penelitian Anda</span><h3>${esc(m.judul)}</h3><p class="small mut" style="margin:0">Ditetapkan ${esc(tglPanjang(m.tanggal))}</p><div id="progresSaya">${batang(kemajuan(m))}</div>${gi ? `<p style="margin:0 0 6px"><b>Pilar R-PACED:</b> ${esc(teksPilar(gi))}</p>` : ''}${m.catatan ? `<p style="margin:0"><b>Catatan:</b> ${esc(m.catatan)}</p>` : ''}<p class="small mut">Centang pekan di roadmap di atas untuk mencatat progres.</p><div class="ctrl"><button type="button" class="ghost" data-aksi="saya" data-arg="ubah">Ubah judul atau catatan</button><button type="button" class="link" data-aksi="saya" data-arg="batalkan">Batalkan penetapan</button></div>`;
  } else if (saya) isi = form(m.judul, m.catatan, '<button type="button" data-aksi="saya" data-arg="tetapkan">Simpan perubahan</button><button type="button" class="ghost" data-aksi="saya" data-arg="tutup">Batal</button>');
  else isi = `${m ? `<div class="remind" style="margin:0 0 16px"><b>Anda sudah punya penelitian yang ditetapkan</b>"${esc(m.judul)}" (ditetapkan ${esc(tglPanjang(m.tanggal))}). Menetapkan rencana ini akan menggantikannya. Rencana lama tetap tersimpan di beranda.</div>` : ''}${form(topikAktif()?.judul || r.own, '', `<button type="button" data-aksi="saya" data-arg="tetapkan">${m ? 'Ganti dengan rencana ini' : 'Tetapkan sebagai penelitian saya'}</button>`)}${gi ? `<p class="small" style="margin:0 0 6px"><b>Pilar R-PACED:</b> ${esc(teksPilar(gi))}${gi.ok ? '' : '. Menetapkan rencana ini juga berarti menyetujui pilar tersebut.'}</p>` : ''}<p class="small mut" style="margin:0">Penetapan hanya menandai rencana ini di perangkat Anda. Tidak ada yang dikirim.</p>`;
  return `<section class="band rsec" id="r-sec-5" style="background:var(--teaf)"><div class="wrap">${kepala(6, 'Tetapkan sebagai penelitian saya', 'Pilih rencana ini sebagai penelitian yang akan Anda jalankan. Masih bisa diubah atau dibatalkan kapan saja.')}<div class="minebox">${isi}</div></div></section>`;
};
export const rencana = () => {
  const r = S.r, tp = topikAktif();
  let h = navTahap('p');
  if (!tp) return halaman('peneliti-rencana', `${h}<section class="band"><div class="wrap"><div class="empty"><h1 style="font-size:28px">Belum ada topik yang dipilih</h1><p style="margin-inline:auto">Pilih salah satu topik, atau tulis topik Anda sendiri.</p><a class="btn" href="#peneliti-analisis">Buka daftar topik</a></div></div></section>`);
  h += `<section class="band tophead"><div class="wrap"><span class="k">Topik yang sedang Anda rencanakan</span>${milikSaya() ? ' <span class="pill m">Penelitian saya</span>' : ''}<h1>${esc(tp.judul)}</h1>${tp.masalah_inti ? `<p style="margin:0">${esc(tp.masalah_inti)}</p>` : ''}<div class="ctrl"><button type="button" class="ghost" data-aksi="ke" data-arg="a:r-sec-t">Ganti topik</button>${r.roadmap ? '<button type="button" class="link" data-aksi="salinRencana">Salin seluruh rencana</button>' : ''}</div></div></section>`;
  h += `<section class="band rsec" id="r-sec-2" style="background:var(--soft)"><div class="wrap">${kepala(3, 'Integrasi R-PACED dalam penelitian Anda', 'Penelitian Anda dikaitkan langsung dengan pilar R-PACED. Keputusan akhir tetap di tangan Anda.')}${ui.busy === 'r2' ? loading('AI sedang menyusun peran R-PACED dan roadmap sekaligus…') : r.role ? peranBox(r.role) : galat() + tombolAI(2, 'Susun peran R-PACED dan roadmap')}</div></section>`;
  if (r.roadmap && ui.busy !== 'r2') {
    h += `<section class="band rsec" id="r-sec-3"><div class="wrap">${kepala(4, 'Roadmap penelitian', 'Setiap fase jelas kegiatannya, dan setiap pekan punya target yang bisa dicentang.')}${roadmapBox(r.roadmap)}</div></section>
    <section class="band rsec" id="r-sec-4" style="background:var(--clsf)"><div class="wrap">${kepala(5, 'Simulasi dan peringatan', 'Prediksi kendala dan risiko molor, gambaran jalannya penelitian, contoh instrumen, serta contoh data dan hasil (fiktif).')}${ui.busy === 'r4' ? loading('AI sedang menyusun simulasi…') : r.sim ? simBox(r.sim) : galat() + tombolAI(4, 'Jalankan simulasi dan cek risiko')}</div></section>${ui.busy === 'r4' ? '' : tetapkanBox()}`;
  }
  return halaman('peneliti-rencana', h);
};

export function teksRencana() {
  const r = S.r, t = topikAktif(), ro = r.role, rm = r.roadmap, u = rm.satuan, U = u === 'minggu' ? 'Pekan' : 'Bulan', gi = ro?.integrasi;
  return [
    `RENCANA PENELITIAN (dibantu platform R-PACED)${rm.demo ? '\nCATATAN: ini CONTOH, bukan rencana dari isian saya.' : ''}`,
    milikSaya() ? `Ditetapkan sebagai penelitian saya: ${r.mine.judul} (${tglPanjang(r.mine.tanggal)})${r.mine.catatan ? '\nCatatan: ' + r.mine.catatan : ''}` : '',
    `Topik: ${t.judul}${t.masalah_inti ? '\nMasalah inti: ' + t.masalah_inti : ''}\nMetode: ${rm.metode || t.metode_cocok || ''}`,
    `Pilar R-PACED: ${teksPilar(gi)}${gi?.arah != null ? '\nArah penelitian (Tabel 4.19): ' + ARAH[gi.arah].t : ''}\nPeran R-PACED: ${ro.intinya}\n${ro.dipakai.map(d => `- ${d.bagian}: ${d.untuk}${d.contoh ? ' Contoh: ' + d.contoh : ''}`).join('\n')}`,
    `Tambahan yang diambil: ${r.ambil.map(i => ro.tambahan_opsional[i]?.saran).filter(Boolean).join('; ') || 'tidak ada'}`,
    `Roadmap: ${rm.total} ${u}, mulai ${fmtTgl(tglMulai(r))}, batas ${r.batas ? `${r.batas} ${r.satuan}` : 'tidak disebut'}\n${rm.fase.map((f, i) => `${i + 1}. ${f.nama} (${u} ${f.mulai}-${f.selesai})\n   Kegiatan: ${f.kegiatan.join('; ')}\n   Cara: ${f.cara}\n   Luaran: ${f.luaran}`).join('\n')}`,
    r.sim?.risiko.length ? `Potensi kendala:\n${r.sim.risiko.map(x => `- [${x.tingkat}] ${x.judul} (${x.kapan}): ${x.antisipasi}`).join('\n')}` : '',
    `Peta per ${U.toLowerCase()}:\n${semuaPekan(rm).map(w => `[${r.done[w.ke] ? 'x' : ' '}] ${U} ${w.ke} (${labelPeriode(r, w.ke, u)}): ${w.target}${w.bukti ? ' | Tanda selesai: ' + w.bukti : ''}`).join('\n')}`
  ].filter(Boolean).join('\n\n');
}
