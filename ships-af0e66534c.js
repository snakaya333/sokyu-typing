// ステージ4「荒海」：戦艦・駆逐艦・空母・戦闘ヘリ・艦載戦闘機（すべてオリジナルのデザイン。単位m、艦首は-Z、喫水線がy=0）
let mkKeel,mkTur,mkDD,mkBB,mkCV,mkHeli,mkRotor,mkTRotor,mkNavy,HELI;
{const M_=Mod.prototype,GY='#59626a',G2='#4e575f',G3='#666f77',DK='#2b3136',BK='#0d1013',H=(v,k)=>{const n=Math.sin(v*12.9898+k*78.233)*43758.5453;return n-Math.floor(n)};
const hull=(x,y,z,n)=>y<1.1?['#1c1f22',.6,.05]:y<1.9?['#3a4147',.6,.05]:[H(Math.floor(z/9),Math.floor(y/3))>.55?G2:GY,.52,.12],dk=(x,y,z)=>[H(Math.floor(z/6),Math.floor(x/5))>.5?'#33393d':'#2f3539',.8,.02],sp=(x,y,z,n)=>n&&n[1]>.7?['#434b51',.7,.05]:[H(Math.floor(z/5),Math.floor(y/2.6))>.6?G3:GY,.5,.12];
const F=[[0,1,2,3]];
// 平らな四角形。面ごとに法線を分けて角を立てる
M_.q=function(a,b,c,d,p){return this.part([a,b,c,d],[0,1,2,0,2,3],p)};
// 台形の箱：下面 x0..x1,z0..z1,y0 / 上面は四方を ix,if(前),ib(後) だけ絞る
M_.pr=function(x,w,z0,z1,y0,y1,p,ix=0,fi=0,bi=0){const l=x-w,r=x+w,a=[l,y0,z0],b=[r,y0,z0],c=[r,y0,z1],d=[l,y0,z1],e=[l+ix,y1,z0+fi],f=[r-ix,y1,z0+fi],g=[r-ix,y1,z1-bi],h=[l+ix,y1,z1-bi];return this.q(d,c,g,h,p).q(b,a,e,f,p).q(c,b,f,g,p).q(a,d,h,e,p).q(h,g,f,e,p)};
// 2点を結ぶ円柱
M_.cy=function(a,b,r0,r1,p,seg=10,cap=1){const d=[0,1,2].map(i=>b[i]-a[i]),l=Math.hypot(...d),t=d.map(v=>v/l),u0=Math.abs(t[1])>.9?[1,0,0]:[0,1,0],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];let u=cr(u0,t);const ul=Math.hypot(...u);u=u.map(v=>v/ul);const w=cr(t,u),P=[],I=[];for(const[c,r]of[[a,r0],[b,r1]])for(let j=0;j<=seg;j++){const k=j/seg*Math.PI*2;P.push([0,1,2].map(i=>c[i]+(u[i]*Math.cos(k)+w[i]*Math.sin(k))*r))}const n=seg+1;for(let j=0;j<seg;j++)I.push(j,j+1,j+n,j+1,j+n+1,j+n);this.part(P,I,p);if(cap){const Q=[b,...P.slice(n)],J=[];for(let j=1;j<=seg;j++)J.push(0,j,j+1);this.part(Q,J,()=>r1<1.4&&r1>.2?[BK,.9]:p(...b,[0,1,0]))}return this};
M_.dome=function(x,y,z,r,p,ky=1){const P=[],I=[],N=14,K=7;for(let i=0;i<=K;i++)for(let j=0;j<=N;j++){const a=i/K*Math.PI/2,b=j/N*Math.PI*2;P.push([x+Math.cos(b)*Math.cos(a)*r,y+Math.sin(a)*r*ky,z+Math.sin(b)*Math.cos(a)*r])}for(let i=0;i<K;i++)for(let j=0;j<N;j++){const a=i*(N+1)+j;I.push(a,a+N+1,a+1,a+1,a+N+1,a+N+2)}return this.part(P,I,p)};
// 船体 S:[z,喫水線の半幅,甲板の半幅,甲板の高さ]。舷側と甲板は別の面
M_.ship=function(S,deck=dk,sub=5){const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t),R=[];for(let i=0;i<S.length-1;i++)for(let k=0;k<sub;k++){const g=j=>S[Math.max(0,Math.min(S.length-1,j))],t=k/sub;R.push([0,1,2,3].map(q=>q?Math.max(q<3?.05:0,cr(g(i-1)[q],g(i)[q],g(i+1)[q],g(i+2)[q],t)):g(i)[0]+(g(i+1)[0]-g(i)[0])*t))}R.push(S[S.length-1]);
 const C=F22.CG,sec=(s,r)=>[[s*r[1]*.9,-5,r[0]+C],[s*r[1],0,r[0]+C],[s*r[1],1.1,r[0]+C],...[.25,.5,.75,.92,1].map(t=>[s*(r[1]+(r[2]-r[1])*t**1.7),1.1+(r[3]-1.1)*t,r[0]+C])];
 for(const s of[1,-1])this.grid(R.map(r=>sec(s,r)),hull,0,s>0?0:1);this.grid(R.map(r=>[-1,-.6,-.2,.2,.6,1].map(t=>[t*r[2],r[3],r[0]+C])),deck,0,1);
 const e=R[R.length-1],a=sec(1,e),b=sec(-1,e);this.grid([a,b],hull,0,0);return this};
// 窓の帯
const win=(M,x,w,z0,z1,y,h=1)=>{const p=()=>['#0a1218',.08,.7];M.pr(x,w+.12,z0-.12,z1+.12,y,y+h,p)};
const rail=(M,pts,y)=>{for(let i=0;i<pts.length-1;i++)M.cy([pts[i][0],y+1.1,pts[i][1]],[pts[i+1][0],y+1.1,pts[i+1][1]],.07,.07,()=>['#5a6268',.5,.3],4,0)};
// 近接防御火器：白い円筒と多銃身
const ciws=(M,x,y,z,s=1)=>{M.pr(x,1.5,z-1.5,z+1.5,y,y+1.4,sp,.2,.2,.2).cy([x,y+1.4,z],[x,y+4,z],1.05,1.05,()=>['#a3a9ac',.45,.05],12).dome(x,y+4,z,1.05,()=>['#a3a9ac',.45,.05]);M.cy([x-.9,y+2,z],[x-3.6,y+2.5,z],.28,.2,()=>[DK,.4,.7],8)};
const mast=(M,x,y0,y1,z,w)=>{for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1]])M.cy([x+a*w,y0,z+b*w],[x+a*w*.15,y1,z+b*w*.15],.35,.2,()=>[G2,.5,.2],6,0);for(let i=1;i<5;i++){const t=i/5,q=w*(1-t*.85),y=y0+(y1-y0)*t;M.pr(x,q+.2,z-q-.2,z+q+.2,y,y+.4,sp)}M.cy([x,y1-2,z],[x,y1+7,z],.22,.08,()=>[G2,.5,.2],6);M.pr(x,.35,z-.35,z+.35,y1+6.6,y1+7.3,()=>['#ff3020',.3,0,9])};
const radar=(M,x,y,z,w,h)=>{M.cy([x,y-1.5,z],[x,y,z],.4,.4,()=>[DK,.5,.4],8);M.pr(x-.3,.35,z-w,z+w,y,y+h,()=>['#3a4248',.5,.3],0,.6,.6)};
const boat=(M,x,y,z,l=8)=>{M.pr(x,1.3,z-l/2,z+l/2,y,y+1.6,()=>['#9b4a22',.5],-.3,1,.3).pr(x,1,z-l*.1,z+l*.35,y+1.6,y+2.7,()=>['#aab0b2',.5],.2,.3,.2)};
// 砲塔：左舷（-x側）へ向けて旋回させた姿勢で作る
const gun=(M,z,y,n,L,cal,w,l,h,el=.18)=>{const T=(a,b,c)=>[c,y+b,z+a],p=sp,q=(...v)=>M.q(...v.reverse().map(k=>T(...k)),p),f=-l*.55,b=l*.45,i=w*.18; // a:左右（艦の前後方向） c:前後（負が左舷＝砲口）
 M.cy([0,y-1.2,z],[0,y+.2,z],w*.92,w*.92,()=>[G2,.5,.15],24,0);
 q([-w,0,b],[w,0,b],[w-i,h,b-.6],[-w+i,h,b-.6]);q([w,0,f+l*.12],[-w,0,f+l*.12],[-w+i,h*.92,f+l*.3],[w-i,h*.92,f+l*.3]);q([w,0,b],[w,0,f+l*.12],[w-i,h*.92,f+l*.3],[w-i,h,b-.6]);q([-w,0,f+l*.12],[-w,0,b],[-w+i,h,b-.6],[-w+i,h*.92,f+l*.3]);q([-w+i,h,b-.6],[w-i,h,b-.6],[w-i,h*.92,f+l*.3],[-w+i,h*.92,f+l*.3]);
 M.cy(T(-w-.6,h*.75,b*.35),T(w+.6,h*.75,b*.35),.5,.5,()=>[G2,.5,.2],8);
 for(let k=0;k<n;k++){const a=(k-(n-1)/2)*w*.58,A=T(a,h*.45,f+l*.2),B=T(a,h*.45+Math.sin(el)*L,f+l*.2-Math.cos(el)*L),m=A.map((v,i)=>v+(B[i]-v)*.22);M.cy(A,m,cal*2,cal*1.7,()=>['#8b8f8a',.8],12,0).cy(m,B,cal*1.5,cal,()=>['#495158',.38,.55],12)}};
