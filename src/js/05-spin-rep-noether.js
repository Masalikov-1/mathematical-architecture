widget('viz-spin',el=>{
  const c1=$('#sp-c1'),c2=$('#sp-c2'),c3=$('#sp-c3'),ro=$('#sp-ro'),tI=$('#sp-th');
  const beta=60*DEG;let anim=0;
  $$('[data-th]',el).forEach(b=>b.addEventListener('click',()=>{cancelAnimationFrame(anim);tI.value=b.dataset.th;tI.dispatchEvent(new Event('input'));}));
  $('#sp-play').addEventListener('click',()=>{cancelAnimationFrame(anim);if(RM){tI.value=720;tI.dispatchEvent(new Event('input'));return;}const t0=performance.now();const step=now=>{const u=Math.min(1,(now-t0)/7000);tI.value=Math.round(720*u);tI.dispatchEvent(new Event('input'));if(u<1)anim=requestAnimationFrame(step);};anim=requestAnimationFrame(step);});
  function cube(){const v=[];for(const a of [-1,1])for(const b of [-1,1])for(const c of [-1,1])v.push([a,b,c]);return v;}
  const CV=cube();const CF=[[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]];
  function draw(){
    const th=+tI.value*DEG;
    let G=ctx(c1),x=G.x;const sc=Math.min(G.W,G.H)*0.34;const pr=cam(G.W,G.H,-0.62,0.32,sc,8);
    const fl=[[-0.8,-0.8,-1],[0.8,-0.8,-1],[0.8,0.8,-1],[-0.8,0.8,-1]].map(pr);
    x.beginPath();fl.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.fillStyle=AL(P.mut,0.18);x.fill();x.strokeStyle=P.rule;x.lineWidth=1;x.stroke();
    const za=pr([0,0,-1.25]),zb=pr([0,0,1.55]);seg2(x,za[0],za[1],zb[0],zb[1],P.yel,2.4,[6,4]);
    const quads=[];const n=48,hw=0.27,z0=-1,z1=0.42;
    for(let i=0;i<n;i++){const s0=i/n,s1=(i+1)/n;const a0=th*s0,a1=th*s1;const h0=[hw*Math.cos(a0),hw*Math.sin(a0),0],h1=[hw*Math.cos(a1),hw*Math.sin(a1),0];
      const c0=[0,0,z0+(z1-z0)*s0],cc1=[0,0,z0+(z1-z0)*s1];const pts=[add3(c0,h0),add3(cc1,h1),add3(cc1,sc3(h1,-1)),add3(c0,sc3(h0,-1))];
      const am=(a0+a1)/2;const nn=[-Math.sin(am),Math.cos(am),0];const f=dot3(nn,pr.dir);const pp=pts.map(pr);quads.push({pp:pp,dep:pp.reduce((s,p)=>s+p[2],0)/4,f:f});}
    const cR=[[Math.cos(th),-Math.sin(th),0],[Math.sin(th),Math.cos(th),0],[0,0,1]];
    CF.forEach((f,fi)=>{const w=f.map(k=>add3(mv3(cR,sc3(CV[k],0.3)),[0,0,0.72]));const pp=w.map(pr);const nrm=nrm3(cross3(add3(w[1],sc3(w[0],-1)),add3(w[3],sc3(w[0],-1))));quads.push({pp:pp,dep:pp.reduce((s,p)=>s+p[2],0)/4,cube:true,fi:fi,l:Math.abs(dot3(nrm,pr.dir))});});
    quads.sort((a,b)=>a.dep-b.dep).forEach(q=>{x.beginPath();q.pp.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();
      if(q.cube){x.fillStyle=q.fi===1?shadeFill(P.red,q.l):AL(P.panel,0.95);x.fill();x.strokeStyle=P.ink;x.lineWidth=1.2;x.stroke();}
      else{x.fillStyle=q.f>0?AL(P.red,0.3+0.5*Math.abs(q.f)):AL(P.blue,0.3+0.5*Math.abs(q.f));x.fill();x.strokeStyle=AL(P.ink,0.35);x.lineWidth=0.6;x.stroke();}});
    const nb=[Math.sin(beta)*Math.cos(th),Math.sin(beta)*Math.sin(th),Math.cos(beta)];const cc=pr([0,0,0.72]),tip=pr(add3([0,0,0.72],sc3(nb,0.75)));arrow(x,cc[0],cc[1],tip[0],tip[1],P.ink,2.4,10);
    lab(x,'vektor Bloch',tip[0]+6,tip[1],P.ink,'left','middle',12);
    G=ctx(c2);x=G.x;const R=Math.min(G.W/4.6,G.H/2.8);const cy=G.H/2+6;
    const comps=[{c:Math.cos(beta/2),ph:-th/2,nm:'ψ₁ = cos30°·e^{−iθ/2}'},{c:Math.sin(beta/2),ph:th/2,nm:'ψ₂ = sin30°·e^{+iθ/2}'}];
    comps.forEach((k,i)=>{const cx=G.W*(i?0.74:0.26);seg2(x,cx-R*1.1,cy,cx+R*1.1,cy,P.rule,1);seg2(x,cx,cy-R*1.1,cx,cy+R*1.1,P.rule,1);
      x.strokeStyle=P.rule;x.lineWidth=1;x.beginPath();x.arc(cx,cy,R,0,TAU);x.stroke();
      x.strokeStyle=P.yel;x.lineWidth=2;x.setLineDash([4,4]);x.beginPath();x.arc(cx,cy,R*k.c,0,TAU);x.stroke();x.setLineDash([]);
      arrow(x,cx,cy,cx+R*k.c,cy,AL(P.blue,0.8),2,8);
      arrow(x,cx,cy,cx+R*k.c*Math.cos(k.ph),cy-R*k.c*Math.sin(k.ph),P.red,3,10);
      lab(x,i?'ψ₂':'ψ₁',cx,cy-R*1.1-6,P.ink,'center','bottom',13);lab(x,'Re',cx+R*1.1,cy+4,P.mut,'right','top',12);});
    G=ctx(c3);x=G.x;const R3=Math.min(G.W/5,G.H/3.2);const cy3=G.H/2+8;
    const circ=(cx,ang,top,bot,nm)=>{x.strokeStyle=P.ink;x.lineWidth=1.5;x.beginPath();x.arc(cx,cy3,R3,0,TAU);x.stroke();
      dot(x,cx,cy3-R3,4,P.blue);lab(x,top,cx,cy3-R3-8,P.ink,'center','bottom',13);if(bot){dot(x,cx,cy3+R3,3.5,P.ink);lab(x,bot,cx,cy3+R3+8,P.ink,'center','top',13);}
      const px=cx+R3*Math.sin(ang),py=cy3-R3*Math.cos(ang);dot(x,px,py,7,P.red,P.bg);lab(x,nm,cx,cy3,P.mut,'center','middle',12);};
    circ(G.W*0.27,th/2,'I','−I','SU(2)');circ(G.W*0.73,th,'I',null,'SO(3)');
    arrow(x,G.W*0.27+R3+8,cy3,G.W*0.73-R3-8,cy3,P.mut,1.5,8);lab(x,'π, 2:1',G.W/2,cy3-8,P.mut,'center','bottom',12);
    const e1=[Math.cos(-th/2),Math.sin(-th/2)];const deg=+tI.value;
    const z=(re,im)=>{if(Math.abs(im)<0.005)im=0;return fx(re,2)+(im<0?' − ':' + ')+fx(Math.abs(im),2)+'i';};
    const psi=[[comps[0].c*Math.cos(comps[0].ph),comps[0].c*Math.sin(comps[0].ph)],[comps[1].c*Math.cos(comps[1].ph),comps[1].c*Math.sin(comps[1].ph)]];
    let st='';if(deg%720===0)st='<div class="c-y"><b>ψ = ψ₀</b>: semuanya kembali.</div>';else if(deg%360===0)st='<div class="warn">ψ = −ψ₀, walau kubus dan vektor Bloch sudah kembali.</div>';
    ro.innerHTML='<div><b>U(θ)</b> = diag('+z(e1[0],e1[1])+', '+z(e1[0],-e1[1])+')</div><div><b>ψ(θ)</b> = ('+z(psi[0][0],psi[0][1])+', '+z(psi[1][0],psi[1][1])+')</div><div><b>vektor Bloch</b> = ('+nb.map(v=>fx(v,2)).join(', ')+')</div><div class="c-y"><b>ψ†ψ</b> = 1.0000; sudut polar 60°</div><div><b>puntiran pita</b> = '+fx(deg/360,2)+' putaran</div>'+st;
  }
  bindRange(tI,v=>v+'°',draw);
  return draw;
});

