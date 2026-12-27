// 補給機：耐久度が60%以下になると飛来する。文字を打ち切るとブームがつながり、耐久度が100%に戻る（回復の手段はこれだけ）
const TKHP=60,TKN=2,TKC='#7fdcff',TKP={z:16,y:-1.2},RCP=[0,.98,1.5]; // 出番の耐久度、1空域の回数、表示色、ブームの付け根、F-22の受油口（操縦席の後ろの背中）
const TJ='補給機に接続:ほきゅうきにせつぞく 空中給油を要請:くうちゅうきゅうゆをようせい 燃料を満タンに:ねんりょうをまんたんに 機体を応急修理:きたいをおうきゅうしゅうり 受油口を開け:じゅゆこうをひらけ 速度を合わせろ:そくどをあわせろ 高度を合わせろ:こうどをあわせろ 損傷を直してくれ:そんしょうをなおしてくれ 給油位置につく:きゅうゆいちにつく 補給を頼む:ほきゅうをたのむ まだ飛べる:まだとべる 真後ろにつけ:まうしろにつけ 弾薬も頼む:だんやくもたのむ 翼を休めろ:つばさをやすめろ 命綱をつなげ:いのちづなをつなげ 応答せよ補給機:おうとうせよほきゅうき'.split(' ').map(x=>x.split(':'));
const TE='replenishment refueling maintenance restoration supplyline reconnect fulltank rendezvous formation lifeline jettanker highaltitude'.split(' ');
const foes=()=>alive().filter(e=>!e.tk),tkr=()=>G.en.find(e=>e.tk),docking=()=>{const e=tkr();return!!e&&(e.tk===2||e.tk===3)};
/* ---------- 機体：双発の大型輸送機を元にした給油機（全長約50m）。zは機首先端から ---------- */
const TKO=26;let TKB=null;
function mkTanker(){const M=new Mod(),t=(x,y,z,n)=>{if(n[1]<-.45)return['#6d777d',.42,.10];return[Math.sin(z*.9)+Math.sin(z*2.3+1)>1.1?'#58626a':'#606a71',.40,.12]},W=()=>['#646e75',.38,.15],A=()=>['#1f4f7d',.35,.15];
 // 胴体。操縦席の窓は塗り分け、機首から尾部まで一続き
 const FU=[[0,0,-.75,.03,.03,.03,2],[.35,0,-.7,.62,.62,.6,2],[1.1,0,-.55,1.2,1.15,1.15,2],[2.2,0,-.3,1.8,1.75,1.75,2],[3.6,0,-.08,2.25,2.35,2.25,2],[5.5,0,0,2.48,2.65,2.58,2],[8,0,0,2.52,2.72,2.68,2],[20,0,0,2.52,2.72,2.68,2],[31,0,0,2.52,2.72,2.66,2],[36,0,.25,2.28,2.45,2.35,2],[40.5,0,.75,1.72,1.9,1.75,2],[44.5,0,1.25,1.05,1.2,1.1,2],[47.5,0,1.6,.5,.6,.55,2],[48.8,0,1.75,.2,.22,.22,2]];
 // 操縦席の窓：前2枚と横2枚ずつ。境目がぼけないよう、機首だけ網目を細かくする
 const wd=(x,y,z)=>{const a=Math.abs(x),q=Math.atan2(a,3.9-z);return y>.52+(z-1.7)*.10&&y<1.22+(z-1.7)*.10&&q<1.62&&Math.abs(q-.035)>.03&&Math.abs(q-.62)>.03&&Math.abs(q-1.12)>.03};
 const ST=F22.st(FU,9),cut=ST.findIndex(r=>r[0]>4.2);M.pod(ST.slice(0,cut+1),4,240,(x,y,z,n)=>z>1&&wd(x,y,z)?['#0d1216',.06,.8]:t(x,y,z,n));M.pod(ST.slice(cut),1,64,(x,y,z,n)=>z>45.8?A():t(x,y,z,n));
 // 主翼の付け根の張り出し、主翼（折れ線あり）、翼端の給油ポッド
 M.pod([[13.5,0,-1.9,.3,.3,.3,2],[16,0,-1.95,2.3,.9,1.0,2.6],[21,0,-1.95,2.75,1.0,1.15,2.8],[27,0,-1.9,2.6,1.0,1.05,2.6],[31.5,0,-1.7,.4,.4,.4,2]],8,40,t);
 M.foil([1.8,-1.55,15.6,12.2],[8.2,-.85,20.6,7.3],.13,0,1,W,1,14);M.foil([8.2,-.85,20.6,7.3],[23.2,.85,32.0,2.5],.115,0,1,W,1,26);M.foil([23.2,.85,32.0,2.5],[24.1,2.6,33.7,1.1],.09,0,1,A,1,6);
 M.pod([[29.6,18.6,-.55,.04,.04,.04,2],[30.2,18.6,-.55,.30,.30,.30,2],[33.2,18.6,-.5,.32,.32,.32,2],[34.6,18.6,-.45,.12,.12,.12,2]],5,22,W,1);
 for(const x of[4.6,10.6,14.6])M.pod([[26.2+(x>8?(x-8)*.42:0),x,-1.45+(x-4)*.10,.05,.05,.05,2],[27.6+(x>8?(x-8)*.42:0),x,-1.6+(x-4)*.10,.22,.22,.34,2.2],[29.6+(x>8?(x-8)*.42:0),x,-1.4+(x-4)*.10,.05,.05,.05,2]],4,14,W,1);
 // エンジン：前縁の銀の輪、奥のファン、排気口
 const E=8,Y=-2.65;M.pod([[13.4,E,Y,1.18,1.18,1.18,2],[13.6,E,Y,1.34,1.34,1.34,2],[14.6,E,Y,1.5,1.5,1.5,2],[16.6,E,Y,1.47,1.47,1.47,2],[18.6,E,Y,1.12,1.12,1.12,2]],7,44,(x,y,z)=>z<13.95?['#c9ced2',.18,.9]:z>17.9?['#4a4f54',.4,.6]:W(),1);M.pod([[13.4,E,Y,1.18,1.18,1.18,2],[14.5,E,Y,1.08,1.08,1.08,2]],4,44,()=>['#23272b',.6,.3],1,null,1);
 for(const s of[1,-1]){M.grid(Array.from({length:7},(_,i)=>Array.from({length:49},(_,j)=>{const a=j/48*Math.PI*2,r=.05+i/6*1.05;return[s*E+Math.cos(a)*r,Y+Math.sin(a)*r,14.4-.45*(1-r)]})),(x,y)=>{const a=Math.atan2(y-Y,x-s*E),r=Math.hypot(y-Y,x-s*E);return r<.3?['#8d949a',.3,.6]:[Math.sin(a*22+r*3)>0?'#33383d':'#15181b',.4,.6]},0,0)}
 M.pod([[18.0,E,Y,.78,.78,.78,2],[19.8,E,Y,.52,.52,.52,2],[20.6,E,Y,.12,.12,.12,2]],5,30,()=>['#50463e',.4,.8],1);
 for(const s of[1,-1])M.foil([s*E-.0,-2.1,14.6,6.2],[s*E+.02,-.75,18.6,5.6],.07,0,1,W,0,4);
 // 尾翼（垂直尾翼の先は青の識別色）
 M.foil([.9,1.35,40.2,6.6],[9.3,2.2,46.4,2.3],.10,0,1,W,1,16);M.foil([0,2.0,35.2,9.6],[.02,8.4,42.0,4.9],.10,0,1,W,0,16);M.foil([.02,8.4,42.0,4.9],[.03,11.1,44.8,3.3],.10,0,1,A,0,6);
 // 胴体下面の誘導灯（給油位置を示す2列の灯火）と、尾部の操作員用カメラ、衝突防止灯
 for(const s of[1,-1])for(let i=0;i<9;i++)M.box(s*.95,-2.72-.0,8.6-F22.CG+i*.62,.16,.12,.42,()=>[s>0?(i===4?'#40ff90':'#ffb040'):(i===4?'#40ff90':'#ffb040'),.4,0,i===4?7:3.2]);
 M.pod([[39.2,0,-1.05,.1,.1,.1,2],[39.8,0,-1.15,.34,.2,.24,2],[41,0,-.75,.2,.2,.2,2]],3,16,()=>['#15181b',.1,.8]);M.pod([[17,0,2.68,.05,.05,.05,2],[17.3,0,2.7,.16,.16,.16,2],[17.7,0,2.68,.05,.05,.05,2]],2,12,()=>['#ff3020',.3,0,7]);
 const g=M.geo();g.translate(0,0,F22.CG-TKO);return g}
