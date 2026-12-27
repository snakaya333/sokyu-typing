// 自機：F-22A（実寸。全長18.92m・全幅13.56m。米空軍の公開三面図から寸法を読み取った）。zは機首先端からの距離で書き、最後に重心へ寄せる
const F22={CG:9.9};
{const M_=Mod.prototype;
M_.grid=function(R,paint,mir=0,flip=0){for(const s of mir?[1,-1]:[1]){const P=[],I=[],w=R[0].length;for(const r of R)for(const p of r)P.push([s*p[0],p[1],p[2]-F22.CG]);for(let i=0;i<R.length-1;i++)for(let j=0;j<w-1;j++){const a=i*w+j;I.push(a,a+1,a+w,a+1,a+w+1,a+w)}this.part(P,I,(x,y,z,n)=>paint(x,y,z+F22.CG,n),!!flip!==(s<0))}return this};
const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
F22.st=(S,sub)=>{const R=[];for(let i=0;i<S.length-1;i++)for(let k=0;k<sub;k++){const g=j=>S[Math.max(0,Math.min(S.length-1,j))],t=k/sub;R.push(S[0].map((_,q)=>q?cr(g(i-1)[q],g(i)[q],g(i+1)[q],g(i+2)[q],t):g(i)[0]+(g(i+1)[0]-g(i)[0])*t))}R.push(S[S.length-1]);return R};
const sg=(v,e)=>Math.sign(v)*Math.abs(v)**e;
// 上面と下面を別の面にして、機首から主翼へ続く稜線（チャイン）を鋭く残す  [z,上y,下y,半幅,稜線y,上n,下n]
M_.hull=function(S,sub,seg,paint){const R=F22.st(S,sub);for(const up of[1,0])this.grid(R.map(r=>Array.from({length:seg+1},(_,j)=>{const a=j/seg*Math.PI,e=2/(up?r[5]:r[6]),h=up?r[1]-r[4]:r[2]-r[4];return[r[3]*-sg(Math.cos(a),e),r[4]+h*Math.abs(Math.sin(a))**e,r[0]]})),paint,0,up);return this};
// 筒状の外板 [z,x中心,y中心,半幅,上高,下高,n]
M_.pod=function(S,sub,seg,paint,mir=0,lip=null,inv=0){const R=F22.st(S,sub),z0=S[0][0];this.grid(R.map(r=>Array.from({length:seg+1},(_,j)=>{const a=-Math.PI/2+j/seg*TAU_,c=Math.cos(a),n=Math.sin(a),e=2/r[6],x=r[1]+r[3]*sg(c,e),y=r[2]+(n>0?r[4]:r[5])*sg(n,e);return[x,y,r[0]+(lip?lip(x,y)*Math.max(0,1-(r[0]-z0)/1.6):0)]})),paint,mir,inv);return this};
const TAU_=Math.PI*2;
// 翼面の一部。a,b=[x,y,前縁z,翼弦]、弦方向s0〜s1だけ作る
const prof=s=>s<.35?Math.sqrt(s/.35)*(1.32-.32*s/.35):Math.max(.02,1-((s-.35)/.65)**1.35);
M_.foil=function(a,b,th,s0,s1,paint,mir=1,K=16){let dx=b[0]-a[0],dy=b[1]-a[1];const l=Math.hypot(dx,dy),u=[-dy/l,dx/l],N=22,at=(v,t)=>v.length?v[0]+(v[1]-v[0])*t:v,row=(t,f)=>Array.from({length:N+1},(_,j)=>{const a0=at(s0,t),s=a0+(at(s1,t)-a0)*(s0===0?(j/N)**1.8:j/N),c=a[3]+(b[3]-a[3])*t,h=th*c*.5*prof(s)*f;return[a[0]+dx*t+u[0]*h,a[1]+dy*t+u[1]*h,a[2]+(b[2]-a[2])*t+c*s]});
 for(const f of[1,-1])this.grid(Array.from({length:K+1},(_,i)=>row(i/K,f)),paint,mir,f<0);
 const z=row(1,1),y=row(1,-1);this.grid([z,y],paint,mir,0);const z0=row(0,1),y0=row(0,-1);this.grid([z0,y0],paint,mir,1);
 for(const e of[N,s0?0:-1])if(e>=0){const A=[],B=[];for(let i=0;i<=K;i++){A.push(row(i/K,1)[e]);B.push(row(i/K,-1)[e])}this.grid([A,B],()=>['#1b1d20',.8],mir,e===N?1:0)}return this};
}
// 塗装の基本色（細部はdecalsの図面テクスチャで描く）
F22.G=()=>['#40464c',.40,.22];F22.D=()=>['#0c0d0f',.9];
// 外板・部品・風防は jet.js に焼き込んだデータを読む
F22.load=async function(){const b=atob(JETD),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);const raw=new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());let o=0;
 const planar=(n,B)=>{const a=new Uint32Array(n);for(let k=0;k<B;k++){const h=8*k;for(let i=0;i<n;i++)a[i]|=raw[o+i]<<h;o+=n}return a},dz=n=>{const a=planar(n,4),r=new Int32Array(n);let v=0;for(let i=0;i<n;i++){const x=a[i];v+=x&1?-((x+1)/2):x/2;r[i]=v}return r};
 const out={},LO=[-7.2,-3,-1];for(const[nm,n,t]of JETH.g){const c=[dz(n),dz(n),dz(n)],e=[dz(n),dz(n)],ao=raw.subarray(o,o+n);o+=n;const m=planar(n,2),ix=dz(t*3),mir=nm==='skin',N=mir?n*2:n,P=new Float32Array(N*3),Q=new Float32Array(N*3),C=new Float32Array(N*3),M=new Float32Array(N*3),A=new Float32Array(N);
  for(let i=0;i<n;i++){const x=c[0][i]/65535*21+LO[0],y=c[1][i]/65535*21+LO[1],z=c[2][i]/65535*21+LO[2]-F22.CG;let a=e[0][i]/32767,b2=e[1][i]/32767,w=1-Math.abs(a)-Math.abs(b2);if(w<0){const q=(1-Math.abs(b2))*(a>=0?1:-1);b2=(1-Math.abs(a))*(b2>=0?1:-1);a=q}const l=Math.hypot(a,b2,w),p=JETH.pal[m[i]];
   for(const k of mir?[i,i+n]:[i]){const s=k===i?1:-1;P.set([s*x,y,z],k*3);Q.set([s*a/l,b2/l,w/l],k*3);C.set([p[0],p[1],p[2]],k*3);M.set([p[3],p[4],p[5]],k*3);A[k]=ao[i]/255+(m[i]===JETH.skin?2:0)}}
  const I=new Uint32Array(mir?t*6:t*3);I.set(ix);if(mir)for(let k=0;k<t;k++){I[t*3+k*3]=ix[k*3]+n;I[t*3+k*3+1]=ix[k*3+2]+n;I[t*3+k*3+2]=ix[k*3+1]+n}
  const g=new THREE.BufferGeometry();for(const[k,a,z]of[['position',P,3],['normal',Q,3],['aCol',C,3],['aMat',M,3],['aAO',A,1]])g.setAttribute(k,new THREE.BufferAttribute(a,z));g.setIndex(new THREE.BufferAttribute(I,1));g.computeBoundingSphere();out[nm]=g}
 F22.geo=out};
