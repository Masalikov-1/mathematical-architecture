widget('viz-bundle',el=>{
  const cv=$('#bd-cv'),ro=$('#bd-ro'),t0I=$('#bd-t0'),phI=$('#bd-ph'),s0I=$('#bd-s0');
  let mode='hol',kind='mob',yaw=-0.5,pitch=0.42,last=[0,0];
  seg($('#bd-mode'),'m',m=>{mode=m;$('#bd-hc').hidden=m!=='hol';$('#bd-mc').hidden=m!=='mob';draw();});
  seg($('[data-b]',el).parentElement,'b',b=>{kind=b;draw();});
  dragOn(cv,{hit:()=>1,start:(w,s)=>{last=s;},move:(w,s)=>{yaw-=(s[0]-last[0])*0.01;pitch=Math.max(-1.3,Math.min(1.3,pitch+(s[1]-last[1])*0.01));last=s;draw();}});
  function hol(){
    const G=ctx(cv),x=G.x;const sc=Math.min(G.W,G.H)*0.38;const pr=cam(G.W,G.H,yaw,pitch,sc,9);
    const th0=+t0I.value*DEG,phE=+phI.value*DEG;
    const sp=(t,f)=>[Math.sin(t)*Math.cos(f),Math.sin(t)*Math.sin(f),Math.cos(t)];
    const eT=(t,f)=>[Math.cos(t)*Math.cos(f),Math.cos(t)*Math.sin(f),-Math.sin(t)],eF=f=>[-Math.sin(f),Math.cos(f),0];
    const curve=(pts,col,w)=>{for(let i=1;i<pts.length;i++){const a=pr(pts[i-1]),b=pr(pts[i]);const front=(pts[i][0]*pr.dir[0]+pts[i][1]*pr.dir[1]+pts[i][2]*pr.dir[2])>0;seg2(x,a[0],a[1],b[0],b[1],front?col:AL(col,0.25),w);}};
    for(let k=1;k<6;k++){const t=k*30*DEG;const pts=[];for(let i=0;i<=72;i++)pts.push(sp(t,i*5*DEG));curve(pts,P.rule,1);}
    for(let k=0;k<12;k++){const f=k*30*DEG;const pts=[];for(let i=0;i<=36;i++)pts.push(sp(i*5*DEG,f));curve(pts,P.rule,1);}
    const loop=[];for(let i=0;i<=120;i++)loop.push(sp(th0,i/120*TAU));curve(loop,P.ink,2.2);
    for(let k=0;k<8;k++){const f=k*45*DEG;const c=sp(th0,f),a=eT(th0,f),b=eF(f);const front=dot3(c,pr.dir)>0;const pts=[];for(let i=0;i<=24;i++){const u=i/24*TAU;pts.push(pr(add3(c,add3(sc3(a,0.2*Math.cos(u)),sc3(b,0.2*Math.sin(u))))));}
      x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.fillStyle=AL(P.mut,front?0.14:0.05);x.fill();x.strokeStyle=AL(P.mut,front?0.5:0.15);x.lineWidth=1;x.stroke();}
    const vec=f=>{const psi=-f*Math.cos(th0);return add3(sc3(eT(th0,f),Math.cos(psi)),sc3(eF(f),Math.sin(psi)));};
    const drawV=(f,col,w)=>{const c=sp(th0,f),v=vec(f);const a=pr(c),b=pr(add3(c,sc3(v,0.34)));const front=dot3(c,pr.dir)>0;arrow(x,a[0],a[1],b[0],b[1],front?col:AL(col,0.35),w,9);};
    for(let f=15*DEG;f<phE-1e-6;f+=15*DEG)drawV(f,P.mut,1.6);
    const c0=sp(th0,0),e0=pr(add3(c0,sc3(eT(th0,0),0.34))),cc=pr(c0);seg2(x,cc[0],cc[1],e0[0],e0[1],P.ink,1,[3,3]);
    drawV(0,P.blue,3);drawV(phE,P.red,3);
    const npole=pr([0,0,1]);dot(x,npole[0],npole[1],3,P.ink);
    const rel=-phE*Math.cos(th0)/DEG;const holo=((360*(1-Math.cos(th0)))%360+360)%360;const area=TAU*(1-Math.cos(th0));
    ro.innerHTML='<div><b>θ₀</b> = '+fx(th0/DEG,0)+'°, <b>φ</b> = '+fx(phE/DEG,0)+'°</div><div><b>sudut terhadap bingkai</b> ψ(φ) = −φ cos θ₀ = '+fx(rel,1)+'°</div>'+
      (Math.abs(phE-TAU)<1e-6?'<div class="c-r"><b>holonomi setelah satu putaran</b> = 2π(1 − cos θ₀) mod 2π = '+fx(holo,1)+'°</div><div class="c-y"><b>luas tudung</b> = ∬K dA = '+fx(area,4)+' sr = '+fx(area/DEG,1)+'°</div>':'<div>geser φ ke 360° untuk menutup lingkar</div>')+
      '<div>panjang vektor tetap 1; garis putus-putus: arah e_θ di titik awal</div>';
  }
  function mob(){
    const G=ctx(cv),x=G.x;const sc=Math.min(G.W,G.H)*0.36;const pr=cam(G.W,G.H,yaw,pitch,sc,9);
    const tau=kind==='mob'?0.5:0,s0=+s0I.value,hw=0.4;
    const c=f=>[Math.cos(f),Math.sin(f),0],d=f=>add3(sc3([Math.cos(f),Math.sin(f),0],Math.sin(tau*f)),[0,0,Math.cos(tau*f)]);
    const quads=[];const n=96;
    for(let i=0;i<n;i++){const f0=i/n*TAU,f1=(i+1)/n*TAU;const w=[add3(c(f0),sc3(d(f0),hw)),add3(c(f1),sc3(d(f1),hw)),add3(c(f1),sc3(d(f1),-hw)),add3(c(f0),sc3(d(f0),-hw))];
      const nn=nrm3(cross3(add3(w[1],sc3(w[0],-1)),add3(w[3],sc3(w[0],-1))));const pp=w.map(pr);quads.push({pp:pp,dep:pp.reduce((s,p)=>s+p[2],0)/4,f:dot3(nn,pr.dir)});}
    quads.sort((a,b)=>a.dep-b.dep).forEach(q=>{x.beginPath();q.pp.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.fillStyle=AL(P.ink,0.06+0.12*Math.abs(q.f));x.fill();});
    for(let k=0;k<24;k++){const f=k/24*TAU;const a=pr(add3(c(f),sc3(d(f),hw))),b=pr(add3(c(f),sc3(d(f),-hw)));seg2(x,a[0],a[1],b[0],b[1],AL(P.ink,0.45),1);}
    const zs=[];for(let i=0;i<=120;i++)zs.push(pr(c(i/120*TAU)));path(x,zs,P.yel,3);
    const sec=[];for(let i=0;i<=200;i++){const f=i/200*TAU;sec.push(pr(add3(c(f),sc3(d(f),s0))));}path(x,sec,P.red,2.6);
    const st=pr(add3(c(0),sc3(d(0),s0))),en=pr(add3(c(0),sc3(d(TAU),s0)));
    if(kind==='mob'){seg2(x,en[0],en[1],st[0],st[1],P.red,1.6,[4,4]);const z0=pr(c(0));dot(x,z0[0],z0[1],5,P.yel,P.ink);}
    dot(x,st[0],st[1],6,P.blue,P.bg);dot(x,en[0],en[1],5,P.red,P.bg);
    ro.innerHTML=kind==='mob'?'<div><b>fungsi transisi</b> g = −1 (grup struktur ℤ₂)</div><div class="c-r"><b>seksi</b> s(φ) = s₀ kembali sebagai s(2π) = −s₀ = '+fx(-s0,2)+'</div><div>untuk menutup, seksi harus melewati nol (titik kuning): tidak ada seksi tanpa nol</div><div class="c-y"><b>kelas topologis</b>: tak trivial, w₁ ≠ 0; tidak berubah walau pita ditekuk atau diputar</div>'
      :'<div><b>fungsi transisi</b> g = +1</div><div class="c-r"><b>seksi</b> s(φ) = s₀ menutup sempurna: s(2π) = s₀ = '+fx(s0,2)+'</div><div>bundle trivial: E ≅ S¹ × ℝ</div><div class="c-y"><b>kelas topologis</b>: trivial, w₁ = 0</div>';
  }
  function draw(){if(mode==='hol')hol();else mob();}
  bindRange(t0I,v=>v+'°',draw);bindRange(phI,v=>v+'°',draw);bindRange(s0I,v=>fx(v,2),draw);
  return draw;
});

