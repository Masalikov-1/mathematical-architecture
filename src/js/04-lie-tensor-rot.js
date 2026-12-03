widget('viz-lie',el=>{
  const cv=$('#li-cv'),ro=$('#li-ro'),aI=$('#li-a'),bI=$('#li-b'),cI=$('#li-c'),tI=$('#li-t');
  function expm(a,b,c,t){const Dl=a*a+b*c;let C,S;if(Math.abs(Dl)<1e-12){C=1;S=t;}else if(Dl>0){const r=Math.sqrt(Dl);C=Math.cosh(t*r);S=Math.sinh(t*r)/r;}else{const r=Math.sqrt(-Dl);C=Math.cos(t*r);S=Math.sin(t*r)/r;}return [[C+S*a,S*b],[S*c,C-S*a]];}
  const mv=(M,v)=>[M[0][0]*v[0]+M[0][1]*v[1],M[1][0]*v[0]+M[1][1]*v[1]];
  $$('[data-p]',el).forEach(b=>b.addEventListener('click',()=>{const v=b.dataset.p.split(',').map(Number);aI.value=v[0];bI.value=v[1];cI.value=v[2];[aI,bI,cI].forEach(i=>i.dispatchEvent(new Event('input')));}));
  const sq=[[0.3,0.2],[1.1,0.2],[1.1,0.8],[0.3,0.8]],v0=[1.1,0.8];
  function draw(){
    const a=+aI.value,b=+bI.value,c=+cI.value,t=+tI.value;const Dl=a*a+b*c;
    const G=ctx(cv),x=G.x,V=view(G.W,G.H,-2.2,2.2,-1.6,1.6,10);const S=q=>[V.X(q[0]),V.Y(q[1])];
    seg2(x,V.X(-3),V.Y(0),V.X(3),V.Y(0),P.rule,1);seg2(x,V.X(0),V.Y(-2),V.X(0),V.Y(2),P.rule,1);
    const zero=Math.abs(a)+Math.abs(b)+Math.abs(c)<1e-9;
    if(!zero){
      const Tm=Dl<-1e-9?Math.PI/Math.sqrt(-Dl):4;
      const dirs=[0,0.5,1.0,1.57,2.1,2.6];
      dirs.forEach(th=>{[0.35,0.7,1.05,1.4,1.75].forEach(rr=>{[1,-1].forEach(sg=>{const s0=[sg*rr*Math.cos(th),sg*rr*Math.sin(th)];const pts=[];
        for(let i=-90;i<=90;i++){const tt=i/90*Tm;const q=mv(expm(a,b,c,tt),s0);pts.push(Math.abs(q[0])<2.8&&Math.abs(q[1])<2.2?S(q):null);}path(x,pts,P.rule,1);
        const q1=mv(expm(a,b,c,0.12*Tm/4),s0),q0=s0;if(Math.abs(q0[0])<2.1&&Math.abs(q0[1])<1.5){const A_=S(q0),B_=S(q1);const L=Math.hypot(B_[0]-A_[0],B_[1]-A_[1]);if(L>2)arrow(x,A_[0],A_[1],A_[0]+(B_[0]-A_[0])/L*7,A_[1]+(B_[1]-A_[1])/L*7,P.mut,1,6);}});});});
      const pts=[];const Tm2=Dl<-1e-9?2*Math.PI/Math.sqrt(-Dl):5;for(let i=-120;i<=120;i++){const q=mv(expm(a,b,c,i/120*Tm2),v0);pts.push(Math.abs(q[0])<2.8&&Math.abs(q[1])<2.2?S(q):null);}path(x,pts,P.ink,1.6);
    }
    path(x,sq.map(S),P.blue,1.8,null,true);
    const M=expm(a,b,c,t);const im=sq.map(q=>S(mv(M,q)));
    x.fillStyle=AL(P.red,0.12);x.beginPath();im.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.fill();path(x,im,P.red,2.2,null,true);
    const Xv=[a*v0[0]+b*v0[1],c*v0[0]-a*v0[1]];const s0=S(v0);arrow(x,s0[0],s0[1],V.X(v0[0]+0.5*Xv[0]),V.Y(v0[1]+0.5*Xv[1]),P.yel,3,10);
    dot(x,s0[0],s0[1],4,P.blue);const v1=mv(M,v0);const s1=S(v1);dot(x,s1[0],s1[1],5,P.red,P.bg);
    const kind=Math.abs(Dl)<1e-9?'parabolik (Δ = 0)':Dl>0?'hiperbolik (Δ > 0)':'eliptik (Δ < 0)';
    const Q=q=>c*q[0]*q[0]-2*a*q[0]*q[1]-b*q[1]*q[1];
    const det=M[0][0]*M[1][1]-M[0][1]*M[1][0];
    ro.innerHTML='<div><b>X</b> = '+mxHTML([[a,b],[c,-a]],2)+' ∈ 𝔰𝔩(2,ℝ)</div><div><b>Δ</b> = a² + bc = '+fx(Dl,3)+': '+kind+'</div><div><b>exp(tX)</b> = '+mxHTML(M,3)+'</div><div><b>tr exp(tX)</b> = '+fx(M[0][0]+M[1][1],3)+'</div><div class="c-y"><b>det exp(tX)</b> = '+fx(det,6)+'</div><div class="c-y"><b>Q(v₀)</b> = '+fx(Q(v0),4)+', <b>Q(exp(tX)v₀)</b> = '+fx(Q(v1),4)+'</div>';
  }
  [[aI,2],[bI,2],[cI,2],[tI,2]].forEach(z=>bindRange(z[0],v=>fx(v,z[1]),draw));
  return draw;
});

