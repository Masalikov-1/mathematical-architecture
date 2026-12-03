widget('viz-orbit',el=>{
  const cv=$('#o-cv'),ro=$('#o-ro'),nI=$('#o-n'),nW=$('#o-nwrap');
  let g='so2',n=6,p=[0.62,0.38],V=null;
  const names={so2:'SO(2)',dn:'Dₙ',tx:'ℝ (translasi x)',sc:'ℝ₊ (skala)',bo:'SO⁺(1,1)'};
  seg($('#o-g'),'g',v=>{g=v;nW.style.display=g==='dn'?'':'none';if(g==='bo'&&Math.abs(Math.abs(p[1])-Math.abs(p[0]))<0.06)p=[0.3,0.75];draw();});
  nW.style.display='none';
  bindRange(nI,v=>String(v),()=>{n=+nI.value;draw();});
  function dnEls(){const els=[];for(let k=0;k<n;k++){const a=TAU*k/n;els.push({nm:k?'r'+(k===1?'':'^'+k):'e',f:q=>[Math.cos(a)*q[0]-Math.sin(a)*q[1],Math.sin(a)*q[0]+Math.cos(a)*q[1]]});}
    for(let k=0;k<n;k++){const a=Math.PI*k/n,c=Math.cos(2*a),s=Math.sin(2*a);els.push({nm:'s'+(k+1),ax:a,f:q=>[c*q[0]+s*q[1],s*q[0]-c*q[1]]});}return els;}
  function snap(q){
    if(g!=='dn'||!V)return q;const r=Math.hypot(q[0],q[1]);if(r*V.s<9)return [0,0];
    const a0=Math.atan2(q[1],q[0]);
    for(let k=0;k<2*n;k++){const a=Math.PI*k/n;let d=a0-a;d=Math.atan2(Math.sin(d),Math.cos(d));if(Math.abs(d)*r*V.s<8)return [r*Math.cos(a),r*Math.sin(a)];}
    return q;
  }
  dragOn(cv,{hit:()=>1,move:(w,s)=>{if(!V)return;let q=[V.ix(s[0]),V.iy(s[1])];q=q.map(v=>Math.max(-1.2,Math.min(1.2,v)));p=snap(q);draw();},start:(w,s)=>{if(!V)return;p=snap([V.ix(s[0]),V.iy(s[1])]);draw();}});
  function draw(){
    const G=ctx(cv),x=G.x;V=view(G.W,G.H,-1.3,1.3,-1.3,1.3,10);
    const S=q=>[V.X(q[0]),V.Y(q[1])];
    seg2(x,V.X(-1.3),V.Y(0),V.X(1.3),V.Y(0),P.rule,1);seg2(x,V.X(0),V.Y(-1.3),V.X(0),V.Y(1.3),P.rule,1);
    let rows=[];const r=Math.hypot(p[0],p[1]);
    if(g==='so2'){
      for(let k=1;k<=6;k++){x.strokeStyle=P.rule;x.lineWidth=1;x.beginPath();x.arc(V.X(0),V.Y(0),k*0.2*V.s,0,TAU);x.stroke();}
      if(r>1e-6){x.strokeStyle=P.red;x.lineWidth=2.5;x.beginPath();x.arc(V.X(0),V.Y(0),r*V.s,0,TAU);x.stroke();}
      else{dot(x,V.X(0),V.Y(0),11,null,P.yel);x.lineWidth=3;}
      rows=[['Orbit',r>1e-6?'lingkaran |x| = '+fx(r,3)+' ≅ S¹':'{0}'],['Stabilizer G_x',r>1e-6?'{e}':'SO(2) seluruhnya'],['Invarian','|x| = '+fx(r,3)],['Orbit-stabilizer',r>1e-6?'SO(2)/{e} ≅ S¹':'SO(2)/SO(2) = titik']];
    }else if(g==='dn'){
      x.fillStyle=AL(P.yel,0.16);x.beginPath();x.moveTo(V.X(0),V.Y(0));x.arc(V.X(0),V.Y(0),1.25*V.s,0,-Math.PI/n,true);x.closePath();x.fill();
      for(let k=0;k<n;k++){const a=Math.PI*k/n;seg2(x,V.X(-1.3*Math.cos(a)),V.Y(-1.3*Math.sin(a)),V.X(1.3*Math.cos(a)),V.Y(1.3*Math.sin(a)),P.mut,1,[4,4]);}
      const els=dnEls();const orb=[];els.forEach(e=>{const q=e.f(p);if(!orb.some(o=>Math.hypot(o[0]-q[0],o[1]-q[1])<1e-6))orb.push(q);});
      const stab=els.filter(e=>{const q=e.f(p);return Math.hypot(q[0]-p[0],q[1]-p[1])<1e-6;});
      stab.forEach(e=>{if(e.ax!==undefined&&r>1e-6){const a=e.ax;seg2(x,V.X(-1.3*Math.cos(a)),V.Y(-1.3*Math.sin(a)),V.X(1.3*Math.cos(a)),V.Y(1.3*Math.sin(a)),P.yel,4);}});
      orb.forEach(q=>{const s=S(q);dot(x,s[0],s[1],5,P.red);});
      rows=[['|G| = 2n',String(2*n)],['|Orbit|',String(orb.length)],['Stabilizer G_x','{'+stab.map(e=>e.nm).join(', ')+'}, orde '+stab.length],['Orbit-stabilizer',orb.length+' × '+stab.length+' = '+(orb.length*stab.length)+(orb.length*stab.length===2*n?' ✓':'')],['Domain fundamental','baji kuning, sudut π/'+n]];
    }else if(g==='tx'){
      for(let k=-6;k<=6;k++)seg2(x,V.X(-1.3),V.Y(k*0.2),V.X(1.3),V.Y(k*0.2),P.rule,1);
      seg2(x,V.X(-1.3),V.Y(p[1]),V.X(1.3),V.Y(p[1]),P.red,2.5);
      rows=[['Orbit','garis y = '+fx(p[1],3)],['Stabilizer G_x','{0}: aksi bebas'],['Invarian','y = '+fx(p[1],3)],['Ruang orbit','ℝ²/ℝ ≅ ℝ (sumbu y)']];
    }else if(g==='sc'){
      for(let k=0;k<16;k++){const a=k*Math.PI/8;seg2(x,V.X(0),V.Y(0),V.X(1.3*Math.cos(a)),V.Y(1.3*Math.sin(a)),P.rule,1);}
      if(r>1e-6){const a=Math.atan2(p[1],p[0]);seg2(x,V.X(0.02*Math.cos(a)),V.Y(0.02*Math.sin(a)),V.X(1.9*Math.cos(a)),V.Y(1.9*Math.sin(a)),P.red,2.5);dot(x,V.X(0),V.Y(0),4,P.bg,P.red);}
      else dot(x,V.X(0),V.Y(0),11,null,P.yel);
      rows=[['Orbit',r>1e-6?'sinar terbuka berarah '+fx(Math.atan2(p[1],p[0])/DEG,1)+'° (tanpa 0)':'{0}'],['Stabilizer G_x',r>1e-6?'{1}':'ℝ₊ seluruhnya'],['Invarian',r>1e-6?'arah arg x = '+fx(Math.atan2(p[1],p[0])/DEG,1)+'°':'—'],['Catatan','0 ada di penutup setiap orbit: ruang orbit tidak Hausdorff']];
    }else{
      const q=p[1]*p[1]-p[0]*p[0];
      [0.04,0.16,0.36,0.64,1].forEach(c=>{[1,-1].forEach(sg=>{[1,-1].forEach(br=>{const pts=[];for(let i=-60;i<=60;i++){const e=i/20;const R=Math.sqrt(c);const pt=sg>0?[R*Math.sinh(e),br*R*Math.cosh(e)]:[br*R*Math.cosh(e),R*Math.sinh(e)];if(Math.abs(pt[0])<1.4&&Math.abs(pt[1])<1.4)pts.push(S(pt));else pts.push(null);}path(x,pts,P.rule,1);});});});
      seg2(x,V.X(-1.3),V.Y(-1.3),V.X(1.3),V.Y(1.3),P.yel,2,[6,4]);seg2(x,V.X(-1.3),V.Y(1.3),V.X(1.3),V.Y(-1.3),P.yel,2,[6,4]);
      const pts=[];for(let i=-160;i<=160;i++){const e=i/40;const pt=[p[0]*Math.cosh(e)+p[1]*Math.sinh(e),p[0]*Math.sinh(e)+p[1]*Math.cosh(e)];pts.push(Math.abs(pt[0])<1.5&&Math.abs(pt[1])<1.5?S(pt):null);}
      if(r>1e-6)path(x,pts,P.red,2.5);
      lab(x,'x',V.X(1.25),V.Y(0)-10,P.mut,'center','bottom');lab(x,'t',V.X(0)+8,V.Y(1.25),P.mut,'left','middle');
      const kind=r<1e-6?'titik asal':Math.abs(q)<1e-3?'sinar kerucut cahaya':q>0?(p[1]>0?'hiperbola mirip-waktu, masa depan':'hiperbola mirip-waktu, masa lalu'):'hiperbola mirip-ruang';
      rows=[['Orbit',kind],['Stabilizer G_x',r<1e-6?'SO⁺(1,1) seluruhnya':'{I}'],['Invarian','t² − x² = '+fx(q,3)],['Kerucut cahaya (kuning)','himpunan invarian t = ±x']];
    }
    const s=S(p);dot(x,s[0],s[1],7,P.blue,P.bg);
    const rt=s[0]>G.W*0.55;lab(x,'x = ('+fx(p[0],2)+', '+fx(p[1],2)+')',s[0]+(rt?-12:12),s[1]-12,P.blue,rt?'right':'left','bottom',13);
    ro.innerHTML='<div><b>Grup:</b> '+names[g]+(g==='dn'?' dengan n = '+n:'')+'</div>'+rows.map(r=>'<div><b>'+r[0]+':</b> '+r[1]+'</div>').join('');
  }
  return draw;
});