/* ---------- 駆逐艦（全長155m） ---------- */
mkDD=function(){const M=new Mod;M.ship([[-78,.15,.6,12.2],[-72,.9,3.8,11.6],[-60,3.4,7.4,10.4],[-42,7.0,9.6,9.0],[-15,9.4,10.4,8.0],[20,9.8,10.4,7.6],[48,9.2,10,7.4],[70,8.2,9.2,7.2],[77,7.8,8.8,7.2]]);
 // 前甲板：主砲、垂直発射装置
 M.pr(0,2.9,-55.5,-48,9.7,12.6,sp,1.1,2.2,.8);M.cy([-1.6,11.4,-51.5],[-9.4,12.6,-51.5],.42,.26,()=>['#495158',.38,.5],10);M.pr(0,4.2,-45,-35,9,10,()=>[G2,.6]);for(let i=0;i<4;i++)for(let j=0;j<8;j++)M.pr(-3+i*2,.8,-44.4+j*1.18,-43.5+j*1.18,10,10.2,()=>['#282d31',.7]);
 // 艦橋構造物：傾けた壁、窓の帯、八角の固定式レーダー
 M.pr(0,9.6,-32,2,8,15,sp,1.6,4,0);M.pr(0,7.8,-27.5,0,15,21,sp,1.3,2.6,.6);win(M,0,6.1,-23.9,-15,18.6,1.15);M.pr(0,5.6,-22,-2,21,25,sp,1.2,2,1);
 for(const s of[1,-1])M.pr(s*7.2,.5,-24.4,-19.4,15.8,19.8,()=>['#3b434a',.35,.3],.1,.9,.9);for(const s of[1,-1])M.pr(s*8.4,1.9,-20,-16.4,17.4,18.6,sp);
 mast(M,0,25,45,-10,2.6);for(const[y,w]of[[31,6],[36,4.6],[40.5,3]])M.pr(0,w,-10.3,-9.7,y,y+.45,sp);radar(M,0,33,-14,2.6,2);for(const s of[1,-1]){M.dome(s*4.2,25,-6,1.5,()=>['#a3a9ac',.45],1.25);M.dome(s*3.4,31.4,-10,.8,()=>['#a3a9ac',.45])}
 // 煙突2本と後部構造物、格納庫、発着甲板
 for(const[z,h]of[[8,19.5],[29,18.6]]){M.pr(0,7.4,z-7,z+9,7.8,12.8,sp,1.2,1,1);M.pr(0,4,z-4,z+5,12.8,h,sp,1.0,.9,.4);M.pr(0,2.7,z-2.4,z+4,h,h+1,()=>['#16181a',.8]);for(const s of[1,-1])M.cy([s*1.2,h+.6,z+1],[s*1.2,h+2.2,z+1.6],.9,.9,()=>['#101214',.8],10)}
 M.pr(0,1.4,17,22,12,17,sp,.2);for(const s of[1,-1])for(const z of[16.5,19.5]){M.cy([s*-2,13,z],[s*5.4,15.6,z],.45,.45,()=>['#7e878d',.5],8)}
 M.pr(0,8.8,40,56,7.4,14.2,sp,.9,1,.2);M.pr(-4.4,3.1,55.9,56.2,7.6,12.4,()=>['#3a4147',.6]);M.pr(4.4,3.1,55.9,56.2,7.6,12.4,()=>['#3a4147',.6]);ciws(M,0,14.2,47);ciws(M,0,15,-29.5);
 M.pr(0,7,58,75.5,7.4,7.5,()=>['#2a3034',.85]);for(const[x,z0,z1,w]of[[0,60,74,.2],[-4,66.6,67.2,3],[4,66.6,67.2,3]])M.pr(x,w,z0,z1,7.5,7.62,()=>['#b9bdb8',.8]);
 for(const s of[1,-1]){boat(M,s*8.4,9.6,33,7);for(let i=0;i<3;i++)M.cy([s*6.4,15,-4+i*2],[s*6.4,16.4,-4+i*2],.35,.35,()=>['#c9cdc9',.6],8);M.cy([s*4,25,-3],[s*4.6,36,-2],.12,.05,()=>['#8a9298',.5],5)}
 rail(M,[[-9.8,-30],[-10.2,-15],[-10.3,20],[-9.9,48]],7.7);rail(M,[[9.8,-30],[10.2,-15],[10.3,20],[9.9,48]],7.7);rail(M,[[-7.2,-60],[-9.4,-42]],10);rail(M,[[7.2,-60],[9.4,-42]],10);return M.geo()};
/* ---------- 戦艦（全長263m、三連装砲3基） ---------- */
mkBB=function(){const M=new Mod,W=(x,y,z)=>[H(Math.floor(z/7),Math.floor(x/1.2))>.5?'#5e4f3b':'#554734',.8];M.ship([[-131,.2,.8,15.6],[-124,1.4,4.2,14.8],[-108,5.2,8.8,13],[-84,11,14,11.2],[-50,17,18.2,10],[-10,19.2,19.4,9.4],[40,19.2,19.4,9.2],[80,16,17.4,9.2],[112,9.6,13,9.6],[128,5,8.4,9.8],[131.5,3.6,6.8,9.8]],W);
 M.pr(0,14.5,-58,66,9.2,13.4,sp,1.4,6,6);M.pr(0,10.6,-44,40,13.4,17,sp,1.2,4,3);
 gun(M,-78,12.4,3,20,.62,6.6,18,5.2);gun(M,-54,17.4,3,20,.62,6.6,18,5.2);gun(M,70,14.4,3,20,.62,6.6,18,5.2);
 // 副砲（前後の中心線と舷側）
 for(const z of[-37.5,50])gun(M,z,z<0?21:17.6,3,8,.26,3,8,2.8);M.pr(0,3.2,-41,-34,17,21,sp);M.pr(0,3.4,46,54,13.4,17.6,sp);
 // 前檣楼：段々に細くなる塔、測距儀、窓
 let y=17;for(const[w,z0,z1,h]of[[8.2,-32,-8,4.4],[6.8,-30,-10,4.2],[5.6,-28,-12.5,4.2],[4.8,-27,-14,3.8],[4.2,-26,-15,3.6],[3.6,-25,-16,3.2]]){M.pr(0,w,z0,z1,y,y+h,sp,.35,.6,.3);M.pr(0,w+.8,z0-.7,z1+.6,y+h,y+h+.35,sp);if(w<7)win(M,0,w-.3,z0+.45,z0+(z1-z0)*.5,y+h*.45,.9);y+=h+.35}
 M.cy([0,y,-20.5],[0,y+2.2,-20.5],2.2,2.2,sp,14);M.cy([0,y+1.5,-28.2],[0,y+1.5,-12.8],.85,.85,()=>[G3,.5,.2],10);M.dome(0,y+2.2,-20.5,2,sp);radar(M,-1.5,y+4.4,-20,3,2.2);M.cy([0,y+3,-18],[0,y+16,-17],.3,.1,()=>[G2,.5],6);M.pr(0,5,-17.7,-17.3,y+9,y+9.4,sp);
 // 煙突（後ろへ傾く）と後檣
 M.pr(0,6,0,17,17,22,sp,1,1,1);for(let i=0;i<7;i++){const t=i/6;M.pr(0,4.4-t*.3,3+t*4,13.5+t*3.4,22+t*12,24.1+t*12,sp,.1,-.55,.55)}M.pr(0,4.3,7.2,17.1,36.1,37.2,()=>['#15181a',.85]);for(const s of[1,-1])for(let i=0;i<3;i++)M.cy([s*4.6,20,5+i*3.6],[s*4.6,31,8+i*3.6],.3,.3,()=>['#6f787f',.5,.3],7);
 mast(M,0,17,41,27,3);M.pr(0,8,26.7,27.3,33,33.5,sp);M.pr(0,5.6,26.7,27.3,38,38.4,sp);M.pr(0,6.4,33,44,17,21.4,sp,.8,.6,.6);M.cy([0,21.4,38],[0,24,38],2,2,sp,12);M.cy([0,23.4,32],[0,23.4,44],.7,.7,sp,8);
 // 舷側に並ぶ高角砲と機銃
 for(const s of[1,-1])for(let i=0;i<6;i++){const z=-22+i*11.5;M.pr(s*12.6,2.2,z-2.4,z+2.4,13.4,15,sp,.2,.2,.2);M.dome(s*12.6,15,z,2.1,sp,.95);for(const k of[-.6,.6])M.cy([s*13.6,16,z+k],[s*18.4,18.4,z+k],.17,.12,()=>['#3a4248',.4,.5],6)}
 for(const s of[1,-1])for(let i=0;i<14;i++){const z=-48+i*8.3,x=s*(i%2?15.6:9.6),yy=i%2?13.4*(z>-46&&z<54?1:.72)+(z>-46&&z<54?0:2):17;M.cy([x,yy,z],[x,yy+1.1,z],1,1,sp,8);for(const k of[-.35,0,.35])M.cy([x+s*.3,yy+1.4,z+k],[x+s*2.6,yy+2.6,z+k],.09,.06,()=>['#23282c',.4,.6],5)}
 // 艦尾の射出機とクレーン、救命艇
 for(const s of[1,-1]){M.pr(s*8.4,1,98,116,10.4,11.6,()=>['#4a5258',.5,.3]);boat(M,s*15.4,13.6,62,10)}M.cy([0,9.8,126],[0,17,126],.6,.4,sp,8);M.cy([0,17,126],[-7,20,132],.35,.2,sp,6);
 rail(M,[[-8.6,-108],[-13.8,-84],[-18,-50],[-19.2,-10],[-19.2,40],[-17.2,80],[-12.8,112]],10.4);rail(M,[[8.6,-108],[13.8,-84],[18,-50],[19.2,-10],[19.2,40],[17.2,80],[12.8,112]],10.4);return M.geo()};