widget('viz-tensor',el=>{
  const cv=$('#tn-cv'),tb=$('#tn-tab tbody'),s1=$('#tn-s1'),a1=$('#tn-a1'),s2=$('#tn-s2'),a2=$('#tn-a2');
  const v=[1.6,0.9],al=[1,0.5];
  function draw(){
    let A1=+a1.value,A2=+a2.value;if(Math.abs(A2-A1)<8)A2=A1+8;
    const f1=[+s1.value*Math.cos(A1*DEG),+s1.value*Math.sin(A1*DEG)],f2=[+s2.value*Math.cos(A2*DEG),+s2.value*Math.sin(A2*DEG)];
    const Pm=[[f1[0],f2[0]],[f1[1],f2[1]]];const det=Pm[0][0]*Pm[1][1]-Pm[0][1]*Pm[1][0];
    const Pi=[[Pm[1][1]/det,-Pm[0][1]/det],[-Pm[1][0]/det,Pm[0][0]/det]];
    const vn=[Pi[0][0]*v[0]+Pi[0][1]*v[1],Pi[1][0]*v[0]+Pi[1][1]*v[1]];
    const an=[al[0]*Pm[0][0]+al[1]*Pm[1][0],al[0]*Pm[0][1]+al[1]*Pm[1][1]];
    const g=[[f1[0]*f1[0]+f1[1]*f1[1],f1[0]*f2[0]+f1[1]*f2[1]],[f1[0]*f2[0]+f1[1]*f2[1],f2[0]*f2[0]+f2[1]*f2[1]]];
    const G=ctx(cv),x=G.x,V=view(G.W,G.H,-2.4,3.0,-1.5,2.4,10);const S=q=>[V.X(q[0]),V.Y(q[1])];
    x.globalAlpha=0.5;for(let k=-6;k<=6;k++){seg2(x,V.X(k),V.Y(-3),V.X(k),V.Y(4),P.blue,0.8);seg2(x,V.X(-4),V.Y(k),V.X(5),V.Y(k),P.blue,0.8);}
    x.globalAlpha=0.7;for(let k=-8;k<=8;k++){const a=S([k*f1[0]-12*f2[0],k*f1[1]-12*f2[1]]),b=S([k*f1[0]+12*f2[0],k*f1[1]+12*f2[1]]);seg2(x,a[0],a[1],b[0],b[1],P.red,0.8,[3,3]);
      const c=S([k*f2[0]-12*f1[0],k*f2[1]-12*f1[1]]),d=S([k*f2[0]+12*f1[0],k*f2[1]+12*f1[1]]);seg2(x,c[0],c[1],d[0],d[1],P.red,0.8,[3,3]);}
    x.globalAlpha=1;
    const nn=Math.hypot(al[0],al[1]),nv=[al[0]/nn,al[1]/nn],tv=[-nv[1],nv[0]];
    for(let k=-4;k<=5;k++){const base=[nv[0]*k/nn,nv[1]*k/nn];const a=S([base[0]-6*tv[0],base[1]-6*tv[1]]),b=S([base[0]+6*tv[0],base[1]+6*tv[1]]);seg2(x,a[0],a[1],b[0],b[1],P.yel,k===0?2.4:1.6);
      const lp=[base[0]+tv[0]*(-1.25),base[1]+tv[1]*(-1.25)];if(k>=0&&k<=3)lab(x,'α='+k,V.X(lp[0]),V.Y(lp[1]),P.yelt,'center','middle',12);}
    const o=S([0,0]);
    arrow(x,o[0],o[1],...S([1,0]),P.blue,2.4);arrow(x,o[0],o[1],...S([0,1]),P.blue,2.4);lab(x,'e₁',V.X(1)+4,V.Y(0)+12,P.blue,'left','middle');lab(x,'e₂',V.X(0)-6,V.Y(1),P.blue,'right','middle');
    arrow(x,o[0],o[1],...S(f1),P.red,2.6);arrow(x,o[0],o[1],...S(f2),P.red,2.6);lab(x,'f₁',S(f1)[0]+6,S(f1)[1]+10,P.red,'left','middle');lab(x,'f₂',S(f2)[0]-6,S(f2)[1]-6,P.red,'right','bottom');
    arrow(x,o[0],o[1],...S(v),P.ink,3.4,12);lab(x,'v',S(v)[0]+8,S(v)[1]-6,P.ink,'left','bottom',14);
    const fv=(a)=>'('+a.map(z=>fx(z,3)).join(', ')+')';
    const fm=(m)=>'['+fx(m[0][0],2)+' '+fx(m[0][1],2)+'; '+fx(m[1][0],2)+' '+fx(m[1][1],2)+']';
    const inv1=al[0]*v[0]+al[1]*v[1],inv2=an[0]*vn[0]+an[1]*vn[1];
    const L1=v[0]*v[0]+v[1]*v[1],L2=g[0][0]*vn[0]*vn[0]+2*g[0][1]*vn[0]*vn[1]+g[1][1]*vn[1]*vn[1];
    tb.innerHTML=[['basis P = [f₁ f₂]','I',fm(Pm),'kolom = vektor basis baru'],['komponen vⁱ',fv(v),fv(vn),'kontravarian: v′ = P⁻¹v'],['komponen αᵢ',fv(al),fv(an),'kovarian: α′ = αP'],['metrik g_ij','[1 0; 0 1]',fm(g),'g′ = PᵀgP'],['α(v) = αᵢvⁱ',fx(inv1,4),fx(inv2,4),'invarian'],['|v|² = g_ij vⁱvʲ',fx(L1,4),fx(L2,4),'invarian']]
      .map((r,i)=>'<tr'+(i>=4?' class="ok"':'')+'><td>'+r[0]+'</td><td class="v">'+r[1]+'</td><td class="v">'+r[2]+'</td><td>'+r[3]+'</td></tr>').join('');
  }
  bindRange(s1,v=>fx(v,2),draw);bindRange(s2,v=>fx(v,2),draw);bindRange(a1,v=>v+'°',draw);bindRange(a2,v=>v+'°',draw);
  return draw;
});