const negX=M=>{for(let i=0;i<M.p.length;i+=3){M.p[i]*=-1;M.n[i]*=-1}for(let i=0;i<M.i.length;i+=3){const t=M.i[i+1];M.i[i+1]=M.i[i+2];M.i[i+2]=t}return M};
// 主翼：平面形は前縁・後縁の直線で持つ（前縁42°、後縁は前進17°、翼端は斜めに切り落とし）
F22.wL=x=>8.26+(x-1.9)*.889;F22.wC=x=>7.60-(x-1.9)*1.209;F22.wY=x=>.36-(x-1.9)*.049;F22.wing=x=>[x,F22.wY(x),F22.wL(x),F22.wC(x)];F22.TH=.046;
// 操縦翼面のヒンジ位置（翼弦比）：内側フラッペロン・外側エルロン
F22.hg=(x,z)=>(z-F22.wL(x))/F22.wC(x);F22.srf=[{a:3.07,b:4.55,za:14.33,zb:13.84},{a:4.60,b:5.94,za:14.27,zb:13.81}];
F22.stab=s=>{const M=new Mod(),k=.046;M.foil([1.93,.35,14.87,3.25],[2.82,.35,15.665,3.255],k,0,1,F22.G,0,8);M.foil([2.82,.35,15.665,3.255],[4.46,.35,17.14,1.27],k,0,1,F22.G,0,12);return(s<0?negX(M):M).geo()};
F22.flap=(s,i)=>{const M=new Mod(),q=F22.srf[i];M.foil(F22.wing(q.a+.012),F22.wing(q.b-.012),F22.TH,[F22.hg(q.a,q.za)+.003,F22.hg(q.b,q.zb)+.004],1,F22.G,0,10);return(s<0?negX(M):M).geo()};
// 主弾倉の扉：左右の弾倉それぞれに、中央寄り（中央が蝶番）と外寄り（外側が蝶番）の2枚
F22.belly=(x,z=8.5)=>(z<8.5?-.72+(z-7)/1.5*.02:-.70+(z-8.5)/1.5*.02)-.007;
F22.door=(s,out)=>{const M=new Mod(),a=out?.615:.06,b=out?1.13:.605,z=[6.75,7.0,8.5,10.05,10.3],R=z.map(q=>[0,.25,.5,.75,1].map(t=>{const x=a+(b-a)*t;return[s*x,F22.belly(x,q),q]}));M.grid(R,()=>['#40464c',.42,.22],0,s<0);M.grid(R.map(r=>r.map(p=>[p[0],p[1]+.028,p[2]])),()=>['#d3d5d0',.6],0,s>0);return M.geo()};
F22.bay=()=>{const M=new Mod();M.grid([6.77,7.6,8.4,9.2,10.28].map(z=>[.06,.25,.45,.6,.62,.8,1.0,1.13].map(x=>[x,F22.belly(x,z)+.004,z])),(x,y,z)=>Math.abs((z*2.2)%1-.5)<.07?['#a9aca7',.7]:['#3a3d3e',.85],1,0);return M.geo()};
// 機関砲（M61A2）の砲口扉：右主翼の付け根の上。撃つ間だけ内側の蝶番で跳ね上がる
F22.gun=[1.60,.74,8.45];
F22.gdoor=()=>{const M=new Mod(),R=[8.32,8.5,9.0,9.2].map((z,i)=>[1.45,1.54,1.64,1.74].map((x,k)=>[x,[.762,.792,.786,.712][k]+(i===0||i===3?-.014:0),z]));M.grid(R,()=>['#40464c',.42,.22],0,1);M.grid(R,()=>['#b9bdb8',.6],0,0);return M.geo()};