widget('viz-curv',el=>{
  const cv=$('#cu-cv'),ro=$('#cu-ro');let K=1,V=null,R=0,cx=0,cy=0;
  const pts={'1':[[-0.5,-0.35],[0.55,-0.3],[0.05,0.6]],'0':[[-0.6,-0.4],[0.65,-0.35],[0.0,0.7]],'-1':[[-0.62,-0.42],[0.66,-0.38],[0.02,0.72]]};
  seg($('#cu-k'),'k',k=>{K=+k;draw();});
  const cm=(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]],cdv=(a,b)=>{const d=b[0]*b[0]+b[1]*b[1];return [(a[0]*b[0]+a[1]*b[1])/d,(a[1]*b[0]-a[0]*b[1])/d];},cj=a=>[a[0],-a[1]];
  const Ta=(a,z)=>cdv([z[0]-a[0],z[1]-a[1]],[1-cm(cj(a),z)[0],-cm(cj(a),z)[1]]);
  const Ti=(a,w)=>cdv([w[0]+a[0],w[1]+a[1]],[1+cm(cj(a),w)[0],cm(cj(a),w)[1]]);
  const toS=p=>[cx+p[0]*R,cy-p[1]*R];
  dragOn(cv,{hit:s=>{const P3=pts[String(K)];let best=null,bd=26;P3.forEach((p,i)=>{const q=toS(p);const d=Math.hypot(q[0]-s[0],q[1]-s[1]);if(d<bd){bd=d;best=i;}});return best;},
    move:(i,s)=>{let p=[(s[0]-cx)/R,(s[1]-cy)/-R];const lim=K===0?1.15:K===1?0.96:0.93;const r=Math.hypot(p[0],p[1]);if(K!==0&&r>lim)p=[p[0]*lim/r,p[1]*lim/r];if(K===0)p=p.map(v=>Math.max(-lim,Math.min(lim,v)));pts[String(K)][i]=p;draw();}});
  function draw(){
    const G=ctx(cv),x=G.x;R=Math.min(G.W,G.H)/2-18;cx=G.W/2;cy=G.H/2;
    const Pp=pts[String(K)];let sides=[],angs=[],lens=[],area=0;
    if(K===1){
      x.strokeStyle=P.ink;x.lineWidth=1.4;x.beginPath();x.arc(cx,cy,R,0,TAU);x.stroke();
      [-60,-30,0,30,60].forEach(l=>{const yy=Math.sin(l*DEG),xx=Math.cos(l*DEG);seg2(x,cx-xx*R,cy-yy*R,cx+xx*R,cy-yy*R,P.rule,1);});
      [-60,-30,30,60].forEach(l=>{x.strokeStyle=P.rule;x.lineWidth=1;x.beginPath();x.ellipse(cx,cy,Math.abs(Math.sin(l*DEG))*R,R,0,0,TAU);x.stroke();});
      seg2(x,cx,cy-R,cx,cy+R,P.rule,1);
      const U=Pp.map(p=>[p[0],p[1],Math.sqrt(Math.max(0,1-p[0]*p[0]-p[1]*p[1]))]);
      const geo=(u,v)=>{const w=Math.acos(Math.max(-1,Math.min(1,dot3(u,v))));const o=[];for(let i=0;i<=48;i++){const t=i/48;const a=Math.sin((1-t)*w)/Math.sin(w),b=Math.sin(t*w)/Math.sin(w);o.push(add3(sc3(u,a),sc3(v,b)));}return o;};
      [[0,1],[1,2],[2,0]].forEach(e=>sides.push(geo(U[e[0]],U[e[1]]).map(q=>toS(q))));
      const ang=(a,b,c)=>{const tb=add3(b,sc3(a,-dot3(a,b))),tc=add3(c,sc3(a,-dot3(a,c)));return Math.acos(Math.max(-1,Math.min(1,dot3(tb,tc)/(Math.hypot(...tb)*Math.hypot(...tc)))));};
      angs=[ang(U[0],U[1],U[2]),ang(U[1],U[2],U[0]),ang(U[2],U[0],U[1])];
      const d=(u,v)=>Math.acos(Math.max(-1,Math.min(1,dot3(u,v))));lens=[d(U[1],U[2]),d(U[0],U[2]),d(U[0],U[1])];
      const s=(lens[0]+lens[1]+lens[2])/2;area=4*Math.atan(Math.sqrt(Math.max(0,Math.tan(s/2)*Math.tan((s-lens[0])/2)*Math.tan((s-lens[1])/2)*Math.tan((s-lens[2])/2))));
    }else if(K===0){
      for(let k=-5;k<=5;k++){seg2(x,cx+k*0.25*R,cy-1.2*R,cx+k*0.25*R,cy+1.2*R,P.rule,1);seg2(x,cx-1.4*R,cy+k*0.25*R,cx+1.4*R,cy+k*0.25*R,P.rule,1);}
      [[0,1],[1,2],[2,0]].forEach(e=>sides.push([toS(Pp[e[0]]),toS(Pp[e[1]])]));
      const ang=(a,b,c)=>{const u=[b[0]-a[0],b[1]-a[1]],v=[c[0]-a[0],c[1]-a[1]];return Math.acos(Math.max(-1,Math.min(1,(u[0]*v[0]+u[1]*v[1])/(Math.hypot(u[0],u[1])*Math.hypot(v[0],v[1])))));};
      angs=[ang(Pp[0],Pp[1],Pp[2]),ang(Pp[1],Pp[2],Pp[0]),ang(Pp[2],Pp[0],Pp[1])];
      const d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);lens=[d(Pp[1],Pp[2]),d(Pp[0],Pp[2]),d(Pp[0],Pp[1])];
      area=Math.abs((Pp[1][0]-Pp[0][0])*(Pp[2][1]-Pp[0][1])-(Pp[2][0]-Pp[0][0])*(Pp[1][1]-Pp[0][1]))/2;
    }else{
      x.fillStyle=AL(P.mut,0.06);x.beginPath();x.arc(cx,cy,R,0,TAU);x.fill();x.strokeStyle=P.ink;x.lineWidth=1.6;x.stroke();
      [0,30,60,90,120,150].forEach(a=>{const c=Math.cos(a*DEG),s=Math.sin(a*DEG);seg2(x,cx-c*R,cy+s*R,cx+c*R,cy-s*R,P.rule,1);});
      const geo=(a,b)=>{const w=Ta(a,b);const o=[];for(let i=0;i<=48;i++){const t=i/48;o.push(Ti(a,[w[0]*t,w[1]*t]));}return o;};
      [[0,1],[1,2],[2,0]].forEach(e=>sides.push(geo(Pp[e[0]],Pp[e[1]]).map(toS)));
      const ang=(a,b,c)=>{const u=Ta(a,b),v=Ta(a,c);return Math.acos(Math.max(-1,Math.min(1,(u[0]*v[0]+u[1]*v[1])/(Math.hypot(u[0],u[1])*Math.hypot(v[0],v[1])))));};
      angs=[ang(Pp[0],Pp[1],Pp[2]),ang(Pp[1],Pp[2],Pp[0]),ang(Pp[2],Pp[0],Pp[1])];
      const d=(a,b)=>{const w=Ta(a,b);return 2*Math.atanh(Math.min(0.999999999,Math.hypot(w[0],w[1])));};lens=[d(Pp[1],Pp[2]),d(Pp[0],Pp[2]),d(Pp[0],Pp[1])];
      const s=(lens[0]+lens[1]+lens[2])/2;area=4*Math.atan(Math.sqrt(Math.max(0,Math.tanh(s/2)*Math.tanh((s-lens[0])/2)*Math.tanh((s-lens[1])/2)*Math.tanh((s-lens[2])/2))));
    }
    x.fillStyle=AL(P.red,0.1);x.beginPath();sides.forEach(sd=>sd.forEach((p,i)=>{if(i===0&&sd===sides[0])x.moveTo(p[0],p[1]);else x.lineTo(p[0],p[1]);}));x.closePath();x.fill();
    sides.forEach(sd=>path(x,sd,P.red,2.6));
    const corners=[sides[0][0],sides[1][0],sides[2][0]];
    const into=[[sides[0][Math.min(4,sides[0].length-1)],sides[2][sides[2].length-1-Math.min(4,sides[2].length-1)]],[sides[1][Math.min(4,sides[1].length-1)],sides[0][sides[0].length-1-Math.min(4,sides[0].length-1)]],[sides[2][Math.min(4,sides[2].length-1)],sides[1][sides[1].length-1-Math.min(4,sides[1].length-1)]]];
    const nm=['A','B','C'],gl=['α','β','γ'];
    corners.forEach((c,i)=>{const a1=Math.atan2(into[i][0][1]-c[1],into[i][0][0]-c[0]),a2=Math.atan2(into[i][1][1]-c[1],into[i][1][0]-c[0]);let da=a2-a1;da=Math.atan2(Math.sin(da),Math.cos(da));
      x.strokeStyle=P.ink;x.lineWidth=1.4;x.beginPath();x.arc(c[0],c[1],20,a1,a1+da,da<0);x.stroke();
      const mid=a1+da/2;lab(x,gl[i],c[0]+34*Math.cos(mid),c[1]+34*Math.sin(mid),P.ink,'center','middle',13);
      dot(x,c[0],c[1],7,P.blue,P.bg);const oc=[c[0]-(Math.cos(mid))*18,c[1]-(Math.sin(mid))*18];lab(x,nm[i],oc[0],oc[1],P.blue,'center','middle',14);});
    const Sg=angs[0]+angs[1]+angs[2];const ex=Sg-Math.PI;const ok=Math.abs(ex-K*area)<1e-6;
    const metric=K===1?'ds² = dθ² + sin²θ dφ²':K===0?'ds² = dx² + dy²':'ds² = 4(dx² + dy²)/(1 − x² − y²)²';
    ro.innerHTML='<div><b>metrik</b>: '+metric+'</div><div><b>α, β, γ</b> = '+angs.map(a=>fx(a/DEG,2)+'°').join(', ')+'</div><div><b>Σ</b> = '+fx(Sg/DEG,3)+'°</div><div><b>panjang sisi</b> a, b, c = '+lens.map(l=>fx(l,3)).join(', ')+'</div><div><b>luas</b> (dari sisi, L\'Huilier'+(K===0?' / rumus tali sepatu':'')+') = '+fx(area,5)+'</div><div class="c-y"><b>Σ − π</b> = '+fx(ex,5)+' ; <b>K · luas</b> = '+fx(K*area,5)+(ok?' ✓':'')+'</div>';
  }
  return draw;
});