widget('viz-homog',el=>{
  const c1=$('#hg-c1'),c2=$('#hg-c2'),r1=$('#hg-r1'),r2=$('#hg-r2'),phI=$('#hg-phi'),pI=$('#hg-p'),aI=$('#hg-a');
  function draw1(){
    const G=ctx(c1),x=G.x,V=view(G.W,G.H,-3,3,-1.25,1.9,12);const phi=+phI.value*DEG;const c=Math.cos(phi),s=Math.sin(phi);
    seg2(x,V.X(-3),V.Y(0),V.X(3),V.Y(0),P.rule,1);seg2(x,V.X(0),V.Y(-1.25),V.X(0),V.Y(1.9),P.rule,1);
    lab(x,'x',V.X(2.9),V.Y(0)+6,P.mut,'right','top');lab(x,'w',V.X(0)+6,V.Y(1.85),P.mut,'left','top');
    seg2(x,V.X(-3),V.Y(1),V.X(3),V.Y(1),P.ink,1.4);lab(x,'w = 1',V.X(-2.95),V.Y(1)-6,P.ink,'left','bottom');
    x.strokeStyle=P.yel;x.lineWidth=2.5;x.beginPath();x.arc(V.X(0),V.Y(0),V.s,Math.PI,TAU);x.stroke();
    const L=6;seg2(x,V.X(-L*c),V.Y(-L*s),V.X(L*c),V.Y(L*s),P.mut,1.2);
    [-1.6,-0.8,0.8,1.6,2.4].forEach(l=>{const q=[l*c,l*s];if(Math.abs(q[0])<3&&q[1]>-1.25&&q[1]<1.9)dot(x,V.X(q[0]),V.Y(q[1]),3.6,P.blue);});
    dot(x,V.X(c),V.Y(s),5,P.yel,P.ink);
    const cot=c/s;
    if(Math.abs(cot)<2.9)dot(x,V.X(cot),V.Y(1),6,P.red,P.bg);
    else{const sg=Math.sign(cot);arrow(x,V.X(sg*2.2),V.Y(1)-14,V.X(sg*2.95),V.Y(1)-14,P.red,2);lab(x,'menuju ∞',V.X(sg*2.2),V.Y(1)-26,P.red,sg>0?'left':'right','bottom');}
    r1.innerHTML='<div><b>[x : w]</b> = ['+fx(c,3)+' : '+fx(s,3)+']; semua λ(x, w), λ ≠ 0, adalah titik yang sama</div><div><b>koordinat afin</b> x/w = cot φ = '+fx(cot,3)+(Math.abs(cot)>2.9?' (di luar layar)':'')+'</div><div class="c-y">di φ → 0° atau 180°: titik [1 : 0], titik di tak hingga</div>';
  }
  function draw2(){
    const G=ctx(c2),x=G.x,V=view(G.W,G.H,-3.2,3.2,-0.35,2.75,10);const p=+pI.value,al=+aI.value*DEG;
    const m=q=>{const w=1+p*q[1];return [V.X(q[0]/w),V.Y(q[1]/w)];};
    const Y=500;
    for(let j=0;j<=40;j++){const y=j*0.5;seg2(x,...m([-40,y]),...m([40,y]),P.rule,1);}
    for(let k=-10;k<=10;k++){const a=m([k,0]),b=m([k+Y*Math.tan(al),Y]);seg2(x,a[0],a[1],b[0],b[1],P.mut,1.2,[5,4]);}
    for(let k=-3;k<=3;k++){const a=m([k,0]),b=m([k,Y]);seg2(x,a[0],a[1],b[0],b[1],P.red,1.8);}
    let txt='';
    if(p>0.001){const hv=1/p;if(hv<2.75){seg2(x,V.X(-3.2),V.Y(hv),V.X(3.2),V.Y(hv),P.yel,3);lab(x,'cakrawala v = 1/p',V.X(3.1),V.Y(hv)-6,P.yelt,'right','bottom');
        dot(x,V.X(0),V.Y(hv),6,P.red,P.bg);const u=Math.tan(al)/p;if(Math.abs(u)<3.2)dot(x,V.X(u),V.Y(hv),5,P.mut,P.bg);}
      txt='<div><b>cakrawala</b>: ℓ∞ = (0,0,1) ↦ H⁻ᵀℓ∞ = (0, '+fx(-p,2)+', 1), yaitu v = 1/p = '+fx(1/p,3)+(1/p>=2.75?' (di atas layar)':'')+'</div><div><b>titik hilang rel</b>: H(0,1,0)ᵀ = (0, 1, '+fx(p,2)+') ~ (0, '+fx(1/p,3)+')</div><div><b>titik hilang keluarga α</b>: (tan α/p, 1/p) = ('+fx(Math.tan(al)/p,3)+', '+fx(1/p,3)+')</div>';}
    else txt='<div><b>p = 0</b>: H afin. Rel tetap sejajar; titik hilangnya tetap di tak hingga.</div>';
    r2.innerHTML='<div><b>H</b> = '+mxHTML([[1,0,0],[0,1,0],[0,p,1]],2)+'</div>'+txt;
  }
  bindRange(phI,v=>fx(v,1)+'°',draw1);bindRange(pI,v=>fx(v,2),draw2);bindRange(aI,v=>v+'°',draw2);
  return ()=>{draw1();draw2();};
});