/* 喫水線の下：赤い艦底塗装、ビルジ、推進軸4本とスクリュー、舵。沈没で船体が持ち上がったときだけ描く */
mkKeel=()=>{const M=new Mod,S=[[-130,.5,-3],[-124,2,-8],[-108,6,-10.4],[-84,11.8,-11],[-50,17.8,-11.2],[-10,20,-11.2],[40,20,-11.2],[72,17.4,-10.8],[92,13,-8.6],[110,9.6,-5.6],[127,5.4,-2.6]],rd=(x,y,z)=>y>-1.9?['#17191b',.6,.05]:[H(Math.floor(z/8),Math.floor((y+Math.abs(x))/4))>.5?'#8c2a20':'#7c2a21',.72,.03],br=()=>['#a07a3a',.32,.85],st=()=>['#4a4f52',.5,.4];
 for(const s of[1,-1]){M.grid(S.map(([z,w,k])=>[[w,-.9],[w*1.01,k*.55],[w*.93,k*.82],[w*.7,k*.97],[0,k]].map(p=>[s*p[0],p[1],z])),rd,0,s>0?1:0);
  M.pr(s*18.6,.25,-40,46,-10.6,-9,rd);
  for(const[x,z,y]of[[4.2,110,-8.4],[10.6,98,-8.8]]){M.cy([s*x,y+1.8,z-26],[s*x,y,z],.42,.42,st,8);M.cy([s*x,y,z-.6],[s*x,y,z+1.6],.75,.35,br,10);
   for(let i=0;i<4;i++){const a=i/4*TAU+x,c=Math.cos(a),n=Math.sin(a),L=3,w=1.15;M.q([s*x+c*.5-n*.4,y+n*.5+c*.4,z-.3],[s*x+c*.5+n*.4,y+n*.5-c*.4,z+.5],[s*x+c*L+n*w,y+n*L-c*w,z+.9],[s*x+c*L-n*w,y+n*L+c*w,z-.5],br)}}}
 M.pr(0,.45,113,120,-10,-3.6,rd);return M.geo()};
