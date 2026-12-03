const D=document;
const $=(s,r)=>(r||D).querySelector(s);
const $$=(s,r)=>Array.from((r||D).querySelectorAll(s));
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const TAU=Math.PI*2, DEG=Math.PI/180;
const probe=D.createElement('span');
probe.style.cssText='position:absolute;width:0;height:0;overflow:hidden;visibility:hidden';
D.body.appendChild(probe);
function rc(v){probe.style.color='var('+v+')';return getComputedStyle(probe).color;}
let P={};
function pal(){P={ink:rc('--ink'),mut:rc('--mut'),rule:rc('--rule'),bg:rc('--bg'),panel:rc('--panel'),blue:rc('--blue'),red:rc('--red'),yel:rc('--yel'),yelt:rc('--yelt'),shade:rc('--shade')};}
pal();
function AL(c,a){const m=(c||'').match(/[\d.]+/g)||['0','0','0'];return 'rgba('+m[0]+','+m[1]+','+m[2]+','+a+')';}
const redraws=[];
function retheme(){pal();for(const f of redraws){try{f();}catch(e){console.error(e);}}}
new MutationObserver(retheme).observe(D.documentElement,{attributes:true,attributeFilter:['data-theme']});
try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',retheme);}catch(e){}

function ctx(c){
  const r=c.getBoundingClientRect();const d=Math.min(2,window.devicePixelRatio||1);
  const w=Math.max(1,Math.round(r.width*d)),h=Math.max(1,Math.round(r.height*d));
  if(c.width!==w||c.height!==h){c.width=w;c.height=h;}
  const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,r.width,r.height);
  x.lineCap='round';x.lineJoin='round';x.setLineDash([]);
  return {x:x,W:r.width,H:r.height};
}
function widget(id,init){
  const el=D.getElementById(id);if(!el)return;
  try{
    const draw=init(el);
    if(typeof draw==='function'){
      redraws.push(draw);let raf=0;
      const ro=new ResizeObserver(()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{try{draw();}catch(e){console.error(e);}});});
      ro.observe(el);
    }
  }catch(e){
    console.error(id,e);
    const p=D.createElement('p');p.className='err';p.textContent='Visualisasi ini gagal dimuat di peramban ini.';el.appendChild(p);
  }
}
function fx(v,n){if(n===undefined)n=2;if(!isFinite(v))return '∞';const s=(Math.abs(v)<0.5*Math.pow(10,-n)?0:v).toFixed(n);return s.replace('-','−');}
function bindRange(inp,fmt,cb){
  const out=inp.parentElement.querySelector('output');
  const up=()=>{if(out)out.textContent=fmt(+inp.value);if(cb)cb();};
  inp.addEventListener('input',up);if(out)out.textContent=fmt(+inp.value);return up;
}
function mxHTML(M,n){const c=M[0].length;return '<span class="mx c'+c+'">'+M.map(r=>r.map(v=>'<span>'+fx(v,n===undefined?2:n)+'</span>').join('')).join('')+'</span>';}
function seg(group,attr,cb){
  const bs=$$('button',group);
  bs.forEach(b=>b.addEventListener('click',()=>{bs.forEach(o=>o.setAttribute('aria-pressed',o===b?'true':'false'));cb(b.dataset[attr],b);}));
}
function dragOn(cv,o){
  let id=null,which=null;
  const pos=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];};
  cv.addEventListener('pointerdown',e=>{which=o.hit(pos(e),e);if(which!==null&&which!==undefined){id=e.pointerId;try{cv.setPointerCapture(id);}catch(_){} e.preventDefault();if(o.start)o.start(which,pos(e));}});
  cv.addEventListener('pointermove',e=>{if(id!==e.pointerId)return;o.move(which,pos(e),e);});
  const up=e=>{if(id!==e.pointerId)return;id=null;which=null;if(o.end)o.end();};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
}
function view(W,H,x0,x1,y0,y1,pad){
  if(pad===undefined)pad=14;
  const s=Math.min((W-2*pad)/(x1-x0),(H-2*pad)/(y1-y0));
  const cx=W/2-(x0+x1)/2*s, cy=H/2+(y0+y1)/2*s;
  return {s:s,X:x=>cx+x*s,Y:y=>cy-y*s,ix:px=>(px-cx)/s,iy:py=>(cy-py)/s};
}
function lab(x,t,px,py,col,al,bl,sz){
  x.font=(sz||13)+'px "IBM Plex Mono",ui-monospace,monospace';x.textAlign=al||'left';x.textBaseline=bl||'middle';
  x.lineWidth=4;x.strokeStyle=P.bg;x.setLineDash([]);x.strokeText(t,px,py);x.fillStyle=col;x.fillText(t,px,py);
}
function seg2(x,x1,y1,x2,y2,col,w,dash){x.strokeStyle=col;x.lineWidth=w||1;x.setLineDash(dash||[]);x.beginPath();x.moveTo(x1,y1);x.lineTo(x2,y2);x.stroke();x.setLineDash([]);}
function arrow(x,x1,y1,x2,y2,col,w,h){
  w=w||2;h=h||9;const a=Math.atan2(y2-y1,x2-x1);const L=Math.hypot(x2-x1,y2-y1);if(L<1)return;
  x.setLineDash([]);x.strokeStyle=col;x.fillStyle=col;x.lineWidth=w;
  x.beginPath();x.moveTo(x1,y1);x.lineTo(x2-Math.cos(a)*Math.min(h*0.7,L*0.5),y2-Math.sin(a)*Math.min(h*0.7,L*0.5));x.stroke();
  x.beginPath();x.moveTo(x2,y2);x.lineTo(x2-h*Math.cos(a-0.38),y2-h*Math.sin(a-0.38));x.lineTo(x2-h*Math.cos(a+0.38),y2-h*Math.sin(a+0.38));x.closePath();x.fill();
}
function dot(x,px,py,r,fill,stroke){x.beginPath();x.arc(px,py,r,0,TAU);if(fill){x.fillStyle=fill;x.fill();}if(stroke){x.setLineDash([]);x.strokeStyle=stroke;x.lineWidth=1.5;x.stroke();}}
function path(x,pts,col,w,dash,close){
  if(pts.length<2)return;x.strokeStyle=col;x.lineWidth=w||1;x.setLineDash(dash||[]);x.beginPath();
  let pen=false;for(const p of pts){if(!p){pen=false;continue;}if(!pen){x.moveTo(p[0],p[1]);pen=true;}else x.lineTo(p[0],p[1]);}
  if(close)x.closePath();x.stroke();x.setLineDash([]);
}
/* small linear algebra */
const m3=(A,B)=>A.map((r,i)=>B[0].map((_,j)=>r[0]*B[0][j]+r[1]*B[1][j]+r[2]*B[2][j]));
const tr3=A=>[[A[0][0],A[1][0],A[2][0]],[A[0][1],A[1][1],A[2][1]],[A[0][2],A[1][2],A[2][2]]];
const mv3=(A,v)=>[A[0][0]*v[0]+A[0][1]*v[1]+A[0][2]*v[2],A[1][0]*v[0]+A[1][1]*v[1]+A[1][2]*v[2],A[2][0]*v[0]+A[2][1]*v[1]+A[2][2]*v[2]];
const dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const add3=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const sc3=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
const nrm3=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];};
/* quaternions (w,x,y,z) */
const qmul=(a,b)=>[a[0]*b[0]-a[1]*b[1]-a[2]*b[2]-a[3]*b[3],a[0]*b[1]+a[1]*b[0]+a[2]*b[3]-a[3]*b[2],a[0]*b[2]-a[1]*b[3]+a[2]*b[0]+a[3]*b[1],a[0]*b[3]+a[1]*b[2]-a[2]*b[1]+a[3]*b[0]];
const qaa=(n,th)=>{const s=Math.sin(th/2);return [Math.cos(th/2),n[0]*s,n[1]*s,n[2]*s];};
function q2R(q){const w=q[0],x=q[1],y=q[2],z=q[3];return [[1-2*(y*y+z*z),2*(x*y-w*z),2*(x*z+w*y)],[2*(x*y+w*z),1-2*(x*x+z*z),2*(y*z-w*x)],[2*(x*z-w*y),2*(y*z+w*x),1-2*(x*x+y*y)]];}
function R2eul(R){const sp=Math.max(-1,Math.min(1,-R[2][0]));const th=Math.asin(sp);let ps,ph;
  if(Math.abs(Math.cos(th))<1e-6){ph=0;ps=Math.atan2(-R[0][1],R[1][1]);}else{ps=Math.atan2(R[1][0],R[0][0]);ph=Math.atan2(R[2][1],R[2][2]);}
  return [ps,th,ph];}
