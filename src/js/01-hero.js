widget('viz-hero',el=>{
  const cvs=$$('canvas',el), mts=$$('[data-m]',el), tI=$('#h-t'), tb=$('#hero-tab tbody');
  let seed=20261203;const rnd=()=>{seed=seed*16807%2147483647;return (seed-1)/2147483646;};
  let par;
  function gen(){
    par={th:(rnd()<0.5?-1:1)*(0.35+rnd()*0.6),bx:(rnd()*2-1)*0.2,by:(rnd()*2-1)*0.2,
      s:rnd()<0.5?0.62+rnd()*0.14:1.18+rnd()*0.12,a:0.72+rnd()*0.2,b:0.95+rnd()*0.18,k:(rnd()<0.5?-1:1)*(0.28+rnd()*0.22),
      p1:(rnd()<0.5?-1:1)*(0.2+rnd()*0.16),p2:(rnd()<0.5?-1:1)*(0.1+rnd()*0.12)};
  }
  gen();
  function mats(t){
    const th=par.th*t,c=Math.cos(th),s=Math.sin(th),bx=par.bx*t,by=par.by*t;
    const E=[[c,-s,bx],[s,c,by],[0,0,1]];
    const sc=1+(par.s-1)*t;const S=[[sc*c,-sc*s,bx],[sc*s,sc*c,by],[0,0,1]];
    const a=1+(par.a-1)*t,b=1+(par.b-1)*t,k=par.k*t;
    const Af=[[c*a,c*k-s*b,bx],[s*a,s*k+c*b,by],[0,0,1]];
    const Pm=[[Af[0][0],Af[0][1],bx],[Af[1][0],Af[1][1],by],[par.p1*t,par.p2*t,1]];
    return [E,S,Af,Pm];
  }
  const ap=(H,p)=>{const X=H[0][0]*p[0]+H[0][1]*p[1]+H[0][2],Y=H[1][0]*p[0]+H[1][1]*p[1]+H[1][2],w=H[2][0]*p[0]+H[2][1]*p[1]+H[2][2];return [X/w,Y/w];};
  const C=[[-.75,-.75],[.75,-.75],[.75,.75],[-.75,.75]];
  const PX=[-.6,-.3,.15,.55], Pp=PX.map(x=>[x,.5*x-.1]);
  const cell=[[-.75,-.75],[-.375,-.75],[-.375,-.375]];
  const circ=[];for(let i=0;i<=120;i++){const a=i/120*TAU;circ.push([.75*Math.cos(a),.75*Math.sin(a)]);}
  const grid=[];[-.75,-.375,0,.375,.75].forEach(u=>{grid.push([[u,-.75],[u,.75]]);grid.push([[-.75,u],[.75,u]]);});
  const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const area=(a,b,c)=>Math.abs((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]))/2;
  const ang=(o,a,b)=>{const u=[a[0]-o[0],a[1]-o[1]],v=[b[0]-o[0],b[1]-o[1]];return Math.acos(Math.max(-1,Math.min(1,(u[0]*v[0]+u[1]*v[1])/(Math.hypot(u[0],u[1])*Math.hypot(v[0],v[1])))))/DEG;};
  function cr4(q){const d=[q[3][0]-q[0][0],q[3][1]-q[0][1]];const L=Math.hypot(d[0],d[1]);const t=q.map(p=>((p[0]-q[0][0])*d[0]+(p[1]-q[0][1])*d[1])/L);return (t[2]-t[0])*(t[3]-t[1])/((t[2]-t[1])*(t[3]-t[0]));}
  function props(f){
    const c=C.map(f),p=Pp.map(f),ce=cell.map(f);
    const d1=[c[1][0]-c[0][0],c[1][1]-c[0][1]],d2=[c[2][0]-c[3][0],c[2][1]-c[3][1]];
    const par_=Math.abs(Math.atan2(d1[0]*d2[1]-d1[1]*d2[0],d1[0]*d2[0]+d1[1]*d2[1]))/DEG;
    const L=dist(p[0],p[3]);
    const col=Math.max(area(p[0],p[1],p[3]),area(p[0],p[2],p[3]))*2/(L*L);
    return [dist(c[0],c[1]),ang(c[0],c[1],c[3]),dist(c[0],c[1])/dist(c[0],c[2]),par_,area(c[0],c[1],c[2])/area(ce[0],ce[1],ce[2]),dist(p[0],p[1])/dist(p[1],p[2]),col,cr4(p)];
  }
  const names=['Jarak |C₀C₁|','Sudut di C₀ (°)','Rasio |C₀C₁| : |C₀C₂|','Sudut antar sisi berhadapan (°)','Rasio luas dua segitiga','Rasio P₁P₂ : P₂P₃','Simpangan kolinearitas P₁…P₄','Cross-ratio (P₁,P₂;P₃,P₄)'];
  const digs=[3,2,4,2,3,4,4,4];
  const base=props(p=>p);
  let t=+tI.value;
  function draw(){
    const Hs=mats(t);const fs=Hs.map(H=>p=>ap(H,p));
    let ext=1.0;fs.forEach(f=>{C.concat(circ.filter((_,i)=>i%10===0)).forEach(p=>{const q=f(p);ext=Math.max(ext,Math.abs(q[0]),Math.abs(q[1]));});});
    ext=Math.min(ext*1.04,2.2);
    cvs.forEach((cv,i)=>{
      const g=ctx(cv),x=g.x,V=view(g.W,g.H,-ext,ext,-ext,ext,8);const f=fs[i];
      const toS=p=>[V.X(p[0]),V.Y(p[1])];
      seg2(x,V.X(-ext),V.Y(0),V.X(ext),V.Y(0),P.rule,1);seg2(x,V.X(0),V.Y(-ext),V.X(0),V.Y(ext),P.rule,1);
      x.globalAlpha=0.55;
      grid.forEach(s=>path(x,s.map(toS),P.blue,1));path(x,circ.map(toS),P.blue,1.2);
      x.globalAlpha=1;
      const im=pp=>toS(f(pp));
      const lineP=[[-.75,.5*-.75-.1],[.75,.5*.75-.1]];
      path(x,lineP.map(im),P.yel,3);
      grid.forEach(s=>path(x,s.map(im),P.red,1.2));
      path(x,circ.map(im),P.red,1.8);
      path(x,C.concat([C[0]]).map(im),P.red,2);
      Pp.forEach(pp=>{const a=toS(pp);dot(x,a[0],a[1],2.6,P.blue);});
      Pp.forEach(pp=>{const a=im(pp);dot(x,a[0],a[1],3.6,P.red,P.bg);});
      if(g.W>200){[[0,'C₀'],[1,'C₁'],[2,'C₂']].forEach(z=>{const q=im(C[z[0]]);const rt=q[0]>g.W-34;lab(x,z[1],q[0]+(rt?-8:8),q[1]+(q[1]>g.H-30?-10:10),P.ink,rt?'right':'left',q[1]>g.H-30?'bottom':'top',12);});}
      mts[i].innerHTML=mxHTML(Hs[i],2);
    });
    const vals=fs.map(props);
    tb.innerHTML=names.map((n,r)=>{
      const tol=(r===3||r===6)?1e-6:Math.abs(base[r])*1e-6;
      return '<tr><td>'+n+'</td><td class="v">'+fx(base[r],digs[r])+'</td>'+vals.map(v=>{const ok=Math.abs(v[r]-base[r])<=Math.max(tol,1e-9);return '<td class="v '+(ok?'ok':'no')+'">'+fx(v[r],digs[r])+(ok?' ✓':' ✗')+'</td>';}).join('')+'</tr>';
    }).join('');
  }
  bindRange(tI,v=>fx(v,2),()=>{t=+tI.value;draw();});
  let anim=0;
  function play(){
    cancelAnimationFrame(anim);
    if(RM){t=0.85;tI.value=t;tI.dispatchEvent(new Event('input'));return;}
    const t0=performance.now(),T=1900;
    const step=now=>{const u=Math.min(1,(now-t0)/T);t=0.85*(1-Math.pow(1-u,3));tI.value=t.toFixed(2);const o=tI.parentElement.querySelector('output');if(o)o.textContent=fx(t,2);draw();if(u<1)anim=requestAnimationFrame(step);};
    anim=requestAnimationFrame(step);
  }
  $('#h-new').addEventListener('click',()=>{gen();if(t<0.05){t=0.85;tI.value=t;tI.dispatchEvent(new Event('input'));}else draw();});
  $('#h-play').addEventListener('click',play);
  if(RM){t=0.85;tI.value=t;const o=tI.parentElement.querySelector('output');if(o)o.textContent=fx(t,2);}
  else{t=0;setTimeout(play,350);}
  return draw;
});