mkTur=()=>{const M=new Mod;gun(M,0,0,3,20,.62,6.6,18,5.2);return M.geo()};
/* ---------- 空母（全長333m） ---------- */
const DY=19.4;// 甲板に並ぶ小さな機体
const mini=(M,x,z,a,fold=0)=>{const c=Math.cos(a),s=Math.sin(a),y=DY+1.4,T=(u,v,w)=>[x+u*c+w*s,y+v,z-u*s+w*c],p=()=>['#7a838a',.45,.15],q=(...v)=>{M.q(...v.map(k=>T(...k)),p);M.q(...v.reverse().map(k=>T(...k)),p)};M.cy(T(0,.3,-8.5),T(0,.5,-3.5),.15,.95,p,8,0);M.cy(T(0,.5,-3.5),T(0,.5,6),1.0,.9,p,8);M.cy(T(0,1.25,-4.4),T(0,1.35,-1.6),.35,.5,()=>['#141a20',.08,.8],6);for(const k of[1,-1]){const w=fold?2.7:5.8;q([k*.8,.6,-2.5],[k*w,.6,2],[k*w,.6,3.6],[k*.8,.6,4]);if(fold)q([k*2.7,.6,.5],[k*2.5,3.4,1.4],[k*2.5,3.4,3],[k*2.7,.6,3.6]);q([k*.7,.5,5],[k*2.9,.5,7.2],[k*2.9,.5,8.2],[k*.7,.5,7.6]);q([k*1,.9,3],[k*1.9,3.6,5.6],[k*1.9,3.6,6.9],[k*1,.9,6.4])}M.cy(T(0,-1.4,-4.6),T(0,.2,-4.6),.15,.15,()=>[DK,.5],5);for(const k of[1,-1])M.cy(T(k*1.3,-1.4,1.8),T(k*.9,.2,1.8),.18,.18,()=>[DK,.5],5)};
mkCV=function(){const M=new Mod;M.ship([[-166,.3,8,DY-.6],[-158,2,11,DY-.6],[-140,6,15,DY-.6],[-105,13.5,18.5,DY-.6],[-55,19,20.4,DY-.6],[0,20.4,20.6,DY-.6],[80,20.4,20.6,DY-.6],[130,17.5,20,DY-.6],[158,14,19,DY-.6],[163,13.6,18.6,DY-.6]],()=>['#23282c',.9]);
 // 飛行甲板：左舷へ張り出した斜め甲板。外周の多角形を帯で作る
 const pl=[[-168,-11,11],[-150,-13,15],[-118,-19,20],[-96,-24,22],[-62,-37,27],[-30,-39.5,36],[30,-39.5,39],[84,-37,39],[96,-30,37],[130,-27,33],[158,-25,24],[166,-23,20]],at=z=>{for(let i=1;i<pl.length;i++)if(z<=pl[i][0]){const a=pl[i-1],b=pl[i],t=(z-a[0])/(b[0]-a[0]);return[a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}return[pl[11][1],pl[11][2]]},C=F22.CG,Z=Array.from({length:112},(_,i)=>-168+i*334/111);
 const dp=(x,y,z)=>[H(Math.floor(z/8),Math.floor(x/6))>.5?'#30363a':'#2b3135',.86,.02];M.grid(Z.map(z=>{const[l,r]=at(z);return Array.from({length:15},(_,j)=>[l+(r-l)*j/14,DY,z+C])}),dp,0,1);
 for(const e of[0,1])M.grid(Z.map(z=>{const x=at(z)[e],k=e?1:-1;return[[x,DY,z+C],[x,DY-2.6,z+C],[Math.abs(x)>20?k*20.4+(x-k*20.4)*.45:x*.9,DY-6.6,z+C],[Math.abs(x)>20?k*20.3:x*.88,DY-9.5,z+C]]}),(x,y,z)=>y>DY-2.7?['#535c64',.55,.1]:[H(Math.floor(z/8),Math.floor(y/3))>.5?G2:'#434b52',.6,.1],0,e?0:1);M.q([-11,DY-6,-168],[11,DY-6,-168],[11,DY,-168],[-11,DY,-168],hull).q([20,DY-5,166],[-23,DY-5,166],[-23,DY,166],[20,DY,166],hull);
 // 甲板の線：着艦帯（斜め）、発艦用の射出機、縁の線、番号
 const ln=(a,b,w,c='#c4c8c2',h=.32)=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),nx=dz/l*w/2,nz=-dx/l*w/2;M.q([a[0]-nx,DY+h,a[1]-nz],[b[0]-nx,DY+h,b[1]-nz],[b[0]+nx,DY+h,b[1]+nz],[a[0]+nx,DY+h,a[1]+nz],()=>[c,.8]);M.q([a[0]+nx,DY+h,a[1]+nz],[b[0]+nx,DY+h,b[1]+nz],[b[0]-nx,DY+h,b[1]-nz],[a[0]-nx,DY+h,a[1]-nz],()=>[c,.8])},A=[-3,160],B=[-31,-42],off=(p,d)=>[p[0]+d,p[1]];
 ln(off(A,-13),off(B,-5),1.1);ln(off(A,13),off(B,18),1.1);for(let i=0;i<13;i++){const f=t=>[A[0]+(B[0]-A[0])*t+3*t,A[1]+(B[1]-A[1])*t];ln(f(i/13),f((i+.55)/13),.9,'#d9c35a')}for(let i=0;i<4;i++){const z=128-i*13,x=-3-28*(160-z)/202;ln([x-12,z],[x+12,z],.35,'#7d8488')}
 for(const x of[-5.4,8]){ln([x,-160],[x+1.2,-70],.8,'#8a9094');ln([x-2.6,-160],[x-1.4,-70],.4);ln([x+2.6,-160],[x+3.8,-70],.4);M.q([x-3.6,DY+3.8,-63],[x+6.4,DY+3.8,-63],[x+6.4,DY+.2,-67],[x-3.6,DY+.2,-67],()=>['#555d63',.6]).q([x+6.4,DY+3.8,-63],[x-3.6,DY+3.8,-63],[x-3.6,DY+.2,-62],[x+6.4,DY+.2,-62],()=>['#3a4147',.6])}
 for(const[z0,z1]of[[-24,-6],[52,70]])for(const s of[[27,z0,38.4,z0],[27,z1,38.4,z1],[27,z0,27,z1]])ln([s[0],s[1]],[s[2],s[3]],.5,'#d9c35a');
 for(const[a,b]of[[[-3,-146],[-3,-136]],[[2,-146],[2,-136]],[[2,-146],[6,-146]],[[6,-146],[6,-136]],[[2,-141],[6,-141]]])ln(a,b,1.1);
 // 右舷の艦橋（アイランド）
 M.pr(32,5.2,8,42,DY,DY+8,sp,.4,.6,.4);M.pr(32,4.9,9,40,DY+8,DY+13.5,sp,.3,.6,.5);win(M,32,4.5,9.5,30,DY+11,1.3);M.pr(32,4.4,10.5,32,DY+13.5,DY+18.4,sp,.4,.6,.5);win(M,32,3.9,11,26,DY+15.8,1.4);M.pr(32,5.6,10,28,DY+18.4,DY+18.9,sp);M.pr(32,3.2,13,28,DY+18.9,DY+23,sp,.5,.6,.6);
 for(const s of[1,-1])M.pr(32+s*4.7,.3,31.5,38,DY+8.6,DY+13,()=>['#3b434a',.35,.3],0,.8,.8);mast(M,32,DY+23,DY+42,20,2.2);for(const[y,w]of[[29,6],[34,4.6],[38,3]])M.pr(32,w,19.7,20.3,DY+y,DY+y+.45,sp);radar(M,30,DY+25,30,3.4,2.6);M.dome(32,DY+18.4,36.5,2.2,()=>['#a3a9ac',.45],1.2);M.dome(34.4,DY+23,26,1.2,()=>['#a3a9ac',.45]);M.pr(27.05,.1,16,24,DY+2.6,DY+6.6,()=>['#b9bdb8',.7]);
 for(const[x,z]of[[-34,-52],[31,-60],[-24,140],[26,128]])ciws(M,x,DY-3.4,z);for(const s of[1,-1])for(let i=0;i<9;i++)M.pr(s*21.6,1.6,-88+i*24,-82+i*24,DY-9.4,DY-7.4,()=>['#3a4147',.6]);
 for(const z of[-15,61]){M.pr(39.6,.4,z-9,z+9,DY-9,DY-1.4,()=>['#0c0f12',.9])}
 // 駐機：艦首右舷、艦橋の前後、艦尾
 for(let i=0;i<5;i++)mini(M,20.5-i*.6+(i>2?3:0),-112+i*15,-.95,1);for(let i=0;i<4;i++)mini(M,31,-47+i*9.5,-1.2,1);for(let i=0;i<5;i++)mini(M,28-i*1.6,78+i*13,-1.0,1);mini(M,-5.4+1,-84,0);mini(M,9.6,-78,0);
 for(let i=0;i<6;i++)M.pr(24.5,1,2+i*7,5+i*7,DY,DY+1.5,()=>[['#8a7a2c','#7e878d'][i%2],.6]);return M.geo()};
/* ---------- 戦闘ヘリ（縦列複座、短翼に兵装） ---------- */
mkHeli=function(){const M=new Mod,p=(x,y,z,n)=>{const k=Math.sin(x*1.7+z*.8)+Math.sin(z*1.3-y*1.6);return n[1]<-.5?['#3a4038',.6]:[k>.4?'#2c352c':'#414a3c',.6,.05]},D=()=>['#14171a',.6,.2];
 M.pod([[0,0,-.35,.12,.12,.12,2],[.5,0,-.35,.52,.45,.5,2.4],[1.5,0,-.2,.72,.75,.85,2.6],[3.2,0,.05,.80,1.0,1.1,2.8],[5.4,0,.2,.86,1.15,1.2,2.8],[7.2,0,.35,.8,1.0,1.15,2.6],[8.6,0,.5,.52,.62,.75,2.2],[11,0,.7,.32,.36,.42,2],[14.6,0,.95,.2,.24,.26,2],[15.6,0,1.05,.08,.1,.1,2]],6,34,p);
 M.glassy([[1.3,0,.3,.02,.02,.05,2.4],[1.8,0,.35,.46,.42,.05,2.6],[2.7,0,.45,.60,.78,.05,3,1],[3.3,0,.6,.62,.80,.05,3,1],[4.2,0,.72,.60,1.02,.05,3,1],[5.0,0,.8,.46,.62,.05,2.6]],'#10181c');
 M.pod([[.25,0,-.95,.05,.05,.05,2],[.5,0,-.95,.34,.3,.3,2.4],[1.0,0,-.95,.3,.28,.28,2.4],[1.2,0,-.9,.05,.05,.05,2]],4,16,(x,y,z)=>z<.55?['#5a1c10',.05,.9]:D());M.pod([[1.4,0,-1.45,.04,.04,.04,2],[2.9,0,-1.4,.05,.05,.05,2],[3.1,0,-1.35,.24,.2,.3,3],[4.1,0,-1.3,.2,.2,.25,3]],3,12,D);
 for(const s of[1,-1]){M.pod([[5.0,s*1.05,.85,.2,.2,.2,2.6],[5.3,s*1.05,.85,.42,.42,.42,2.8],[7,s*1.02,.85,.44,.42,.42,2.8],[8.2,s*1.0,.9,.28,.28,.28,2]],5,22,(x,y,z)=>z<5.25||z>8?['#120f0d',.8]:p(x,y,z,[0,1,0]))}
 M.foil([.7,-.05,4.9,1.4],[2.75,-.22,5.0,1.1],.13,0,1,p,1,6);M.foil([.2,.8,12.9,1.1],[1.7,.8,13.4,.7],.12,0,1,p,1,5);M.foil([0,.8,13.6,2],[.01,3.0,15.2,1],.14,0,1,p,0,8);
 for(const[x,r]of[[1.55,.28],[2.45,.24]]){M.pod([[4.35,x,-.62,.05,.05,.05,2],[4.5,x,-.62,r,r,r,2],[6.4,x,-.62,r,r,r,2],[6.5,x,-.62,.1,.1,.1,2]],3,16,(a,b,z)=>z<4.5?D():['#4a5046',.6],1)}M.missile(2.85,-.2,5.4-F22.CG,.55);
 for(const s of[1,-1]){M.cy([s*.7,-.9,3.2-F22.CG],[s*1.15,-1.75,3.7-F22.CG],.09,.07,D,6);M.cy([s*1.0,-1.8,3.75-F22.CG],[s*1.3,-1.8,3.75-F22.CG],.32,.32,D,12)}
 M.cy([0,1.2,5.6-F22.CG],[0,2.35,5.6-F22.CG],.32,.16,D,10);M.cy([0,2.35,5.6-F22.CG],[0,2.75,5.6-F22.CG],.42,.42,D,12);const g=M.geo(1.75);return g};