widget('viz-cross',el=>{
  const cv=$('#cr-cv'),ro=$('#cr-ro'),aI=$('#cr-a');
  let X=[-2.2,-0.9,0.4,2.0],O=[0.6,2.5],V=null;const Q=[0,1.1];const nm=['A','B','C','D'];
  function img(xx){const al=+aI.value*DEG,d=[Math.cos(al),Math.sin(al)];const v=[xx-O[0],0-O[1]];const det=v[0]*(-d[1])-v[1]*(-d[0]);if(Math.abs(det)<1e-9)return null;const rhs=[Q[0]-O[0],Q[1]-O[1]];const s=(rhs[0]*(-d[1])-rhs[1]*(-d[0]))/det;const u=(v[0]*rhs[1]-v[1]*rhs[0])/det;return {u:u,s:s,p:[O[0]+s*v[0],O[1]+s*v[1]]};}
  const cr=t=>(t[2]-t[0])*(t[3]-t[1])/((t[2]-t[1])*(t[3]-t[0]));
  function pencil(){const ang=X.map(xx=>Math.atan2(0-O[1],xx-O[0]));const S=(i,j)=>Math.sin(ang[j]-ang[i]);return S(0,2)*S(1,3)/(S(1,2)*S(0,3));}
  dragOn(cv,{hit:s=>{if(!V)return null;let best=null,bd=24;X.forEach((xx,i)=>{const d=Math.hypot(V.X(xx)-s[0],V.Y(0)-s[1]);if(d<bd){bd=d;best=i;}});const dO=Math.hypot(V.X(O[0])-s[0],V.Y(O[1])-s[1]);if(dO<bd)best=4;return best;},
    move:(w,s)=>{if(w===4){O=[Math.max(-3,Math.min(3,V.ix(s[0]))),Math.max(0.3,Math.min(2.9,V.iy(s[1])))];}else{let v=Math.max(-3.1,Math.min(3.1,V.ix(s[0])));if(X.some((o,j)=>j!==w&&Math.abs(o-v)<0.06))return;X[w]=v;}draw();}});
  function draw(){
    const G=ctx(cv),x=G.x;V=view(G.W,G.H,-3.3,3.3,-0.45,3.0,10);const al=+aI.value*DEG,d=[Math.cos(al),Math.sin(al)];
    seg2(x,V.X(-3.3),V.Y(0),V.X(3.3),V.Y(0),P.ink,1.4);lab(x,'ℓ₁',V.X(-3.25),V.Y(0)+6,P.mut,'left','top');
    seg2(x,V.X(Q[0]-5*d[0]),V.Y(Q[1]-5*d[1]),V.X(Q[0]+5*d[0]),V.Y(Q[1]+5*d[1]),P.ink,1.4);lab(x,'ℓ₂',V.X(Q[0]+3.1*d[0]),V.Y(Q[1]+3.1*d[1])-8,P.mut,'left','bottom');
    const ims=X.map(img);
    X.forEach((xx,i)=>{const im=ims[i];const sv=im?im.s:3;const s0=Math.min(0,1,sv),s1=Math.max(0,1,sv);const at=s=>[O[0]+s*(xx-O[0]),O[1]+s*(0-O[1])];const a=at(s0),b=at(s1);
      seg2(x,V.X(a[0]),V.Y(a[1]),V.X(b[0]),V.Y(b[1]),P.mut,1,im&&im.s<0?[3,4]:null);});
    X.forEach((xx,i)=>{dot(x,V.X(xx),V.Y(0),6,P.blue,P.bg);lab(x,nm[i],V.X(xx),V.Y(0)+11,P.blue,'center','top');});
    ims.forEach((im,i)=>{if(im){dot(x,V.X(im.p[0]),V.Y(im.p[1]),5.5,P.red,P.bg);lab(x,nm[i]+'′',V.X(im.p[0])+8,V.Y(im.p[1])-8,P.red,'left','bottom');}});
    dot(x,V.X(O[0]),V.Y(O[1]),7,P.ink,P.bg);lab(x,'O',V.X(O[0])+10,V.Y(O[1]),P.ink,'left','middle');
    const c1=cr(X);const fin=ims.every(z=>z);const c2=fin?cr(ims.map(z=>z.u)):pencil();
    const sr1=(X[1]-X[0])/(X[2]-X[1]);const sr2=fin?(ims[1].u-ims[0].u)/(ims[2].u-ims[1].u):NaN;
    ro.innerHTML='<div class="c-y"><b>(A,B;C,D)</b> = '+fx(c1,5)+'</div><div class="c-y"><b>(A′,B′;C′,D′)</b> = '+fx(c2,5)+(fin?'':' (lewat berkas garis di O; satu citra di tak hingga)')+'</div>'+
      '<div class="c-b"><b>AB/BC</b> = '+fx(sr1,4)+'</div><div class="c-r"><b>A′B′/B′C′</b> = '+(fin?fx(sr2,4):'∞')+'</div>'+
      '<div class="c-b"><b>|AD|</b> = '+fx(Math.abs(X[3]-X[0]),3)+'</div><div class="c-r"><b>|A′D′|</b> = '+(fin?fx(Math.abs(ims[3].u-ims[0].u),3):'∞')+'</div>';
  }
  bindRange(aI,v=>v+'°',()=>draw());
  return draw;
});

