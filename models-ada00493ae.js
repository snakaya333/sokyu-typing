// 機体の3Dモデル。断面をつないだ胴体と翼型の翼をコードで組み立てる（単位m、機首は-Z、上は+Y）
class Mod{
  constructor(){this.p=[];this.n=[];this.c=[];this.m=[];this.i=[]}
  part(P,I,paint,flip){ // 頂点P・面Iから滑らかな法線を作って足す
    const b=this.p.length/3,N=P.map(()=>[0,0,0]);
    for(let k=0;k<I.length;k+=3){let[a,q,r]=[I[k],I[k+1],I[k+2]];if(flip)[q,r]=[r,q];const A=P[a],B=P[q],C=P[r],u=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],v=[C[0]-A[0],C[1]-A[1],C[2]-A[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
      for(const j of[a,q,r]){N[j][0]+=n[0];N[j][1]+=n[1];N[j][2]+=n[2]}this.i.push(b+a,b+q,b+r)}
    P.forEach((p,k)=>{const l=Math.hypot(...N[k])||1,n=N[k].map(x=>x/l),[h,ro=.5,me=0,em=0]=paint(p[0],p[1],p[2],n);const c=new THREE.Color(h);this.p.push(...p);this.n.push(...n);this.c.push(c.r,c.g,c.b);this.m.push(ro,me,em)});
    return this}
  // S: [z, y中心, 半幅, 上高, 下高, 角ばり] の並び
  loft(S,paint,o={}){const{x=0,seg=30,sub=5,mir=0,cap=null}=o;const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t),R=[];
    for(let i=0;i<S.length-1;i++)for(let k=0;k<sub;k++){const g=j=>S[Math.max(0,Math.min(S.length-1,j))],t=k/sub;R.push([0,1,2,3,4,5].map(q=>{const f=j=>g(j)[q]??2;return q===0?f(i)+(f(i+1)-f(i))*t:o.lin?f(i)+(f(i+1)-f(i))*t:cr(f(i-1),f(i),f(i+1),f(i+2),t)}))}
    R.push([...S[S.length-1].slice(0,5),S[S.length-1][5]??2]);
    for(const s of mir?[1,-1]:[1]){const P=[],I=[];for(const r of R)for(let j=0;j<=seg;j++){const a=-Math.PI/2+j/seg*Math.PI*2,c=Math.cos(a),n=Math.sin(a),e=2/Math.max(r[5],1.2),px=Math.max(r[2],.004)*Math.sign(c)*Math.abs(c)**e,py=(n>0?Math.max(r[3],.004):Math.max(r[4],.004))*Math.sign(n)*Math.abs(n)**e;P.push([s*(x+px),r[1]+py,r[0]])}
      const w=seg+1;for(let i=0;i<R.length-1;i++)for(let j=0;j<seg;j++){const a=i*w+j;I.push(a,a+1,a+w,a+1,a+w+1,a+w)}
      this.part(P,I,paint,s<0);
      if(cap)for(const[e,ins,cp]of cap){const r=e?R[R.length-1]:R[0],Q=[[s*x,r[1],r[0]+ins]],J=[];for(let j=0;j<=seg;j++){const q=P[(e?R.length-1:0)*w+j];Q.push([q[0],q[1],q[2]+ins*(j%1)])}for(let j=1;j<=seg;j++)e?J.push(0,j,j+1):J.push(0,j+1,j);this.part(Q,J,cp,s<0)}}
    return this}
  // a,b: [x,y,前縁z,翼弦]。翼型断面の翼（左右対称に2枚）
  wing(a,b,th,paint,mir=1){const S=[0,.02,.08,.22,.45,.72,1],T=[0,.28,.58,.92,1,.6,.03],K=5;
    let d=[b[0]-a[0],b[1]-a[1],0];const l=Math.hypot(d[0],d[1]);const up=[-d[1]/l,d[0]/l,0];
    for(const s of mir?[1,-1]:[1])for(const f of[1,-1]){const P=[],I=[];for(let i=0;i<=K;i++){const t=i/K,x=a[0]+d[0]*t,y=a[1]+d[1]*t,z=a[2]+(b[2]-a[2])*t,c=a[3]+(b[3]-a[3])*t,h=(th*a[3]*(1-t)+th*.7*b[3]*t)/2;S.forEach((q,j)=>P.push([s*(x+up[0]*h*T[j]*f),y+up[1]*h*T[j]*f,z+c*q]))}
      const w=S.length;for(let i=0;i<K;i++)for(let j=0;j<w-1;j++){const q=i*w+j;I.push(q,q+1,q+w,q+1,q+w+1,q+w)}
      this.part(P,I,paint,(f>0)!==(s>0)?false:true);
      if(f>0){const h=th*.7*b[3]/2,Q=[],J=[];S.forEach((q,j)=>{for(const g of[1,-1])Q.push([s*(b[0]+up[0]*h*T[j]*g),b[1]+up[1]*h*T[j]*g,b[2]+b[3]*q])});for(let j=0;j<w-1;j++){const q=j*2;J.push(q,q+2,q+1,q+2,q+3,q+1)}this.part(Q,J,paint,s>0)}}
    return this}
  tube(x,y,z0,z1,r0,r1,paint,mir=1,o={}){return this.loft([[z0,y,r0,r0,r0],[z1,y,r1,r1,r1]],paint,{x,mir,lin:1,sub:o.sub||4,seg:o.seg||20,...o})}
  missile(x,y,z,s=1,mir=1){const w=()=>['#8f9699',.4,.05],k=(a,b,c)=>c<z-1.15*s?['#30363c',.3]:Math.abs(c-(z-.3*s))<.12*s?['#d9a21b',.4]:['#8f9699',.38];
    this.loft([[z-1.6*s,y,.01,.01,.01],[z-1.35*s,y,.07*s,.07*s,.07*s],[z-1.1*s,y,.095*s,.095*s,.095*s],[z+1.5*s,y,.095*s,.095*s,.095*s]],k,{x,mir,seg:12,sub:4,cap:[[1,0,()=>['#15181b',.8]]]});
    for(const q of[-1.05,1.05])for(const[dx,dy]of[[.26,.26],[-.26,.26],[.26,-.26],[-.26,-.26]])this.wing([x+dx*.2*s,y+dy*.2*s,z+q*s,.42*s],[x+dx*s,y+dy*s,z+(q+.18)*s,.2*s],.06,w,mir);return this}
  geo(sc=1){const g=new THREE.BufferGeometry(),f=(n,a)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,3));f('position',sc===1?this.p:this.p.map(v=>v*sc));f('normal',this.n);f('aCol',this.c);f('aMat',this.m);const sk=[];for(let i=0;i<this.c.length;i+=3)sk.push(Math.abs(this.c[i]-.0513)<.002&&Math.abs(this.c[i+1]-.0612)<.002?3:1);g.setAttribute('aAO',new THREE.Float32BufferAttribute(sk,1));g.setIndex(this.i);g.computeBoundingSphere();return g}
}
const DARK=()=>['#0b0d10',.9],NOZ=(x,y,z)=>[Math.floor(z*9)%2?'#4a4540':'#5d564f',.35,.9];