// 図面テクスチャ：R=線・文字の濃さ、G=塗料の明暗、B=つや。上面・下面・側面の3枚
F22.decals=function(S=128){const mk=(w,h,sx,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='rgb(0,128,128)';x.fillRect(0,0,w,h);f(x,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;t.anisotropy=8;t.flipY=false;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;return t};
 const pen=(x)=>{const p={path(a,cl){x.beginPath();a.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));if(cl)x.closePath()},
  seam(a,cl,w=.075,g=146){p.path(a,cl);x.lineJoin='miter';x.globalCompositeOperation='source-over';x.strokeStyle=`rgb(0,${128+(g-128)*.55|0},118)`;x.lineWidth=w*.8;x.stroke();x.globalCompositeOperation='lighter';x.strokeStyle='rgb(120,0,0)';x.lineWidth=.009;x.stroke();x.globalCompositeOperation='source-over'},
  line(a,cl,v=70,w=.007){p.path(a,cl);x.globalCompositeOperation='lighter';x.strokeStyle=`rgb(${v},0,0)`;x.lineWidth=w;x.stroke();x.globalCompositeOperation='source-over'},
  fill(a,g,b=128){p.path(a,1);x.fillStyle=`rgb(0,${g},${b})`;x.fill()},
  saw(a,b,n,am){const o=[],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,u=[-dy/l,dx/l];for(let i=0;i<=n*2;i++){const t=i/(n*2),k=i%2?am:0;o.push([a[0]+dx*t+u[0]*k,a[1]+dy*t+u[1]*k])}return o},
  hatch(cx,cy,w,h,n=2,am=.07){return[...p.saw([cx-w/2,cy-h/2],[cx+w/2,cy-h/2],n,am),...p.saw([cx+w/2,cy+h/2],[cx-w/2,cy+h/2],n,am)]},
  fast(a,b,n){x.globalCompositeOperation='lighter';x.fillStyle='rgb(48,0,0)';for(let i=0;i<=n;i++){x.beginPath();x.arc(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,.008,0,7);x.fill()}x.globalCompositeOperation='source-over'},
  text(s,px,py,h,v=150,rot=0,fx=1){x.save();x.translate(px,py);x.rotate(rot);x.scale(fx*h/100,h/100);x.font='700 100px "Saira Semi Condensed","Arial Narrow",sans-serif';x.textAlign='center';x.textBaseline='middle';x.globalCompositeOperation='lighter';x.fillStyle=`rgb(${v},0,0)`;x.fillText(s,0,0);x.restore()},
  ring(px,py,r){x.globalCompositeOperation='lighter';x.fillStyle='rgb(105,0,0)';x.beginPath();x.arc(px,py,r,0,7);x.fill();x.globalCompositeOperation='source-over'}};return p};
 const grime=(x,n,W,H)=>{let s=11;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<n;i++){const a=.03+r()*.05;x.fillStyle=r()<.5?`rgba(0,70,90,${a})`:`rgba(0,185,160,${a})`;const w=.1+r()*.7,h=.3+r()*2.2;x.fillRect(r()*W-W*(W>14?0:.5),r()*H,w,h)}};
 const patch=(x,p,n,X0,X1,Z0,Z1,sd)=>{let s=sd;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<n;i++){const cx=X0+r()*(X1-X0),cz=Z0+r()*(Z1-Z0),w=.12+r()*.5,h=.15+r()*.7,g=128+(r()-.5)*26|0;p.path(r()<.4?p.hatch(cx,cz,w,h,2,.05):[[cx-w/2,cz-h/2],[cx+w/2,cz-h/2],[cx+w/2,cz+h/2],[cx-w/2,cz+h/2]],1);x.fillStyle=`rgba(0,${g},${118+(r()-.5)*30|0},.55)`;x.fill()}};
 const LW=F22.wL,TW=x=>F22.wL(x)+F22.wC(x),mx=(s,a)=>a.map(([X,z])=>[s*X,z]);
 // 2色迷彩：暗い灰色を、縁をぼかして重ねる
 const camo=(x,A,g=80,bl=.18)=>{x.save();x.filter=`blur(${Math.round(bl*S)}px)`;for(const a of A){x.beginPath();a.forEach((q,i)=>{const n=a[(i+1)%a.length],m=[(q[0]+n[0])/2,(q[1]+n[1])/2];i?x.quadraticCurveTo(q[0],q[1],m[0],m[1]):x.moveTo(m[0],m[1])});x.quadraticCurveTo(a[0][0],a[0][1],(a[0][0]+a[1][0])/2,(a[0][1]+a[1][1])/2);x.closePath();x.fillStyle=`rgba(0,${g},126,.92)`;x.fill()}x.restore()};
 const wing=(p,x,bot)=>{for(const s of[1,-1]){const q=a=>mx(s,a);
   camo(x,[q([[2.1,9.9],[3.4,10.6],[4.9,11.9],[5.7,12.9],[5.0,13.7],[3.6,13.9],[2.6,14.9],[1.9,14.2],[2.4,12.4],[1.8,11.0]]),q([[2.3,15.7],[3.2,16.1],[4.0,17.1],[3.5,18.0],[2.7,17.9],[2.1,16.9]])]);
   // 前縁・翼端・後縁の明るい帯（電波吸収材の縁）
   p.fill(q([[1.9,LW(1.9)-.4],[6.9,LW(6.9)-.1],[6.9,LW(6.9)+.34],[2.1,LW(2.1)+.30]]),156,96);p.line(q([[2.1,LW(2.1)+.30],[6.55,LW(6.55)+.33],[6.55,13.95]]),0,140);p.fill(q([[6.55,12.4],[6.9,12.4],[6.9,14],[6.55,14.0]]),156,96);
   p.fill(q([[1.9,TW(1.9)-.16],[5.96,TW(5.96)-.14],[6.8,13.62],[6.8,14.4],[1.9,TW(1.9)+.1]]),154,96);p.line(q([[1.9,TW(1.9)-.16],[5.92,TW(5.92)-.14],[6.55,13.86]]),0,120);
   // 前縁フラップの折れ線と作動部、翼の継ぎ目
   p.seam(q([[2.52,9.24],[6.55,12.80]]));for(const X of[3.5,4.6,5.7])p.seam(q([[X,LW(X)+.32],[X,LW(X)+.40]]),0,.05);
   for(const X of[3.07,3.82,4.57,5.3,5.95])p.seam(q([[X,LW(X)+.58],[X,X<4.56?14.33-(X-3.07)*.33:14.27-(X-4.6)*.34]]),0,.06,142);p.seam(q([[2.0,12.35],[3.0,12.5],[5.9,13.3]]),0,.06,142);p.seam(q([[2.0,10.8],[4.55,12.0]]),0,.05,140);
   p.seam(q([[3.07,14.33],[4.55,13.84]]),0,.05);p.seam(q([[4.6,14.27],[5.94,13.81]]),0,.05);
   for(const[X,z,w,h]of[[2.65,11.6,.44,.6],[3.45,11.75,.4,.44],[2.55,13.5,.42,.7],[3.45,13.2,.44,.5],[5.25,13.35,.34,.3]])p.seam(p.hatch(s*X,z,w,h),1,.055,144);p.fast([s*2.55,9.42],[s*6.4,12.82],52);p.fast([s*2.05,12.45],[s*5.8,13.38],44);
   if(!bot)p.text('NO STEP',s*4.2,14.05,.07,110,s*-.32);
   // 主翼と胴体の合わせ目
   p.seam(q([[2.13,8.7],[1.96,9.8],[1.93,12.2],[1.86,13.4],[1.84,15.2]]),0,.08);p.fast([s*2.02,9.8],[s*1.97,12.2],26);
   // 水平尾翼
   const sl=X=>14.93+(X-2)*.898,a=[[2.05,sl(2.05)],[4.46,17.14],[4.46,18.41],[2.82,18.92],[2.05,18.21]];p.fill(q([[2,sl(2)-.1],[4.5,sl(4.5)-.1],[4.5,sl(4.5)+.24],[2,sl(2)+.24]]),156,96);p.fill(q([[4.26,17],[4.5,17],[4.5,18.5],[4.26,18.5]]),156,96);p.fill(q([[4.5,18.22],[4.5,18.6],[2.8,19.1],[2,18.4],[2,18.03],[2.84,18.74]]),156,96);p.line(q([[2.05,sl(2.05)+.24],[4.26,sl(4.26)+.24],[4.26,18.29],[2.84,18.74],[2.05,18.07]]),0,130);
   p.seam(q([[2.75,15.95],[2.75,18.5]]),0,.05);p.seam(p.hatch(s*2.4,16.6,.4,.5),1,.05);p.seam(q([[2.0,17.2],[4.2,17.7]]),0,.05,140)}};
 const saw3=(p,x0,x1,z,n=3,a=.12,w=.075)=>p.seam(p.saw([x0,z],[x1,z],n,a),0,w);
 const top=mk(14*S,20*S,0,(x)=>{x.setTransform(S,0,0,S,7*S,0);const p=pen(x);grime(x,330,14,19);patch(x,p,190,-6,6,2.2,18,77);
  camo(x,[[[-.5,2.4],[.5,2.4],[.95,4.2],[1.3,6.2],[.7,7.4],[-.7,7.4],[-1.3,6.2],[-.95,4.2]],[[-1.1,8.6],[.3,8.2],[1.4,9.1],[1.6,10.8],[.5,11.7],[-.6,11.2],[-1.6,11.4]],[[-1.2,12.7],[0,12.3],[1.2,12.7],[1.4,14.2],[.6,15.0],[-.6,15.0],[-1.4,14.2]]]);wing(p,x);
  p.fill([[-.8,0],[.8,0],[.8,1.95],[-.8,1.95]],143,116);saw3(p,-.72,.72,1.95,5,.10,.09);p.seam([[-.8,2.35],[0,2.30],[.8,2.35]],0,.05);
  for(const s of[1,-1]){const q=a=>mx(s,a);
   // 吸気口の縁
   p.fill(q([[.86,4.45],[2.2,5.72],[2.2,6.10],[1.90,5.98],[.93,5.06]]),156,96);p.line(q([[.93,5.06],[1.90,5.98],[2.06,6.6]]),0,150);
   p.seam(q([[.60,2.6],[.74,3.2],[.80,4.4],[.84,5.2]]));p.seam(q([[.74,3.6],[1.0,3.7]]),0,.06);p.seam(q([[.66,2.9],[.9,2.95]]),0,.05);
   // 空気を逃がす格子、台形の排気窓
   const gr=(a,b,c,d,n)=>{p.fill(q([[a,c],[b,c],[b,d],[a,d]]),104,150);for(let i=1;i<n;i++)p.line(q([[a+.02,c+(d-c)*i/n],[b-.02,c+(d-c)*i/n]]),0,215,.020);p.seam(q([[a,c],[b,c],[b,d],[a,d]]),1,.06)};gr(.35,.75,6.69,7.3,14);
   p.seam(q([[.88,5.5],[1.0,5.75],[.88,6.0],[.76,5.75]]),1,.05);p.fill(q([[.88,5.56],[.965,5.75],[.88,5.94],[.795,5.75]]),100,140);
   {const o=[[1.12,5.80],[1.60,6.24],[1.60,6.52],[1.12,6.10]];p.fill(q(o),104,150);for(let i=1;i<9;i++)p.line(q([[1.12+.48*i/9,5.82+.44*i/9],[1.12+.48*i/9,6.08+.42*i/9]]),0,200,.016);p.seam(q(o),1,.06)}
   saw3(p,s*.8,s*2.05,7.75,3,.12);p.seam(q([[.84,5.2],[1.0,6.3],[1.02,7.75]]));p.seam(q([[1.02,7.75],[1.0,9.8]]));p.seam(q([[1.0,10.7],[1.0,12.6],[.95,14.2]]));
   // 六角形の点検口の列
   for(let i=0;i<3;i++){const X=.42+i*.52,c=10.25,w=.24,h=.36;p.seam(q([[X-w,c],[X-w*.45,c-h],[X+w*.45,c-h],[X+w,c],[X+w*.45,c+h],[X-w*.45,c+h]]),1,.055,146)}
   // 機関砲の覆い（右だけ）・点検口
   if(s>0){p.seam(p.hatch(1.58,9.75,.36,.9,2),1,.05);p.seam([[1.53,10.4],[1.70,10.65],[1.53,10.9],[1.36,10.65]],1,.05)}
   for(const[X,z,w,h]of[[1.45,8.6,.4,.6],[.6,8.55,.5,.7],[1.45,11.7,.44,.7],[.62,11.75,.44,.6],[1.35,13.3,.40,.6],[.6,13.4,.5,.7]])if(!(s>0&&X===1.45&&z<9))p.seam(p.hatch(s*X,z,w,h),1,.055,145);
   saw3(p,s*.05,s*1.8,12.62,5,.10);saw3(p,s*.2,s*1.5,14.35,4,.12);p.seam(q([[1.18,14.9],[1.24,16.2],[1.3,17.4]]),0,.05);p.seam(p.hatch(s*1.6,16.3,.4,.6),1,.05);p.fast([s*.84,7.85],[s*1.95,7.85],14)}
  for(const z of[7.75,9.35])saw3(p,-.8,.8,z,5,.10);
  // 空中給油口：機体の中心線
  p.seam([...p.saw([-.17,10.95],[.17,10.95],1,-.1),...p.saw([.17,12.0],[-.17,12.0],1,-.1)],1);p.line([[0,10.95],[0,12.0]],0,120);for(const s of[1,-1]){p.line([[s*.24,10.75],[s*.24,12.2]],0,110,.02);p.line([[s*.24,10.75],[s*.08,10.5]],0,110,.02)}
  p.fill([[-.11,12.7],[.11,12.7],[.11,14.9],[-.11,14.9]],150,100);p.seam([[-.11,12.7],[.11,12.7],[.11,14.9],[-.11,14.9]],1,.04);
  p.ring(-4.35,12.35,.42);p.text('01',4.4,12.55,.42,115,0)});
 const bot=mk(14*S,20*S,0,(x)=>{x.setTransform(S,0,0,S,7*S,0);const p=pen(x);grime(x,520,14,19);patch(x,p,210,-6,6,2.2,18,91);wing(p,x,1);p.fill([[-.8,0],[.8,0],[.8,1.95],[-.8,1.95]],143,116);saw3(p,-.72,.72,1.95,5,.10,.09);
  // 前脚の扉
  p.seam([...p.saw([-.22,3.35],[.22,3.35],2,.09),...p.saw([.22,5.1],[-.22,5.1],2,.09)],1);p.line([[0,3.4],[0,5.0]],0,140);
  for(const s of[1,-1]){const q=a=>mx(s,a);p.fill(q([[.3,5.1],[1.35,5.75],[1.35,6.35],[.3,5.55]]),156,96);p.line(q([[.3,5.55],[1.3,6.32]]),0,150);
   // 主弾倉（左右各2枚の扉）
   p.seam([...q(p.saw([.05,6.75],[.60,6.75],2,.13)),...q(p.saw([.60,10.3],[.05,10.3],2,.13))],1);p.seam([...q(p.saw([.62,6.75],[1.14,6.75],2,.13)),...q(p.saw([1.14,10.3],[.62,10.3],2,.13))],1);for(const z of[7.6,8.5,9.4])p.fast([s*.1,z],[s*1.1,z],14);
   // 主脚の扉
   p.seam([...q(p.saw([1.2,11.05],[1.85,11.05],2,.12)),...q(p.saw([1.85,13.0],[1.2,13.0],2,.12))],1);
   p.seam(p.hatch(s*.62,11.4,.6,.8,3),1,.055);p.seam(p.hatch(s*.66,12.7,.62,1.0,3),1,.055);saw3(p,s*.2,s*1.12,13.7,4,.11);p.seam(p.hatch(s*1.6,14.4,.4,.7),1,.05);p.seam(p.hatch(s*1.6,16.4,.4,.7),1,.05)}
  for(const z of[2.9,6.3,10.7,12.0])saw3(p,-.8,.8,z,5,.09);p.ring(4.35,12.35,.42);p.line([[0,10.4],[0,14.5]],0,90)});
 const side=mk(20*S,10*S,0,(x)=>{for(const sd of[1,-1]){x.setTransform(S,0,0,-S,0,(sd>0?3.4:8.4)*S);x.save();x.beginPath();x.rect(0,-1.6,20,5);x.clip();const p=pen(x),tx=p.text;p.text=(s,a,b,h,v)=>tx(s,a,b,-h,v,0,sd);grime(x,260,19,3);patch(x,p,110,2.2,17,-1,1.2,33+sd);
  camo(x,[[[7.2,-.2],[9.0,-.7],[11,-.5],[12.2,.1],[10.5,.5],[8.4,.4]],[[14.0,1.0],[15.4,.9],[16.3,1.3],[15.6,2.2],[14.9,2.7],[14.3,2.2]]]);
  p.fill([[0,-1],[1.95,-1],[1.95,.8],[0,.8]],143,116);p.seam(p.saw([1.95,-.9],[1.95,.8],6,.1),0,.08);
  // 吸気口の縁と、側面の弾倉・点検口
  p.fill([[5.0,.6],[6.12,.6],[6.12,.12],[6.55,-.75],[6.0,-.85],[5.2,.2]],156,96);p.line([[6.12,.12],[6.53,-.72]],0,150);for(const z of[2.9,3.7,4.5])p.seam([[z,-1],[z+.05,.35]],0,.06,142);p.seam([...p.saw([7.0,.12],[7.0,-.46],2,.13),...p.saw([10.0,-.46],[10.0,.12],2,.13)],1);p.line([[7.05,-.17],[9.95,-.17]],0,70);p.seam(p.hatch(6.65,.02,.3,.24),1,.04);p.seam(p.hatch(11.6,-.2,1.3,.42),1,.05);p.seam(p.hatch(2.45,-.2,.44,.36),1,.05);p.seam(p.hatch(3.35,-.12,.4,.32),1,.05);for(const z of[10.5,13.2,14.6])p.seam([[z,-1],[z,.4]],0,.06,142);
  p.ring(4.35,-.12,.21);p.text('01',2.95,-.26,.22,130,0,1);p.text('RESCUE',4.1,.27,.06,120);
  // 垂直尾翼（方向舵の折れ線、縁の明るい帯）
  const L=y=>13.05+(y-.54)*.498,T=y=>17.2-(y-.54)*.52;p.fill([[L(.6)-.1,.6],[L(3.4)-.1,3.4],[L(3.4)+.24,3.4],[L(.6)+.24,.6]],156,96);p.line([[L(.6)+.24,.6],[L(3.1)+.24,3.1],[T(3.1)-.14,3.1]],0,150);p.fill([[T(.6)-.15,.6],[T(3.3)-.15,3.3],[T(3.3)+.1,3.3],[T(.6)+.1,.6]],156,96);p.fill([[L(3.1),3.1],[T(3.1),3.1],[16,3.4],[14,3.4]],152,98);p.line([[T(.6)-.15,.6],[T(3.1)-.14,3.1]],0,130);p.seam([[14.93,3.1],[15.90,1.02],[T(1.0),.95]],0,.07);p.seam([[13.9,1.75],[15.5,1.75]],0,.05,142);p.seam(p.hatch(14.7,1.05,.5,.3),1,.05);p.fast([L(.7)+.34,.8],[L(3)+.34,3],26);
  p.text('701',15.0,2.12,.44,215);p.text('SOKYU',14.72,1.52,.17,190);x.restore()}});
 return{top,bot,side}};
