/* Menu developer: peta alur dan catatan perbaikan. Dimuat hanya saat #dev dibuka. */
import { DEMO_G, SAMPLE_R } from '../contoh.js';
import { GSTEPS, RSTEPS } from '../model.js';
import { olahGuru } from '../olah.js';
import { bukaTopik, contohTahap } from '../rencana.js';
import { S, save } from '../store.js';
import { $, esc, salin, tenang, toast } from '../util.js';
import { footer, topbar } from './umum.js';

let render=()=>{},go=()=>{};
const DEVKEY='rpaced-dev-notes';
let DEV={sel:null,n:{},col:[]};try{const d=JSON.parse(localStorage.getItem(DEVKEY)||'null');if(d&&typeof d.n==='object')DEV=Object.assign(DEV,d)}catch(e){}
const devSave=()=>{try{localStorage.setItem(DEVKEY,JSON.stringify(DEV))}catch(e){}};
const DN={
 depan:{l:'Halaman depan (masuk)',lane:'u',route:'depan',role:null,isi:'Logo R-PACED bergerak, nama panggilan, pilihan peran Guru atau Peneliti. Masuk dengan Google, hanya yang diundang.'},
 'g-tentang':{l:'Tentang R-PACED (guru)',lane:'g',route:'guru-tentang',role:'guru',isi:'Pengantar khusus guru, diagram model, lima prinsip.'},
 'p-tentang':{l:'Tentang R-PACED (peneliti)',lane:'p',route:'peneliti-tentang',role:'peneliti',isi:'Pengantar khusus peneliti, diagram model, enam pilar, lima arah Tabel 4.19, lima prinsip.'},
 'g-home':{l:'Beranda guru',lane:'g',route:'guru-beranda',role:'guru',isi:'Sapaan, kartu peta pace, status isian, pengingat M1.'},
 'g-0':{l:GSTEPS[0].t,lane:'g',route:'guru',role:'guru',step:0,isi:'Isian bebas tentang kapasitas digital (DC).'},
 'g-1':{l:GSTEPS[1].t,lane:'g',route:'guru',role:'guru',step:1,isi:'Isian bebas tentang pedagogi digital (DP).'},
 'g-2':{l:GSTEPS[2].t,lane:'g',route:'guru',role:'guru',step:2,isi:'Isian bebas tentang pengembangan profesional (PLD).'},
 'g-3':{l:GSTEPS[3].t,lane:'g',route:'guru',role:'guru',step:3,isi:'Isian bebas tentang ekosistem sekolah (SES).'},
 'g-4':{l:GSTEPS[4].t,lane:'g',route:'guru',role:'guru',step:4,isi:'Isian bebas tentang kebutuhan dan harapan guru.'},
 'g-hasil':{l:'Peta pace saya',lane:'g',route:'guru-hasil',role:'guru',need:'gai',ai:'1 panggilan AI',isi:'Peta posisi reflektif dengan kutipan bukti, bacaan per konstruk, rekomendasi beralasan, empat langkah M1, pengamatan R, siklus M3, tautan pencarian web.'},
 'p-home':{l:'Beranda peneliti',lane:'p',route:'peneliti-beranda',role:'peneliti',isi:'Penelitian saya (pilar, progres, target berikutnya), langkah berikutnya, rencana tersimpan.'},
 'p-0':{l:RSTEPS[0].t,lane:'p',route:'peneliti',role:'peneliti',step:0,isi:'Jenis peneliti (mahasiswa, praktisi, dosen) dan jenjangnya, cerita singkat tentang diri.'},
 'p-1':{l:RSTEPS[1].t,lane:'p',route:'peneliti',role:'peneliti',step:1,isi:'Roadmap, kepakaran, rencana (pertanyaan menyesuaikan jenis peneliti), batas waktu dan tanggal mulai.'},
 'p-2':{l:RSTEPS[2].t,lane:'p',route:'peneliti',role:'peneliti',step:2,isi:'Minat penelitian, isian bebas.'},
 'p-3':{l:RSTEPS[3].t,lane:'p',route:'peneliti',role:'peneliti',step:3,isi:'Topik awal, masalah yang ditemukan, sasaran (pilihan cepat), cerita fokus.'},
 't1':{l:'Tahap 1 · Profil',lane:'p',route:'peneliti-analisis',role:'peneliti',sec:'r-sec-1',need:'paham',ai:'1 panggilan AI',isi:'Satu paragraf pemahaman AI tentang peneliti, tombol setuju atau perbaiki pemahaman.'},
 't2':{l:'Tahap 2 · Topik',lane:'p',route:'peneliti-analisis',role:'peneliti',sec:'r-sec-t',need:'paham',isi:'Lima topik dengan peta masing-masing, lihat semua berdampingan, topik sendiri, cari rujukan dasar di Crossref.'},
 't3':{l:'Tahap 3 · Integrasi pilar',lane:'p',route:'peneliti-rencana',role:'peneliti',sec:'r-sec-2',need:'plan',ai:'1 panggilan AI (tahap 3+4)',isi:'Enam kartu pilar R-P-A-C-E-D (utama dan pendukung), alasan, sumbangan, arah Tabel 4.19, mekanisme, setujui atau ubah pilar, peran R-PACED dalam bahasa awam.'},
 't4':{l:'Tahap 4 · Roadmap',lane:'p',route:'peneliti-rencana',role:'peneliti',sec:'r-sec-3',need:'plan',isi:'Kecocokan dengan batas waktu, gantt, kartu fase, peta per pekan yang bisa dicentang, progres.'},
 't5':{l:'Tahap 5 · Simulasi',lane:'p',route:'peneliti-rencana',role:'peneliti',sec:'r-sec-4',need:'sim',ai:'1 panggilan AI',isi:'Peringatan kendala dan risiko molor, jalannya penelitian, contoh instrumen, contoh data dan hasil fiktif.'},
 't6':{l:'Tahap 6 · Tetapkan',lane:'p',route:'peneliti-rencana',role:'peneliti',sec:'r-sec-5',need:'plan',isi:'Judul kerja, catatan, tetapkan sebagai penelitian saya, ubah atau batalkan.'}
};
const DST={'':['Belum ditinjau',''],ok:['Sudah oke','ok'],fix:['Perlu perbaikan','fix']};
const DSHORT={depan:['Halaman depan','masuk + pilih peran'],'g-tentang':['Tentang R-PACED','penjelasan untuk guru'],'p-tentang':['Tentang R-PACED','penjelasan untuk peneliti'],'g-home':['Beranda guru',''],'g-0':['1 · DC','kapasitas digital'],'g-1':['2 · DP','pedagogi digital'],'g-2':['3 · PLD','pengembangan diri'],'g-3':['4 · SES','ekosistem sekolah'],'g-4':['5 · Kebutuhan','dan harapan'],'g-hasil':['Peta pace saya','rekomendasi + M1'],'p-home':['Beranda peneliti','penelitian saya'],'p-0':['1 Siapa Anda',''],'p-1':['2 Roadmap','dan batas waktu'],'p-2':['3 Minat',''],'p-3':['4 Cerita','penelitian'],t1:['Tahap 1','Profil'],t2:['Tahap 2','Topik'],t3:['Tahap 3','Integrasi pilar'],t4:['Tahap 4','Roadmap pekan'],t5:['Tahap 5','Simulasi, risiko'],t6:['Tahap 6','Tetapkan']};
const DSUB={'g-home':'masuk dengan peran Guru','p-home':'masuk dengan peran Peneliti'};
const LANEAV={u:['•','Umum'],g:['G','Guru'],p:['P','Peneliti']};
function tNode(id){const d=DN[id],n=DEV.n[id]||{},st=n.st||'',[a,b]=DSHORT[id],sel=DEV.sel===id,lane=d.lane;
 return `<button type="button" class="tn ${st||'none'} ${sel?'sel':''} ${lane}" data-dn="${id}" aria-pressed="${sel}" title="${esc(d.l)}"><span class="av" aria-hidden="true">${LANEAV[lane][0]}</span><span class="tx"><span class="tt">${esc(a)}</span>${b||DSUB[id]?`<span class="tb">${esc(DSUB[id]||b)}</span>`:''}<span class="tm"><span class="ts"><i></i>${DST[st][0]}</span>${d.ai?'<span class="tai">AI</span>':''}${n.c?'<span class="tnote">✎</span>':''}</span></span></button>`}