widget('viz-rep',el=>{
  const out=$('#rp-out'),tI=$('#rp-th');let ax='z';
  let seed=91;const rnd=()=>{seed=seed*16807%2147483647;return (seed-1)/2147483646*2-1;};
  let T;const gen=()=>{T=[[0,0,0],[0,0,0],[0,0,0]].map(r=>r.map(()=>Math.round(rnd()*20)/10));};gen();
  $('#rp-new').addEventListener('click',()=>{gen();draw();});
  seg($('[data-ax]',el).parentElement,'ax',v=>{ax=v;draw();});
  function rot(){const a=+tI.value*DEG;const n=ax==='z'?[0,0,1]:ax==='x'?[1,0,0]:nrm3([1,1,1]);const K=[[0,-n[2],n[1]],[n[2],0,-n[0]],[-n[1],n[0],0]];const K2=m3(K,K);return [0,1,2].map(i=>[0,1,2].map(j=>(i===j?1:0)+Math.sin(a)*K[i][j]+(1-Math.cos(a))*K2[i][j]));}
  function parts(M){const t=M[0][0]+M[1][1]+M[2][2];const A=M.map((r,i)=>r.map((v,j)=>(v-M[j][i])/2));const S=M.map((r,i)=>r.map((v,j)=>(v+M[j][i])/2-(i===j?t/3:0)));const w=[A[2][1],A[0][2],A[1][0]];const nS=Math.sqrt(S.reduce((s,r)=>s+r.reduce((u,v)=>u+v*v,0),0));return {t:t,A:A,S:S,w:w,nS:nS};}
  function draw(){
    const R=rot();const Tp=m3(m3(R,T),tr3(R));const a=parts(T),b=parts(Tp);
    const box=(title,M,cls,extra)=>'<div><div class="'+cls+'"><b>'+title+'</b></div>'+mxHTML(M,2)+(extra?'<div>'+extra+'</div>':'')+'</div>';
    const I3=t=>[[t/3,0,0],[0,t/3,0],[0,0,t/3]];
    out.innerHTML='<div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr))">'+
      box('T (awal)',T,'c-b')+box('T′ = RTRᵀ',Tp,'c-r')+box('(tr/3)·I, dimensi 1',I3(b.t),'c-y','tr T = '+fx(a.t,3)+', tr T′ = '+fx(b.t,3))+
      box('antisimetris A′, dimensi 3',b.A,'c-r','w = ('+a.w.map(v=>fx(v,2)).join(', ')+') → w′ = ('+b.w.map(v=>fx(v,2)).join(', ')+')')+
      box('simetris tanpa jejak S′, dimensi 5',b.S,'c-r','‖S‖ = '+fx(a.nS,3)+', ‖S′‖ = '+fx(b.nS,3))+'</div>'+
      '<div class="c-y" style="margin-top:8px"><b>Invarian:</b> tr T = '+fx(a.t,3)+' (sama), |w| = '+fx(Math.hypot(a.w[0],a.w[1],a.w[2]),3)+' = |w′| = '+fx(Math.hypot(b.w[0],b.w[1],b.w[2]),3)+', ‖S‖ = ‖S′‖. Rotasi mengubah komponen, tetapi tidak pernah memindahkan isi satu subruang ke subruang lain.</div>';
  }
  bindRange(tI,v=>v+'°',draw);draw();
});

