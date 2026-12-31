// ゲーム進行・入力・HUD
const $=i=>document.getElementById(i),TAU=Math.PI*2,R=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const store={get(k,d){try{return JSON.parse(localStorage.getItem('skykey-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('skykey-'+k,JSON.stringify(v))}catch{}}};
let mode=store.get('mode','ja'),lv=store.get('lv',1),st0=clamp(+store.get('stage',0)||0,0,3),fx=store.get('fx',!matchMedia('(prefers-reduced-motion:reduce)').matches),gfx=store.get('gfx','auto');A.on=store.get('snd',true);
const LV=[{dur:15.5,gap:2.7,max:4,dmg:15},{dur:12,gap:1.9,max:6,dmg:20},{dur:8.8,gap:1.25,max:8,dmg:25}];
const TY={delta:{r:13,f:mkDelta,ab:[[0,0,15.4]],s:2.2},twin:{r:14,f:mkTwin,ab:[[-2.98,-.17,19.5],[2.98,-.17,19.5]],s:2.1},drone:{r:12,f:mkDrone,ab:[[0,.05,10.8]],s:2.6},bomber:{r:30,f:mkBomber,ab:[[-13.3,1.4,13],[-8.7,1.4,8.8],[8.7,1.4,8.8],[13.3,1.4,13]],s:1.9},boss:{r:150,f:mkBoss,ab:[40,64,120,148,176].flatMap(x=>[[x,5,30+x*.3],[-x,5,30+x*.3]]),s:9},tanker:{r:22,f:mkTanker,ab:[],s:1},
 navy:{r:13,f:mkNavy,ab:[[-2.06,-.08,14.9],[2.06,-.08,14.9]],s:2.1},heli:{r:15,f:mkHeli,ab:[],s:2},
 // 海の敵 len全長 bm幅 dk甲板高 d0→d1接近する距離 hv上下の揺れ dn沈む速さ ey狙いの高さ
 dd:{r:62,f:mkDD,ab:[],s:6,sea:1,len:155,bm:20,dk:10,d0:2600,d1:430,hv:.9,dn:1.5,ey:26,sc:1.8},bb:{r:95,f:mkBB,ab:[],s:7,sea:1,len:263,bm:38,dk:14,d0:2900,d1:590,hv:.5,dn:1.9,ey:44,sc:1.85},cv:{r:150,f:mkCV,ab:[],s:8,sea:1,len:333,bm:42,dk:20,d0:3000,d1:640,hv:.4,dn:1.6,ey:42,sc:1.9}};
// 空域ごとの難しさ（1→4で段階的に上がる） dur近づく時間 gap出現の間隔 add同時に出る数の上乗せ n各波の敵の数 bs要塞・空母が攻めてくるまでの時間
const DF=[{dur:1,gap:1,add:0,n:[7,9,11],bs:.871},{dur:.85,gap:.83,add:1,n:[9,11,13],bs:.724},{dur:.81,gap:.83,add:1,n:[10,12,14],bs:.602},{dur:.75,gap:.77,add:2,n:[12,14,17],bs:.53}],OZ=[3000,9000,15000,22000],LAST=DF.length-1,ez=v=>Math.pow(v,[.5,1,1][lv]); // 新人は後半のきつくなり方をゆるめる
const G={state:'load',demo:true,en:[],mi:[],q:[],t:0,ts:1,p:V3(),roll:0,px:0,py:0,shake:0,fl:0,red:0,ab:0,stage:0,wave:0,combo:0,sh:[],shot:0,radio:[],sp:330,oz:3000,sz:0,kick:0,look:V3(0,0,-60),rip:[],title:{i:0,t:0},spin:0};
const alive=()=>G.en.filter(e=>!e.doom);

/* ---------- 3Dの部品 ---------- */
const GEO={};let PL,MISG,CH,AB=[],RIB=[];
function setup(){
 for(const k in TY)GEO[k]=TY[k].f();
 PL=mkF22();X.s.add(PL);MISG=mkMissile();G.misM=X.jetMat({uPan:2});
 const cg=new THREE.CylinderGeometry(.16,.55,1,20,14,true).rotateX(Math.PI/2);cg.translate(0,0,.5);{const u=cg.attributes.uv,p=cg.attributes.position;for(let i=0;i<u.count;i++)u.setY(i,p.getZ(i))}
 G.abM=X.mat(GL.abV,GL.abF,{uPow2:5,uAbC:RGB(.35,.55,1.4)},{transparent:true,depthWrite:false,depthTest:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending});
 for(const x of[.672,-.672]){const m=new THREE.Mesh(cg,G.abM);m.frustumCulled=false;m.matrixAutoUpdate=false;m.ox=x;m.renderOrder=6;X.fx.add(m);AB.push(m)}
 GEO.tur=mkTur();GEO.keel=mkKeel();GEO.rotor=mkRotor();GEO.trotor=mkTRotor();CH=new THREE.InstancedMesh(mkChunk(),X.jetMat({uPan:3}),110);CH.frustumCulled=false;CH.instanceMatrix.setUsage(THREE.DynamicDrawUsage);X.s.add(CH);G.ch=Array.from({length:110},()=>({l:0}));G.chi=0;
 for(const s of[-1,1]){const n=46,g=new THREE.BufferGeometry,I=[];g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*6),3));g.setAttribute('aA',new THREE.BufferAttribute(new Float32Array(n*2),1));for(let i=0;i<n-1;i++){const a=i*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}g.setIndex(I);const m=new THREE.Mesh(g,X.mat(GL.ribV,GL.ribF,{uRC:RGB(1,1,1)},{transparent:true,depthWrite:false,depthTest:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor}));m.frustumCulled=false;m.renderOrder=4;X.fx.add(m);RIB.push({m,g,n,s,h:[]})}
 tankerSetup()}
// 胴体・風防・操縦席と、動く尾翼・フラップ・弾倉扉を組み合わせる
function mkF22(){const t=F22.decals(X.q<=1?256:128),mt=(p,o={})=>X.jetMat({uUseS:1,uDec:1,uDT:t.top,uDB:t.bot,uDS:t.side,uPiv:p||V3(0,0,0),...o}),P=new THREE.Group,add=(g,pv,o)=>{if(pv)g.translate(-pv.x,-pv.y,-pv.z);const m=new THREE.Mesh(g,mt(pv,o));m.frustumCulled=false;m.layers.enable(1);if(pv)m.position.copy(pv);P.add(m);return m};
 add(F22.geo.skin);add(F22.geo.parts);const gl=add(F22.geo.glass,null,{uGlass:1});gl.layers.disable(1);gl.material.transparent=true;gl.material.depthWrite=false;gl.renderOrder=20;
 const c=F22.CG,p=P.part={};p.sR=add(F22.stab(1),V3(2,.35,16.6-c));p.sL=add(F22.stab(-1),V3(-2,.35,16.6-c));
 // 内側フラッペロンと外側エルロン
 for(const s of[1,-1])F22.srf.forEach((q,i)=>{const a=V3(s*q.a,F22.wY(q.a),q.za-c),b=V3(s*q.b,F22.wY(q.b),q.zb-c),m=add(F22.flap(s,i),a);m.ax=(s>0?b.clone().sub(a):a.clone().sub(b)).normalize();p[(i?'a':'f')+(s>0?'R':'L')]=m});
 p.d=[1,-1].map(s=>add(F22.door(s,0),V3(s*.06,F22.belly(0),8.5-c)));p.d2=[1,-1].map(s=>add(F22.door(s,1),V3(s*1.13,F22.belly(0),8.5-c)));p.gd=add(F22.gdoor(),V3(1.45,.762,8.76-c));p.go=0;p.bay=add(F22.bay());p.bay.visible=false;p.o=0;return P}
const setStage=i=>{G.stage=i;A.st=i;X.stage(i);cvShow(0);G.sp=STG[i].sp||330;G.bbN=0;const c=STG[i],k=i===2?.9:i===1?2.6:3.2;for(const r of RIB)r.m.material.uniforms.uRC.value.setRGB(...[0,1,2].map(j=>c.sunC[j]*.10*k/ (i===2?.6:3)+c.amb[j]*.6))};

/* ---------- 爆発 ---------- */
const gx=()=>{const a=R(TAU),z=R(-1,1),r=Math.sqrt(1-z*z);return[r*Math.cos(a),z,r*Math.sin(a)]};
const smoke=()=>STG[G.stage].smoke;
const PAL=[[[9,4,1.2],[7,2.2,.5]],[[8,2.4,4.5],[9,5,1.4]],[[2,6,9],[4,9,7]]];
const tier=()=>G.combo>=100?2:G.combo>=40?1:0;
function boom(x,y,z,s,t=0,o={}){ // s:おおよその半径(m)
 let n=o.lite?.4:1;const TN=[[1,1,1],[1.1,.75,1.5],[.45,1.25,2.6]][t],vol=!o.lite&&VOL.add(x,y,z,s*2.7,TN,R(1.9,2.5)*(s>150?1.7:1),o.w??.30);LT.add(x,y,z,s*(o.lite?2.2:4.5),PAL[t][0].map(v=>v*(G.stage===2?1.1:2.6)*(o.lite?.4:1)),o.lite?.35:.9);const w=o.w??.30,vz=o.vz||0,L=PAL[t],night=G.stage===2,g=night?.55:1;
 PX.add({x,y,z,vx:0,vy:0,vz,w,s:s*1.9,s2:s*2.4,l:.10,c:[3.4*g,2.8*g,2.0*g],k:1});PX.add({x,y,z,vx:0,vy:0,vz,w,s:s*3.2,s2:s*2,l:.6,c:L[0].map(v=>v*(vol?.07:.13)*g),k:1});
 PX.add({x,y,z,vx:0,vy:0,vz,w,s:s*5.5,s2:s*7,l:.38,c:L[0].map(v=>v*.22*g),k:3,r:0});
 if(!o.lite){PX.add({x,y,z,vx:0,vy:0,vz,w,s:s*.5,s2:s*4.4,l:.6,c:[.8*g,.75*g,.7*g],k:2});if(s>30)PX.add({x,y,z,vx:0,vy:0,vz,w,s:s*.4,s2:s*6.6,l:1.1,c:L[1].map(v=>v*.16*g),k:2})}
 for(let i=0,m=(13+s*.12)*n*(vol?.38:1);i<m;i++){const d=gx(),v=s*R(.5,2.3),q=s*R(.05,.45);PX.add({x:x+d[0]*q,y:y+d[1]*q,z:z+d[2]*q,vx:d[0]*v,vy:d[1]*v+s*.12,vz:d[2]*v+vz,dr:2.6,g:-s*.10,w,wa:.25,s:s*R(.30,.55),s2:s*R(.75,1.25),l:R(.9,2.1),h:R(.75,1.25),c:smoke().map(v=>v*R(.22,.5)),a:.95,vr:R(-.7,.7)})}
 for(let i=0,m=(16+s*.4)*n;i<m;i++){const d=gx(),v=s*R(3,9);PX.add({x,y,z,vx:d[0]*v,vy:d[1]*v,vz:d[2]*v+vz,dr:1.5,g:40,w,s:s*R(.012,.028)+.12,s2:.05,l:R(.5,1.5),c:(t&&R()<.6?L[1]:[9,4.2,1.2]).map(v=>v*g),k:4,st:.05})}
 if(!o.lite)for(let i=0,m=Math.min(9,3+s*.12);i<m;i++){const d=gx(),v=s*R(1.6,3.6),c=G.ch[G.chi++%110];Object.assign(c,{x,y,z,vx:d[0]*v,vy:Math.abs(d[1])*v*.8,vz:d[2]*v+vz,w,l:R(1.2,2.6),s:s*R(.02,.055),r:R(TAU),vr:R(-9,9),ax:V3(...gx()),tr:R()<.7,s0:s})}
 if(o.rip!==0&&fx){const v=V3(x,y,z).project(X.cam);if(v.z<1)G.rip.push({x:v.x*.5+.5,y:v.y*.5+.5,t:0,a:clamp(s/Math.max(60,-z)*.16,.005,.035),m:clamp(s*3/Math.max(60,-z),.12,.9)})}
 if(!o.q)A.boom(clamp(s/45,.4,2.2)*(s>150?1.5:1),clamp(-z/1500,0,1),x/Math.max(120,-z)*1.3,o.lite)}
const shake=v=>{if(fx)G.shake=Math.min(1.6,G.shake+v)};
const flash=v=>{if(fx&&G.t-(G.lf??-9)>.4){G.lf=G.t;G.fl=Math.max(G.fl,v)}};

/* ---------- 進行 ---------- */
function reset(demo){cvShow(0);for(const e of G.en)drop(e);for(const m of G.mi)X.s.remove(m.m);PX.l=[];LT.l=[];VOL.l=[];Object.assign(G,{demo,en:[],mi:[],q:[],t:0,ts:1,lock:null,score:0,combo:0,maxC:0,keys:0,hit:0,bad:{},kills:0,gauge:0,hp:100,playT:0,left:0,spawnT:1,wv:-1,cnt:0,last:'',nAt:-9,lf:-9,ban:null,say:null,cine:0,end:0,intro:demo?0:3.2,red:0,fl:0,rip:[],pops:[],tkn:TKN,tkT:.6});G.radio=[];G.combo=0;G.bay=G.gun=0;$('log').textContent='';if(!demo){hud();G.q.push({t:2.6,f:nextWave})}}
const drop=e=>{e.out=1;X.s.remove(e.m);if(e.tur)X.s.remove(e.tur.m)};
const say=(w,s)=>{if(!G.demo)G.radio.push([w,s])};
// 通信ログ：左に味方と管制塔、右に自機、傍受した敵の声は赤
function chat(w,s){const l=$('log'),li=document.createElement('li'),b=document.createElement('b'),tm=document.createElement('time'),p=document.createElement('p'),t=Math.max(0,G.playT|0);for(const x of l.querySelectorAll('.new')){x.classList.remove('new');x.lastChild.textContent=x.dataset.s}
 li.className=({'自機':'me','敵機':'foe','僚機':'wing','補給機':'wing'}[w]||'twr')+' new';li.dataset.s=s;b.textContent=w;tm.textContent=String(t/60|0).padStart(2,'0')+':'+String(t%60).padStart(2,'0');li.append(b,tm,p);p.textContent='';l.append(li);while(l.children.length>30)l.firstChild.remove();G.ty=0;l.scrollTop=1e6}
function typing(d){const x=$('log').querySelector('.new');if(!x)return;const s=x.dataset.s;G.ty+=d*34;x.lastChild.textContent=s.slice(0,G.ty|0);if(G.ty>=s.length)x.classList.remove('new');$('log').scrollTop=1e6}
const RD={w:[['管制塔','敵編隊が接近。各個に撃破せよ。'],['管制塔','レーダーに新たな機影。数が多いぞ。'],['僚機','まだ来るのか。背中は任せろ。'],['管制塔','落ち着いて打て。指は嘘をつかない。'],['僚機','正面に反応、散開してくる！']],k:[['僚機','いい腕だ、また一機落ちた！'],['僚機','スプラッシュ、一機撃墜！'],['管制塔','反応消失。撃墜と認める。'],['僚機','その調子だ、隊長。'],['敵機','どこから撃ってきた！？'],['敵機','二番機がやられた、散れ！'],['管制塔','残りの敵機も捕捉している。続けろ。'],['僚機','指の動きが見えなかったぞ。'],['僚機','命中を確認！'],['敵機','何だあいつは、速すぎる！'],['敵機','振り切れない、うわあっ！'],['僚機','今の爆発、ここまで揺れたぞ。']],h:[['僚機','被弾した！　まだ飛べるか？'],['管制塔','機体の損傷を確認。無理をするな。']],s:['蒼い海峡の上空だ。視界は良好。','雲海の上へ出た。日没までに片をつけろ。','街の灯が見えるか。あれを守るのが任務だ。','夜明けの荒海だ。海面すれすれを飛べ、敵艦隊が待っている。'],sea:[['管制塔','敵艦を確認。主砲の一斉射に注意しろ。'],['僚機','空母から次が上がってくるぞ！'],['管制塔','艦載機とヘリが発艦した。近い方から落とせ。'],['僚機','対空砲火だ、高度を上げるな！']]};
const pick=a=>a[Math.random()*a.length|0];
function nextWave(){if(G.state!=='play')return;G.wv++;const w=G.wv;G.cnt++;G.boss=w===3;if(w===0)say('管制塔',RD.s[G.stage]);G.sN=0;G.bbN=0;if(G.stage===SEA&&!HV.cv)cvShow(1);if(G.boss&&G.stage===SEA){G.ban={t:0,a:'敵空母 接近',b:'艦載機に注意。弱点を打ち切って撃て',r:1};A.warn();G.left=1;G.gd=[5,8,11][lv];G.gdT=3.5;G.gdS=0;G.spawnT=.6;say('管制塔','敵空母が針路を変えた。まっすぐ向かってくるぞ！');say('自機','了解。ここで沈める。')}else if(G.boss){G.ban={t:0,a:'空中要塞 接近',b:'護衛機に注意。弱点を打ち切って撃て',r:1};A.warn();G.left=1;G.gd=[4,6,8][lv]+G.stage*2;G.gdT=5;G.gdS=0;G.spawnT=1.2;say('管制塔','でかい……空中要塞だ。全弾くれてやれ！');say('自機','了解。弱点を順に潰す。')}else{G.ban={t:0,a:STG[G.stage].name+'　第'+(w+1)+'波'};G.left=DF[G.stage].n[w];G.spawnT=1.2;if(w)say(...pick(G.stage===SEA?RD.sea:RD.w));say('自機',pick(w?['了解。交戦する。','目視した。片付ける。','了解、正面は任せろ。']:['了解。交戦を開始する。','視界に捉えた。始めるぞ。']))}G.ww=false;hud()}
function clearStage(){G.lock=null;if(G.stage===LAST){G.end=1;say('管制塔','敵艦隊の全滅を確認。……夜が明けた。帰ってこい、英雄。');G.q.push({t:G.t+4.5,f:()=>finish(true)});return}
 say('管制塔','要塞の撃沈を確認！　次の空域へ向かえ。');G.q.push({t:G.t+3.2,f(){G.fade=1}},{t:G.t+4.1,f(){PX.l=[];setStage(G.stage+1);G.boss=false;G.wv=-1;G.oz=OZ[G.stage];G.intro=2.6;for(const e of G.en)drop(e);G.en=[];G.lock=null;G.tkn=TKN;G.tkT=.6;G.fade=0;hud()}},{t:G.t+6.6,f:nextWave})}
function wt(){const w=G.cnt+[-1,0,2][lv],r=R();return w<=1?(r<.93?0:1):w<=4?(r<.55?0:1):w<=7?(r<.32?0:r<.85?1:2):w<=12?(r<.2?0:r<.62?1:2):(r<.16?0:r<.56?1:2)}
// 要塞の文は、全部出し切るまで同じものを出さない（次に遊ぶときも続きから）
function bag(k,L){let u=store.get('bag'+k,[]),r=L.map((_,i)=>i).filter(i=>!u.includes(i));if(!r.length){u=u.slice(-10);r=L.map((_,i)=>i).filter(i=>!u.includes(i))}const i=pick(r);G.bagU=()=>{u.push(i);store.set('bag'+k,u)};return L[i]}
function newWord(b,ez,o={}){const sb=b&&G.stage===SEA;const us=new Set(alive().flatMap(e=>[(e.w.done+e.w.rest)[0],e.w.rest[0]])),sh=alive().map(e=>e.w.show||e.w.k);let w;for(let i=0;i<40;i++){w=mk(b?(mode==='ja'?bag(sb?'JC':'JB',sb?JC:JB):mode==='en'?bag(sb?'EC':'EB',sb?EC:EB):Array.from({length:8},()=>pick(AZ)).join('')):mode==='ch'?(o.ch?Array.from({length:o.ch},()=>pick(AZ)).join(''):AN.letter()||pick(AZ)):pickWord(mode,o.t??(ez?Math.min(1,wt()):wt()),lv));if(o.min&&mode!=='ch'&&i<30&&w.rest.length<o.min)continue;const d=w.show||w.k;if(!us.has(w.rest[0])&&!sh.includes(d)&&d!==G.last)break}if(b&&G.bagU){G.bagU();G.bagU=null}G.last=w.show||w.k;return w}
function spawn(es){const b=G.boss&&!es,sea=G.stage===SEA,sk=sea&&!b?seaPick(G.wv,es):0,T0=sk&&TY[sk].sea,w=newWord(b,es,sk==='bb'?{t:2,min:11,ch:5}:sk==='dd'?{t:1,min:6,ch:3}:{}),L=LV[lv],n=w.rest.length,ty=b?(sea?'cv':'boss'):sk?sk:n<6?pick(['drone','delta','delta']):n<11?pick(['delta','twin','drone']):pick(['twin','bomber']);let u=0,v=0,best=-1;
 G.sN++;if(!b)for(let i=0;i<16;i++){const a=T0?R(-.72,.72):es?R(.52,.88)*(R()<.5?-1:1):R(-.86,.86),c=T0?0:sk==='heli'?R(-.02,.26):sea?R(.10,.76):R(-.12,.72);let d=9;for(const e of G.en)d=Math.min(d,Math.hypot((e.u-a)*1.3,e.v-c));if(d>best){best=d;u=a;v=c}}
 const m=new THREE.Mesh(GEO[ty],X.jetMat({uPan:TY[ty].s,uWin:b?1:0}));m.frustumCulled=false;X.s.add(m);const df=DF[G.stage],sp=(b?df.bs:ez(df.dur)*Math.pow(.975,G.wv));let rot=null,from=null;if(ty==='heli'){rot=[new THREE.Mesh(GEO.rotor,X.jetMat()),new THREE.Mesh(GEO.trotor,X.jetMat())];rot[0].position.set(...HELI.r);rot[1].position.set(...HELI.t);for(const q of rot){q.frustumCulled=false;m.add(q)}}if((ty==='heli'||ty==='navy')&&carrier()&&(ty==='heli'||R()<.75))from=carrier();const cv0=ty==='cv'?HV.cv:null;if(cv0)cvShow(0);
 G.en.push({ty,b,w,m,rot,from,lt:from?0:9,s:cv0?cv0.s:u>0?-1:1,u:b&&sea?.02:u,v:b?.34:v,u0:cv0?cv0.u:T0?u*1.25:Math.sign(u||1)*R(1.5,2),sink:0,v0:v+R(-.2,.9),p:0,dur:b?[58,46,36][lv]*sp/1.3:(L.dur*(ty==='bb'?1.75:ty==='dd'?1.35:ty==='heli'?1.15:1)+n*.32)*sp*(mode==='ch'?.72:1)*R(.92,1.1),ph:R(TAU),hp:b?[3,4,4][lv]:ty==='bb'?2:1,mx:b?[3,4,4][lv]:ty==='bb'?2:1,x:0,y:0,z:-3000,lk:0,err:0,pop:0,hit:0,bk:0,tr:0})}
function place(e,d){if(TY[e.ty].sea)return placeSea(e,d);const c=X.cam,hl=e.ty==='heli',b=e.b,D0=b?1500:1250,D1=b?560:hl?175:135,D=D0*Math.pow(D1/D0,Math.min(e.p,1)),k=ss(0,b?.05:.13,e.p),tv=Math.tan(29*Math.PI/180),th=tv*Math.min(c.aspect,1.75)*(c.aspect<1?1.25:1);
 const u=lerp(e.u0,e.u,k)+Math.sin(G.t*(b?.35:.9)+e.ph)*(b?.16:.07),v=lerp(e.v0,e.v,k)+Math.sin(G.t*1.1+e.ph*2)*.035;const x=u*D*th*.82,y=Math.max(G.stage===SEA?(hl?17:20):-1e9,STG[G.stage].alt+v*D*tv*.80+3);
 const vx=(x-e.x)/Math.max(d,.001);e.bk=lerp(e.bk,clamp(vx*.0065,-1.1,1.1)+Math.sin(G.t*.9+e.ph)*.25,1-Math.exp(-d*3));e.x=x;e.y=y;e.z=-D;e.D=D;const sc=b?Math.min(1.15,c.aspect*.95):1.15+.75*ss(250,1100,D);e.sc=sc;
 e.m.position.set(x,y,-D);e.m.scale.setScalar(sc);e.m.rotation.set(b?.05:Math.sin(G.t*1.1+e.ph)*.06-.06,Math.PI-clamp(vx*.0016,-.7,.7)+Math.atan2(x,D)*.6,-e.bk*(b?.12:1),'YXZ');if(hl){e.m.scale.setScalar(sc*1.12);e.m.rotation.x=-.13+Math.sin(G.t*1.3+e.ph)*.05;e.m.rotation.z*=.7}if(e.lt<9)takeoff(e,d)}

/* ---------- ミサイル ---------- */
// 弾倉内の架：内側（扉側の空対空用）と外側（天井側）。左右交互に落とす
const HP=[[.33,-.93,-1.35],[.84,-.93,-1.35]],DROP=.26;
function launch(e,n,dl=0){n=Math.max(1,Math.round(n));e.doom=true;e.inc=n;for(let i=0;i<n;i++){const s=i%2?1:-1,h=HP[(i>>1)%2],m=new THREE.Mesh(MISG,G.misM);m.visible=false;m.frustumCulled=false;X.s.add(m);G.mi.push({e,m,d:.09+dl+i*.075,dr:0,t:0,T:(e.b?1.2:.55+e.D/2600)+R(-.04,.10),o:[s*h[0],h[1],h[2]],a:[s*R(.0,.10),R(-.06,.05)],b:[R(-.5,.5),R(-.25,.5)],sw:R(TAU),am:R(1,3.2),off:gx(),px:null})}G.bay=Math.max(G.bay||0,.09+dl+n*.075+DROP+.25);A.fire(n,.09+DROP)}
function mpos(m,t){const e=m.e,o=1-t,r=TY[e.ty].r*(e.sc||1)*(e.b?.8:.25),ex=e.x+m.off[0]*r,ey=TY[e.ty].sea?Math.max(5,e.y+m.off[1]*14):e.y+m.off[1]*r*.25,ez=e.z+(e.b?40:0),D=-e.z,s=m.s;const N=m.nose||[0,0,-1],a=[s[0]+(N[0]+m.a[0])*D*.26,s[1]+(N[1]+m.a[1])*D*.26-.6,s[2]+N[2]*D*.26],b=[ex+m.b[0]*D*.24,ey+m.b[1]*D*.2,ez+D*.30],w=Math.sin(t*Math.PI)**2*m.am*D*.006;
 const f=i=>o*o*o*s[i]+3*o*o*t*a[i]+3*o*t*t*b[i]+t*t*t*[ex,ey,ez][i];return[f(0)+Math.cos(m.sw+t*17)*w,f(1)+Math.sin(m.sw+t*17)*w,f(2)]}
function hitE(m,x,y,z){const e=m.e;e.inc--;const D=e.D,k=Math.pow(clamp(D/300,.7,5),.62),t=tier();
 if(e.inc>0){if(e.b){boom(x,y,z,34,t,{lite:1,q:e.inc%3,rip:0});shake(.12)}else boom(x,y,z,13*k,t,{lite:1,q:1,rip:0});e.hit=1;return}
 if(e.b){e.hp--;e.hit=1;boom(x,y,z,105,t);shake(.7);flash(.22);G.score+=2000;if(e.hp>0){e.doom=false;e.p=Math.max(.06,e.p-.2);e.w=newWord(true);pop(e,'命中  +2000');if(e.hp===1)say('僚機',(e.ty==='cv'?'空母':'要塞')+'が傾いた！　もう一押しだ！');else{G.gd+=1;G.gdT=Math.min(G.gdT,1.5)}hud();return}
  if(e.ty==='cv')e.sink=.001;G.cine=1;G.boss2=e;G.gd=0;G.lock=null;G.mi=G.mi.filter(m=>!m.foe||(X.s.remove(m.m),false));{const q=tkr();if(q?.tk===1)tkLeave(q)}foes().filter(x=>x!==e).forEach((x,i)=>{x.doom=true;x.lk=9;G.q.push({t:G.t+.5+i*.35,f(){if(x.dead)return;x.dead=true;boom(x.x,x.y,x.z,26,i%3,{q:1,w:.05});kill(x,150)}})});say('敵機',e.ty==='cv'?'ばかな……空母が、沈む……':'ばかな……要塞が、墜ちる……');for(let i=0;i<15;i++)G.q.push({t:G.t+.12+i*.15,f(){boom(e.x+R(-190,190)*e.sc,e.ty==='cv'?R(12,60):e.y+R(-20,34),e.z+R(-60,90),R(30,72),i%3,{q:i%2,w:.02});shake(.2)}});
  G.q.push({t:G.t+2.6,f(){G.lf=-9;flash(.55);e.dead=true;boom(e.x,e.y,e.z,190,2,{w:.03});boom(e.x-130*e.sc,e.y,e.z,130,1,{w:.03,q:1});boom(e.x+130*e.sc,e.y,e.z,130,0,{w:.03,q:1});shake(1.6);G.ts=.22;kill(e,9000);G.q.push({t:G.t+1.6,f(){G.cine=0;clearStage()}})}});return}
 if(e.hp>1){e.hp--;e.doom=false;e.p=Math.max(.12,e.p-.16);boom(x,y,z,64,t);shake(.4);flash(.12);G.score+=600;e.w=newWord(false,0,{t:2,min:9,ch:4});pop(e,'命中  +600');hud();return}
 if(TY[e.ty].sea){const L=e.w.done.length;boom(x,y,z,70,t);shake(.6);flash(.2);if(e.ty==='bb')G.ts=Math.min(G.ts,.45);sinkShip(e);kill(e,L*25+(e.ty==='bb'?1500:400));say(...(e.ty==='bb'?['管制塔','戦艦の撃沈を確認！　大戦果だ！']:['僚機','敵艦に命中、沈んでいくぞ！']));return}
 e.dead=true;const L=e.w.done.length,s=(19+L*1.3+t*5)*k*(e.ty==='bomber'?1.35:1);boom(e.x,e.y,e.z,s,t,{vz:-20});for(let i=0;i<(L>7?3:L>4?1:0);i++)G.q.push({t:G.t+.1+i*.11,f:()=>boom(e.x+R(-1,1)*s,e.y+R(-.6,.6)*s,e.z+R(-10,30),s*.5,t,{lite:1,q:1,rip:0})});
 shake(clamp(s/D*3.2,.14,.8));flash(clamp(s/D*.7,0,.18));if(L>9)G.ts=Math.min(G.ts,.5);kill(e,L*25);if(R()<.42&&!G.radio.length&&!G.say)say(...pick(RD.k))}
const pop=(e,s,c)=>G.pops.push({x:e.x,y:e.y+(c?14:0)*(e.D||300)/300,z:e.z,s,c,t:0});
function kill(e,b){G.kills++;const v=Math.round(b*(1+Math.min(G.combo,200)/50));G.score+=v;if(!G.demo)pop(e,'撃墜  +'+v.toLocaleString());hud()}
function hurt(){if(G.end||G.cine||G.state!=='play')return;G.hp-=LV[lv].dmg;G.combo=0;G.red=1;shake(1.1);A.boom(1.4,0,R(-.3,.3));boom(G.p.x+R(-3,3),G.p.y+R(-1,2),G.p.z-6,5,0,{lite:1,q:1,rip:0,w:.05});if(!G.radio.length)say(...pick(RD.h));hud();if(G.hp<=0)crash()}
function crash(){tkLeave(tkr());G.lock=null;G.end=1;G.dead=1;G.state='dying';G.lf=-9;flash(.7);for(let i=0;i<4;i++)G.q.push({t:G.t+i*.22,f:()=>boom(G.p.x+R(-5,5),G.p.y+R(-3,3),G.p.z+R(-6,2),R(9,16),i%2,{w:.01,q:i%2})});G.ts=.35;G.q.push({t:G.t+1.1,f(){PL.visible=false}},{t:G.t+2.6,f:()=>finish(false)})}

/* ---------- 入力 ---------- */
function type(c){if(G.state!=='play'||G.cine||G.end)return;if(c==='n'&&G.t-G.nAt<.35){G.nAt=-9;habit([['ん$','nn']]);return}
 let e=G.lock;if(!e){e=alive().filter(e=>e.p>.03&&e.w.can(c)).sort((a,b)=>((a.skip||0)>G.t)-((b.skip||0)>G.t)||(b.w.rest[0]===c)-(a.w.rest[0]===c)||b.p-a.p)[0];if(e){G.lock=e;e.lk=0;if(e.w.rest.length>1)A.lock()}}
 // 打ち始めが同じ綴りになる敵がいるとき、続きが合う方へ狙いを移す（zi+kan なら「地震」から「時間」へ）
 let ok=false;
 if(e&&e.w.show&&e.w.done&&!e.w.can(c)){const seq=e.w.done+c,o=alive().filter(x=>x!==e&&x.p>.03&&x.w.show&&!x.w.done).sort((x,y)=>y.p-x.p).find(x=>{const w=new Word(x.w.show,x.w.k);for(const q of seq)if(w.fin||!w.type(q))return false;return true});if(o){const lg=e.w.lg;for(const q of e.w.done)o.w.type(q);e.w.reset();o.w.lg=lg;e=G.lock=o;e.lk=0;A.lock()}}
 G.keys++;if(e&&e.w.type(c)){ok=true;AN.hit(e.w)}if(!ok){if(e){AN.miss(e.w,c);const k=e.w.rest[0];G.bad[k]=(G.bad[k]||0)+1;e.err=1}G.combo=0;G.gauge=Math.max(0,G.gauge-2);A.miss();hud();return}
 G.hit++;G.combo++;G.maxC=Math.max(G.maxC,G.combo);G.gauge=Math.min(60,G.gauge+1);e.pop=1;if(!e.tk)e.hit=Math.max(e.hit,.25);if(e.tk)A.tk('tick');else{A.key(e.w.done.length);vulcan(e)}
 if(!e.tk)for(let i=0;i<4;i++){const d=gx();PX.add({x:e.x,y:e.y,z:e.z+4,vx:d[0]*60,vy:d[1]*60,vz:d[2]*60,w:.05,s:.3+e.D*.0006,s2:.1,l:.3,c:[9,6,2],k:4,st:.06})}
 if(G.combo===40||G.combo===100)G.ban={t:0,a:G.combo+'コンボ'};
 if(e.w.fin){if(e.w.show){const nn=e.w.k.endsWith('ん')&&!e.w.done.endsWith('nn')&&!e.w.done.endsWith('xn');habit(nn?e.w.path.slice(0,-1):e.w.path)}if(e.w.show&&e.w.k.endsWith('ん')&&!e.w.done.endsWith('nn'))G.nAt=G.t;G.lock=null;if(e.tk)dock(e);else launch(e,e.b?18:clamp(e.w.done.length*.6,1,8))}hud()}
function special(){if(G.state!=='play'||G.gauge<60||G.cine||G.end)return;const a=foes().filter(e=>e.p>0);if(!a.length)return;G.gauge=0;if(!G.lock?.tk)G.lock=null;G.spin=docking()?0:1;G.kick=1;G.ban={t:0,a:'全弾発射',b:''};say('自機','全弾発射、フォックス・スリー！');a.forEach((e,i)=>{e.w.done+=e.w.rest;launch(e,e.b?30:6,i*.09)});shake(.5);hud()}
// クセを覚えたら、まだ打ち始めていない敵の表示もすぐ書き換える
HB.d=HB.fix(store.get('habit',{}));HB.on=store.get('habitOn',true);HB.save=()=>store.set('habit',HB.d);
function habit(l){if(l&&l.length&&HB.learn(l))for(const e of G.en)if(!e.doom&&!e.w.done&&e.w.show)e.w.reset()}
// 毎分約3300発ぶんの間隔で5発。砲口は常に機体の姿勢に追従し、曳光弾は敵へ収束する
function vulcan(e){G.gun=.22;for(let i=0;i<5;i++)G.q.push({t:G.t+.012+i*.018,f(){if(!PL.visible)return;V0.set(F22.gun[0],F22.gun[1],F22.gun[2]-F22.CG).applyMatrix4(PL.matrixWorld);const m=[V0.x,V0.y,V0.z],T=.11+e.D*.00011,z=e.z||-400,q=[e.x+R(-2.5,2.5),e.y+R(-2,2),z],v=[0,1,2].map(k=>(q[k]-m[k])/T),l=Math.hypot(...v),n=v.map(x=>x/l);
  PX.add({x:m[0]+n[0]*3,y:m[1]+n[1]*3,z:m[2]+n[2]*3,vx:v[0],vy:v[1],vz:v[2],w:0,s:.055+e.D*.0001,s2:.06+e.D*.0007,l:T,c:[10,5.6,1.7],k:4,st:.010});
  PX.add({x:m[0]+n[0]*.5,y:m[1]+n[1]*.5,z:m[2]+n[2]*.5,vx:0,vy:0,vz:0,w:0,s:R(.55,.85),s2:.35,l:.03,c:[10,6,2.2],k:1});PX.add({x:m[0],y:m[1],z:m[2],vx:n[0]*70,vy:n[1]*70,vz:n[2]*70,w:0,s:.09,s2:.05,l:.03,c:[10,6,2.2],k:4,st:.018});
  if(i%2)PX.add({x:m[0],y:m[1]+.1,z:m[2]-.3,vx:R(-1,0),vy:R(.3,1.5),vz:0,w:.10,s:.16,s2:.8,l:.3,c:smoke(),a:.26,vr:R(-2,2)})}})}
function unlock(skip){if(G.lock)AN.fin=AN.now();if(skip&&G.lock)G.lock.skip=G.t+4;if(G.lock){if(!G.lock.b)G.lock.w.reset();G.lock=null}} // 要塞の長い文だけは、護衛機を撃ちに離れても打った所まで残す
addEventListener('keydown',ev=>{if(ev.ctrlKey||ev.metaKey||ev.altKey)return;let k=ev.key;if((k==='Process'||k.length>1)&&/^Key[A-Z]$/.test(ev.code))k=ev.code[3];
 if(AN.open){if(k==='Escape'){ev.preventDefault();AN.show(false)}return}
 if(k==='Escape'){ev.preventDefault();if(ev.repeat)return;if(G.state==='play'){if(G.lock){unlock(1);G.esc=performance.now();A.cancel()}else if(performance.now()-(G.esc||0)>350)pause()}else if(G.state==='pause')resume();return}
 if(G.state!=='play'){if(k==='Enter'&&!ev.repeat&&!ev.target.closest?.('button')){if(G.state==='title')start();else if(G.state==='over'&&performance.now()-G.oAt>900)start();else if(G.state==='pause')resume()}return}
 if(k===' '||k==='Enter'){ev.preventDefault();if(!ev.repeat)special();return}if(k==='Backspace'){ev.preventDefault();if(G.lock){unlock(1);A.cancel()}return}
 if(ev.repeat)return;k=k.toLowerCase();if(/^[a-z-]$/.test(k)){ev.preventDefault();type(k)}else if(k==='ー')type('-')});

/* ---------- 毎フレームの更新 ---------- */
const Q0=new THREE.Quaternion,M0=new THREE.Matrix4,V0=V3(),E0=new THREE.Euler,ZZ=V3(1,1,1);
function step(rd){G.ts=Math.min(1,G.ts+rd*.55);const d=rd*G.ts,S=STG[G.stage];G.t+=d;const play=G.state==='play';if(play)AN.avail(!G.cine&&alive().some(e=>e.p>.03));const dkg=docking(),slow=dkg?.12:1; // 給油中は敵の接近をほぼ止める
 if(play&&!G.intro)G.playT+=d;X.u.uTime.value+=d;
 G.kick=Math.max(0,G.kick-rd*.8);const sp=G.sp*(1+G.kick*.5);G.oz=(G.oz-sp*d+32768*4)%32768;G.sz-=sp*d;X.u.uOff.value.z=G.oz;X.u.uSeaZ.value=G.sz;
 for(let i=G.q.length;i--;)if(G.q[i].t<=G.t)G.q.splice(i,1)[0].f();
 G.intro=Math.max(0,G.intro-rd);
 if(play&&!G.end&&G.wv>=0){if(!dkg)G.spawnT-=d;if(G.hp<=TKHP&&G.tkn>0&&!G.cine&&!G.intro&&!tkr()&&(G.tkT-=d)<=0)callTanker();if(G.left>0&&G.spawnT<=0&&foes().length<Math.min(LV[lv].max+DF[G.stage].add+(G.wv>>1),mode==='ch'?12:9)){spawn();G.left--;G.spawnT=LV[lv].gap*ez(DF[G.stage].gap)*Math.pow(.97,G.wv)*(mode==='ch'?.5:1)*R(.7,1.25)*({bb:2.1,dd:1.5}[G.en[G.en.length-1].ty]||1)}
  // 要塞の護衛機：要塞が見えてから順に出てくる。同時に出る数と総数には上限がある
  const bo=G.boss&&!G.left&&G.en.find(e=>e.b);if(bo&&!G.cine&&G.gd>0&&(G.gdT-=dkg?0:d)<=0&&foes().length-!bo.doom<(mode==='ch'?4:[2,3,4][lv])){spawn(1);G.gd--;G.gdT=LV[lv].gap*(mode==='ch'?.6:1.35)*R(.8,1.25);if(!G.gdS){G.gdS=1;say('僚機',G.stage===SEA?'空母から艦載機が上がった！　近い方から落とせ！':'要塞の両脇から護衛機だ！　近い方から落とせ！')}}
  if(!G.left&&!G.en.some(e=>!e.tk&&!e.sink)&&!G.ww&&!G.boss){G.ww=true;G.q.push({t:G.t+1.2,f:nextWave})}}
 // 自機
 const L=G.lock,tx=dkg?0:L?clamp(L.x/L.D*26,-9,9):Math.sin(G.t*.43)*6,ty=dkg?0:L?clamp((L.y-S.alt)/L.D*14,-3,5):Math.sin(G.t*.61)*2;const ox=G.px;G.px=lerp(G.px,tx,1-Math.exp(-d*1.5));G.py=lerp(G.py,ty,1-Math.exp(-d*1.4));const vx=(G.px-ox)/Math.max(d,.0005);G.roll=lerp(G.roll,clamp(-vx*.085,-1.05,1.05),1-Math.exp(-d*4));
 if(G.spin>0)G.spin=Math.max(0,G.spin-rd*1.05);const sr=ss(0,1,G.spin)*TAU;
 G.p.set(G.px,S.alt+G.py+Math.sin(G.t*2.3)*.12,0);PL.position.copy(G.p);G.ny=lerp(G.ny||0,dkg?0:L?clamp(-Math.atan2(L.x-G.px,L.D),-.30,.30):0,1-Math.exp(-d*5));G.np=lerp(G.np||0,dkg?0:L?clamp(Math.atan2(L.y-G.p.y,L.D),-.10,.26):0,1-Math.exp(-d*5));PL.rotation.set(.045*(1-Math.abs(G.np)*3)+G.np*.85+Math.sin(G.t*1.7)*.006,G.ny*.85-vx*.006,G.roll+sr+Math.sin(G.t*1.1)*.015,'YXZ');G.bay=Math.max(0,(G.bay||0)-d);{const q=PL.part,rr=clamp(-vx*.085-G.roll,-1,1)*.5+(G.spin>0?.45*Math.sin(G.spin*Math.PI):0),pt=clamp((ty-G.py)*.07,-.25,.3)+Math.sin(G.t*2.1)*.015;q.sR.rotation.x=-pt+rr*.35;q.sL.rotation.x=-pt-rr*.35;q.fR.quaternion.setFromAxisAngle(q.fR.ax,.05+rr*.55);q.fL.quaternion.setFromAxisAngle(q.fL.ax,.05-rr*.55);q.aR.quaternion.setFromAxisAngle(q.aR.ax,.02+rr*.8);q.aL.quaternion.setFromAxisAngle(q.aL.ax,.02-rr*.8);q.o=lerp(q.o,G.bay>0?1:0,1-Math.exp(-rd*14));q.d[0].rotation.z=-q.o*1.65;q.d[1].rotation.z=q.o*1.65;q.d2[0].rotation.z=q.o*1.5;q.d2[1].rotation.z=-q.o*1.5;G.gun=Math.max(0,(G.gun||0)-d);q.go=lerp(q.go,G.gun>0?1:0,1-Math.exp(-rd*(G.gun>0?45:9)));q.gd.rotation.z=q.go*1.45;q.bay.visible=q.o>.05}PL.updateMatrixWorld();
 const ap=1+G.kick*1.3+Math.sin(G.t*50)*.03;for(const a of AB){a.visible=PL.visible;a.matrix.copy(PL.matrixWorld).multiply(M0.makeTranslation(a.ox,.11,6.35)).multiply(M0.makeScale(.60,.33,7.0*ap));a.matrixWorldNeedsUpdate=true}if(PL.visible&&!G.demo)for(const a of AB){V0.set(a.ox,.11,6.6).applyMatrix4(PL.matrixWorld);for(let i=0;i<2;i++)PX.add({x:V0.x,y:V0.y,z:V0.z+i*1.6,vx:0,vy:0,vz:0,w:0,s:(i?.72:1.05)*ap,s2:1,l:d*1.9+.0001,c:(i?[1.2,1.6,4]:[4,1.7,.6]).map(v=>v*(G.stage===2?.6:1)),k:1})}G.abM.uniforms.uPow2.value=(G.stage===2?2.6:4.4)*ap;
 // 翼端の飛行機雲
 for(const r of RIB){V0.set(r.s*6.78,.12,4.1).applyMatrix4(PL.matrixWorld);for(const h of r.h)h[2]+=sp*d*.55;r.h.unshift([V0.x,V0.y,V0.z,PL.visible?clamp(Math.abs(G.roll)*1.3+G.kick+G.spin-.1,.05,1):0]);if(r.h.length>r.n)r.h.pop();const p=r.g.attributes.position.array,a=r.g.attributes.aA.array;for(let i=0;i<r.n;i++){const h=r.h[Math.min(i,r.h.length-1)],w=.05+i*.012;p.set([h[0]-w,h[1],h[2],h[0]+w,h[1]+.02,h[2]],i*6);a[i*2]=a[i*2+1]=h[3]*(1-i/r.n)*.55}r.g.attributes.position.needsUpdate=r.g.attributes.aA.needsUpdate=true}
 // 敵
 let al=-1;for(const e of G.en){if(e.tk)tkStep(e,rd,d);else{if((play||e.doom)&&!e.sink&&(e.lt>=9||e.lt>.9))e.p+=d*slow/e.dur*(e.doom?(e.b?0:.15):1)*(e===L?.85:1);place(e,d)}e.lk+=rd;for(const k of['err','pop','hit'])e[k]=Math.max(0,e[k]-rd*(k==='pop'?7:4));e.m.material.uniforms.uHit.value=e.hit*(e.b?.16:.6);const b=e.b;
  e.tr+=d;if(e.tr>(b?.05:.045)){e.tr=0;e.m.updateMatrixWorld();if(!b&&!e.tk&&e.p>.03)for(const h of TY[e.ty].ab.slice(0,2)){V0.set(...h).applyMatrix4(e.m.matrixWorld);PX.add({x:V0.x,y:V0.y,z:V0.z,vx:0,vy:0,vz:-150,w:0,s:1.3*e.sc,s2:5,l:1,c:smoke(),a:.20})}
   if(b&&e.hp<e.mx)for(let i=0;i<e.mx-e.hp;i++){V0.set([70,-120,150,-60][i],8,20).applyMatrix4(e.m.matrixWorld);PX.add({x:V0.x,y:V0.y,z:V0.z,vx:R(-9,9),vy:R(4,16),vz:-260,w:0,s:9,s2:46,l:R(1.4,2.2),h:.8,c:[.14,.13,.13],a:.85,vr:R(-.5,.5)})}}
  if(R()<d*40)for(const h of TY[e.ty].ab){V0.set(...h).applyMatrix4(e.m.matrixWorld);PX.add({x:V0.x,y:V0.y,z:V0.z,vx:0,vy:0,vz:0,w:0,s:(b?17:3.6)*e.sc,s2:(b?9:2)*e.sc,l:.09,c:G.stage===2?[2.4,1.1,.4]:[5,2,.6],k:1})}
  const sv=TY[e.ty].sea;e.near=play&&!e.tk&&!e.doom&&!e.dead&&(sv?e.p>=.72:e.D<=(b?NEAR.boss:NEAR.foe));if(e.near)al=Math.max(al,b?.35:clamp((e.p-.64)/.36,0,1));
  if(!e.tk&&e.p>=(b?.95:1)&&!e.doom&&!e.dead&&play){if(L===e)G.lock=null;if(b||sv){e.p=b?.35:.45;if(b)e.w.reset();if(sv)salvo(e);for(let i=0;i<(b?2:1);i++)foe(e,i*.3)}else{foe(e,0);e.dead=true;boom(e.x,e.y,e.z,4,0,{lite:1,q:1,rip:0})}}}if(al>=0&&!G.demo)A.alert(al);
 if(G.stage===SEA)seaStep(rd,d,sp);else if(A.rv)A.rotor(0);
 G.en=G.en.filter(e=>!e.dead||(drop(e),false));
 // ミサイル
 for(const m of G.mi){if((m.d-=d)>0)continue;if(!m.s){if(m.foe)m.s=[m.e0.x,m.e0.y,m.e0.z];else{ // 射出機で弾倉から真下へ押し出し、機体から離れてからモーターに点火する
   m.dr+=d;const k=Math.min(1,m.dr/DROP);V0.set(m.o[0],m.o[1]-(3.1*k-.5*k*k),m.o[2]+.35*k*k).applyMatrix4(PL.matrixWorld);m.m.position.copy(V0);m.m.quaternion.copy(PL.quaternion);m.m.scale.setScalar(.74);m.m.visible=true;if(k<1)continue;
   m.s=[V0.x,V0.y,V0.z];const N=V3(0,0,-1).applyQuaternion(PL.quaternion);m.nose=[N.x,N.y,N.z];const T=[V0.x-N.x*1.9,V0.y-N.y*1.9,V0.z-N.z*1.9];
   PX.add({x:T[0],y:T[1],z:T[2],vx:0,vy:0,vz:0,w:0,s:2.4,s2:.8,l:.14,c:[9,4.6,1.5],k:1});for(let i=0;i<7;i++)PX.add({x:T[0],y:T[1],z:T[2],vx:R(-3,3),vy:R(-3,2),vz:R(4,22),w:.25,wa:1,s:.5,s2:R(2,3.4),l:R(.4,.8),h:i<3?.8:0,c:smoke(),a:.7,vr:R(-2,2)})}m.m.visible=true}
  const ot=m.t;m.t=Math.min(1,m.t+d*(m.foe?Math.min(1,slow*1.4):1)/m.T);const f=t=>.28*t+.72*t*t,n=X.q>1?5:X.q?9:12;let P=m.pp||m.s;for(let i=1;i<=n;i++){const t=lerp(ot,m.t,i/n),q=m.foe?[0,1,2].map(k=>lerp(m.s[k],G.p.getComponent(k),t)+(k<2?Math.sin(t*9+k)*6*(1-t)*t*4:0)):mpos(m,f(t)),D=Math.max(20,-q[2]),bk=(1-i/n)*sp*d;PX.add({x:q[0]+R(-.2,.2),y:q[1]+R(-.2,.2),z:q[2]+bk*.4,vx:R(-1.5,1.5),vy:R(-1,1.5),vz:0,w:.42,s:.42+D*.0028,s2:1.8+D*.0078,l:R(.7,1.25),h:i>n-3?.5:0,c:m.foe?[.35,.33,.33]:smoke(),a:.72,vr:R(-1,1)});m.pv=P;P=q}
  m.m.position.set(...P);if(m.pv){V0.set(P[0]-m.pv[0],P[1]-m.pv[1],P[2]-m.pv[2]).normalize();if(V0.lengthSq()>.5)m.m.quaternion.setFromUnitVectors(V3(0,0,-1),V0)}m.pp=P;m.m.scale.setScalar(m.foe?1+Math.max(0,-P[2])*.0032:.74+Math.max(0,-P[2])*.0034);const D=Math.max(10,-P[2]);PX.add({x:P[0],y:P[1],z:P[2]+2,vx:0,vy:0,vz:0,w:0,s:1.5+D*.017,s2:1,l:.07,c:[7,3.2,.9],k:1});
  if(m.t>=1){X.s.remove(m.m);m.dead=true;m.foe?hurt():hitE(m,...P)}}
 G.mi=G.mi.filter(m=>!m.dead);
 if(R()<d*30&&!G.demo)PX.add({x:R(-60,60),y:G.p.y+R(-26,30),z:-420,vx:0,vy:0,vz:60,w:1,s:.05,s2:.05,l:1.6,c:S.sunC.map(v=>v*.07),k:4,st:.12});
 PX.step(d,sp);LT.step(d,sp);VOL.step(d,sp);
 // 破片
 G.ch.forEach((c,i)=>{if(c.l>0){c.l-=d;c.vy-=38*d;c.x+=c.vx*d;c.y+=c.vy*d;c.z+=(c.vz+sp*c.w)*d;c.r+=c.vr*d;c.w=Math.min(1,c.w+d*.3);if(c.tr&&R()<d*34)PX.add({x:c.x,y:c.y,z:c.z,vx:0,vy:0,vz:0,w:c.w,s:c.s0*.05,s2:c.s0*.2,l:.8,h:.8,c:smoke().map(v=>v*.35),a:.7});Q0.setFromAxisAngle(c.ax,c.r);M0.compose(V0.set(c.x,c.y,c.z),Q0,V3(c.s,c.s,c.s))}else M0.makeScale(0,0,0);CH.setMatrixAt(i,M0)});CH.instanceMatrix.needsUpdate=true;
 G.shake*=Math.exp(-3.6*rd);G.fl=Math.max(0,G.fl-rd*1.9);G.red=Math.max(0,G.red-rd*.9);G.fv=lerp(G.fv||0,G.fade?1:0,1-Math.exp(-rd*5));for(const r of G.rip)r.t+=rd*1.5;G.rip=G.rip.filter(r=>r.t<1);for(const p of G.pops||[])p.t+=rd;G.pops=(G.pops||[]).filter(p=>p.t<1.1);if(G.ban&&(G.ban.t+=rd)>2.2)G.ban=null;
 if(G.say&&(G.say.t-=rd)<=0)G.say=null;if(!G.say&&G.radio.length&&!G.demo){const[w,s]=G.radio.shift();G.say={w,s,t:.9+s.length*.045};chat(w,s);A.radio()}typing(rd)
 camera(rd,S)}
// 接近警報を出す距離（m）。要塞は大きく、離れた位置から撃ってくるので遠めにとる
const NEAR={foe:300,boss:750};
function foe(e,dl){const m=new THREE.Mesh(MISG,G.misM);m.visible=false;m.frustumCulled=false;X.s.add(m);G.mi.push({foe:1,e0:{x:e.x,y:e.y,z:e.z},m,d:dl,t:0,T:e.b||TY[e.ty].sea?1.5:.75})}
const CUT=[[[10,3.6,-12],[5.6,1.9,-15],[0,.4,-1.5]],[[-7,2.6,13],[-11.5,4,9],[0,.5,0]],[[4.2,2.6,-8.5],[6.2,1.8,-5.5],[0,.5,-3.2]],[[14,-2.6,-4],[12.5,3,3],[0,.3,0]],[[-5,7.5,-9],[-9.5,4,-5],[0,.2,-.5]]];
function camera(d,S){const c=X.cam,sh=G.shake*G.shake;let fov=c.aspect<1?72:58;c.clearViewOffset&&c.view&&c.clearViewOffset();c.up.set(0,1,0);
 if(G.demo){const T=G.title;T.t+=d;if(T.t>8.5)$('cut').classList.add('on');if(T.t>9){T.t=0;T.i=(T.i+1)%CUT.length;setStage(st0);$('cut').classList.remove('on')}const[a,b,l]=CUT[T.i],k=T.t/9,w=c.aspect<1?2.05:1.32;c.position.set(G.p.x+lerp(a[0],b[0],k)*w,G.p.y+lerp(a[1],b[1],k)*w,lerp(a[2],b[2],k)*w);c.lookAt(G.p.x+l[0],G.p.y+l[1],l[2]);fov=c.aspect<1?50:42;if(c.fov!==fov){c.fov=fov}
  const W=X.pw,H=X.ph;c.aspect<1.1?c.setViewOffset(W,H,0,H*.20,W,H):c.setViewOffset(W,H,-W*.13,H*.045,W,H);c.updateProjectionMatrix();return}
 const k=c.aspect<1?1.35:1,t=ss(0,1,clamp(G.intro/2.6,0,1));G.cx=lerp(G.cx??0,G.px*.62,1-Math.exp(-d*3));G.cy=lerp(G.cy??0,G.py*.6,1-Math.exp(-d*3));
 const B=V3(G.cx,S.alt+G.cy+5.7*k,29.5*k-G.kick*3),F=V3(G.p.x-11.5,G.p.y+2,-12.5);c.position.copy(B).lerp(F,t);if(t>0)c.position.x-=Math.sin(t*Math.PI)*22;
 V0.set(G.cx*.75+G.px*.1,S.alt+G.cy*.7+6.4*k,-120);if(G.cine&&G.boss2){const e=G.boss2;V0.lerp(V3(e.x*.11,S.alt+(e.y-S.alt)*.11,-90),.8);fov*=.72}G.look.lerp(V0,G.cine?1-Math.exp(-d*2.5):1-Math.exp(-d*8));if(t>.001)V0.copy(G.look).lerp(V3(G.p.x,G.p.y+.5,-2),Math.min(1,t*1.8));else V0.copy(G.look);
 c.lookAt(V0);c.rotateZ(G.roll*.22+(fx?Math.sin(G.t*71)*sh*.02:0));if(fx){c.position.x+=Math.sin(G.t*83)*sh*.8;c.position.y+=Math.sin(G.t*97+1)*sh*.8;c.rotateX(Math.sin(G.t*61)*sh*.012)}
 G.fov=lerp(G.fov||fov,fov+G.kick*14,1-Math.exp(-d*4));c.fov=G.fov;c.updateProjectionMatrix()}
function render(){PX.draw();{const F=X.fin.uniforms;F.uHtR.value=0;if(X.u.uHQ.value>1.5&&PL.visible){X.cam.updateMatrixWorld();const a=V3(0,.1,6.8).applyMatrix4(PL.matrixWorld),b=V3(0,.1,17.5).applyMatrix4(PL.matrixWorld),d=a.distanceTo(X.cam.position);a.project(X.cam);b.project(X.cam);if(a.z<1&&b.z<1){F.uHeat.value.set(a.x*.5+.5,a.y*.5+.5,b.x*.5+.5,b.y*.5+.5);F.uHtR.value=clamp(.62/d/Math.tan(X.cam.fov*Math.PI/360),.0,.12)}}}const k=X.fin.uniforms.uSk.value;for(let i=0;i<4;i++){const r=G.rip[i];r?k[i].set(r.x,r.y,r.m*Math.sqrt(r.t),r.a*(1-r.t)):k[i].set(0,0,0,0)}
 X.render({p:G.p,ab:fx?G.shake*.006+G.kick*.012:0,red:G.red*(fx?1:.6),fl:Math.min(1,G.fl+(G.fv||0)),exp:1,cin:0});drawHud();if(!$('deck').hidden)mfd()}

/* ---------- HUD ---------- */
const hc=$('hudc'),h=hc.getContext('2d');let HW=900,HH=600,HU=1;
const HF='"Saira Semi Condensed","Arial Narrow",sans-serif',JF='"Zen Kaku Gothic New","Hiragino Sans","Yu Gothic UI",Meiryo,sans-serif',GR='#a9ffd0',RE='#ff5140',YE='#ffe27a',AL='#ffd400';
const mw=new Map();function wid(f,t){const k=f+t;let v=mw.get(k);if(v===undefined){h.font=f;v=h.measureText(t).width;if(mw.size>900)mw.clear();mw.set(k,v)}return v}
const prj=(x,y,z)=>{V0.set(x,y,z).project(X.cam);return{x:(V0.x*.5+.5)*HW,y:(.5-V0.y*.5)*HH,b:V0.z>1}};
function tx(s,x,y,sz,c,al='left',f=HF,w=500){h.font=`${w} ${sz}px ${f}`;h.textAlign=al;h.fillStyle=c;h.shadowColor='#001018';h.shadowBlur=4;h.fillText(s,x,y);h.shadowBlur=0}
function drawHud(){h.setTransform(HD,0,0,HD,0,0);h.clearRect(0,0,HW,HH);if(G.demo||G.state==='over')return;const U=HU,S=STG[G.stage];h.textBaseline='middle';h.lineCap='butt';
 const vis=clamp(1.5-G.intro,0,1);h.globalAlpha=vis;if(!vis)return;const nar=HW<620;
 // 姿勢の目盛りと速度・高度
 h.strokeStyle=GR;h.lineWidth=1.4;h.shadowColor='#001018';h.shadowBlur=3;const cx=HW/2,cy=HH*.40;if(!nar&&!G.cine){h.save();h.globalAlpha=vis*.55;h.translate(cx,cy);h.rotate(-G.roll*.35);for(const i of[-1,1]){h.beginPath();h.moveTo(i*150*U,0);h.lineTo(i*215*U,0);h.lineTo(i*215*U,8*U);h.stroke();for(const j of[-1,1]){h.setLineDash(j>0?[9,6]:[]);h.beginPath();h.moveTo(i*165*U,j*92*U);h.lineTo(i*205*U,j*92*U);h.stroke()}h.setLineDash([])}h.restore();
  h.globalAlpha=vis*.9;for(const[s,v,l]of[[-1,2140+G.kick*600+Math.sin(G.t)*8,'速度'],[1,(S.alt+G.py)*3.28,'高度']]){const x=cx+s*Math.min(HW*.33,360*U);h.beginPath();h.moveTo(x,cy-88*U);h.lineTo(x,cy+88*U);h.stroke();const st=s<0?20:100,px=s<0?.62:.17;for(let q=Math.ceil((v-86*U/px*1)/st)*st;q<v+86*U/px;q+=st){const y=cy+(v-q)*px;if(Math.abs(y-cy)>86*U)continue;h.beginPath();h.moveTo(x,y);h.lineTo(x+s*(q%(st*5)?6:12)*U,y);h.stroke()}
   h.fillStyle='#04161ccc';const w=66*U,bx=s<0?x-w-14*U:x+14*U;h.fillRect(bx,cy-14*U,w,28*U);h.strokeRect(bx,cy-14*U,w,28*U);tx(Math.round(v),bx+w/2,cy+1,19*U,GR,'center',HF,600);tx(l,bx+w/2,cy-26*U,13,GR,'center',JF)}}
 h.shadowBlur=0;h.globalAlpha=vis;
 if(G.ban){const t=G.ban.t,k=clamp(Math.min(t*5,(2.2-t)*3.5),0,1),z=Math.min(46*U,HW/(G.ban.a.length*1.15)),y=HH*.27;h.globalAlpha=k*vis;const q=h.createLinearGradient(0,0,HW,0),c=G.ban.r?'110,8,4':'2,20,28';q.addColorStop(0,`rgba(${c},0)`);q.addColorStop(.3,`rgba(${c},.62)`);q.addColorStop(.7,`rgba(${c},.62)`);q.addColorStop(1,`rgba(${c},0)`);h.fillStyle=q;const bh=z*(G.ban.b?2.4:1.7);h.fillRect(0,y-bh/2,HW,bh);h.fillStyle=G.ban.r?RE:'#ffffffb0';h.fillRect(cx-HW*.32*k,y-bh/2,HW*.64*k,1.5);h.fillRect(cx-HW*.32*k,y+bh/2,HW*.64*k,1.5);tx(G.ban.a,cx,y-(G.ban.b?z*.32:0),z,'#fff','center',JF,900);if(G.ban.b)tx(G.ban.b,cx,y+z*.68,Math.max(14,z*.38),'#fff','center',JF,500)}
 h.globalAlpha=vis;
 // 目標
 const Ls=[];for(const e of G.en){if(e.tk>1||e.sink)continue;const p=prj(e.x,e.y,e.z);if(p.b||e.p<=.01)continue;const rm=p.y<190?(nar?70:120):0,L=e===G.lock,b=e.b,sv=TY[e.ty].sea,au=e.tk,r=b?clamp(105*e.sc/e.D*HH*.9,60*U,(sv?130:230)*U):clamp(TY[e.ty].r*e.sc/e.D*HH*.95,15*U,70*U),n=e.near,c=au?TKC:e.doom||L?RE:n?AL:GR,pu=n?.5+.5*Math.sin(G.t*(14+16*clamp((e.p-.64)/.36,0,1))):0;
  h.strokeStyle='#00101899';h.lineWidth=4;const bx=()=>{h.beginPath();if(L||e.doom){const k=1+2.2*Math.pow(1-clamp(e.lk/.22,0,1),2),q=r*k*(b?.62:1.18);h.save();h.translate(p.x,p.y);h.rotate(Math.PI/4+(e.doom?G.t*3:0));h.strokeRect(-q*.8,-q*.8,q*1.6,q*1.6);h.restore();}if(!n)h.strokeRect(p.x-r,p.y-r,r*2,r*2)};bx();h.strokeStyle=c;h.lineWidth=L||e.doom?2.2:1.5;bx();if(n){const q=r+2+pu*3;h.fillStyle=AL;h.globalAlpha=vis*(.03+.08*pu);h.fillRect(p.x-q,p.y-q,q*2,q*2);h.globalAlpha=vis;h.strokeStyle='#00101899';h.lineWidth=6.5;h.strokeRect(p.x-q,p.y-q,q*2,q*2);h.strokeStyle=AL;h.lineWidth=3.5;h.strokeRect(p.x-q,p.y-q,q*2,q*2);h.strokeStyle=c}
  if(L){h.globalAlpha=vis*.5;h.beginPath();h.moveTo(cx,HH*.62);h.lineTo(p.x+(cx-p.x)*.12,p.y+(HH*.62-p.y)*.12);h.stroke();h.globalAlpha=vis}
  tx(Math.round(e.D)+' m',p.x+r+(n?12:5),p.y-r+7,14*Math.max(U,.9),n?AL:c,'left',HF,600);if(n||au)tx(au?'補給機':'接近',p.x,p.y-r-15,17*Math.max(U,.9),au?TKC:AL,'center',JF,900);
  if(e.doom)continue;const z=clamp(25*U,19,31)*(L?1.2:1),one=e.w.k.length===1&&!e.w.show,fr=`600 ${one?z*1.75:e.w.show?z*.98:z*1.2}px ${HF}`,fj=`700 ${z*1.2}px ${JF}`,wr=wid(fr,e.w.done+e.w.rest),w=Math.max(wr,e.w.show?wid(fj,e.w.show):0)+z*.9,hh=e.w.show?z*2.75:one?z*2:z*1.65;
  Ls.push({e,L,z,fr,fj,wr,w,h:hh,b,r,x:clamp(p.x,w/2+6,HW-w/2-6-rm),y:clamp(p.y+r+hh/2+6,(p.x<170?96:70)+hh/2,HH-hh/2-(docking()?64:8))})}
 Ls.sort((a,b)=>b.b-a.b||b.L-a.L||b.y-a.y);for(let i=1;i<Ls.length;i++)for(let q=0;q<4;q++)for(let j=0;j<i;j++){const a=Ls[i],b=Ls[j];if(Math.abs(a.x-b.x)<(a.w+b.w)/2+4&&Math.abs(a.y-b.y)<(a.h+b.h)/2+4)a.y=b.y+(a.y<b.y&&b.y-(a.h+b.h)/2-5>70+a.h/2?-1:1)*((a.h+b.h)/2+5)}
 h.textAlign='left';for(const o of Ls.reverse()){const{e,z}=o,x=o.x+Math.sin(e.err*30)*8*e.err,y=o.y;h.globalAlpha=vis*(G.lock&&!o.L?.75:1);h.fillStyle=e.err>.1?'#8c1410ee':o.L?'#061a22ee':'#061a22b8';h.fillRect(x-o.w/2,y-o.h/2,o.w,o.h);if(e.tk){h.strokeStyle=TKC;h.lineWidth=2;h.strokeRect(x-o.w/2,y-o.h/2,o.w,o.h);const q=clamp(e.life/e.lf0,0,1);h.fillStyle='#061a22d0';h.fillRect(x-o.w/2,y+o.h/2+2,o.w,6);h.fillStyle=q<.3?RE:TKC;h.fillRect(x-o.w/2,y+o.h/2+3,o.w*q,4)}h.fillStyle=e.tk?TKC:o.L?RE:e.near?AL:GR;h.fillRect(x-o.w/2,y-o.h/2,o.w,o.L||e.near?3:1.5);let ry=y+1;
  if(e.w.show){const sw=wid(o.fj,e.w.show),sx=x-sw/2,sy=y-z*.54;h.font=o.fj;h.fillStyle='#fff';h.fillText(e.w.show,sx,sy);if(e.w.done){ // 打ち終えた所までを暗くし、境目に黄色の線を引く
   const q=e.w.prog(),ch=[...e.w.show],f=q|0,a=ch.slice(0,f).join(''),px=wid(o.fj,a)+(ch[f]?(wid(o.fj,a+ch[f])-wid(o.fj,a))*(q-f):0);h.save();h.beginPath();h.rect(sx-1,sy-z,px+1,z*2);h.clip();h.fillStyle='#061a22';h.fillText(e.w.show,sx,sy);h.fillStyle='#6f98a0';h.fillText(e.w.show,sx,sy);h.restore();h.fillStyle=YE;h.fillRect(sx,sy+z*.68,px,2.5)}ry=y+z*.80}h.font=o.fr;const x0=x-o.wr/2,dw=e.w.done?wid(o.fr,e.w.done):0;h.fillStyle='#6f98a0';h.fillText(e.w.done,x0,ry);h.fillStyle=o.L?YE:'#fff';h.fillText(e.w.rest,x0+dw,ry);if(o.L)h.fillRect(x0+dw,ry+z*.53,wid(o.fr,e.w.rest[0]||''),2.5);
  if(e.mx>1)for(let i=0;i<e.mx;i++){h.fillStyle=i<e.hp?RE:'#ffffff38';h.fillRect(x-o.w/2+i*o.w/e.mx+2,y-o.h/2-12,o.w/e.mx-4,7)}}
 h.globalAlpha=vis;
 for(const p of G.pops||[]){const q=prj(p.x,p.y,p.z);if(q.b)continue;h.globalAlpha=vis*clamp((1.1-p.t)*3,0,1);const k=p.t<.12?lerp(1.9,1,p.t/.12):1;tx(p.s,clamp(q.x,90,HW-90),Math.max(90,q.y-58*U-p.t*26),(nar?19:24)*U**.5*k,p.c||'#fff','center',JF,900)}
 {const e=tkr();if(e&&(e.tk===2||e.tk===3)&&!G.cine){const w=Math.min(HW*.5,420*U),y=nar?HH-34:HH-30*U,q=clamp(G.hp/100,0,1);h.fillStyle='#03141ecc';h.fillRect(cx-w/2-3,y-3,w+6,14);h.fillStyle=TKC;h.fillRect(cx-w/2,y,w*q,8);tx(e.tk===2?'補給機に接続中':'給油・修理中　耐久 '+Math.round(G.hp)+'%',cx,y-16*U,20*Math.max(U,.85),TKC,'center',JF+','+HF,900)}}
 const wn=G.mi.some(m=>m.foe);if(wn&&Math.sin(G.t*30)>-.2)tx('ミサイル警報',cx,HH*.5,30*Math.max(U,.8),RE,'center',JF,900);h.globalAlpha=1;
}

/* ---------- 画面の切り替え ---------- */
let HD=1;const touch=matchMedia('(pointer:coarse)').matches;
function resize(){const r=$('stage').getBoundingClientRect();HW=Math.max(280,r.width);HH=Math.max(200,r.height);HD=Math.min(devicePixelRatio||1,2);hc.width=HW*HD;hc.height=HH*HD;HU=clamp(Math.min(HW/960,(HH+($('deck').offsetHeight||0)*.8)/640),.62,1.4);if(X.r)X.size(HW,HH);G.dirty=1}
function hud(){if(G.demo)return;$('score').textContent=G.score.toLocaleString();$('wave').textContent=STG[G.stage].name+(G.wv<0?'':G.wv===3?(G.stage===SEA?'　空母戦':'　要塞戦'):'　第'+(G.wv+1)+'波');$('cb').hidden=G.combo<5;$('combo').textContent=G.combo}
function show(s){G.state=s;$('bAnaT').hidden=s!=='title';$('cut').classList.remove('on');for(const i of['title','pause','over'])$(i).hidden=i!==s;$('hud').hidden=s==='title'||s==='over';$('bPause').hidden=s!=='play';$('kb').hidden=!(touch&&s==='play');$('deck').hidden=s!=='play'&&s!=='dying';$('hud').hidden=$('deck').hidden;$('tools').hidden=s==='play';resize()}
function best(){const b=store.get('best',{})[mode+lv+st0];$('best').textContent=b?'最高記録　'+b.toLocaleString()+' 点':'';$('modeN').textContent={ja:'漢字とかなをローマ字で打つ',en:'短い語から長い語まで',ch:'キーを1つずつ。指ならしに'}[mode];$('lvN').textContent=['ゆっくり近づく。敵は少なめ','ほどよい速さと数','速く、数も多い。被弾も重い'][lv]}
function start(){A.init();document.activeElement?.blur();G.dead=0;PL.visible=true;G.oz=OZ[st0];setStage(st0);reset(false);AN.reset();G.cnt=st0*4;G.boss=false;show('play');A.stopM(.1);hud()}
function habitUI(){const l=HB.list();$('bHab').textContent='打ち方の学習 '+(HB.on?'オン':'オフ');$('hab').textContent=!HB.on?'標準の綴り（ji、shi、chi など）で表示します。':l.length?'覚えた打ち方：'+l.join('、'):'まだ標準と違う打ち方は見つかっていません。';$('bHabR').disabled=!Object.keys(HB.d).length}
function pause(){habitUI();show('pause');A.wind(0)}function resume(){A.init();document.activeElement?.blur();AN.cut=1;show('play')}
function title(){AN.save();G.title={i:0,t:0};PL.visible=true;setStage(st0);reset(true);G.roll=0;show('title');best()}
function finish(win){const acc=G.keys?G.hit/G.keys:0,kpm=G.playT>1?G.hit/G.playT*60:0,p=kpm*acc*acc*(win?1.15:1),rk=p>=300?'S':p>=210?'A':p>=140?'B':p>=75?'C':'D';if(win)G.score+=Math.max(0,G.hp)*200;const b=store.get('best',{}),k=mode+lv+st0,nw=G.score>(b[k]||0);if(nw){b[k]=G.score;store.set('best',b)}
 AN.save();const bad=AN.weak().join(' ')||'なし';$('oT').textContent=win?'作戦完了':'撃墜された';$('rank').textContent=rk;$('oS').textContent=G.score.toLocaleString()+' 点'+(nw&&G.score?'　新記録':'');
 $('stats').innerHTML=[['撃墜数',G.kills],['到達空域',STG[G.stage].name],['最大コンボ',G.maxC],['正確さ',Math.round(acc*100)+'%'],['1分あたり打鍵',Math.round(kpm)],['苦手な文字',bad]].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');G.oAt=performance.now();for(const e of G.en)drop(e);G.en=[];for(const m of G.mi)X.s.remove(m.m);G.mi=[];HV.cv&&cvShow(0);G.demo=true;PL.visible=true;G.fade=0;show('over')}
$('kb').innerHTML=['qwertyuiop','asdfghjkl-','zxcvbnm'].map((r,i)=>'<div>'+(i===2?'<button class="w" data-k="back">解除</button>':'')+[...r].map(c=>`<button data-k="${c}">${c}</button>`).join('')+(i===2?'<button class="w" data-k="sp">全弾</button>':'')+'</div>').join('');
$('kb').addEventListener('pointerdown',e=>{const k=e.target.dataset?.k;if(!k)return;e.preventDefault();k==='sp'?special():k==='back'?unlock(1):type(k)});
for(const[id,get,set]of[['mode',()=>mode,v=>mode=v],['lv',()=>lv,v=>lv=+v],['stage0',()=>st0,v=>{st0=+v;if(G.state==='title'){G.title.t=0;setStage(st0)}}]]){const i=document.querySelector(`#${id} input[value="${get()}"]`);if(i)i.checked=true;$(id).addEventListener('change',e=>{set(e.target.value);store.set(id==='stage0'?'stage':id,get());best()})}
// 画質：自動はGPUの名前で選び、動かしながら解像度を微調整する
const GQ=['auto','hi','mid','std','lo'],GI={hi:0,mid:1,std:2,lo:3};if(!GQ.includes(gfx))gfx='auto';
X.choose=()=>{if(gfx!=='auto')return GI[gfx];const g=X.gpu||'';if(touch)return 3;if(/RTX\s*(40[789]0|50[789]0|3080|3090)|RX\s*(6[89]\d0|7[89]\d0|90\d0)/i.test(g))return 0;if(/RTX|RX\s*[67]\d{3}|Arc\(?.*[AB]\d{3}|Apple M/i.test(g))return 1;if(/SwiftShader|Basic Render/i.test(g))return 3;return 2};
const gName=()=>{const m=(X.gpu||'').match(/(GeForce [^(,/]+|Quadro [^(,/]+|Radeon[^(,/]+|Intel[^,]*?Graphics[^(,/]*|Arc[^(,/]+|Apple [^,)]+)/);return m?m[1].trim():(X.gpu||'不明')};
const tog=()=>{$('bSnd').textContent='音 '+(A.on?'オン':'オフ');$('bFx').textContent='ゆれ・閃光 '+(fx?'オン':'オフ');$('bGfx').textContent='画質 '+(gfx==='auto'?'自動（'+Q[X.q].n+'）':Q[X.q].n);$('bFps').textContent='fps表示 '+(G.showFps?'オン':'オフ');$('gpu').textContent='使用中のGPU：'+gName()};
const setQ=()=>{X.q=X.choose();X.ds=1;GV.reset();if(X.r)resize();tog()};
// 滑らかさの番人：GPUの実測時間（なければフレーム間隔）を見て、描画解像度を上げ下げする
const GV={reset(){this.n=0;this.f=[];this.ms=0;this.c=0;this.cool=1;this.up=6},per:16.7,
 tick(rd){if(rd<=0||rd>.4||document.hidden){return}this.f.push(rd*1000);if(this.f.length>90)this.f.shift();if(X.msn!==this.lm){this.lm=X.msn;this.ms=this.ms?this.ms*.92+X.ms*.08:X.ms;this.c++}this.cool-=rd;this.n++;
  if((this.n%30)===0&&this.f.length>=60){const a=[...this.f].sort((x,y)=>x-y);this.per=clamp(a[18],8.3,16.8);this.avg=this.f.reduce((x,y)=>x+y,0)/this.f.length;if(G.showFps)$('fps').textContent=Math.round(1000/this.avg)+' fps　'+(this.c>20?'描画 '+this.ms.toFixed(1)+' ms　':'')+Q[X.q].n+' '+Math.round(X.ds*100)+'%'}
  if(this.cool>0||this.n<90)return;const lo=Q[X.q].lo;let d=X.ds;
  if(this.c>30){const b=this.per*.80;if(this.ms>b)d=X.ds*clamp(Math.sqrt(b*.9/this.ms),.72,.96);else if(this.ms<b*.62&&X.ds<1)d=X.ds*1.09}
  else{if(this.avg>Math.min(19.5,this.per*1.35)||this.avg>19.5){d=X.ds*.88;this.up=Math.min(60,this.up*2)}else if(X.ds<1&&(this.idle=(this.idle||0)+1)>this.up*20){d=X.ds*1.08;this.idle=0}}
  d=clamp(d,lo,1);if(Math.abs(d-X.ds)<.02){if(gfx==='auto'&&X.q<3&&X.ds<=lo+.01&&(this.c>30?this.ms>this.per*1.15:this.avg>24)){X.q++;X.ds=1;this.reset();this.cool=2.5;resize();tog()}else this.cool=.4;return}
  X.ds=d;this.n=60;this.f=[];this.ms=0;this.c=0;this.cool=1.3;resize()}};GV.reset();
$('bSnd').onclick=()=>{A.set(!A.on);store.set('snd',A.on);tog()};$('bFx').onclick=()=>{fx=!fx;store.set('fx',fx);tog()};$('bGfx').onclick=()=>{gfx=GQ[(GQ.indexOf(gfx)+1)%GQ.length];store.set('gfx',gfx);setQ()};G.showFps=store.get('fps',false);$('fps').hidden=!G.showFps;$('bFps').onclick=()=>{G.showFps=!G.showFps;store.set('fps',G.showFps);$('fps').hidden=!G.showFps;tog()};
const rehint=()=>{for(const e of G.en)if(!e.doom&&!e.w.done&&e.w.show)e.w.reset();habitUI()};$('bHab').onclick=()=>{HB.on=!HB.on;store.set('habitOn',HB.on);rehint()};$('bHabR').onclick=()=>{HB.d={};HB.save();rehint()};
$('ver2').textContent='蒼穹タイピング　'+$('ver').textContent;$('bStart').onclick=$('bAgain').onclick=start;$('bResume').onclick=resume;$('bPause').onclick=pause;$('bQuit').onclick=$('bTitle').onclick=title;
addEventListener('blur',()=>G.state==='play'&&pause());document.addEventListener('visibilitychange',()=>document.hidden&&G.state==='play'&&pause());
let lt=0;function loop(t){const rd=(t-lt)/1000;lt=t;const d=clamp(rd||0,0,.05);
 if(G.state!=='pause')GV.tick(rd);
 if(G.state!=='pause'){step(d);render()}else if(G.dirty)render();G.dirty=0;A.music(G.state==='play'||G.state==='dying',G.boss,G.state==='title'||G.state==='over');A.wind(G.state==='play'?.10+G.kick*.2:0);if(!window.__stop)requestAnimationFrame(loop)}
$('load').textContent='空と海を準備しています';
requestAnimationFrame(()=>setTimeout(async()=>{try{if(!window.THREE)throw Error('three');X.init($('cv'));await F22.load();PX.init();VOL.init();setup();setQ();title();step(.016);VOL.add(0,G.p.y,-300,9,[1,1,1],.1,0);VOL.step(0,0);render();VOL.l=[];VOL.step(0,0);$('load').hidden=true;try{document.fonts.load('900 30px "Zen Kaku Gothic New"','撃墜');document.fonts.load('600 20px "Saira Semi Condensed"').then(()=>mw.clear());document.fonts.addEventListener('loadingdone',()=>mw.clear())}catch{}requestAnimationFrame(loop);window.__ready=1}
 catch(e){console.error(e);$('load').textContent=window.THREE?'このブラウザでは3D表示（WebGL2）が使えません。ハードウェアアクセラレーションを有効にするか、別のブラウザでお試しください。':'3Dライブラリを読み込めませんでした。通信を確認して開き直してください。'}},30));