const HK=1.75;mkRotor=function(){const M=new Mod,D=()=>['#17191b',.7,.1];for(let i=0;i<5;i++){const a=i/5*Math.PI*2,c=Math.cos(a),s=Math.sin(a),T=(r,w,y)=>[c*r-s*w,y,s*r+c*w];for(const f of[0,1]){const v=[T(.4,-.24,0),T(7.2,-.24,.16),T(7.2,.24,.10),T(.4,.24,-.03)];M.q(...(f?v.reverse():v),()=>['#1d2022',.7])}}M.cy([0,-.15,0],[0,.2,0],.35,.3,D,10);return M.geo(HK)};
mkTRotor=function(){const M=new Mod;for(let i=0;i<4;i++){const a=i/4*Math.PI*2,c=Math.cos(a),s=Math.sin(a),T=(r,w)=>[0,c*r-s*w,s*r+c*w];for(const f of[0,1]){const v=[T(.1,-.11),T(1.35,-.11),T(1.35,.11),T(.1,.11)];M.q(...(f?v.reverse():v),()=>['#1d2022',.7])}}return M.geo(HK)};
HELI={r:[0,2.8*HK,(5.6-F22.CG)*HK],t:[.3*HK,2.4*HK,(15.3-F22.CG)*HK]};
/* ---------- 艦載戦闘機（双発・双尾翼、ロービジの灰色） ---------- */
mkNavy=function(){const M=new Mod,p=(x,y,z,n)=>{const a=Math.abs(x);if(z<1.4)return['#4a5258',.45,.05];if(a>5.6&&a<5.95)return['#8a3a22',.4];if(n[1]<-.35)return['#79828a',.5,.1];return[Math.sin(x*1.1+z*.5)+Math.sin(z*.7-a)>.3?'#565f68':'#6a737b',.42,.15]},DKK=()=>['#090a0c',.9];
 M.hull([[.02,-.02,-.04,.012,-.03,1.8,1.8],[.5,.14,-.2,.2,-.03,1.8,1.9],[1.6,.36,-.46,.46,-.02,1.85,2],[3,.52,-.64,.68,0,1.9,2.1],[4.8,.6,-.72,.82,.05,2,2.3],[6.4,.66,-.72,1.15,.12,2,2.6],[8.4,.66,-.70,1.75,.14,1.9,3],[11,.6,-.62,1.85,.12,1.9,3],[14,.48,-.5,1.7,.08,2,2.8],[16,.32,-.34,1.3,.04,2.2,2.4],[16.8,.2,-.2,.9,0,2.2,2.2]],6,46,p);
 M.glassy([[2.7,0,.42,.02,.02,.05,2],[3.1,0,.46,.3,.3,.05,2],[3.9,0,.52,.44,.58,.05,2,1],[5.2,0,.56,.46,.62,.05,2],[6.6,0,.56,.34,.42,.05,2]]);M.pod([[6,0,.5,.34,.42,.2,2.2],[8,0,.5,.46,.46,.2,2],[12,0,.4,.4,.34,.2,2],[16,0,.2,.2,.14,.1,2]],5,26,p);
 M.pod([[6.6,1.32,-.42,.42,.44,.44,3.4],[6.8,1.32,-.42,.47,.49,.49,3.4],[9,1.28,-.32,.56,.54,.56,3],[13,1.12,-.12,.6,.58,.58,2.4],[15.8,.98,-.04,.56,.56,.56,2]],6,34,p,1,(x,y)=>(-y)*.3+(x-1.3)*.4);M.pod([[6.6,1.32,-.42,.42,.44,.44,3.4],[6.7,1.32,-.42,.38,.4,.4,3.4],[8,1.3,-.4,.34,.36,.36,3]],3,24,DKK,1,(x,y)=>(-y)*.3+(x-1.3)*.4,1);M.pod([[7.8,1.3,-.4,.42,.42,.42,3],[7.82,1.3,-.4,.01,.01,.01,3]],1,14,DKK,1);
 M.foil([.7,.16,4.6,6],[1.9,.14,7.6,4.2],.03,0,1,p,1,8);M.foil([1.6,.12,8.0,5.0],[6.5,-.04,11.2,2.0],.045,0,1,p,1,18);M.foil([1.4,.0,15,2.7],[3.9,-.05,17.0,1.4],.045,0,1,p,1,10);M.foil([1.35,.4,12.4,3],[2.3,3.3,14.9,1.5],.05,0,1,p,1,14);
 M.noz(.98,-.04,15.8,.55,1.2,1);M.missile(6.62,.0,1.2,.75);M.missile(3.4,-.5,2,1);M.missile(4.7,-.45,2.8,.8);M.pod([[7.4,0,-.95,.04,.04,.04,2],[8.2,0,-.98,.3,.3,.3,2],[11,0,-.96,.32,.32,.32,2],[12.6,0,-.85,.05,.05,.05,2]],4,18,p);return M.geo(2.1)};}

/* ---------- ステージ4の進行：船の動き、発艦、航跡、水柱 ---------- */
const SEA=3,HV={cv:null,rs:null},isSea=()=>G.stage===SEA,rnd=(a,b)=>a+Math.random()*(b-a);
// 敵空母。1〜3波では沖合に見えていて艦載機を送り出し、最後の波で標的になる
function cvShow(on){if(HV.cv){X.s.remove(HV.cv.m);HV.cv=null}if(!on)return;const m=new THREE.Mesh(GEO.cv,X.jetMat({uPan:8}));m.frustumCulled=false;X.s.add(m);HV.cv={ty:'cv',m,u0:.42,u:.42,s:1,p:0,ph:1,x:0,y:0,z:-3000,sc:1,sink:0};placeSea(HV.cv,.01)}
const YAW={dd:.42,bb:.38,cv:.62};
function placeSea(e,d){const c=X.cam,T=TY[e.ty],D=T.d0*Math.pow(T.d1/T.d0,Math.min(e.p,1)),k=ss(0,.3,e.p),th=Math.tan(29*Math.PI/180)*Math.min(c.aspect,1.75)*(c.aspect<1?1.25:1),u=lerp(e.u0,e.u,k)+Math.sin(G.t*.13+e.ph)*.02;
 let z=-D,y=Math.sin(G.t*.8+e.ph)*T.hv-.4,x=u*D*th*.82,rz=Math.sin(G.t*.55+e.ph)*.016,rx=Math.sin(G.t*.7+e.ph*2)*.008;
 if(e.wr){const s=e.sink;z+=Math.min(s,16)*17;rz*=1-ss(0,2,s);rx*=1-ss(0,2,s)}else if(e.sink){const s=e.sink;y-=s*s*T.dn;rz+=e.s*Math.min(.62,s*s*.030);rx-=Math.min(.30,s*s*.017);z+=s*60}
 e.x=x;e.y=y+T.ey;e.z=z;e.D=Math.max(1,-z);e.sc=T.sc;e.m.position.set(x,y,z);e.m.scale.set(e.s*T.sc,T.sc,T.sc);e.m.rotation.set(rx,e.s*(Math.PI/2+YAW[e.ty])+Math.atan2(x,-z)*-.5,rz,'YXZ')}
// 甲板の発艦位置（艦首の射出機）と、艦首の先を世界座標で返す
const deckP=(c,z,y=22)=>{c.m.updateMatrixWorld();return V3(1.5,y,z).applyMatrix4(c.m.matrixWorld)};
const carrier=()=>HV.cv||G.en.find(e=>e.ty==='cv'&&!e.doom);
// 発艦：射出機で加速し、艦首で少し沈んでから上昇して、いつもの接近コースに合流する
function takeoff(e,d){const c=e.from;if(!c||c.dead||(c.sink&&e.lt<1))return(e.lt=9),0;e.lt+=d;const heli=e.ty==='heli',T0=heli?1.5:1.15,T1=T0+(heli?2.6:2.0);if(e.lt>=T1)return 0;
 const a=deckP(c,heli?30:-70,heli?21:23),b=deckP(c,heli?30:-172,heli?52:23),k=1-ss(T0,T1,e.lt),q=Math.min(1,e.lt/T0),P=heli?a.lerp(b,ss(0,1,q)):a.lerp(b,q*q);if(!heli&&e.lt>T0){const s=e.lt-T0;P.y+=-9*s+15*s*s}
 const x=lerp(e.x,P.x,k),y=lerp(e.y,P.y,k),z=lerp(e.z,P.z,k),w=e.m.rotation.y;e.x=x;e.y=y;e.z=z;e.D=Math.max(1,-z);e.m.position.set(x,y,z);
 const h=c.m.rotation.y,dh=Math.atan2(Math.sin(h-w),Math.cos(h-w));e.m.rotation.y=w+dh*k;e.m.rotation.z*=1-k;if(!heli)e.m.rotation.x+=k*(e.lt>T0?.22:.02);
 if(!heli&&e.lt<T0&&R()<d*60)PX.add({x,y:y-1,z,vx:rnd(-5,5),vy:rnd(1,5),vz:0,w:0,s:3,s2:15,l:rnd(.5,1),c:[.9,.92,.95],a:.55,vr:rnd(-1,1)});return k}