widget('viz-noether',el=>{
  const c1=$('#nt-c1'),c2=$('#nt-c2'),ro=$('#nt-ro'),eI=$('#nt-e');
  let sim=null,reveal=1,anim=0;
  function run(){const e=+eI.value;let q=[1,0],v=[0,0.6];const dt=0.01,n=4000;const tr=[],E=[],L=[];
    const acc=q=>[-(1+e)*q[0],-(1-e)*q[1]];let a=acc(q);
    for(let i=0;i<=n;i++){tr.push(q.slice());E.push(0.5*(v[0]*v[0]+v[1]*v[1])+0.5*(1+e)*q[0]*q[0]+0.5*(1-e)*q[1]*q[1]);L.push(q[0]*v[1]-q[1]*v[0]);
      if(i===n)break;const vh=[v[0]+0.5*dt*a[0],v[1]+0.5*dt*a[1]];q=[q[0]+dt*vh[0],q[1]+dt*vh[1]];a=acc(q);v=[vh[0]+0.5*dt*a[0],vh[1]+0.5*dt*a[1]];}
    sim={tr:tr,E:E,L:L,e:e};}
  function draw(){
    if(!sim)run();const e=sim.e;const k=Math.max(2,Math.floor(reveal*sim.tr.length));
    let G=ctx(c1),x=G.x;const V=view(G.W,G.H,-1.35,1.35,-1.35,1.35,8);
    [0.05,0.15,0.3,0.5,0.75].forEach(c=>{const ax=Math.sqrt(2*c/(1+e)),ay=Math.sqrt(2*c/(1-e));x.strokeStyle=P.rule;x.lineWidth=1;x.beginPath();x.ellipse(V.X(0),V.Y(0),ax*V.s,ay*V.s,0,0,TAU);x.stroke();});
    path(x,sim.tr.slice(0,k).map(q=>[V.X(q[0]),V.Y(q[1])]),P.red,1.3);
    dot(x,V.X(1),V.Y(0),6,P.blue,P.bg);const last=sim.tr[k-1];dot(x,V.X(last[0]),V.Y(last[1]),5,P.red,P.bg);
    G=ctx(c2);x=G.x;const pad={l:38,r:12,t:16,b:26};const W=G.W-pad.l-pad.r,H=G.H-pad.t-pad.b;const y0=-0.8,y1=1.15;
    const X_=i=>pad.l+W*i/(sim.tr.length-1),Y_=v=>pad.t+H*(y1-v)/(y1-y0);
    [-0.5,0,0.5,1].forEach(v=>{seg2(x,pad.l,Y_(v),pad.l+W,Y_(v),P.rule,1);lab(x,fx(v,1),pad.l-6,Y_(v),P.mut,'right','middle',12);});
    [0,10,20,30,40].forEach(t=>lab(x,String(t),X_(t*100),pad.t+H+6,P.mut,'center','top',12));
    path(x,sim.E.slice(0,k).map((v,i)=>[X_(i),Y_(v)]),P.yel,3);path(x,sim.L.slice(0,k).map((v,i)=>[X_(i),Y_(v)]),P.ink,1.8);
    lab(x,'E',X_(k-1)-4,Y_(sim.E[k-1])-6,P.yelt,'right','bottom',13);lab(x,'L_z',X_(k-1)-4,Y_(sim.L[k-1])+8,P.ink,'right','top',13);
    const rng=a=>Math.max.apply(null,a)-Math.min.apply(null,a);
    ro.innerHTML='<div class="c-y"><b>rentang E</b> = '+rng(sim.E).toExponential(1).replace('-','−')+' (kekal sampai galat integrator)</div><div><b>rentang L_z</b> = '+fx(rng(sim.L),4)+(e===0?' (kekal: simetri rotasi)':' (tidak kekal: simetri rotasi pecah)')+'</div><div><b>dL_z/dt</b> = 2εxy</div>';
  }
  function replay(){cancelAnimationFrame(anim);run();if(RM){reveal=1;draw();return;}const t0=performance.now();const step=now=>{reveal=Math.min(1,(now-t0)/2600);draw();if(reveal<1)anim=requestAnimationFrame(step);};anim=requestAnimationFrame(step);}
  bindRange(eI,v=>fx(v,2),()=>{run();reveal=1;draw();});
  $('#nt-play').addEventListener('click',replay);
  return draw;
});