const eul2q=(ps,th,ph)=>qmul(qmul(qaa([0,0,1],ps),qaa([0,1,0],th)),qaa([1,0,0],ph));
function q2aa(q){let w=q[0],v=[q[1],q[2],q[3]];if(w<0){w=-w;v=sc3(v,-1);}const s=Math.hypot(v[0],v[1],v[2]);if(s<1e-9)return {n:[0,0,1],th:0};return {n:sc3(v,1/s),th:2*Math.atan2(s,w)};}
function slerpId(q,u){let w=q[0],v=[q[1],q[2],q[3]];if(w<0){w=-w;v=sc3(v,-1);}const s=Math.hypot(v[0],v[1],v[2]);if(s<1e-9)return [1,0,0,0];const O=Math.atan2(s,w);const n=sc3(v,1/s);return [Math.cos(u*O)].concat(sc3(n,Math.sin(u*O)));}
/* 3D camera: z up, yaw about z, pitch elevation */
function cam(W,H,yaw,pitch,scale,dist){
  dist=dist||7;const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
  const d=[cp*cy,cp*sy,sp],r=[-sy,cy,0],u=[-sp*cy,-sp*sy,cp];
  const f=p=>{const dep=dot3(p,d);const k=dist/(dist-dep);return [W/2+scale*k*dot3(p,r),H/2-scale*k*dot3(p,u),dep];};
  f.dir=d;return f;
}
function shadeFill(col,t){return AL(col,0.35+0.55*Math.max(0,Math.min(1,t)));}
/* label stacked tables on phones */
$$('table.stack').forEach(t=>{const hs=$$('thead th',t).map(h=>h.textContent);$$('tbody tr',t).forEach(r=>$$('td',r).forEach((c,i)=>c.setAttribute('data-l',hs[i]||'')));});
