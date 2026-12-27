// 自機：F-35A（実寸。全長15.7m・全幅10.7m）。zは機首先端からの距離で書き、最後に重心へ寄せる
const F35={CG:7.8};
{const M_=Mod.prototype;
M_.grid=function(R,paint,mir=0,flip=0){for(const s of mir?[1,-1]:[1]){const P=[],I=[],w=R[0].length;for(const r of R)for(const p of r)P.push([s*p[0],p[1],p[2]-F35.CG]);for(let i=0;i<R.length-1;i++)for(let j=0;j<w-1;j++){const a=i*w+j;I.push(a,a+1,a+w,a+1,a+w+1,a+w)}this.part(P,I,(x,y,z,n)=>paint(x,y,z+F35.CG,n),!!flip!==(s<0))}return this};
const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
F35.st=(S,sub)=>{const R=[];for(let i=0;i<S.length-1;i++)for(let k=0;k<sub;k++){const g=j=>S[Math.max(0,Math.min(S.length-1,j))],t=k/sub;R.push(S[0].map((_,q)=>q?cr(g(i-1)[q],g(i)[q],g(i+1)[q],g(i+2)[q],t):g(i)[0]+(g(i+1)[0]-g(i)[0])*t))}R.push(S[S.length-1]);return R};
const sg=(v,e)=>Math.sign(v)*Math.abs(v)**e;
// 上面と下面を別の面にして、機首から主翼へ続く稜線（チャイン）を鋭く残す  [z,上y,下y,半幅,稜線y,上n,下n]
M_.hull=function(S,sub,seg,paint){const R=F35.st(S,sub);for(const up of[1,0])this.grid(R.map(r=>Array.from({length:seg+1},(_,j)=>{const a=j/seg*Math.PI,e=2/(up?r[5]:r[6]),h=up?r[1]-r[4]:r[2]-r[4];return[r[3]*-sg(Math.cos(a),e),r[4]+h*Math.abs(Math.sin(a))**e,r[0]]})),paint,0,up);return this};
// 筒状の外板 [z,x中心,y中心,半幅,上高,下高,n]
M_.pod=function(S,sub,seg,paint,mir=0,lip=null,inv=0){const R=F35.st(S,sub),z0=S[0][0];this.grid(R.map(r=>Array.from({length:seg+1},(_,j)=>{const a=-Math.PI/2+j/seg*TAU_,c=Math.cos(a),n=Math.sin(a),e=2/r[6],x=r[1]+r[3]*sg(c,e),y=r[2]+(n>0?r[4]:r[5])*sg(n,e);return[x,y,r[0]+(lip?lip(x,y)*Math.max(0,1-(r[0]-z0)/1.6):0)]})),paint,mir,inv);return this};
const TAU_=Math.PI*2;
// 翼面の一部。a,b=[x,y,前縁z,翼弦]、弦方向s0〜s1だけ作る
const prof=s=>s<.35?Math.sqrt(s/.35)*(1.32-.32*s/.35):Math.max(.02,1-((s-.35)/.65)**1.35);
M_.foil=function(a,b,th,s0,s1,paint,mir=1,K=16){let dx=b[0]-a[0],dy=b[1]-a[1];const l=Math.hypot(dx,dy),u=[-dy/l,dx/l],N=22,row=(t,f)=>Array.from({length:N+1},(_,j)=>{const s=s0+(s1-s0)*(s0===0?(j/N)**1.8:j/N),c=a[3]+(b[3]-a[3])*t,h=th*c*.5*prof(s)*f;return[a[0]+dx*t+u[0]*h,a[1]+dy*t+u[1]*h,a[2]+(b[2]-a[2])*t+c*s]});
 for(const f of[1,-1])this.grid(Array.from({length:K+1},(_,i)=>row(i/K,f)),paint,mir,f<0);
 const z=row(1,1),y=row(1,-1);this.grid([z,y],paint,mir,0);const z0=row(0,1),y0=row(0,-1);this.grid([z0,y0],paint,mir,1);
 for(const e of[N,s0?0:-1])if(e>=0){const A=[],B=[];for(let i=0;i<=K;i++){A.push(row(i/K,1)[e]);B.push(row(i/K,-1)[e])}this.grid([A,B],()=>['#1b1d20',.8],mir,e===N?1:0)}return this};
}
// 塗装の基本色（細部はdecalsの図面テクスチャで描く）
F35.G=()=>['#40464c',.40,.22];F35.D=()=>['#0c0d0f',.9];
// 外板・部品・風防は jet.js に焼き込んだデータを読む
F35.load=async function(){const b=atob(JETD),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);const raw=new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());let o=0;
 const planar=(n,B)=>{const a=new Uint32Array(n);for(let k=0;k<B;k++){const h=8*k;for(let i=0;i<n;i++)a[i]|=raw[o+i]<<h;o+=n}return a},dz=n=>{const a=planar(n,4),r=new Int32Array(n);let v=0;for(let i=0;i<n;i++){const x=a[i];v+=x&1?-((x+1)/2):x/2;r[i]=v}return r};
 const out={},LO=[-6,-2,-1];for(const[nm,n,t]of JETH.g){const c=[dz(n),dz(n),dz(n)],e=[dz(n),dz(n)],ao=raw.subarray(o,o+n);o+=n;const m=planar(n,2),ix=dz(t*3),mir=nm==='skin'||nm==='lod',N=mir?n*2:n,P=new Float32Array(N*3),Q=new Float32Array(N*3),C=new Float32Array(N*3),M=new Float32Array(N*3),A=new Float32Array(N);
  for(let i=0;i<n;i++){const x=c[0][i]/65535*18+LO[0],y=c[1][i]/65535*18+LO[1],z=c[2][i]/65535*18+LO[2]-F35.CG;let a=e[0][i]/32767,b2=e[1][i]/32767,w=1-Math.abs(a)-Math.abs(b2);if(w<0){const q=(1-Math.abs(b2))*(a>=0?1:-1);b2=(1-Math.abs(a))*(b2>=0?1:-1);a=q}const l=Math.hypot(a,b2,w),p=JETH.pal[m[i]];
   for(const k of mir?[i,i+n]:[i]){const s=k===i?1:-1;P.set([s*x,y,z],k*3);Q.set([s*a/l,b2/l,w/l],k*3);C.set([p[0],p[1],p[2]],k*3);M.set([p[3],p[4],p[5]],k*3);A[k]=ao[i]/255+(m[i]===JETH.skin?2:0)}}
  const I=new Uint32Array(mir?t*6:t*3);I.set(ix);if(mir)for(let k=0;k<t;k++){I[t*3+k*3]=ix[k*3]+n;I[t*3+k*3+1]=ix[k*3+2]+n;I[t*3+k*3+2]=ix[k*3+1]+n}
  const g=new THREE.BufferGeometry();for(const[k,a,z]of[['position',P,3],['normal',Q,3],['aCol',C,3],['aMat',M,3],['aAO',A,1]])g.setAttribute(k,new THREE.BufferAttribute(a,z));g.setIndex(new THREE.BufferAttribute(I,1));g.computeBoundingSphere();out[nm]=g}
 F35.geo=out};
