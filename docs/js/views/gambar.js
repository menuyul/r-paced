/* Logo bergerak dan diagram model (setia pada Gambar 4.8 dan 4.9). */
import { esc } from '../util.js';
import { NODES } from '../model.js';

export const motionLogo=()=>`<svg viewBox="0 0 560 360" class="mlogo" role="img" aria-label="Logo R-PACED bergerak: empat lapisan berdenyut dengan ritme berbeda, garis pace of teachers bergerak mendekati pace of society, dan umpan balik refleksi mengalir kembali ke awal.">
 <defs><radialGradient id="lg" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#8d9cff" stop-opacity=".55"/><stop offset="1" stop-color="#8d9cff" stop-opacity="0"/></radialGradient></defs>
 <g fill="#ffffff" opacity=".07">${Array.from({length:8},(_,r)=>Array.from({length:14},(_,c)=>`<circle cx="${20+c*40}" cy="${20+r*44}" r="1.6"/>`).join('')).join('')}</g>
 <circle class="glow" cx="280" cy="196" r="140" fill="url(#lg)"/>
 <path class="m3" d="M536 132 C548 300 330 338 160 330 C90 326 40 318 24 300"/>
 <path class="cv" stroke="#8d9cff" d="M24 300 C170 284 320 140 536 44"/>
 <path class="cv t" stroke="#ff7d9a" d="M24 312 C190 304 330 236 536 132"/>
 <line class="gap" x1="500" y1="62" x2="500" y2="150"/>
 <text class="lbl" x="430" y="30" fill="#8d9cff">pace of society</text>
 <text class="lbl" x="452" y="206" fill="#ff7d9a">pace of teachers</text>
 <circle class="run" r="6" fill="#f2c14e"/>
 <g transform="translate(222 120)">
  <rect class="bar" x="0" y="0" width="24" height="132" rx="12" fill="#8d9cff"/>
  <rect class="bar b2" x="32" y="0" width="24" height="132" rx="12" fill="#4fd1bb"/>
  <rect class="bar b3" x="64" y="0" width="24" height="132" rx="12" fill="#ff7d9a"/>
  <rect class="bar b4" x="96" y="0" width="24" height="132" rx="12" fill="#f2c14e"/>
 </g>
</svg>`;