// 水柱
function splash(x,z,s,w=1){for(let i=0;i<9;i++)PX.add({x:x+rnd(-.25,.25)*s,y:1,z:z+rnd(-.2,.2)*s,vx:rnd(-.35,.35)*s,vy:rnd(.9,2.6)*s,vz:rnd(-.3,.3)*s,g:s*2.0,dr:.6,w,s:s*rnd(.14,.24),s2:s*rnd(.45,.8),l:rnd(.9,1.6),c:[.95,.98,1],a:.85,vr:rnd(-1,1)});PX.add({x,y:.8,z,vx:0,vy:0,vz:0,w,s:s*.4,s2:s*2,l:1.1,c:[.8,.86,.9],a:.6,vr:.2})}
// 主砲・艦砲の一斉射：砲口の炎と煙。弾は水柱になって自機のまわりへ落ちる
function salvo(e){const n=e.ty==='bb'?3:1;e.m.updateMatrixWorld();for(let i=0;i<n;i++)G.q.push({t:G.t+i*.16,f(){if(e.dead||e.sink)return;const p=V3(-24*(e.ty==='bb'?1:.5),e.ty==='bb'?19:12.6,e.ty==='bb'?[-78,-54,70][i]:-51).applyMatrix4(e.m.matrixWorld),k=e.ty==='bb'?1:.5;boom(p.x,p.y,p.z,20*k,0,{lite:1,q:1,rip:0,w:0});for(let j=0;j<5;j++)PX.add({x:p.x,y:p.y,z:p.z,vx:rnd(-14,14),vy:rnd(2,12),vz:rnd(20,60)*k,dr:1.4,w:.02,s:12*k,s2:44*k,l:rnd(1.2,2),h:j<2?.9:0,c:[.45,.43,.40],a:.8,vr:rnd(-.5,.5)});A.naval(clamp(1.1-e.D/3600,.25,.9)*(k<1?.6:1),e.x/900);shake(.10*k)}});
 for(let i=0;i<n*2;i++)G.q.push({t:G.t+1.1+i*.13+rnd(0,.1),f(){splash(G.p.x+rnd(-70,70)+(i%2?34:-34),rnd(-260,-110),rnd(11,17))}})}
// 毎フレーム：対空砲火、煙、沈没、ローター、自機が巻き上げるしぶき、海面へ渡す航跡
const V40=()=>X.u.uVs.value,V41=()=>X.u.uVd.value;
function seaStep(rd,d,sp){const vs=[];let hd=1e9;if(HV.cv){placeSea(HV.cv,d);vs.push(HV.cv)}
 for(const e of G.en){const T=TY[e.ty];if(e.ty==='heli'){e.rot[0].rotation.y+=rd*31;e.rot[1].rotation.x+=rd*44;hd=Math.min(hd,e.D);if(e.y<60&&e.D<900&&R()<d*26){const a=R(TAU),r=rnd(14,26);PX.add({x:e.x+Math.cos(a)*r,y:.8,z:e.z+Math.sin(a)*r,vx:Math.cos(a)*22,vy:rnd(1,5),vz:Math.sin(a)*22,w:.1,s:3,s2:12,l:.9,c:[.85,.9,.95],a:.42,vr:1})}}
  if(!T.sea)continue;vs.push(e);
  if(e.sink){e.sink+=d;if(e.wr)wreckStep(e,d);else{e.m.material.uniforms.uBrn.value=Math.min(.9,e.sink*.4);if(e.sink>5.2)e.dead=true}continue}
  // 損傷の煙と炎
  if(e.hp<e.mx)e.m.material.uniforms.uBrn.value=.42*(1-e.hp/e.mx)+.08;
  if(e.hp<e.mx&&R()<d*20){const p=V3(rnd(-5,5),18,(e.ty==='cv'?[-60,60,-110,110]:[30,-50])[R(e.mx-e.hp)|0]||0).applyMatrix4(e.m.matrixWorld);PX.add({x:p.x,y:p.y,z:p.z,vx:rnd(-6,6),vy:rnd(14,30),vz:10,w:0,s:9,s2:52,l:rnd(1.6,2.6),h:.9,c:[.13,.12,.12],a:.88,vr:rnd(-.5,.5)})}
  // 対空機銃の曳光弾と高角砲の炸裂（演出。当たらない）
  if(!e.doom&&!G.demo&&e.p>.10&&(e.aa=(e.aa??rnd(.4,1.6))-d)<=0){e.aa=rnd(.8,2.0)*(e.ty==='dd'?1.3:1);const p=V3(-12,17,rnd(-.3,.3)*T.len).applyMatrix4(e.m.matrixWorld),q=[G.p.x+rnd(-26,26),G.p.y+rnd(6,34),20],tt=e.D/900+.35;for(let i=0;i<(X.q>1?5:8);i++)G.q.push({t:G.t+i*.055,f(){if(!e.sink)PX.add({x:p.x,y:p.y,z:p.z,vx:(q[0]-p.x)/tt,vy:(q[1]-p.y)/tt,vz:(q[2]-p.z)/tt,w:0,s:.30,s2:.12,l:tt,c:[9,3.4,.9],k:4,st:.022})}});
   if(e.ty!=='dd')for(let i=0;i<2;i++)G.q.push({t:G.t+rnd(.5,1.1),f(){const x=rnd(-90,90),y=G.p.y+rnd(8,60),z=rnd(-420,-190);PX.add({x,y,z,vx:0,vy:0,vz:0,w:.35,s:9,s2:4,l:.09,c:[7,3.4,1.2],k:1});for(let j=0;j<3;j++)PX.add({x:x+rnd(-3,3),y:y+rnd(-3,3),z,vx:rnd(-4,4),vy:rnd(-3,4),vz:0,w:.35,wa:.3,s:4,s2:rnd(12,18),l:rnd(1,1.8),c:[.10,.10,.105],a:.9,vr:rnd(-.5,.5)})}})}
 }
 // 低空飛行のしぶき：機体の後流が海面をたたく
 if(PL.visible&&!G.demo&&R()<d*60)for(const s of[1,-1])PX.add({x:G.p.x+s*rnd(2,8),y:.6,z:rnd(-90,-50),vx:s*rnd(4,16),vy:rnd(5,15),vz:0,g:14,w:1,s:rnd(.10,.22),s2:.05,l:.5,c:[.55,.6,.66],k:4,st:.035});
 A.rotor(G.demo||G.state!=='play'?0:clamp(1-(hd-150)/1000,0,1)*.62);
 vs.sort((a,b)=>b.z-a.z);const n=X.u.uVn.value=Math.min(5,vs.length);for(let i=0;i<n;i++){const e=vs[i],T=TY[e.ty],h=e.m.rotation.y;V40()[i].set(e.x,e.z,Math.sin(h),Math.cos(h));V41()[i].set(T.len/2*T.sc,T.bm/2*T.sc,T.dk*T.sc,e.wr?1+Math.min(.999,e.sink/e.wr.S):e.sink?Math.max(0,1-e.sink*.3):1)}}
/* 沈没：誘爆→弾薬庫の大爆発→船体が折れる→折れ口から浸水し、艦首と艦尾が持ち上がって海中へ滑り落ちる
   cut折れる位置 T0折れる時刻 S海面の泡が消えるまで ts動きの速さ k沈む深さの倍率 fire火点[x,y,z] part:[残る側,支点z,起き上がる角,横倒しの角,沈み始め,z範囲] */