F35.stab=s=>{const M=new Mod();M.foil([1.42,.02,11.45,3.95],[3.43,-.02,12.92,1.72],.040,0,1,F35.G,0,14);const g=M;if(s<0){for(let i=0;i<g.p.length;i+=3){g.p[i]*=-1;g.n[i]*=-1}for(let i=0;i<g.i.length;i+=3){const t=g.i[i+1];g.i[i+1]=g.i[i+2];g.i[i+2]=t}}return M.geo()};
F35.flap=s=>{const M=new Mod(),wa=[1.70,.15,5.72,5.25],wb=[5.35,.10,8.36,1.62],at=t=>wa.map((v,i)=>v+(wb[i]-v)*t);M.foil(at(.09),at(.795),.052,.7665,1,F35.G,0,10);if(s<0){const g=M;for(let i=0;i<g.p.length;i+=3){g.p[i]*=-1;g.n[i]*=-1}for(let i=0;i<g.i.length;i+=3){const t=g.i[i+1];g.i[i+1]=g.i[i+2];g.i[i+2]=t}}return M.geo()};
// 弾倉扉：左右それぞれ内側（中央寄りが蝶番）と外側（外寄りが蝶番）の2枚。面は胴体下面の丸みに沿わせる
F35.belly=x=>Math.min(-1.012,.18-1.26*(1-(Math.abs(x)/2.04)**3.8)**.263-.010);
F35.door=(s,out)=>{const M=new Mod(),a=out?.955:.42,b=out?1.42:.945,z=[7.0,7.15,10.45,10.6],R=z.map(q=>[0,.25,.5,.75,1].map(t=>{const x=a+(b-a)*t;return[s*x,F35.belly(x),q]}));M.grid(R,()=>['#40464c',.42,.22],0,s<0);M.grid(R.map(r=>r.map(p=>[p[0],p[1]+.02,p[2]])),()=>['#c9ccc8',.6],0,s>0);return M.geo()};
F35.bay=()=>{const M=new Mod();M.grid([7.02,8.2,9.4,10.58].map(z=>[.42,.6,.8,.95,1.2,1.42].map(x=>[x,F35.belly(x)+.004,z])),(x,y,z)=>Math.abs(Math.abs(x)-.95)<.02?['#8f938f',.7]:['#15171a',.9],1,0);return M.geo()};
// 機関砲（GAU-22/A）の砲口扉：左インテークの上。撃つ間だけ内側の蝶番で跳ね上がる
F35.gun=[-1.28,.33,5.05];
F35.gdoor=()=>{const M=new Mod(),R=[4.98,5.1,5.42,5.5].map((z,i)=>[-1.42,-1.35,-1.24,-1.14].map((x,k)=>[x,.425+(k===0?-.05:0)+(i===0?-.03:0),z]));M.grid(R,()=>['#40464c',.42,.22],0,1);M.grid(R,()=>['#b9bdb8',.6],0,0);return M.geo()};