export function diagram(sel){
 const n=(k,inner)=>`<g class="node ${sel===k?'sel':''}" data-n="${k}" tabindex="0" role="button" aria-label="${esc(NODES[k].t)}">${inner}</g>`;
 const box=(x,y,w,h,fill,t1,t2,t3)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${fill}" stroke="none"/><text x="${x+14}" y="${y+28}" fill="#151926" font-size="16" font-weight="800">${t1}</text><text x="${x+14}" y="${y+48}" fill="#2a3146" font-size="13" font-weight="600">${t2}</text>${t3?`<text x="${x+14}" y="${y+66}" fill="#2a3146" font-size="13">${t3}</text>`:''}`;
 const lay=(x,w,c,t)=>`<rect x="${x}" y="10" width="${w}" height="372" rx="18" fill="${c}" opacity=".13"/><text x="${x+12}" y="34" fill="#c9cfe3" font-size="13" font-weight="700">${t}</text>`;
 return `<svg viewBox="0 0 1000 440" id="dsvg" role="img" aria-labelledby="dT">
 <title id="dT">Diagram R-PACED Model: empat lapisan dibaca dari kiri ke kanan, dari pace of society, lapisan sekolah (D dan E), lapisan guru (P dan C bertemu di M1 menuju A), lapisan kelas (R), lalu pace check. Garis putus-putus M3 kembali ke awal.</title>
 <defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#c9cfe3"/></marker></defs>
 <g data-s="0">${lay(8,150,'#8d9cff','Society layer')}</g>
 <g data-s="1">${lay(172,200,'#4fd1bb','School layer')}</g>
 <g data-s="3">${lay(386,370,'#ff7d9a','Teacher layer')}</g>
 <g data-s="7">${lay(770,120,'#f2c14e','Classroom')}</g>
 <g stroke="#c9cfe3" stroke-width="2" fill="none" marker-end="url(#ar)">
  <path data-s="1" d="M150 196 H184"/>
  <path data-s="3" d="M362 120 C380 120 384 110 398 110"/><path data-s="3" d="M362 272 C380 272 384 282 398 282"/>
  <path data-s="5" d="M560 110 C590 110 590 180 604 190"/><path data-s="5" d="M560 282 C590 282 590 212 604 202"/>
  <path data-s="6" d="M656 196 H672"/>
  <path data-s="7" d="M750 196 H782"/>
  <path data-s="8" d="M880 196 H900"/>
 </g>
 <g data-s="0">${n('soc',box(18,130,130,132,'#8d9cff','Pace of','society','AI, kurikulum,')+'<text x="32" y="216" fill="#2a3146" font-size="13">Society 5.0</text>')}</g>
 <g data-s="1">${n('pld',box(186,64,176,112,'#4fd1bb','D · PLD','Pengembangan','profesional'))}</g>
 <g data-s="2">${n('ses',box(186,216,176,112,'#4fd1bb','E · SES','Ekosistem','sekolah'))}<text x="190" y="356" fill="#c9cfe3" font-size="12" font-weight="600">foundation of pace</text></g>
 <g data-s="3">${n('dp',box(400,58,160,104,'#ff7d9a','P · DP','Pedagogi digital','sisi sosial'))}</g>
 <g data-s="4">${n('dc',box(400,230,160,104,'#ff7d9a','C · DC','Kapasitas digital','sisi teknis'))}</g>
 <g data-s="5">${n('m1','<circle cx="630" cy="196" r="28" fill="#fff"/><text x="630" y="202" text-anchor="middle" fill="#151926" font-size="16" font-weight="800">M1</text>')}<text x="602" y="246" fill="#c9cfe3" font-size="11" font-weight="600">pace regulator</text></g>
 <g data-s="6">${n('aitt',box(674,150,76,92,'#ff7d9a','A','AITT',''))}</g>
 <g data-s="7">${n('r',box(784,140,96,112,'#f2c14e','R','Pengalaman','belajar siswa'))}</g>
 <g data-s="8">${n('chk','<polygon points="945,150 992,196 945,242 898,196" fill="#fff"/><text x="945" y="192" text-anchor="middle" fill="#151926" font-size="12" font-weight="800">pace</text><text x="945" y="207" text-anchor="middle" fill="#151926" font-size="12" font-weight="800">check</text>')}
  <text x="900" y="122" fill="#4fd1bb" font-size="12" font-weight="700">paced</text><text x="900" y="136" fill="#4fd1bb" font-size="12" font-weight="700">transformation</text>
  <text x="900" y="266" fill="#ff7d9a" font-size="12" font-weight="700">pace gap</text><text x="900" y="280" fill="#c9cfe3" font-size="11">lagging /</text><text x="900" y="294" fill="#c9cfe3" font-size="11">dragged along</text></g>
 <g data-s="9">${n('m3','<path d="M945 300 V414 H84 V270" fill="none" stroke="#f2c14e" stroke-width="3" stroke-dasharray="9 8" marker-end="url(#ar)"/><rect x="430" y="398" width="200" height="32" rx="16" fill="#f2c14e"/><text x="530" y="419" text-anchor="middle" fill="#151926" font-size="13" font-weight="800">M3 · reflection feedback</text>')}</g>
 </svg>`}
export function infoPanel(sel){const x=NODES[sel];return `<div class="info fade" id="info"><div class="tag">${esc(x.layer)}</div><h3>${esc(x.t)}</h3><p style="color:#c3c9db;font-style:italic;margin-bottom:8px">${esc(x.id)}</p><p style="color:#e4e7f1">${esc(x.d)}</p><div class="src">Sumber: ${esc(x.s)}</div></div>`}