const DFLOW=[
 {home:'g-home',side:['g-tentang'],seq:[['a','mulai'],['f','Petakan pace · 5 isian','gf',['g-0','g-1','g-2','g-3','g-4'],[]],['a','analisis (AI)'],['n','g-hasil']],back:'kembali ke beranda guru, siklus refleksi M3'},
 {home:'p-home',side:['p-tentang'],seq:[['a','rancang penelitian'],['f','Isian profil · 4 langkah','pf',['p-0','p-1','p-2','p-3'],[]],['a','pahami profil (AI)'],['f','Halaman analisis','pa',['t1','t2'],['setujui pemahaman']],['a','pilih topik (AI menyusun tahap 3 dan 4 sekaligus)'],['f','Halaman rencana','pr',['t3','t4','t5','t6'],['','jalankan simulasi (AI)','']]],back:'tetapkan, lalu tampil di Penelitian saya di beranda'}];
const vA=(t,inner)=>`<div class="arrowv ${inner?'in':''}" aria-hidden="true">${t?`<span>${esc(t)}</span>`:''}</div>`;
function devFrame([,title,key,items,labs]){const col=(DEV.col||[]).includes(key);
 return `<div class="frame ${col?'col':''}"><button type="button" class="fh" data-tcol="${key}" aria-expanded="${!col}"><span aria-hidden="true">${col?'▸':'▾'}</span> ${esc(title)}<span class="fc">${items.length}</span></button>
 ${col?'':`<div class="chain">${items.map((k,i)=>(i?vA(labs[i-1]||'',true):'')+tNode(k)).join('')}</div>`}</div>`}