widget('viz-conic',el=>{
  const c1=$('#cn-c1'),c2=$('#cn-c2'),ro=$('#cn-ro'),pI=$('#cn-p');
  $('#cn-1').addEventListener('click',()=>{pI.value=1;pI.dispatchEvent(new Event('input'));});
  function draw(){
    const p=+pI.value;
    let G=ctx(c1),x=G.x,V=view(G.W,G.H,-2.3,2.3,-1.6,1.6,10);
    seg2(x,V.X(-2.3),V.Y(0),V.X(2.3),V.Y(0),P.rule,1);seg2(x,V.X(0),V.Y(-1.6),V.X(0),V.Y(1.6),P.rule,1);
    x.strokeStyle=P.blue;x.lineWidth=2;x.beginPath();x.arc(V.X(0),V.Y(0),V.s,0,TAU);x.stroke();
    if(p>0.43){const xl=-1/p;seg2(x,V.X(xl),V.Y(-1.6),V.X(xl),V.Y(1.6),P.yel,3,[7,5]);lab(x,'1 + px = 0',V.X(xl)+6,V.Y(1.45),P.yelt,'left','middle');
      if(p>=1){const yy=Math.sqrt(Math.max(0,1-xl*xl));[yy,-yy].forEach(v=>dot(x,V.X(xl),V.Y(v),6,P.yel,P.ink));}}
    G=ctx(c2);x=G.x;V=view(G.W,G.H,-3,3,-2.2,2.2,10);
    seg2(x,V.X(-3),V.Y(0),V.X(3),V.Y(0),P.rule,1);seg2(x,V.X(0),V.Y(-2.2),V.X(0),V.Y(2.2),P.rule,1);
    const pts=[];let prevW=null;
    for(let i=0;i<=1440;i++){const a=i/1440*TAU;const cx=Math.cos(a),cy=Math.sin(a),w=1+p*cx;
      if(prevW!==null&&(Math.sign(w)!==Math.sign(prevW)))pts.push(null);
      prevW=w;if(Math.abs(w)<0.004){pts.push(null);continue;}
      const u=cx/w,v=cy/w;if(Math.abs(u)>40||Math.abs(v)>40){pts.push(null);continue;}pts.push([V.X(u),V.Y(v)]);}
    path(x,pts,P.red,2.4);
    const det=1-p*p;const kind=Math.abs(det)<0.0005?'parabola':det>0?'elips':'hiperbola';
    lab(x,kind,V.X(2.9),V.Y(2.05),P.red,'right','top',14);
    ro.innerHTML='<div><b>C′</b> = '+mxHTML([[det,0,p],[0,1,0],[p,0,-1]],3)+'</div><div><b>det blok 2×2</b> = 1 − p² = '+fx(det,4)+' → <b>'+kind+'</b></div><div class="c-y"><b>det C′</b> = '+fx(-(det)-p*p,4)+' (tetap −1: konik tak merosot)</div><div><b>garis kuning ∩ lingkaran</b>: '+(p<1-1e-9?'0 titik':Math.abs(p-1)<1e-9?'1 titik (menyinggung)':'2 titik')+'</div>';
  }
  bindRange(pI,v=>fx(v,2),draw);
  return draw;
});