// 給油ブーム：外筒＋方向を操るV字の小翼、伸び縮みする内筒と先端のノズル（付け根が原点、+zへ伸びる）
function mkBoom(){const a=new Mod(),b=new Mod(),W=()=>['#a7afb4',.35,.2],k=F22.CG;a.pod([[k-.3,0,0,.2,.2,.2,2],[k+.4,0,0,.36,.36,.36,2],[k+4,0,0,.30,.30,.30,2],[k+8.2,0,0,.22,.22,.22,2]],4,22,(x,y,z)=>Math.abs(z-k-7.6)<.3?['#ffb040',.4]:W());for(const s of[1,-1])a.foil([s*.15,.1,k+5.0,1.5],[s*1.55,.95,k+5.7,.9],.10,0,1,()=>['#1f4f7d',.35,.15],0,6);
 b.pod([[k-8,0,0,.13,.13,.13,2],[k-.75,0,0,.13,.13,.13,2],[k-.7,0,0,.19,.19,.19,2],[k-.15,0,0,.17,.17,.17,2],[k,0,0,.09,.09,.09,2]],3,18,(x,y,z)=>z>k-.75?['#e8c34a',.3,.3,.6]:['#c9ced2',.2,.8]);return[a.geo(),b.geo()]}
function tankerSetup(){TKB=mkBoom()}
/* ---------- 飛来・接続・離脱 ---------- */
function callTanker(){if(G.tkn<=0||tkr())return;G.tkn--;const us=new Set(alive().flatMap(e=>[(e.w.done+e.w.rest)[0],e.w.rest[0]]));let w;for(let i=0;i<60;i++){w=mk(mode==='ja'?pick(TJ):mode==='en'?pick(TE):Array.from({length:5},()=>pick(AZ)).join(''));if(!us.has(w.rest[0])&&w.k!==G.tkL)break}G.tkL=w.k;
 const m=new THREE.Mesh(GEO.tanker,X.jetMat({uPan:1.4})),[o,i]=TKB.map(g=>new THREE.Mesh(g,X.jetMat({uPan:2}))),bm=new THREE.Group;bm.add(o,i);bm.position.set(0,TKP.y,TKP.z);m.add(bm);for(const x of[m,o,i])x.frustumCulled=false;X.s.add(m);const L=[20,16,12][lv]+w.rest.length*[.45,.28,.15][lv];
 const side=R()<.5?-1:1;G.en.push({ty:'tanker',tk:1,w,m,bm,bi:i,side,s:0,ext:0,life:L,lf0:L,f:V3(),from:V3(side*230,STG[G.stage].alt+120,-620),p:0,x:0,y:0,z:-620,D:620,u:side*.4,v:.5,sc:1,ph:0,hp:1,mx:1,lk:0,err:0,pop:0,hit:0,bk:0,tr:0});
 G.ban={t:0,a:'補給機　接近',b:'文字を打ち切ると接続。耐久度が100%に戻る',c:1};say('補給機','損傷を確認した。補給に向かう。');say('補給機','文字を打って接続しろ。');A.tk('call')}