const WR={bb:{cut:-41,T0:2.3,S:20,ts:1,k:1,mag:[0,15,-70],fire:[[0,13,-36,1],[3,24,-16,1],[-4,17,12,1],[5,15,38,1],[0,14,66,1],[0,12,-47,0],[2,12,-78,0]],part:[[1,18,-.46,.52,4.6,-41,131],[-1,-74,.98,.42,2.4,-131,-41]]},
 dd:{cut:6,T0:1.3,S:15,ts:1.35,k:.62,mag:[0,9,4],fire:[[0,10,14,1],[2,14,30,1],[0,12,48,1],[0,11,-4,0],[-3,18,-18,0],[0,11,-50,0]],part:[[1,44,-.92,.36,2.6,6,77],[-1,-38,.66,.62,3.4,-78,6]]}};
function sinkShip(e){e.sink=.001;e.doom=true;e.inc=0;const W=WR[e.ty],T=TY[e.ty],old=e.m,g=new THREE.Group,bb=e.ty==='bb',w=e.wr={...W,br:0,acc:{},side:R()<.5?-1:1};
 // 1隻を「残る側」の違う2つの船体に置き換える（折れるまでは同じ姿勢なので、つながって見える）
 w.m=W.part.map(p=>{const m=new THREE.Mesh(GEO[e.ty],X.jetMat({uPan:bb?7:6,uCut:V3(W.cut,p[0],0),uBrn:.1}));m.material.side=THREE.DoubleSide;m.frustumCulled=false;if(bb){const q=new THREE.Mesh(GEO.keel,m.material);q.frustumCulled=false;m.add(q)}g.add(m);return m});g.material=w.m[0].material;g.position.copy(old.position);g.rotation.copy(old.rotation);g.scale.copy(old.scale);X.s.remove(old);X.s.add(g);e.m=g;g.updateMatrixWorld(true);
 const at=(x,y,z)=>V3(x,y,z).applyMatrix4(e.m.matrixWorld),n=bb?8:4;A.groan(.5,clamp(e.x/900,-1,1));
 for(let i=0;i<n;i++)G.q.push({t:G.t+.05+i*W.T0/(n+1.5),f(){if(e.out)return;const p=at(rnd(-6,6),rnd(9,22),lerp(T.len*.38,W.mag[2],i/(n-1))+rnd(-8,8));boom(p.x,Math.max(6,p.y),p.z,rnd(20,36)*(bb?1.2:1),i%3?0:tier(),{q:i%2,w:.02,rip:i%3?0:undefined});shake(.14)}});
 // 弾薬庫の誘爆：火柱、海面を走る衝撃波、立ち上がる黒煙の柱
 G.q.push({t:G.t+W.T0,f(){if(e.out)return;w.br=1;const p=at(...W.mag),k=bb?1:.55;G.lf=-9;flash(bb?.34:.18);boom(p.x,p.y+18*k,p.z,118*k,0,{w:.01});boom(p.x+rnd(-20,20),p.y+70*k,p.z,70*k,0,{q:1,w:.01,rip:0});shake(bb?1:.5);A.groan(1,clamp(e.x/900,-1,1));
  for(let i=0;i<34;i++){const a=i/34*TAU,v=rnd(95,150)*k;PX.add({x:p.x,y:2.5,z:p.z,vx:Math.cos(a)*v,vy:rnd(1,6),vz:Math.sin(a)*v,dr:1.5,w:0,s:9*k,s2:46*k,l:rnd(1.1,1.8),c:[.85,.88,.9],a:.55,vr:rnd(-1,1)})}
  for(let i=0;i<26;i++)PX.add({x:p.x,y:p.y,z:p.z,vx:rnd(-70,70)*k,vy:rnd(50,150)*k,vz:rnd(-70,70)*k,g:34,dr:.12,w:0,s:rnd(1.2,3),s2:.4,l:rnd(2,4),c:[9,3.6,.9],k:4,st:.05});
  if(bb){for(const m of w.m)m.material.uniforms.uCut.value.z=1;const m=new THREE.Mesh(GEO.tur,X.jetMat({uPan:7,uBrn:.8}));m.frustumCulled=false;m.position.copy(at(0,14,-78));m.quaternion.setFromRotationMatrix(e.m.matrixWorld);m.scale.setScalar(T.sc);X.s.add(m);e.tur={m,v:V3(rnd(-34,34),rnd(74,88),rnd(4,26)),r:V3(rnd(-1.6,1.6),rnd(-.8,.8),rnd(1.2,2.2)*(R()<.5?-1:1))}}}})}