function devRole(r){return `<ul class="ht homerow"><li>${tNode(r.home)}<ul class="sidem">${r.side.map(k=>`<li>${tNode(k)}</li>`).join('')}</ul></li></ul>
 <div class="chain outer">${r.seq.map(x=>x[0]==='a'?vA(x[1]):x[0]==='f'?devFrame(x):`<div class="solo">${tNode(x[1])}</div>`).join('')}</div>
 <p class="backnote">↺ ${esc(r.back)}</p>`}
function devMap(){
 return `<figure class="devmap tree flow"><div class="oc" aria-label="Peta alur prototipe R-PACED, dari atas ke bawah">
 <div class="ocroot">${tNode('depan')}</div>
 <div class="kids">
  ${DFLOW.map(r=>`<div class="col rolecol">${devRole(r)}</div>`).join('')}
 </div></div></figure>`}
const ZMIN=.3,ZMAX=2;
function setZoom(z,cx,cy){const vp=$('#mapvp'),mz=$('#mapzoom');if(!vp||!mz)return;const z0=DEV.z||1;z=Math.min(ZMAX,Math.max(ZMIN,z));
 const r=vp.getBoundingClientRect();if(cx==null){cx=r.width/2;cy=r.height/2}
 const ofs=mzOff(),ox=ofs[0],oy=ofs[1],px=(vp.scrollLeft+cx-ox)/z0,py=(vp.scrollTop+cy-oy)/z0;
 DEV.z=z;mz.style.zoom=z;vp.scrollLeft=px*z+ox-cx;vp.scrollTop=py*z+oy-cy;const v=$('#zval');if(v)v.textContent=Math.round(z*100)+'%';devSave()}
