/* Kartu model R-PACED untuk tampilan. Sumber: Disertasi, 2026, Subbab 5.2.1. Jangan mengubah konstruk atau istilah. */
export const NODES={
 soc:{t:'Pace of society',id:'laju perubahan masyarakat',layer:'Society layer',d:'Perkembangan AI, perubahan kebijakan dan kurikulum, serta tuntutan Society 5.0 yang bergerak cepat dan tidak menunggu kesiapan individu. Ini konteks model, bukan konstruk yang diukur.',s:'Disertasi, 2026, Subbab 5.2.1.3'},
 pld:{t:'D · Professional Learning and Development',id:'pengembangan profesional',layer:'School layer · foundation of pace',d:'Pelatihan, eksplorasi mandiri, praktik, pendampingan, dan komunitas belajar (K6). Pengembangan yang berjenjang dan konsisten menjaga pace tetap berlanjut.',s:'Disertasi, 2026, Tabel 4.14; Prinsip 5'},
 ses:{t:'E · School Ecosystem Support',id:'dukungan ekosistem sekolah',layer:'School layer · foundation of pace',d:'Kepemimpinan, infrastruktur, waktu, beban kerja, kestabilan sistem, dan tanggung jawab profesional (K7). Menentukan apakah pengalaman individual tumbuh menjadi kapasitas bersama.',s:'Disertasi, 2026, Tabel 4.14; Emery & Trist, 1965; Holmes et al., 2022'},
 dp:{t:'P · Digital Pedagogy',id:'pedagogi digital',layer:'Teacher layer · sisi sosial',d:'Cara guru merancang dan melaksanakan pembelajaran digital yang sesuai tujuan, pengalaman konkret, dan kebutuhan siswa (K2, K3, K5).',s:'Disertasi, 2026; Koehler & Mishra, 2009; Shulman, 1987'},
 dc:{t:'C · Digital Capacity',id:'kapasitas digital',layer:'Teacher layer · sisi teknis',d:'Kemampuan guru memilih, memeriksa, menyesuaikan, dan memanfaatkan teknologi digital serta AI secara bertanggung jawab (K2, K6). Saling bergantung dengan pedagogi digital, tetapi tidak identik.',s:'Disertasi, 2026; Koehler & Mishra, 2009'},
 m1:{t:'M1 · Pedagogical mediation',id:'mediasi pedagogis, pengatur pace',layer:'Teacher layer · mekanisme',d:'Guru menyeleksi, memverifikasi, mengadaptasi, dan mengendalikan keluaran AI. Lewat mediasi ini guru memutuskan AI dipercepat, disesuaikan, atau ditahan.',s:'Disertasi, 2026, Subbab 5.2.1.5; Shulman, 1987'},
 aitt:{t:'A · AI Teaching Transformation',id:'transformasi mengajar dengan AI',layer:'Teacher layer · hasil',d:'Perubahan cara guru merencanakan, menyiapkan bahan, membimbing, menyesuaikan, dan menilai melalui integrasi AI (K1, K2, K3). Konstruk endogen utama di tingkat guru.',s:'Disertasi, 2026, Tabel 4.14'},
 r:{t:'R · Responsive learning experience',id:'pengalaman belajar responsif',layer:'Classroom layer',d:'Arah seluruh proses: pengalaman konkret, agensi, usaha kognitif, keragaman kebutuhan, dan pendampingan humanis siswa (K3, K4, K5). Tidak dinilai dari persepsi guru; diuji langsung pada siswa.',s:'Disertasi, 2026, Subbab 5.2.1.4'},
 chk:{t:'Pace check',id:'titik periksa pace',layer:'Hasil dinamika',d:'Dua kemungkinan: paced transformation (transformasi selaras) ketika fondasi memadai dan mediasi berjalan, atau pace gap (jarak pace) dalam dua wujud: lagging (tertahan di preparatory adoption) dan dragged along (terseret, AI dipakai tanpa mediasi). Pace gap adalah kondisi diagnostik, bukan penyebab.',s:'Disertasi, 2026, Tabel 4.17'},
 m3:{t:'M3 · Reflection feedback',id:'umpan balik refleksi',layer:'Siklus',d:'Praktik, respons siswa, refleksi, lalu fondasi yang lebih kuat untuk langkah berikutnya. Menjaga paced transformation tetap berlanjut.',s:'Disertasi, 2026, Tabel 4.17'}
};
export const ORDER=['soc','pld','ses','dp','dc','m1','aitt','r','chk','m3'];
export const PRIN=[
 ['Pace ditentukan keputusan pedagogis guru, bukan ketersediaan teknologi.'],
 ['Arah oleh siswa, batas oleh nilai kemanusiaan.'],
 ['Kapasitas dan pedagogi digital saling bergantung tetapi tidak identik.'],
 ['Tidak ada guru yang tertinggal, karena transformasi bersifat kolektif dan ekosistemik.'],
 ['Keberlanjutan pace ditentukan pengembangan profesional yang berjenjang.']
];
export const GSTEPS=[
 {k:'dc',t:'Keterampilan digital dan AI',code:'DC',node:'dc',q:'Ceritakan kemampuan Anda memakai teknologi dan AI saat ini. Alat apa yang biasa Anda pakai, apa yang sudah lancar, dan apa yang masih sulit?',ex:'Contoh: Saya biasa memakai Canva dan Google Form. Sudah beberapa kali minta ide modul ajar ke ChatGPT, tetapi belum yakin cara memeriksa apakah jawabannya benar.'},
 {k:'dp',t:'Cara Anda mengajar dengan teknologi',code:'DP',node:'dp',q:'Bagaimana teknologi atau AI masuk ke pembelajaran Anda? Ceritakan satu contoh nyata: untuk persiapan, untuk siswa di kelas, atau belum sama sekali. Apa yang Anda periksa atau ubah sebelum dipakai?',ex:'Contoh: AI saya pakai untuk membuat LKPD dan soal. Bahasanya sering terlalu sulit untuk kelas III, jadi saya sederhanakan dulu. Di kelas siswa belum memakai AI.'},
 {k:'pld',t:'Pengembangan profesional',code:'PLD',node:'pld',q:'Dari mana Anda belajar teknologi dan AI? Ceritakan pelatihan, pendampingan, belajar mandiri, atau komunitas belajar yang Anda ikuti, dan apakah ada tindak lanjutnya.',ex:'Contoh: Pernah ikut pelatihan AI satu hari dari dinas, tanpa tindak lanjut. Selebihnya belajar dari YouTube dan bertanya ke rekan yang lebih muda.'},
 {k:'ses',t:'Ekosistem dan infrastruktur sekolah',code:'SES',node:'ses',q:'Bagaimana kondisi sekolah Anda? Ceritakan dukungan kepala sekolah, komunitas belajar, waktu dan beban kerja, internet, serta perangkat yang bisa dipakai guru dan siswa.',ex:'Contoh: Kepala sekolah mendukung, tetapi belum ada komunitas belajar rutin. Internet di kelas sering putus. Ada satu proyektor untuk dua kelas. Administrasi menyita banyak waktu.'},
 {k:'need',t:'Kebutuhan dan harapan Anda',code:'',node:'r',q:'Apa yang ingin Anda capai atau cari sekarang? Misalnya media untuk materi tertentu, alat AI untuk tugas tertentu, atau cara menghadapi kebutuhan siswa. Ceritakan juga apa yang Anda amati dari siswa.',ex:'Contoh: Saya ingin media IPAS kelas IV tentang wujud benda yang bisa dipakai tanpa internet. Siswa antusias kalau ada kuis, tetapi sebagian sulit menjelaskan kembali materinya.'}
];
export const COMPS={PLD:['D · PLD','pengembangan profesional','--sch'],SES:['E · SES','ekosistem sekolah','--sch'],DC:['C · DC','kapasitas digital','--tea'],DP:['P · DP','pedagogi digital','--tea'],M1:['M1','pedagogical mediation','--tea'],AITT:['A · AITT','transformasi mengajar','--tea'],R:['R','pengalaman belajar siswa','--cls'],PREP:['Preparatory adoption','AI baru untuk persiapan','--soc'],GAP:['Pace gap','lagging atau dragged along','--soc']};
export const KCOL={DC:'--tea',DP:'--tea',PLD:'--sch',SES:'--sch'};
export const KNAME={DC:'Kapasitas digital',DP:'Pedagogi digital',PLD:'Pengembangan profesional',SES:'Ekosistem sekolah'};
export const ARAH=[
 {t:'Pengembangan profesionalisme guru',c:['PLD','DC'],k:'Development (PLD) dan Capacity (DC)',q:'Bagaimana program pengembangan profesional berjenjang dan berbasis produk memengaruhi pace transformasi guru?',d:'Penelitian pengembangan program, eksperimen, atau studi longitudinal'},
 {t:'Pengembangan media dan perangkat ajar',c:['DP','AITT','M1'],k:'Pedagogy (DP), AI (AITT), dan pedagogical mediation',q:'Bagaimana rancangan media dan perangkat ajar berbasis AI yang memudahkan guru menyeleksi, memverifikasi, dan menyesuaikan keluaran AI?',d:'Penelitian dan pengembangan (R&D) atau design-based research'},
 {t:'Transformasi pedagogi',c:['AITT','DP','R'],k:'AI (AITT), Pedagogy (DP), dan Responsive',q:'Pola transformasi praktik apa yang menghasilkan pengalaman belajar siswa yang responsif dan bermakna?',d:'Studi kasus, observasi kelas, atau metode campuran'},
 {t:'Pola adaptasi guru terhadap AI',c:['M1','PREP','GAP'],k:'Pedagogical mediation, preparatory adoption, dan pace gap',q:'Bagaimana guru bergerak dari preparatory adoption menuju integrasi AI dalam aktivitas belajar siswa?',d:'Studi longitudinal atau data panel'},
 {t:'Pengembangan ekosistem pembelajaran',c:['SES'],k:'Ecosystems (SES) dan foundation of pace',q:'Bentuk kepemimpinan dan komunitas belajar seperti apa yang mempersempit pace gap di sekolah?',d:'Studi multisekolah, analisis multilevel, atau penelitian tindakan sekolah'}
];
export const JENIS={
 mahasiswa:{t:'Mahasiswa',d:'Skripsi, tesis, atau disertasi',sub:['S1','S2','S3'],road:'Sedang di tahap apa studi Anda (mis. menyusun proposal skripsi, tesis, atau disertasi)? Kapan target selesai? Metode apa yang sudah Anda pelajari atau kuasai? Ada arahan dari pembimbing?'},
 praktisi:{t:'Praktisi pendidikan',d:'Guru, kepala sekolah, pengawas',sub:['Guru','Kepala sekolah','Pengawas','Lainnya'],road:'Apa peran Anda sehari-hari? Pernah melakukan penelitian tindakan kelas atau penelitian lain? Berapa waktu yang bisa Anda luangkan, dan untuk apa hasilnya (mis. kenaikan pangkat, perbaikan sekolah)?'},
 dosen:{t:'Dosen atau akademisi',d:'Roadmap, hibah, publikasi',sub:['Dosen','Peneliti lembaga','Lainnya'],road:'Seperti apa roadmap penelitian Anda atau kelompok Anda 3 sampai 5 tahun ke depan? Apa bidang kepakaran dan metode yang Anda kuasai? Ada target publikasi, hibah, atau pengabdian?'}
};
export const SASARAN=['Siswa','Guru','Sekolah','Sistem (dinas, kurikulum)'];
export const RSTEPS=[
 {k:'siapa',t:'Siapa Anda'},
 {k:'roadmap',t:'Roadmap dan kepakaran'},
 {k:'interest',t:'Minat penelitian'},
 {k:'cerita',t:'Cerita penelitian'}
];
export const COMPS2={...COMPS,M3:['M3','reflection feedback','--cls']};
export const PILAR={R:['Pengalaman belajar siswa','Responsive learning experience','--cls'],P:['Pedagogi digital','Digital Pedagogy (DP)','--tea'],A:['Transformasi mengajar dengan AI','AI Teaching Transformation (AITT)','--tea'],C:['Kapasitas digital','Digital Capacity (DC)','--tea'],E:['Dukungan ekosistem sekolah','School Ecosystem Support (SES)','--sch'],D:['Pengembangan profesional','Professional Learning and Development (PLD)','--sch']};
export const MEKA={M1:'Pedagogical mediation (M1)',GAP:'Pace gap',M3:'Reflection feedback (M3)',PREP:'Preparatory adoption'};
export const K2P={DC:'C',DP:'P',AITT:'A',SES:'E',PLD:'D',R:'R',M1:'A'};
export const BULAN=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