// 一定の割合で粒子を出す（フレームの長さに左右されない）
const emit=(w,k,rate,d,f)=>{let a=(w.acc[k]||0)+rate*d*(X.q>1?.5:1);while(a>=1){a--;f()}w.acc[k]=a};
function wreckStep(e,d){const w=e.wr,T=TY[e.ty],s=e.sink,bb=e.ty==='bb',k=bb?1:.62,u=Math.max(0,s-w.T0)*w.ts,P=V3(),wp=(m,x,y,z)=>P.set(x,y,z).applyMatrix4(m.matrixWorld);
 // 姿勢：折れる前は少しずつ傾いて沈み込む。折れた後は支点まわりに起き上がり、加速しながら滑り落ちる
 w.part.forEach((p,i)=>{const m=w.m[i],[,pz,pit,rol,t1]=p,u2=Math.max(0,u-t1),rl=w.side*(.11*ss(0,w.T0,s)+rol*ss(.3,8,u)),pi=pit*(.10*ss(0,1.6,u)+.90*ss(1,t1+4.2,u)),sg=Math.sin(u*2.1+i)*.006*ss(0,1,u);m.rotation.set(pi+sg,0,rl,'XZY');P.set(0,2,pz).applyEuler(m.rotation);const dy=-2.2*ss(0,w.T0,s)-(5*ss(0,3,u)+(i?2.7:2.9)*Math.pow(u2,1.65))*w.k;m.position.set(-P.x,2-P.y+dy,pz-P.z-p[0]*-2.5*ss(0,3,u));m.visible=dy>-150*w.k;m.material.uniforms.uBrn.value=Math.min(1,.12+s*.22+w.br*.25)});
 e.m.updateMatrixWorld(true);
 // 火点：炎と、風に流される黒煙。海面に触れた所は湯気に変わる
 const live=w.fire.filter(f=>f[2]>-99).map(f=>{const q=wp(w.m[f[3]?0:1],f[0],f[1],f[2]);return[q.x,q.y,q.z]}),dry=live.filter(q=>q[1]>5),wet=live.filter(q=>q[1]<=5&&q[1]>-9);
 if(dry.length){const pk=()=>dry[Math.random()*dry.length|0],on=ss(0,1.5,s);emit(w,'f',(8+dry.length*5)*on,d,()=>{const q=pk();PX.add({x:q[0]+rnd(-6,6)*k,y:q[1],z:q[2]+rnd(-6,6)*k,vx:rnd(-3,7),vy:rnd(12,26)*k,vz:rnd(0,8),w:0,s:rnd(6,10)*k,s2:rnd(13,21)*k,l:rnd(.45,.9),h:1.3,c:[.10,.09,.08],a:.95,vr:rnd(-1.2,1.2)})});
  emit(w,'s',(5+dry.length*2.2)*on,d,()=>{const q=pk();PX.add({x:q[0]+rnd(-5,5),y:q[1]+8*k,z:q[2],vx:rnd(6,16),vy:rnd(20,36)*k,vz:rnd(2,12),dr:.18,w:0,s:rnd(13,19)*k,s2:rnd(72,112)*k,l:rnd(5,7.6),h:R()<.3?.5:0,c:[.027,.029,.033],a:.93,vr:rnd(-.35,.35)})});
  emit(w,'l',3,d,()=>{const q=pk();LT.add(q[0],q[1]+6,q[2],46*k,[2.6*rnd(.6,1),1.0*rnd(.6,1),.25],.45)})}
 emit(w,'w',wet.length*9,d,()=>{const q=wet[Math.random()*wet.length|0];PX.add({x:q[0]+rnd(-9,9),y:2,z:q[2]+rnd(-9,9),vx:rnd(0,12),vy:rnd(18,38)*k,vz:rnd(0,8),dr:.4,w:0,s:14*k,s2:rnd(56,84)*k,l:rnd(2.2,3.6),c:[.40,.41,.42],a:.34,vr:rnd(-.6,.6)})});
 // 弾薬庫から噴き上がる煙の柱（根元は火、上はきのこ状に広がる）
 if(w.br&&u<3.4){const f=1-u/3.4;P.set(...w.mag).applyMatrix4(w.m[1].matrixWorld);const x=P.x,z=P.z,y=Math.max(4,P.y);emit(w,'c',26*f+4,d,()=>PX.add({x:x+rnd(-14,14)*k,y,z:z+rnd(-10,10)*k,vx:rnd(-9,18)*k,vy:rnd(55,118)*k*(.45+.55*f),vz:rnd(-6,10),dr:.42,w:0,s:rnd(20,30)*k,s2:rnd(105,165)*k,l:rnd(7,11),c:[.029,.030,.033],a:.95,vr:rnd(-.3,.3)}));emit(w,'h',30*f*f,d,()=>PX.add({x:x+rnd(-10,10)*k,y,z:z+rnd(-8,8)*k,vx:rnd(-12,14)*k,vy:rnd(50,95)*k,vz:0,dr:.8,w:0,s:rnd(14,22)*k,s2:rnd(40,64)*k,l:rnd(.9,1.6),h:1.4,c:[.09,.08,.07],a:.95,vr:rnd(-1,1)}));
  emit(w,'d',7*f+1,d,()=>splash(x+rnd(-190,190)*k,z+rnd(-120,120)*k,rnd(4,11)*k,0))}
 // 喫水線の泡立ちと、持ち上がった船体から流れ落ちる海水
 w.part.forEach((p,i)=>{const m=w.m[i];if(!m.visible)return;emit(w,'b'+i,(14+44*ss(0,3,u))*(w.br?1:.4),d,()=>{const z=rnd(p[5],p[6]),h=rnd(-4,16),q=wp(m,rnd(-1,1)*T.bm*.5,h,z);if(Math.abs(q.y)<9)PX.add({x:q.x+rnd(-5,5),y:1.2,z:q.z+rnd(-3,9),vx:rnd(-7,7),vy:rnd(2,13)*k,vz:rnd(-2,8),g:9,w:0,s:rnd(3,6)*k,s2:rnd(13,24)*k,l:rnd(.7,1.3),c:[.62,.66,.69],a:.30,vr:rnd(-1,1)})});
  if(u>1)emit(w,'r'+i,60,d,()=>{const z=lerp(p[5],p[6],R()),q=wp(m,rnd(-1,1)*T.bm*.48,rnd(-1,3),z);if(q.y>7)PX.add({x:q.x,y:q.y,z:q.z,vx:rnd(-2,2),vy:-2,vz:rnd(0,3),g:20,w:0,s:rnd(.18,.34),s2:.1,l:Math.min(1.6,Math.sqrt(q.y/10)),c:[.42,.46,.50],k:4,st:.07})});
  // 先端が没する瞬間の水柱
  const tip=wp(m,0,6,i?p[5]:p[6]);if(u>2&&tip.y<0&&!w['t'+i]){w['t'+i]=1;for(let j=0;j<4;j++)G.q.push({t:G.t+j*.22,f(){splash(tip.x+rnd(-16,16),tip.z+rnd(-10,10),rnd(20,32)*k,0)}});A.naval(.35,clamp(e.x/900,-1,1))}});
 // 流れ出た重油が海面で燃え、船が消えたあとも黒煙を上げ続ける
 if(u>3){const f=ss(3,6,u)*(1-ss(w.S*.66,w.S*.94,s)),pt=()=>{const i=Math.random()*5|0;return[e.x+[-92,-48,6,57,101][i]*k+rnd(-13,13)*k,e.z+[8,-16,14,-9,11][i]*k+rnd(-5,5)*k]};
  emit(w,'o',34*f,d,()=>{const q=pt();PX.add({x:q[0],y:1.5,z:q[1],vx:rnd(-2,6),vy:rnd(6,15)*k,vz:rnd(0,8),w:0,s:rnd(3,6)*k,s2:rnd(8,14)*k,l:rnd(.4,.8),h:1.3,c:[.10,.09,.08],a:.95,vr:rnd(-1.4,1.4)})});
  emit(w,'p',8*f,d,()=>{const q=pt();PX.add({x:q[0],y:9*k,z:q[1],vx:rnd(6,15),vy:rnd(16,28)*k,vz:rnd(3,12),dr:.16,w:0,s:rnd(8,13)*k,s2:rnd(52,86)*k,l:rnd(4.5,7),c:[.027,.029,.033],a:.85,vr:rnd(-.35,.35)})})}
 // 沈んだあとも空気が噴き出す
 if(u>8&&s<w.S*.86)emit(w,'a',2.4,d,()=>splash(e.x+rnd(-70,70)*k,e.z+rnd(-24,24),rnd(6,15)*k,0));
 // 吹き飛んだ主砲塔
 const t=e.tur;if(t){t.v.y-=26*d;t.m.position.addScaledVector(t.v,d);t.m.rotation.x+=t.r.x*d;t.m.rotation.y+=t.r.y*d;t.m.rotation.z+=t.r.z*d;const q=t.m.position;emit(w,'t',26,d,()=>PX.add({x:q.x,y:q.y,z:q.z,vx:rnd(-3,3),vy:rnd(-2,5),vz:0,w:0,s:7,s2:rnd(20,30),l:rnd(1.1,2),h:R()<.5?1.1:0,c:[.07,.065,.06],a:.85,vr:rnd(-1,1)}));if(q.y<-6){splash(q.x,q.z,34,0);splash(q.x,q.z,24,0);X.s.remove(t.m);e.tur=null}}
 if(s>w.S)e.dead=true}
// 出現する敵の種類：波が進むほど船と大型艦が増える
function seaPick(w,es){const n=k=>G.en.filter(e=>e.ty===k&&!e.doom).length,c=!!carrier(),r=Math.random();if(es)return r<.42?'heli':'navy';const sea=n('dd')+n('bb');if(G.sN===0)return'dd';if(w>=1&&!n('bb')&&!G.bbN){G.bbN=1;return'bb'}if(w===2&&!n('bb')&&G.bbN===1&&G.left<=4){G.bbN=2;return'bb'}if(sea<(w?2:1)&&r<.34)return'dd';return r<.62?'heli':'navy'}
// 要塞戦の文章（空母用）
const JC='敵空母を捕捉した:てきくうぼをほそくした 飛行甲板を撃ち抜け:ひこうかんぱんをうちぬけ 艦載機を発艦させるな:かんさいきをはっかんさせるな 海面すれすれを飛べ:かいめんすれすれをとべ 対空砲火をくぐり抜けろ:たいくうほうかをくぐりぬけろ 波を切って突き進め:なみをきってつきすすめ 護衛艦を振り切れ:ごえいかんをふりきれ 艦橋に狙いを定めろ:かんきょうにねらいをさだめろ 荒れる海が味方になる:あれるうみがみかたになる 空母の懐に飛び込め:くうぼのふところにとびこめ 弾幕の隙間を抜けろ:だんまくのすきまをぬけろ 潮風を切り裂いて進む:しおかぜをきりさいてすすむ 主砲の射線から外れろ:しゅほうのしゃせんからはずれろ 射出機を破壊しろ:しゃしゅつきをはかいしろ 格納庫に火が回った:かくのうこにひがまわった 水平線の向こうへ帰ろう:すいへいせんのむこうへかえろう 艦隊の陣形が崩れた:かんたいのじんけいがくずれた 敵の旗艦はすぐそこだ:てきのきかんはすぐそこだ 高度を上げるな見つかる:こうどをあげるなみつかる 夜明けまでに終わらせる:よあけまでにおわらせる 海の底へ沈んでもらう:うみのそこへしずんでもらう 船体が大きく傾いた:せんたいがおおきくかたむいた 魚雷のように突っ込め:ぎょらいのようにつっこめ 白い波しぶきを上げろ:しろいなみしぶきをあげろ 甲板の上は火の海だ:かんぱんのうえはひのうみだ 帰る船はもうないぞ:かえるふねはもうないぞ 最強の艦隊に挑む:さいきょうのかんたいにいどむ 機関室に命中させろ:きかんしつにめいちゅうさせろ 嵐の海を越えてきた:あらしのうみをこえてきた 錨を上げる前に沈めろ:いかりをあげるまえにしずめろ 無線が途切れて聞こえない:むせんがとぎれてきこえない 敵の旗が海に落ちた:てきのはたがうみにおちた 最後の砦は海の上だ:さいごのとりではうみのうえだ 舵を切っても逃がさない:かじをきってもにがさない 波の音だけが残った:なみのおとだけがのこった 全速力で駆け抜けろ:ぜんそくりょくでかけぬけろ'.split(' ').map(x=>x.split(':'));
const EC='aircraftcarrier flightdeck battleshipsquadron navalsuperiority carrierstrikegroup amphibiousassault admiralsflagship antiaircraftfire commandbridge torpedoescaped catapultlaunch destroyerescort oceanbattlefield maritimedefense sinkingflagship stormyhorizon'.split(' ');