widget('viz-rot',el=>{
  const cv=$('#rt-cv'),out=$('#rt-out');
  const az=$('#rt-az'),elv=$('#rt-el'),th=$('#rt-th'),ya=$('#rt-ya'),pi=$('#rt-pi'),rl=$('#rt-ro');
  let mode='aa',q=[1,0,0,0],yaw=-0.75,pitch=0.38,trail=null,prog=-1,anim=0;
  const N=[1,0,0],T=[-0.75,0,0],U=[0.15,0,0.12],Dn=[0.15,0,-0.12],Lf=[0.15,0.12,0],Rt=[0.15,-0.12,0];
  const F=[[N,U,Lf],[N,Lf,Dn],[N,Dn,Rt],[N,Rt,U],[T,Lf,U],[T,Dn,Lf],[T,Rt,Dn],[T,U,Rt],
    [[0.25,0,0],[-0.25,0.95,0],[-0.42,0.95,0],[-0.2,0,0]],[[0.25,0,0],[-0.25,-0.95,0],[-0.42,-0.95,0],[-0.2,0,0]],
    [[-0.55,0,0],[-0.8,0.36,0],[-0.88,0.36,0],[-0.75,0,0]],[[-0.55,0,0],[-0.8,-0.36,0],[-0.88,-0.36,0],[-0.75,0,0]],
    [[-0.5,0,0.02],[-0.78,0,0.42],[-0.88,0,0.42],[-0.75,0,0.02]]];
  function fromAA(){const a=+az.value*DEG,e=+elv.value*DEG;const n=[Math.cos(e)*Math.cos(a),Math.cos(e)*Math.sin(a),Math.sin(e)];q=qaa(n,+th.value*DEG);}
  function fromEU(){q=eul2q(+ya.value*DEG,+pi.value*DEG,+rl.value*DEG);}
  function setOut(inp,v){inp.value=v;const o=inp.parentElement.querySelector('output');if(o)o.textContent=Math.round(v)+'°';}
  function syncEU(){const e=R2eul(q2R(q));setOut(ya,e[0]/DEG);setOut(pi,e[1]/DEG);setOut(rl,e[2]/DEG);}
  function syncAA(){const r=q2aa(q);const n=r.n;let e=Math.asin(Math.max(-1,Math.min(1,n[2])));let a=Math.atan2(n[1],n[0]);if(a<0)a+=TAU;setOut(az,a/DEG);setOut(elv,e/DEG);setOut(th,r.th/DEG);}
  [az,elv,th].forEach(i=>bindRange(i,v=>Math.round(v)+'°',()=>{if(mode==='aa'){fromAA();trail=null;draw();}}));
  [ya,pi,rl].forEach(i=>bindRange(i,v=>Math.round(v)+'°',()=>{if(mode==='eu'){fromEU();trail=null;draw();}}));
  seg($('#rt-mode'),'m',m=>{mode=m;$('#rt-aa').hidden=m!=='aa';$('#rt-eu').hidden=m!=='eu';if(m==='eu')syncEU();else syncAA();draw();});
  $('#rt-gl').addEventListener('click',()=>{const b=$('#rt-mode button[data-m="eu"]');b.click();setOut(ya,30);setOut(pi,90);setOut(rl,0);fromEU();trail=null;draw();});
  let last=[0,0];
  dragOn(cv,{hit:()=>1,start:(w,s)=>{last=s;},move:(w,s)=>{yaw-=(s[0]-last[0])*0.01;pitch=Math.max(-1.4,Math.min(1.4,pitch+(s[1]-last[1])*0.01));last=s;draw();}});
  function computeTrail(){
    const e=R2eul(q2R(q));const sl=[],eu=[];
    for(let i=0;i<=60;i++){const u=i/60;sl.push(mv3(q2R(slerpId(q,u)),[1,0,0]));const R=q2R(eul2q(u*e[0],u*e[1],u*e[2]));eu.push(mv3(R,[1,0,0]));}
    trail={sl:sl,eu:eu};
  }
  $('#rt-play').addEventListener('click',()=>{computeTrail();cancelAnimationFrame(anim);if(RM){prog=-1;draw();return;}const t0=performance.now();const step=now=>{prog=Math.min(1,(now-t0)/2400);draw();if(prog<1)anim=requestAnimationFrame(step);else{prog=-1;draw();}};anim=requestAnimationFrame(step);});
  function draw(){
    const G=ctx(cv),x=G.x;const sc=Math.min(G.W,G.H)*0.33;const pr=cam(G.W,G.H,yaw,pitch,sc,7);
    const S=p=>pr(p);
    const o=S([0,0,0]);x.strokeStyle=P.rule;x.lineWidth=1;x.beginPath();x.arc(o[0],o[1],sc,0,TAU);x.stroke();
    [[1,0,0,'x'],[0,1,0,'y'],[0,0,1,'z']].forEach(a=>{const p1=S([-1.3*a[0],-1.3*a[1],-1.3*a[2]]),p2=S([1.3*a[0],1.3*a[1],1.3*a[2]]);seg2(x,p1[0],p1[1],p2[0],p2[1],P.mut,1,[2,4]);lab(x,a[3],p2[0]+4,p2[1],P.mut,'left','middle');});
    const aa=q2aa(q);if(aa.th>1e-4){const p1=S(sc3(aa.n,-1.45)),p2=S(sc3(aa.n,1.45));seg2(x,p1[0],p1[1],p2[0],p2[1],P.yel,3);lab(x,'sumbu',p2[0]+6,p2[1],P.yelt,'left','middle');}
    if(trail){const ps=trail.sl.map(S),pe=trail.eu.map(S);path(x,pe,P.mut,2,[5,4]);path(x,ps,P.ink,2.4);
      if(prog>=0){const i=Math.round(prog*60);dot(x,pe[i][0],pe[i][1],5,P.mut);}}
    const qq=prog>=0?slerpId(q,prog):q;const R=q2R(qq);
    F.forEach(f=>{const pts=f.map(S);x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.strokeStyle=AL(P.blue,0.6);x.lineWidth=1;x.stroke();});
    const faces=F.map(f=>{const w=f.map(p=>mv3(R,p));const pts=w.map(S);const dep=pts.reduce((s,p)=>s+p[2],0)/pts.length;const n=nrm3(cross3(add3(w[1],sc3(w[0],-1)),add3(w[2],sc3(w[0],-1))));return {pts:pts,dep:dep,l:Math.abs(dot3(n,pr.dir))};});
    faces.sort((a,b)=>a.dep-b.dep).forEach(f=>{x.beginPath();f.pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.fillStyle=shadeFill(P.red,f.l);x.fill();x.strokeStyle=P.red;x.lineWidth=1;x.stroke();});
    const nose=S(mv3(R,[1,0,0]));dot(x,nose[0],nose[1],4,P.ink);
    const e=R2eul(R);const gl=Math.abs(Math.abs(e[1])-Math.PI/2)<2*DEG;
    out.innerHTML='<div><b>q</b> = ('+qq.map(z=>fx(z,3)).join(', ')+'), <span class="c-y">|q| = '+fx(Math.hypot(qq[0],qq[1],qq[2],qq[3]),4)+'</span></div><div><b>sumbu-sudut</b>: n = ('+aa.n.map(z=>fx(z,2)).join(', ')+'), θ = '+fx(aa.th/DEG,1)+'°</div><div><b>R(q)</b> = '+mxHTML(R,3)+'</div><div><b>Euler ZYX</b>: ψ = '+fx(e[0]/DEG,1)+'°, θ = '+fx(e[1]/DEG,1)+'°, φ = '+fx(e[2]/DEG,1)+'°</div><div class="c-y"><b>det R</b> = '+fx(R[0][0]*(R[1][1]*R[2][2]-R[1][2]*R[2][1])-R[0][1]*(R[1][0]*R[2][2]-R[1][2]*R[2][0])+R[0][2]*(R[1][0]*R[2][1]-R[1][1]*R[2][0]),4)+'</div>'+(gl?'<div class="warn">Gimbal lock: pitch ±90°, hanya ψ ∓ φ yang berpengaruh.</div>':'')+(trail?'<div>garis penuh: slerp (geodesik di S³); putus-putus: interpolasi linear sudut Euler</div>':'');
  }
  fromAA();
  return draw;
});