function mzOff(){const vp=$('#mapvp'),mz=$('#mapzoom'),a=vp.getBoundingClientRect(),b=mz.getBoundingClientRect();return [b.left-a.left+vp.scrollLeft,b.top-a.top+vp.scrollTop]}
function centerMap(){const vp=$('#mapvp'),mz=$('#mapzoom');if(!vp||!mz)return;const w=mz.getBoundingClientRect().width,[ox,oy]=mzOff();vp.scrollLeft=ox+(w-vp.clientWidth)/2;vp.scrollTop=oy-24}
function fitZoom(){const vp=$('#mapvp'),oc=document.querySelector('#mapzoom .oc');if(!vp||!oc)return;const w=oc.scrollWidth;setZoom(Math.min((vp.clientWidth-60)/w,1.1));centerMap()}
document.addEventListener('wheel',e=>{const vp=e.target.closest?.('#mapvp');if(!vp||!(e.ctrlKey||e.metaKey))return;e.preventDefault();const r=vp.getBoundingClientRect();setZoom((DEV.z||1)*Math.exp(-e.deltaY*0.0022),e.clientX-r.left,e.clientY-r.top)},{passive:false});
let devDrag=null;
document.addEventListener('pointerdown',e=>{const vp=e.target.closest?.('#mapvp');if(!vp||e.button!==0||e.pointerType==='touch'||e.target.closest('button,a,input,textarea,label'))return;devDrag={x:e.clientX,y:e.clientY,sl:vp.scrollLeft,st:vp.scrollTop,vp,moved:false};vp.classList.add('grabbing')});
document.addEventListener('pointermove',e=>{if(!devDrag)return;const dx=e.clientX-devDrag.x,dy=e.clientY-devDrag.y;if(Math.abs(dx)+Math.abs(dy)>3)devDrag.moved=true;devDrag.vp.scrollLeft=devDrag.sl-dx;devDrag.vp.scrollTop=devDrag.st-dy});
document.addEventListener('pointerup',()=>{if(devDrag){devDrag.vp.classList.remove('grabbing');devDrag=null}});
const DEVCAP=`<p class="small mut devcap"><b>Cara membaca:</b> garis cabang tanpa panah berarti <b>setara</b>, yaitu pilihan atau menu yang bisa dibuka kapan saja (pilihan peran, Tentang R-PACED). Garis berpanah ke bawah berarti <b>berurutan</b>: langkah berikutnya terbuka setelah langkah sebelumnya. Bingkai putus-putus mengelompokkan langkah berurutan dalam satu halaman dan bisa dilipat.</p>`;
export const dev=()=>{const d=DN[DEV.sel],n=DEV.n[DEV.sel]||{};
 const cnt={'':0,ok:0,fix:0};Object.keys(DN).forEach(k=>cnt[DEV.n[k]?.st||'']++);
 return `${topbar('dev')}<main id="isi">
 <section class="devhead2"><div class="wrap"><div class="dh-top"><div><span class="devtag">Khusus tim pengembang</span><h1>Menu developer</h1><p>Seluruh alur dalam satu pohon dari atas ke bawah. Klik satu bagian untuk menilai dan menulis keputusan perbaikan. Catatan hanya tersimpan di browser ini.</p></div><button type="button" class="dh-copy" id="devCopy">Salin semua catatan</button></div>
 <div class="kpis"><div class="kpi"><span>Total bagian</span><b>${Object.keys(DN).length}</b></div><div class="kpi ok"><span>Sudah oke</span><b>${cnt.ok}</b></div><div class="kpi fix"><span>Perlu perbaikan</span><b>${cnt.fix}</b></div><div class="kpi"><span>Belum ditinjau</span><b>${cnt['']}</b></div>
 <div class="kpi wide"><span>Progres tinjauan</span><b>${Math.round((cnt.ok+cnt.fix)/Object.keys(DN).length*100)}%</b><div class="kbar"><i style="width:${(cnt.ok/Object.keys(DN).length*100).toFixed(1)}%;background:#3ddc97"></i><i style="width:${(cnt.fix/Object.keys(DN).length*100).toFixed(1)}%;background:#ff7d9a"></i></div></div></div>
 <div class="legend"><span><span class="av g">G</span>Akun guru</span><span><span class="av p">P</span>Akun peneliti</span><span><span class="av u">•</span>Umum</span><span class="lg-ai">AI = memanggil AI</span><span>✎ = ada catatan</span></div></div></section>
 <section class="canvas"><div class="wrap">
 <div class="zbar ${d?'withdrawer':''}" role="toolbar" aria-label="Zoom peta"><button type="button" class="zb" data-z="out" aria-label="Perkecil">−</button><span class="zv" id="zval">${Math.round((DEV.z||1)*100)}%</span><button type="button" class="zb" data-z="in" aria-label="Perbesar">+</button><span class="zsep"></span><button type="button" class="zb wide" data-z="fit">Pas layar</button><button type="button" class="zb wide" data-z="100">100%</button><span class="zsep"></span><button type="button" class="zb" data-pan="l" aria-label="Geser ke kiri">←</button><button type="button" class="zb" data-pan="u" aria-label="Geser ke atas">↑</button><button type="button" class="zb" data-pan="d" aria-label="Geser ke bawah">↓</button><button type="button" class="zb" data-pan="r" aria-label="Geser ke kanan">→</button><button type="button" class="zb wide" data-z="center">Tengahkan</button><span class="zhint">Seret latar atau gulir dua jari untuk menggeser · Ctrl/⌘ + gulir atau cubit untuk zoom</span></div>
 <div class="mapvp ${d?'withdrawer':''}" id="mapvp" tabindex="0" aria-label="Peta alur, bisa digeser dan di-zoom"><div class="mapcanvas"><div class="mapzoom" id="mapzoom" style="zoom:${DEV.z||1}">${devMap()}</div></div></div>
 <div class="${d?'withdrawer':''}">${DEVCAP}</div>
 </div></section>
 ${d?`<aside class="devpanel drawer glass" aria-label="Detail bagian" id="devDrawer"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span class="k small mut">${d.lane==='g'?'Akun guru':d.lane==='p'?'Akun peneliti':'Umum'}</span><button type="button" class="ghost sm" id="devClose" aria-label="Tutup detail">Tutup</button></div><h2>${esc(d.l)}</h2>
  <dl><dt>Rute</dt><dd>#${d.route}${d.step!=null?' · langkah '+(d.step+1):''}${d.sec?' · '+d.sec:''}</dd><dt>Isi</dt><dd>${esc(d.isi)}</dd>${d.ai?`<dt>AI</dt><dd>${esc(d.ai)}</dd>`:''}</dl>
  <div class="ctrl" style="margin:0 0 14px"><button type="button" id="devOpen">Buka halaman ini</button></div>
  <fieldset style="border:0;padding:0;margin:0"><legend style="font-weight:700;margin-bottom:8px">Status</legend><div class="segst">${Object.entries(DST).map(([k,[t]])=>`<label class="s-${k||'none'}"><input type="radio" name="devst" value="${k}" ${(n.st||'')===k?'checked':''}><span>${t}</span></label>`).join('')}</div></fieldset>
  <div class="field" style="margin:0"><label for="devc">Keputusan perbaikan</label><p class="hint">Tersimpan otomatis di browser ini.</p><textarea id="devc" rows="6" placeholder="Tulis apa yang perlu diubah di bagian ini">${esc(n.c||'')}</textarea></div>
  <p class="small mut" style="margin:10px 0 0">Membuka halaman akan masuk otomatis sebagai peran yang sesuai (uji coba). Tahap yang belum punya isi diisi data contoh.</p>
 </aside>`:''}
 </main>${footer()}`};
