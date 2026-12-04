function netWidget(svgId,infoId,nodes,edges,opt){
  /* opt.kinds: nama jenis hubungan per kode tepi, ditampilkan di panel info; e.asm: asumsi yang harus berlaku agar hubungan sah; n.cl: kelas klaster */
  opt=opt||{};
  const svg=D.getElementById(svgId),info=D.getElementById(infoId);if(!svg)return;
  const NS='http://www.w3.org/2000/svg';
  const mk=(t,at,par)=>{const e=D.createElementNS(NS,t);for(const k in at)e.setAttribute(k,at[k]);if(par)par.appendChild(e);return e;};
  const byId={};nodes.forEach(n=>{n.w=Math.max(56,n.label.length*7.9+22);n.h=30;byId[n.id]=n;});
  const gE=mk('g',{},svg),gL=mk('g',{},svg),gN=mk('g',{},svg);
  const clip=(n,tx,ty)=>{const dx=tx-n.x,dy=ty-n.y;const t=Math.min((n.w/2+3)/Math.abs(dx||1e-9),(n.h/2+3)/Math.abs(dy||1e-9));return [n.x+dx*t,n.y+dy*t];};
  const head=(x2,y2,a,cls)=>{const h=8;return mk('path',{d:'M'+x2+' '+y2+' L'+(x2-h*Math.cos(a-0.4))+' '+(y2-h*Math.sin(a-0.4))+' L'+(x2-h*Math.cos(a+0.4))+' '+(y2-h*Math.sin(a+0.4))+'z','class':cls,fill:'currentColor'});};
  edges.forEach(e=>{
    const a=byId[e.a],b=byId[e.b];
    const s=clip(a,b.x,b.y),t=clip(b,a.x,a.y);
    const g=mk('g',{'class':'eg'},gE);e.g=g;
    const ang=Math.atan2(t[1]-s[1],t[0]-s[0]);
    const dash=e.k==='q'||e.k==='gen'?'6 4':e.k==='s'?'1.5 4':e.k==='gz'?'12 5':e.k==='thm'?'8 3 2 3':e.k==='phy'?'2 3 2 3 10 3':null;
    if(e.k==='c'){const ox=-Math.sin(ang)*2.2,oy=Math.cos(ang)*2.2;
      [1,-1].forEach(sg=>mk('line',{x1:s[0]+ox*sg,y1:s[1]+oy*sg,x2:t[0]+ox*sg-Math.cos(ang)*6,y2:t[1]+oy*sg-Math.sin(ang)*6,'class':'ed'},g));}
    else{const ln=mk('line',{x1:s[0],y1:s[1],x2:t[0],y2:t[1],'class':'ed'},g);if(dash)ln.setAttribute('stroke-dasharray',dash);}
    if(e.k!=='s'){const hp=head(t[0],t[1],ang,'ed');hp.style.stroke='none';hp.style.fill='currentColor';g.appendChild(hp);}
    if(e.k==='two'){const hp=head(s[0],s[1],ang+Math.PI,'ed');hp.style.stroke='none';hp.style.fill='currentColor';g.appendChild(hp);}
    if(e.lab){const u=e.lt===undefined?0.5:e.lt;const tx=mk('text',{x:s[0]+(t[0]-s[0])*u+(e.dx||0),y:s[1]+(t[1]-s[1])*u+(e.dy||0)+4,'text-anchor':'middle','class':'el'},gL);tx.textContent=e.lab;e.tx=tx;}
  });
  nodes.forEach(n=>{
    const g=mk('g',{'class':'nd'+(n.cl?' cl-'+n.cl:''),tabindex:'0',role:'button','aria-label':n.label},gN);n.g=g;
    mk('rect',{x:n.x-n.w/2,y:n.y-n.h/2,width:n.w,height:n.h,rx:3},g);
    const tx=mk('text',{x:n.x,y:n.y+4.5,'text-anchor':'middle'},g);tx.textContent=n.label;
    const pick=()=>sel(n);
    g.addEventListener('click',pick);
    g.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();pick();}});
  });
  function colorEdges(){edges.forEach(e=>{e.g.style.color=e.g.classList.contains('on')?P.ink:P.mut;});}
  function sel(n){
    nodes.forEach(m=>m.g.classList.toggle('on',m===n));
    const inc=edges.filter(e=>e.a===n.id||e.b===n.id);
    edges.forEach(e=>{const on=inc.indexOf(e)>=0;e.g.classList.toggle('on',on);$$('.ed',e.g).forEach(z=>z.classList.toggle('on',on));if(e.tx)e.tx.classList.toggle('on',on);});
    svg.classList.add('dim');colorEdges();
    const li=inc.map(e=>{const o=e.a===n.id?byId[e.b]:byId[e.a];const dir=e.k==='two'?'↔':(e.a===n.id?'→':'←');return '<li><b>'+dir+' '+o.label+'</b>'+(opt.kinds&&opt.kinds[e.k]?' <i>('+opt.kinds[e.k]+')</i>':'')+': '+e.d+(e.asm?' <span class="asm">Asumsi: '+e.asm+'</span>':'')+'</li>';}).join('');
    info.innerHTML='<h4>'+n.label+'</h4><p>'+n.d+'</p>'+(li?'<ul>'+li+'</ul>':'')+(n.lab?'<p><b>Coba di laboratorium:</b> '+n.lab.map(l=>'<a href="'+(/\.html|^#/.test(l[0])?l[0]:'lab.html#'+l[0])+'">'+l[1]+'</a>').join(', ')+'</p>':'');
  }
  colorEdges();
  return colorEdges;
}

widget('viz-map',()=>{
  const N=[
    {id:'F',x:450,y:40,label:'Fondasi: himpunan, relasi',d:'Himpunan, fungsi, relasi ekuivalensi, kuosien. Transformasi pertama-tama adalah bijeksi X → X; "sama" adalah kelas ekuivalensi (Bab 1).'},
    {id:'A',x:270,y:130,label:'Struktur aljabar',lab:[['komposisi','komposisi grup']],d:'Grup, subgrup normal, kuosien, ring, field, modul, aljabar, aljabar Clifford (Bab 1, 6). Menyediakan cara menyusun, membatalkan, dan mengklasifikasi.'},
    {id:'L',x:630,y:130,label:'Aljabar linear',lab:[['lab2d','invarian aljabar linear (Lab 2D)'],['tensor-lab','panel tensor']],d:'Ruang vektor atas field, peta linear, matriks, dual V*. Membuat transformasi dapat dihitung.'},
    {id:'g',x:80,y:240,label:'Aljabar Lie',lab:[['simetri.html#lie','exp, kurung, BCH (fase 5)']],d:'Ruang singgung grup di identitas dengan kurung [X,Y]. Versi infinitesimal dan linear dari grup (Bab 7).'},
    {id:'G',x:270,y:240,label:'Grup transformasi',lab:[['lab2d','Lab 2D'],['lab3d','Lab 3D'],['komposisi','komposisi grup'],['simetri.html#grup','kuosien, aksi, hasil kali (fase 5)']],d:'Grup G yang bertindak pada ruang: GL, O, Sp, Aff, PGL, Lorentz (Bab 3). Pusat jaringan: hampir semua jalur melewatinya.'},
    {id:'R',x:470,y:240,label:'Representasi',lab:[['tensor-lab','ρ: G → GL(V) dan representasi tensor'],['simetri.html#representasi','reduksi dan tabel karakter (fase 5)']],d:'Homomorfisme ρ: G → GL(V). Memecah simetri menjadi atom tak tereduksi (Bab 11).'},
    {id:'P',x:790,y:240,label:'Geometri proyektif',lab:[['proyektif-lab','eksperimen proyektif']],d:'ℝPⁿ, PGL(n+1,ℝ), insidensi, cross-ratio (Bab 5). Wadah geometri Cayley–Klein.'},
    {id:'X',x:270,y:360,label:'Ruang X ≅ G/H',lab:[['lab2d','Lab 2D'],['lab3d','Lab 3D']],d:'Ruang homogen: ruang dan grup saling menentukan (Bab 2). Stabilizer H menentukan geometri lokal.'},
    {id:'T',x:470,y:360,label:'Tensor',lab:[['tensor-lab','aktif dan pasif']],d:'Unsur V⊗…⊗V*⊗…: representasi yang dibangun dari representasi dasar (Bab 8).'},
    {id:'S',x:630,y:360,label:'Spinor, Spin(n)',lab:[['spinor-lab','SU(2) → SO(3)'],['simetri.html#spinor','Clifford dan spinor (fase 5)']],d:'Representasi penutup ganda Spin(n) → SO(n) yang tidak turun ke SO(n) (Bab 10).'},
    {id:'Q',x:800,y:360,label:'Kuaternion ℍ',lab:[['kuaternion-lab','eksperimen kuaternion'],['lab3d','tiga representasi rotasi'],['simetri.html#sy-spin','empat bahasa rotasi (fase 5)']],d:'Aljabar pembagian berdimensi 4; kuaternion satuan = Sp(1) ≅ SU(2) ≅ Spin(3) (Bab 9).'},
    {id:'I',x:80,y:470,label:'Teori invarian',lab:[['lab2d','deteksi invarian dan bukti'],['lab3d','invarian 3D'],['diferensial.html#invariansi','invariansi diferensial (fase 3)']],d:'Invarian = fungsi pada X/G; invarian relatif (determinan), diferensial, aljabar, topologis; dibedakan dari kovarian dan ekuivarian (Bab 2, 12).'},
    {id:'Act',x:80,y:360,label:'Aksi grup G×X→X',lab:[['lab2d','Lab 2D'],['komposisi','g₁(g₂x) = (g₁g₂)x']],d:'Homomorfisme G → Sym(X): e·x = x dan g·(h·x) = (gh)·x. Orbit dan stabilizer; aksi linear pada ruang vektor adalah representasi (Bab 2, 11).'},
    {id:'D',x:270,y:480,label:'Bundle, koneksi',lab:[['diferensial.html#koneksi','koneksi dan transport (fase 3)'],['diferensial.html#bundle','bundle dan gauge (fase 3)']],d:'Fiber bundle, bundle utama, koneksi, holonomi: Erlangen yang dilokalkan (Bab 13).'},
    {id:'M',x:470,y:470,label:'Metrik g',lab:[['tensor-lab','metrik: komponen berubah, objek tetap'],['diferensial.html#metrik','tensor metrik (fase 3)']],d:'Tensor (0,2) simetris tak merosot; struktur yang dipertahankan O(n) atau O(p,q).'},
    {id:'O',x:630,y:470,label:'O(n), SO(n)',lab:[['lab3d','Lab 3D']],d:'Grup ortogonal dan rotasi: invarian hasil kali dalam; π₁(SO(n)) = ℤ₂ untuk n ≥ 3.'},
    {id:'N',x:80,y:600,label:'Hukum kekekalan',lab:[['simetri.html#noether','laboratorium Noether (fase 5)'],['simetri.html#mekanika','kurung Poisson (fase 5)']],d:'Kuantitas yang konstan sepanjang gerak: energi, momentum, momentum sudut, muatan (Bab 12).'},
    {id:'Phi',x:340,y:600,label:'Fisika matematis',lab:[['simetri.html#relativitas','relativitas'],['simetri.html#kuantum','mekanika kuantum'],['simetri.html#gauge','gauge dan Model Standar (fase 5)']],d:'Relativitas, mekanika kuantum, teori gauge, mekanika klasik.'},
    {id:'Mf',x:800,y:470,label:'Manifold mulus',lab:[['diferensial.html#manifold','atlas dan ruang singgung (fase 3)']],d:'Ruang yang lokal seperti ℝⁿ, direkatkan transisi mulus; tempat hidup medan tensor, metrik, dan bundle singgung (fase 3, 3.1).'},
    {id:'Om',x:800,y:600,label:'Bentuk diferensial',lab:[['diferensial.html#bentuk','bentuk dan Stokes (fase 3)']],d:'Seksi Λᵏ T*M; d, ∧, ⋆, integrasi, teorema Stokes, kohomologi de Rham (fase 3, 3.2).'},
    {id:'Top',x:450,y:690,label:'Topologi aljabar, global',lab:[['topologi.html#homologi','homologi dan χ (fase 4)'],['topologi.html#global','Gauss–Bonnet (fase 4)'],['topologi.html#karakteristik','kelas karakteristik (fase 4)']],d:'Invarian yang bertahan di bawah homeomorfisme dan homotopi: π₁, homologi, kohomologi, χ, kelas karakteristik. Bayangan global dari struktur lokal (fase 4).'},
    {id:'K',x:560,y:600,label:'Kelengkungan',lab:[['diferensial.html#kelengkungan','kelengkungan dan holonomi (fase 3)']],d:'Tensor Riemann, kelengkungan Gauss, kelengkungan koneksi F, holonomi (Bab 13).'}
  ];
  const E=[
    {a:'F',b:'A',k:'k',d:'struktur aljabar = himpunan + operasi + aksioma.'},
    {a:'F',b:'L',k:'k',d:'ruang vektor adalah himpunan dengan dua operasi.'},
    {a:'A',b:'L',k:'k',d:'field menyediakan skalar untuk ruang vektor.'},
    {a:'A',b:'G',k:'k',d:'aksioma grup memastikan "kongruen" adalah ekuivalensi.'},
    {a:'L',b:'G',k:'k',d:'grup klasik adalah subgrup GL(V) yang mempertahankan suatu bentuk.'},
    {a:'L',b:'R',k:'k',d:'representasi bertindak pada ruang vektor V.'},
    {a:'L',b:'P',k:'k',lab:'ℙ',d:'ℝPⁿ = garis melalui 0 di ℝⁿ⁺¹; PGL = GL/skalar.'},
    {a:'G',b:'g',k:'two',lab:'exp',d:'turunan di identitas memberi aljabar Lie; exp dan BCH memulihkan grup di sekitar identitas.'},
    {a:'G',b:'X',k:'two',lab:'G/H',d:'grup bertindak pada ruang; ruang homogen X ≅ G/H; grup = automorfisme ruang.'},
    {a:'G',b:'R',k:'k',lab:'ρ',d:'ρ: G → GL(V) menerjemahkan simetri menjadi matriks.'},
    {a:'G',b:'Act',k:'k',lab:'aksi',lt:0.45,d:'grup bertindak lewat homomorfisme G → Sym(X).'},
    {a:'Act',b:'X',k:'k',lab:'orbit',d:'orbit dan stabilizer; aksi transitif memberi X ≅ G/H.'},
    {a:'Act',b:'I',k:'k',lab:'f(g·x)=f(x)',dx:52,d:'invarian = fungsi yang konstan pada orbit.'},
    {a:'P',b:'X',k:'k',lab:'Cayley–Klein',lt:0.1,dy:-6,d:'geometri metrik muncul sebagai stabilizer kuadrik di geometri proyektif.'},
    {a:'R',b:'T',k:'k',lab:'⊗',d:'tensor = hasil kali tensor representasi dasar dan dualnya.'},
    {a:'R',b:'S',k:'k',lab:'spin',lt:0.62,d:'representasi Spin(n) yang tidak turun ke SO(n) adalah spinor.'},
    {a:'S',b:'O',k:'c',lab:'2:1',d:'Spin(n) → SO(n) berinti {±1}.'},
    {a:'Q',b:'S',k:'k',lab:'≅',d:'kuaternion satuan Sp(1) ≅ SU(2) ≅ Spin(3).'},
    {a:'Q',b:'O',k:'k',lab:'qvq̄',d:'v ↦ q v q̄ adalah rotasi; ±q memberi rotasi yang sama.'},
    {a:'T',b:'M',k:'k',lab:'(0,2)',d:'metrik adalah tensor simetris tipe (0,2).'},
    {a:'X',b:'D',k:'gen',lab:'Cartan',d:'geometri Cartan: model Klein G/H di setiap titik, disambung koneksi.'},
    {a:'M',b:'D',k:'k',lab:'∇',d:'metrik menentukan koneksi Levi-Civita yang tunggal.'},
    {a:'M',b:'K',k:'k',lab:'Γ → R',d:'g ↦ Γ(g) ↦ R(g): kelengkungan adalah invarian lokal metrik.'},
    {a:'D',b:'K',k:'k',lab:'F',lt:0.62,d:'kelengkungan koneksi F = dA + A∧A; holonomi.'},
    {a:'I',b:'N',k:'two',lab:'Noether',d:'simetri kontinu aksi → kuantitas kekal; dalam bentuk Hamilton juga sebaliknya.'},
    {a:'N',b:'Phi',k:'k',d:'energi, momentum, muatan.'},
    {a:'K',b:'Phi',k:'k',lab:'Einstein',d:'G_μν = 8πG T_μν / c⁴: kelengkungan ruang-waktu dan materi.'},
    {a:'D',b:'Phi',k:'k',lab:'gauge',d:'potensial gauge = koneksi, kuat medan = kelengkungan.'},
    {a:'Mf',b:'Om',k:'k',lab:'Λᵏ',d:'bentuk-k adalah seksi Λᵏ T*M.'},
    {a:'Om',b:'K',k:'k',lab:'F=dA+A∧A',lt:0.5,dy:-8,d:'kelengkungan sebagai bentuk-2 bernilai aljabar Lie.'},
    {a:'O',b:'Mf',k:'s',lab:'Lie',d:'grup Lie adalah manifold mulus.'},
    {a:'K',b:'Top',k:'thm',lab:'Gauss–Bonnet',lt:0.45,dx:46,d:'∬K dA = 2πχ; Chern–Weil: kelengkungan menentukan kelas karakteristik (fase 4).'},
    {a:'Om',b:'Top',k:'two',lab:'de Rham',lt:0.4,dy:-8,d:'kohomologi de Rham ≅ kohomologi real: bentuk diferensial membaca topologi.'},
    {a:'Top',b:'Phi',k:'s',lab:'kuantisasi',lt:0.5,dx:-40,d:'kebulatan c₁ dan kuantisasi muatan monopol; fase topologis.'}
  ];
  return netWidget('map-svg','map-info',N,E);
});

widget('viz-hier',()=>{
  const N=[
    {id:'PGL',x:80,y:50,label:'PGL(n+1,ℝ)',d:'GL(n+1,ℝ)/ℝ^×I, bertindak pada ℝPⁿ. Dimensi (n+1)²−1. Invarian: insidensi, cross-ratio.'},
    {id:'Aff',x:80,y:170,label:'Aff(n)',d:'ℝⁿ ⋊ GL(n,ℝ), x ↦ Ax+b. Dimensi n²+n. Invarian: paralelisme, rasio pada garis, rasio volume. Stabilizer hiperbidang di tak hingga di PGL(n+1,ℝ).'},
    {id:'Sim',x:80,y:290,label:'Sim(n)',d:'x ↦ sAx+b, s>0, A∈O(n). Dimensi n(n+1)/2+1. Invarian: sudut, rasio jarak. Hauptgruppe Klein.'},
    {id:'En',x:80,y:410,label:'E(n)',d:'ℝⁿ ⋊ O(n). Dimensi n(n+1)/2. Invarian: jarak. Normal di Sim(n).'},
    {id:'SE',x:80,y:530,label:'SE(n)',d:'ℝⁿ ⋊ SO(n), gerak tegar; komponen identitas E(n), berindeks 2.'},
    {id:'GLn1',x:230,y:50,label:'GL(n+1,ℝ)',d:'Matriks (n+1)×(n+1) yang dapat dibalik. Aff(n) duduk di dalamnya sebagai matriks blok [[A,b],[0,1]].'},
    {id:'GL',x:230,y:170,label:'GL(n,ℝ)',d:'det ≠ 0. Dimensi n², dua komponen. Invarian: struktur subruang linear. Stabilizer titik asal di Aff(n).'},
    {id:'On',x:230,y:410,label:'O(n)',d:'AᵀA = I. Dimensi n(n−1)/2, kompak, dua komponen. Invarian: hasil kali dalam. O(n) = U(n) ∩ GL(n,ℝ); stabilizer titik asal di E(n).'},
    {id:'SL',x:330,y:290,label:'SL(n,ℝ)',d:'det = 1 = inti det. Dimensi n²−1. Invarian: bentuk volume. Normal di GL(n,ℝ).'},
    {id:'SO',x:330,y:530,label:'SO(n)',d:'O(n) ∩ SL(n,ℝ): rotasi. Terhubung; π₁ = ℤ₂ untuk n ≥ 3. Invarian: hasil kali dalam dan orientasi.'},
    {id:'Spin',x:330,y:650,label:'Spin(n)',d:'Hasil kali genap vektor satuan di aljabar Clifford. Penutup ganda SO(n); universal untuk n ≥ 3.'},
    {id:'GLC',x:470,y:50,label:'GL(n,ℂ)',d:'Matriks kompleks yang dapat dibalik. Dimensi riil 2n². Memuat GL(n,ℝ) dan U(n).'},
    {id:'U',x:470,y:170,label:'U(n)',d:'U†U = I. Dimensi riil n². Invarian: hasil kali dalam Hermite. U(n) = O(2n) ∩ Sp(2n,ℝ) ∩ GL(n,ℂ); dua mana pun cukup.'},
    {id:'SU',x:470,y:290,label:'SU(n)',d:'U(n) ∩ SL(n,ℂ). Dimensi n²−1, terhubung sederhana. SU(2) ≅ S³; SO(n) ⊂ SU(n) sebagai matriks riil.'},
    {id:'Sp',x:640,y:170,label:'Sp(2n,ℝ)',d:'MᵀΩM = Ω. Dimensi n(2n+1). Invarian: bentuk simplektik. Sp(2,ℝ) = SL(2,ℝ); Sp(2n,ℝ) ∩ O(2n) = U(n).'},
    {id:'SO3',x:640,y:410,label:'SO(3)',d:'Rotasi ruang; kasus n = 3 dari SO(n). Topologi ℝP³. Duduk di SO⁺(1,3) sebagai rotasi tanpa boost.'},
    {id:'SU2',x:640,y:530,label:'SU(2)≅Spin(3)',d:'= Sp(1), kuaternion satuan ≅ S³. Penutup universal SO(3) dengan inti {±I}; juga SU(n) untuk n = 2.'},
    {id:'Poi',x:820,y:50,label:'Poincaré',d:'ℝ^{1,3} ⋊ O(1,3), dimensi 10. Invarian: interval antara dua peristiwa.'},
    {id:'L13',x:820,y:170,label:'O(1,3)',d:'ΛᵀηΛ = η. Dimensi 6, empat komponen. Invarian: interval Minkowski. Juga subgrup GL(4,ℝ), sejajar dengan O(4) tetapi tidak di dalamnya.'},
    {id:'SOp',x:820,y:290,label:'SO⁺(1,3)',d:'Komponen identitas: Lorentz sejati ortokron. Isomorfik dengan PSL(2,ℂ), grup Möbius bola langit.'},
    {id:'SL2C',x:820,y:410,label:'SL(2,ℂ)',d:'Matriks kompleks 2×2 berdeterminan 1. X ↦ AXA† memberi penutup ganda SO⁺(1,3); = Spin(1,3) komponen identitas.'}
  ];
  const E=[
    {a:'GLn1',b:'PGL',k:'q',lab:'/ℝ×',d:'kuosien oleh skalar tak nol.'},
    {a:'Aff',b:'PGL',k:'sub',lab:'⊂',d:'stabilizer hiperbidang di tak hingga.'},
    {a:'Aff',b:'GLn1',k:'sub',lab:'⊂',d:'sebagai matriks blok [[A,b],[0,1]].'},
    {a:'GL',b:'Aff',k:'sub',lab:'⊂',d:'stabilizer titik asal; Aff(n)/ℝⁿ ≅ GL(n,ℝ).'},
    {a:'Sim',b:'Aff',k:'sub',lab:'⊂',d:'bagian linear sA dengan A ortogonal.'},
    {a:'En',b:'Sim',k:'sub',lab:'⊲',d:'subgrup normal; Sim(n)/E(n) ≅ ℝ₊.'},
    {a:'SE',b:'En',k:'sub',lab:'⊲',d:'indeks 2, normal.'},
    {a:'On',b:'En',k:'sub',lab:'⊂',d:'stabilizer titik asal; tidak normal.'},
    {a:'SO',b:'SE',k:'sub',lab:'⊂',d:'stabilizer titik asal di SE(n).'},
    {a:'On',b:'GL',k:'sub',lab:'⊂',d:'mempertahankan hasil kali dalam.'},
    {a:'SL',b:'GL',k:'sub',lab:'⊲',d:'inti det; GL/SL ≅ ℝ^×.'},
    {a:'SO',b:'On',k:'sub',lab:'⊲',d:'indeks 2; O(n)/SO(n) ≅ ℤ₂.'},
    {a:'SO',b:'SL',k:'sub',lab:'⊂',d:'SO(n) = O(n) ∩ SL(n,ℝ).'},
    {a:'GL',b:'GLC',k:'sub',lab:'⊂',d:'matriks riil sebagai matriks kompleks.'},
    {a:'U',b:'GLC',k:'sub',lab:'⊂',d:'mempertahankan hasil kali dalam Hermite.'},
    {a:'SU',b:'U',k:'sub',lab:'⊲',d:'inti det; U(n)/SU(n) ≅ U(1).'},
    {a:'SO',b:'SU',k:'sub',lab:'⊂',d:'matriks ortogonal riil berdeterminan 1 adalah uniter.'},
    {a:'Sp',b:'U',k:'s',lab:'∩O(2n)',d:'Sp(2n,ℝ) ∩ O(2n) = U(n).'},
    {a:'Spin',b:'SO',k:'c',lab:'2:1',d:'penutup ganda, inti {±1}.'},
    {a:'SU2',b:'SO3',k:'c',lab:'2:1',d:'q ↦ (v ↦ q v q̄); SO(3) ≅ SU(2)/{±I}.'},
    {a:'SO3',b:'SO',k:'s',lab:'n=3',d:'kasus khusus.'},
    {a:'SU2',b:'Spin',k:'s',lab:'n=3',d:'Spin(3) ≅ SU(2).'},
    {a:'SO3',b:'SOp',k:'sub',lab:'⊂',d:'rotasi ruang sebagai transformasi Lorentz tanpa boost.'},
    {a:'SU2',b:'SL2C',k:'sub',lab:'⊂',d:'unsur uniter dari SL(2,ℂ).'},
    {a:'SL2C',b:'SOp',k:'c',lab:'2:1',d:'X ↦ AXA†; A dan −A memberi Λ yang sama.'},
    {a:'SOp',b:'L13',k:'sub',lab:'⊲',d:'komponen identitas, indeks 4.'},
    {a:'L13',b:'Poi',k:'sub',lab:'⊂',d:'stabilizer titik asal ruang-waktu.'}
  ];
  return netWidget('hier-svg','hier-info',N,E);
});