const tkGo=(e,s)=>{e.tk=s;e.s=0;e.from=e.m.position.clone()};
function dock(e){e.doom=true;G.spin=0;tkGo(e,2);A.tk('ok');say('自機',pick(['補給機を確認。後ろにつく。','助かる、接続を頼む。']))}
function tkLeave(e,why){if(!e||e.tk===4)return;if(G.lock===e)G.lock=null;e.doom=true;tkGo(e,4);G.tkT=20;if(why)say('補給機',why)}
const BD=V3(),BQ=new THREE.Quaternion,BZ=V3(0,0,1);
function tkStep(e,rd,d){const m=e.m,alt=STG[G.stage].alt,ox=m.position.x;e.s+=d;e.f.lerp(G.p,e.s<.05&&e.tk<2?1:1-Math.exp(-d*5));
 const dk=V3(e.f.x+RCP[0],e.f.y+RCP[1]+6.4-TKP.y,RCP[2]-11.4-TKP.z);
 if(e.tk===1){const t=1-Math.pow(1-clamp(e.s/2.4,0,1),3),q=Math.min(X.cam.aspect,1.7)/1.7;m.position.copy(e.from).lerp(V3(e.side*58*q+Math.sin(G.t*.5)*4,alt+27+Math.sin(G.t*.8)*1.2,-185),t);e.p=e.s>.9?.5:.02;if(e.s>.9)e.life-=d;if(e.life<=0){tkLeave(e,'これ以上は留まれない。いったん離脱する。')}else if(G.cine||G.end)tkLeave(e)}
 else if(e.tk===2){m.position.copy(e.from).lerp(dk,ss(0,1,e.s/2));if(e.s>1.1)e.ext=lerp(e.ext,1,1-Math.exp(-d*7));if(e.s>2.35){e.tk=3;e.s=0;e.h0=G.hp;e.ext=1;A.tk('dock');shake(.16);say('補給機','接続を確認。給油と応急修理を始める。')}}
 else if(e.tk===3){m.position.copy(dk);if(G.state==='play'){const k=clamp(e.s/2.2,0,1);G.hp=Math.max(G.hp,e.h0+(100-e.h0)*k);
   if(k>=1){G.hp=100;A.tk('full');G.ban={t:0,a:'補給完了',b:'機体耐久　100%',c:1};const c=V3(...RCP).applyMatrix4(PL.matrixWorld);for(let i=0;i<14;i++)PX.add({x:c.x,y:c.y,z:c.z,vx:R(-3,3),vy:R(0,4),vz:R(6,26),w:.3,wa:1,s:.25,s2:R(1.2,2.4),l:R(.3,.7),c:[.9,.95,1],a:.5,vr:R(-2,2)});tkLeave(e,'補給完了。存分に暴れてこい。');hud()}}}
 else{e.ext=lerp(e.ext,0,1-Math.exp(-d*3));const s=e.s;m.position.set(e.from.x+e.side*s*s*9,e.from.y+s*4+s*s*7,e.from.z-s*8-s*s*26);if(s>5)e.dead=true}
 e.x=m.position.x;e.y=m.position.y;e.z=m.position.z;e.D=Math.max(1,-e.z);e.bk=lerp(e.bk,clamp((ox-e.x)/Math.max(d,.001)*.006,-.45,.45),1-Math.exp(-d*2));m.rotation.set(e.tk===4?Math.min(.2,e.s*.06):.02,0,e.bk+Math.sin(G.t*.7)*.008,'YXZ');m.updateMatrixWorld();
 // ブーム：先端が受油口を追いかける。使わないときは胴体の下へたたむ
 const to=V3(...RCP).applyMatrix4(PL.matrixWorld);m.worldToLocal(to).sub(e.bm.position);const L=to.length();BD.set(0,.16,1).normalize();to.divideScalar(L||1);BD.lerp(to,e.ext).normalize();e.bm.quaternion.copy(BQ.setFromUnitVectors(BZ,BD));e.bi.position.z=lerp(8.4,clamp(L,8.4,15.5),e.ext*e.ext)}