let mkDelta,mkTwin,mkDrone,mkBomber; // 中身は foes.js
// 空中要塞：全幅およそ420m
let mkBoss=function(){const M=new Mod();const h=(x,y,z,n)=>{const a=Math.abs(x);if(n[1]>.6&&Math.abs((a+z*.4)%46-23)<2.4)return['#8a1c20',.45,.1];return n[1]<-.4?['#3b4047',.6,.2]:((Math.floor(z/19)+Math.floor(a/23))%2?['#565d66',.5,.25]:['#4a5059',.5,.25])};
  M.loft([[-150,-4,2,2,2,3],[-128,-3,14,9,10,3.4],[-70,0,25,17,18,4],[20,0,28,19,20,4.5],[100,1,22,15,15,4],[136,2,14,9,9,4]],h,{seg:48,sub:6,cap:[[1,0,DARK]]});
  M.loft([[-104,-6,2,2,2,3],[-86,-6,10,8,9,3.4],[-20,-6,14,11,12,4],[70,-5,13,10,11,4],[104,-4,8,6,7,4]],h,{x:92,mir:1,seg:36,cap:[[1,0,DARK]]});
  M.wing([20,2,-70,120],[92,-3,-34,96],.09,h);M.wing([98,-4,-30,84],[208,10,36,34],.08,h);
  M.wing([92,4,40,56],[104,46,84,20],.07,(x,y)=>y>36?['#8a1c20',.4]:['#4a5059',.5,.25]);
  M.loft([[-46,16,3,2,2,4],[-38,20,9,12,6,5],[-8,22,10,17,6,5],[14,20,8,10,6,5],[24,18,3,3,3,4]],h,{seg:32});M.loft([[-30,40,2,2,2,4],[-26,41,8,4,3,5],[-14,41,8,4,3,5],[-10,40,2,2,2,4]],()=>['#ffb35a',.2,.2,2.2],{seg:24});
  M.wing([0,38,-16,14],[.05,74,-6,5],.12,h,0);
  for(const x of[40,64,120,148,176]){const y=x>100?4-(150-x)*.05:0;M.loft([[-46+x*.42,y+4,7,6,7,2.6],[-20+x*.42,y+4,8.5,8,8.5,2.4],[30+x*.3,y+3,7,6.4,6.4]],h,{x,mir:1,seg:28,cap:[[0,.5,()=>['#1a0d08',.9,0,1]],[1,0,()=>['#ff7a30',.9,0,6]]]})}
  for(const[x,y,z]of[[0,17,-100],[0,20,52],[92,7,-52],[92,7,28]]){M.loft([[z-7,y,1,1,1],[z-5,y,6,5,2],[z+5,y,6,5,2],[z+7,y,1,1,1]],()=>['#6d747d',.4,.5],{x,mir:x?1:0,seg:20});for(const d of[-1.8,1.8])M.tube(x+d,y+2.4,z-22,z-4,.7,.8,()=>['#2b2f35',.35,.8],x?1:0,{seg:10})}
  M.loft([[-151,-8,.5,.5,.5],[-146,-8,5,4,4],[-138,-8,6,5,5]],()=>['#ff2c14',.3,0,7],{seg:24});
  return M.geo()};
function mkMissile(){const M=new Mod();M.missile(0,0,0,1.6,0);return M.geo()}
function mkChunk(){const M=new Mod(),P=[[-1,-.2,-.7],[.9,-.1,-.9],[1.1,.15,.6],[-.6,.25,1],[0,.4,0],[.1,-.45,.1]],I=[0,1,5,1,2,5,2,3,5,3,0,5,1,0,4,2,1,4,3,2,4,0,3,4];M.part(I.map(i=>P[i]),I.map((_,i)=>i),()=>['#3a3632',.6,.3]);return M.geo()}