function devSeed(need){const r=S.r;
 if(!r.jenis)Object.assign(r,{jenis:SAMPLE_R.jenis,sub:SAMPLE_R.sub,t:{...SAMPLE_R.t},sasaran:[...SAMPLE_R.sasaran],batas:6,satuan:'bulan'});
 if(!r.paham)contohTahap[1]();
 r.pahamOk=true;
 if(need!=='paham'){if(r.pick==null)bukaTopik(0);if(!r.roadmap)contohTahap[2]()}
 if(need==='sim'&&!r.sim)contohTahap[4]()}
function devOpen(id){const d=DN[id];if(!d)return;
 if(d.role&&S.user?.role!==d.role)S.user={...S.user,name:S.user?.name||'Penguji',role:d.role};
 if(d.step!=null){(d.lane==='g'?S.g:S.r).step=d.step}
 let seeded=false;if(d.need==='gai'){if(!S.g.ai){S.g.ai={...olahGuru(DEMO_G),demo:true};seeded=true}}else if(d.need){const r=S.r;const miss=d.need==='paham'?!r.paham:d.need==='plan'?!(r.paham&&r.pick!=null&&r.roadmap):!(r.paham&&r.pick!=null&&r.sim);if(miss){devSeed(d.need);seeded=true}}
 save();go(d.route);
 setTimeout(()=>{if(d.sec)document.getElementById(d.sec)?.scrollIntoView({block:'start'});if(seeded)toast('Memakai data contoh agar tahap ini bisa dilihat')},80)}