// 図面テクスチャ：R=線・文字の濃さ、G=塗料の明暗、B=つや。上面・下面・側面の3枚
F35.decals=function(S=128){const mk=(w,h,sx,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='rgb(0,128,128)';x.fillRect(0,0,w,h);f(x,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;t.anisotropy=8;t.flipY=false;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;return t};
 const pen=(x)=>{const p={path(a,cl){x.beginPath();a.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));if(cl)x.closePath()},
  seam(a,cl,w=.075,g=146){p.path(a,cl);x.lineJoin='miter';x.globalCompositeOperation='source-over';x.strokeStyle=`rgb(0,${g},110)`;x.lineWidth=w;x.stroke();x.globalCompositeOperation='lighter';x.strokeStyle='rgb(120,0,0)';x.lineWidth=.009;x.stroke();x.globalCompositeOperation='source-over'},
  line(a,cl,v=70,w=.007){p.path(a,cl);x.globalCompositeOperation='lighter';x.strokeStyle=`rgb(${v},0,0)`;x.lineWidth=w;x.stroke();x.globalCompositeOperation='source-over'},
  fill(a,g,b=128){p.path(a,1);x.fillStyle=`rgb(0,${g},${b})`;x.fill()},
  saw(a,b,n,am){const o=[],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,u=[-dy/l,dx/l];for(let i=0;i<=n*2;i++){const t=i/(n*2),k=i%2?am:0;o.push([a[0]+dx*t+u[0]*k,a[1]+dy*t+u[1]*k])}return o},
  hatch(cx,cy,w,h,n=2,am=.07){return[...p.saw([cx-w/2,cy-h/2],[cx+w/2,cy-h/2],n,am),...p.saw([cx+w/2,cy+h/2],[cx-w/2,cy+h/2],n,am)]},
  fast(a,b,n){x.globalCompositeOperation='lighter';x.fillStyle='rgb(48,0,0)';for(let i=0;i<=n;i++){x.beginPath();x.arc(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,.008,0,7);x.fill()}x.globalCompositeOperation='source-over'},
  text(s,px,py,h,v=150,rot=0,fx=1){x.save();x.translate(px,py);x.rotate(rot);x.scale(fx*h/100,h/100);x.font='700 100px "Saira Semi Condensed","Arial Narrow",sans-serif';x.textAlign='center';x.textBaseline='middle';x.globalCompositeOperation='lighter';x.fillStyle=`rgb(${v},0,0)`;x.fillText(s,0,0);x.restore()},
  ring(px,py,r){x.globalCompositeOperation='lighter';x.fillStyle='rgb(105,0,0)';x.beginPath();x.arc(px,py,r,0,7);x.fill();x.globalCompositeOperation='source-over'}};return p};
 const grime=(x,n,W,H)=>{let s=11;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<n;i++){const a=.03+r()*.05;x.fillStyle=r()<.5?`rgba(0,70,90,${a})`:`rgba(0,185,160,${a})`;const w=.1+r()*.7,h=.3+r()*2.2;x.fillRect(r()*W-W*(W>14?0:.5),r()*H,w,h)}};
 const patch=(x,p,n,X0,X1,Z0,Z1,sd)=>{let s=sd;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<n;i++){const cx=X0+r()*(X1-X0),cz=Z0+r()*(Z1-Z0),w=.12+r()*.5,h=.15+r()*.7,g=128+(r()-.5)*26|0;p.path(r()<.4?p.hatch(cx,cz,w,h,2,.05):[[cx-w/2,cz-h/2],[cx+w/2,cz-h/2],[cx+w/2,cz+h/2],[cx-w/2,cz+h/2]],1);x.fillStyle=`rgba(0,${g},${118+(r()-.5)*30|0},.55)`;x.fill()}};
 const le=(X)=>5.72+(X-1.7)*.7233,te=X=>10.97-(X-1.7)*.2712; // 主翼の前縁・後縁
 const wing=(p,bot)=>{for(const s of[1,-1]){const q=a=>a.map(([X,z])=>[s*X,z]);p.fill(q([[1.45,4.85],[1.7,5.72],[5.4,le(5.4)],[5.4,le(5.4)+.30],[1.95,le(1.95)+.30],[1.5,5.4]]),149,96);p.line(q([[1.95,le(1.95)+.30],[5.35,le(5.35)+.30]]),0,150);p.seam(q([[2.0,le(2)+.72],[5.0,le(5)+.50],[5.35,le(5.35)+.45]]));
   p.fill(q([[1.9,te(1.9)-.14],[5.35,te(5.35)-.10],[5.35,te(5.35)+.05],[1.9,te(1.9)+.05]]),148,96);p.fill(q([[5.22,8.2],[5.4,8.3],[5.4,10.1],[5.22,10.1]]),148,96);
   p.seam(q([[2.02,le(2.02)+3.9],[4.6,le(4.6)+1.75]]),0,.07);for(const X of[2.55,3.3,4.05,4.7])p.seam(q([[X,le(X)+.62],[X,le(X)+(te(X)-le(X))*.755]]),0,.06,140);
   for(const[X,z,w,h]of[[2.95,8.1,.5,.62],[3.65,8.7,.44,.5],[2.3,8.5,.3,.7],[4.35,9.0,.36,.4]])p.seam(p.hatch(s*X,z,w,h),1,.055,143);p.fast(s>0?[2.1,le(2.1)+.80]:[-2.1,le(2.1)+.80],[s*5,le(5)+.57],46);
   // 水平尾翼
   const sl=X=>11.45+(X-1.42)*.7313,st=X=>15.40-(X-1.42)*.378;p.fill(q([[1.4,sl(1.4)],[3.43,sl(3.43)],[3.43,sl(3.43)+.22],[1.4,sl(1.4)+.22]]),149,96);p.line(q([[1.4,sl(1.4)+.22],[3.4,sl(3.4)+.22]]),0,140);p.fill(q([[1.4,st(1.4)-.16],[3.43,st(3.43)-.12],[3.43,st(3.43)],[1.4,st(1.4)]]),149,96);p.line(q([[1.4,st(1.4)-.16],[3.4,st(3.4)-.12]]),0,140);p.seam(q([[2.2,sl(2.2)+.25],[2.2,st(2.2)-.18]]),0,.05);p.seam(p.hatch(s*1.85,13.1,.4,.5),1,.05);
  }};
 const top=mk(12*S,16*S,0,(x)=>{x.setTransform(S,0,0,S,6*S,0);const p=pen(x);grime(x,260,12,16);patch(x,p,150,-5,5,.8,15,77);wing(p);
  p.fill([[-.55,0],[.55,0],[.75,1.5],[-.75,1.5]],122,120);p.seam(p.saw([-.8,1.5],[.8,1.5],6,.11),0,.09);for(const s of[1,-1]){const q=a=>a.map(([X,z])=>[s*X,z]);p.seam(q([[.50,2.35],[.70,3.0],[.74,5.5],[.95,6.2],[1.05,8.0]]));p.seam(q([[.74,3.6],[1.1,3.75]]));p.seam(q([[.74,4.7],[1.15,4.6]]),0,.06);p.line(q([[.46,1.9],[.56,2.4]]));p.seam(q([[1.05,6.35],[1.05,8],[1.0,10.2],[.92,11.6]]));p.seam(q([[1.05,8],[1.75,7.6],[2,7.9]]));p.seam(q([[1,10.2],[1.55,10.5],[1.9,10.3]]));p.seam(q([[1.7,5.9],[1.72,8],[1.75,10.9]]),0,.06,140);
   for(const[X,z,w,h]of[[1.38,8.9,.42,.8],[1.36,7.2,.36,.5],[.88,3.35,.2,.42],[1.3,11.2,.4,.5],[1.32,12.4,.34,.5]])p.seam(p.hatch(s*X,z,w,h),1,.055,145);p.line(q([[.92,11.6],[.72,13.3]]),0,150);p.text('NO STEP',s*3.9,10.0,.07,120,s*-.26)}
  p.seam([...p.saw([-.40,7.4],[.40,7.4],3,.1),...p.saw([.40,9.1],[-.40,9.1],3,.1)],1);for(const z of[6.3,9.5,10.8,12.1,13.1])p.seam(p.saw([-.75,z],[.75,z],5,.09),0,.07,142);p.line([[0,9.6],[0,13]],0,70);
  p.seam([[-.62,2.3],[-.35,2.42],[0,2.38],[.35,2.42],[.62,2.3]],0,.05);
  p.ring(-3.75,8.75,.40);p.text('01',3.85,8.9,.42,120,0)});
 const bot=mk(12*S,16*S,0,(x)=>{x.setTransform(S,0,0,S,6*S,0);const p=pen(x);grime(x,420,12,16);patch(x,p,170,-5,5,.8,15,91);wing(p,1);p.fill([[-.55,0],[.55,0],[.75,1.45],[-.75,1.45]],122,120);p.seam(p.saw([-.8,1.45],[.8,1.45],6,.11));
  for(const s of[1,-1]){const q=a=>a.map(([X,z])=>[s*X,z]);p.seam([...q(p.saw([.42,7.0],[.94,7.0],2,.12)),...q(p.saw([.94,10.6],[.42,10.6],2,.12))],1);p.seam([...q(p.saw([.96,7.0],[1.42,7.0],2,.12)),...q(p.saw([1.42,10.6],[.96,10.6],2,.12))],1);p.seam([...q(p.saw([1.46,8.4],[2.2,8.4],3,.1)),...q(p.saw([2.2,10.3],[1.46,10.3],3,.1))],1);p.seam(q([[.4,10.9],[1.3,11],[1.1,12.6],[.6,13.4]]));p.seam(p.hatch(s*1.3,5.9,.5,.8,3),1,.055)}
  p.seam([...p.saw([-.24,3.3],[.24,3.3],2,.09),...p.saw([.24,5.5],[-.24,5.5],2,.09)],1);p.line([[0,3.4],[0,5.4]],0,140);for(const z of[6.3,11.3,12.4])p.seam(p.saw([-.8,z],[.8,z],5,.09),0,.07,142);p.ring(3.75,8.75,.40)});
 const side=mk(16*S,10*S,0,(x)=>{for(const sd of[1,-1]){x.setTransform(S,0,0,-S,0,(sd>0?3.4:8.4)*S);x.save();x.beginPath();x.rect(0,-1.6,16,5);x.clip();const p=pen(x),tx=p.text;p.text=(s,a,b,h,v)=>tx(s,a,b,-h,v,0,sd);grime(x,200,16,3);patch(x,p,90,1.5,14,-1,2.8,33+sd);p.fill([[0,-1],[1.5,-1],[1.5,.6],[0,.6]],122,120);p.seam(p.saw([1.5,-.8],[1.5,.4],5,.1));
  p.fill([[4.2,-1],[5.02,-1],[4.72,.6],[4.2,.6]],149,96);p.line([[5.04,-1],[4.74,.6]],0,150);for(const z of[3.1,3.9,6.1,7.3,8.7,10])p.seam([[z,-1.1],[z,.5]],0,.06,142);p.seam(p.hatch(5.6,-.35,.46,.5),1,.05);p.seam(p.hatch(2.4,-.35,.5,.34),1,.05);p.line([[1.6,-.12],[4.6,-.02]],0,60);
  p.ring(6.6,-.33,.26);p.text('01',2.95,-.38,.26,130,0,1);p.text('RESCUE',3.95,.03,.07,120);
  // 垂直尾翼
  const L=y=>10.05+(y-.45)*.859,T=y=>13.80-(y-.45)*.108;p.fill([[L(.6),.6],[L(2.9),2.9],[L(2.9)+.2,2.9],[L(.6)+.2,.6]],149,96);p.line([[L(.6)+.2,.6],[L(2.8)+.2,2.8]],0,150);p.fill([[T(.6)-.13,.6],[T(2.9)-.1,2.9],[T(2.9),2.9],[T(.6),.6]],149,96);p.fill([[L(2.7),2.7],[14,2.7],[14,3],[L(2.9),2.9]],146,100);p.seam([[12.75,.75],[13.05,2.55],[T(2.55),2.55]]);p.seam([[12.75,.75],[T(.75),.75]],0,.06);p.seam([[11.6,.8],[12.35,2.6]],0,.05);p.seam(p.hatch(12.0,1.15,.4,.3),1,.05);
  p.text('701',12.52,1.95,.40,140);p.text('SOKYU',12.30,1.52,.16,120);x.restore()}});
 return{top,bot,side}};