function devText(){const L={u:'UMUM',g:'AKUN GURU',p:'AKUN PENELITI'};let out='CATATAN PERBAIKAN PROTOTIPE R-PACED\n';
 ['u','g','p'].forEach(l=>{const ks=Object.keys(DN).filter(k=>DN[k].lane===l&&(DEV.n[k]?.c||DEV.n[k]?.st));if(!ks.length)return;out+=`\n${L[l]}\n`;ks.forEach(k=>{const n=DEV.n[k];out+=`- ${DN[k].l} [${DST[n.st||''][0]}]${n.c?': '+n.c.replace(/\n+/g,' / '):''}\n`})});
 return out}
function devRender(){const vp=$('#mapvp'),sl=vp?.scrollLeft,st=vp?.scrollTop,y=scrollY;render();scrollTo(0,y);const v2=$('#mapvp');if(v2&&vp){v2.scrollLeft=sl;v2.scrollTop=st}}
export const devTampil=()=>{DEV.z==null?fitZoom():centerMap()};
export function devPasang(alat){({render,go}=alat);
 document.addEventListener('click',e=>{const t=e.target;
  const dn=t.closest('[data-dn]');if(dn){DEV.sel=dn.dataset.dn;devSave();devRender();$('#devClose')?.focus({preventScroll:true});return}
  const tc=t.closest('[data-tcol]');if(tc){const k=tc.dataset.tcol;DEV.col=DEV.col||[];DEV.col=DEV.col.includes(k)?DEV.col.filter(x=>x!==k):[...DEV.col,k];devSave();devRender();document.querySelector(`[data-tcol="${k}"]`)?.focus({preventScroll:true});return}
  const zb=t.closest('[data-z]');if(zb){const a=zb.dataset.z;if(a==='in')setZoom((DEV.z||1)*1.2);else if(a==='out')setZoom((DEV.z||1)/1.2);else if(a==='100')setZoom(1);else if(a==='center')centerMap();else fitZoom();return}
  const pn=t.closest('[data-pan]');if(pn){const d=220,m={l:[-d,0],r:[d,0],u:[0,-d],d:[0,d]}[pn.dataset.pan];$('#mapvp')?.scrollBy({left:m[0],top:m[1],behavior:tenang()?'auto':'smooth'});return}
  if(t.id==='devClose'){const k=DEV.sel;DEV.sel=null;devSave();devRender();document.querySelector(`[data-dn="${k}"]`)?.focus({preventScroll:true});return}
  if(t.id==='devOpen'){devOpen(DEV.sel);return}
  if(t.id==='devCopy'){const x=devText();if(!/\n- /.test(x)){toast('Belum ada catatan');return}salin(x)}});
 document.addEventListener('change',e=>{if(e.target.name==='devst'){(DEV.n[DEV.sel]??={}).st=e.target.value;devSave();devRender()}});
 document.addEventListener('input',e=>{if(e.target.id==='devc'){(DEV.n[DEV.sel]??={}).c=e.target.value;devSave()}});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#devClose'))$('#devClose').click();if(e.target.id!=='mapvp')return;
  if(e.key==='+'||e.key==='='){e.preventDefault();setZoom((DEV.z||1)*1.2)}else if(e.key==='-'){e.preventDefault();setZoom((DEV.z||1)/1.2)}else if(e.key==='0'){e.preventDefault();fitZoom()}else if(e.key==='c')centerMap()})}
