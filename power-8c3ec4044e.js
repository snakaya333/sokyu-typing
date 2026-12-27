// パワーアップ：正確な連続撃墜でバルカンがレーザーになり、金色のエース機を落とすと覚醒する
const STK=()=>mode==='ch'?15:5,AWT=10;
/* ---------- 連続撃墜でバルカンがレーザーに ---------- */
// 単語には手を触れず、当てるたびに敵を押し戻す。段階が上がるほど強く、最大では周りの敵にも枝分かれする
const LZC=[[5,13,22],[1.6,15,4.5],[20,3.2,7],[11,4,24]],PUSH=[0,.012,.019,.026];
const shove=(e,v)=>{if(e.ace)e.life=Math.min(e.lf0,e.life+v*9);else e.p=Math.max(Math.min(e.p,.06),e.p-v*(e.ty==='boss'?.22:1))};
function shot(e){const n=G.pw,aw=G.aw>0;if(!n&&!aw)return false;laser(e,aw?0:n);if(n){shove(e,PUSH[n]);if(n>2)alive().filter(x=>x!==e&&x.p>.05&&!x.fl).sort((a,b)=>Math.hypot(a.x-e.x,a.y-e.y,a.D-e.D)-Math.hypot(b.x-e.x,b.y-e.y,b.D-e.D)).slice(0,2).forEach((x,i)=>{fireBeam(i+1,x,aw?0:n,e);shove(x,.013);x.hit=Math.max(x.hit,.35);spark(x,LZC[aw?0:n],4)})}return true}
function streak(){G.stk++;if(G.stk<STK())return;G.stk=0;
 if(G.pw<3){G.pw++;const a=['','レーザー砲　起動','レーザー砲　出力上昇','レーザー砲　最大出力'][G.pw],b=['','当てるたびに敵を押し戻す','押し戻す力が上がった','周りの敵2機にも枝分かれして当たる'][G.pw];G.ban={t:0,a,b:'ノーミス'+STK()+'連続撃墜　'+b};say(...[0,['管制塔','レーザー砲の使用を許可する。撃ちまくれ！'],['自機','出力上昇。押し返せるぞ。'],['僚機','なんだあの光は……敵が近づけない！']][G.pw]);A.up(G.pw);
  const c=LZC[G.pw];for(let i=0;i<34;i++){const q=gx();PX.add({x:G.p.x,y:G.p.y,z:G.p.z,vx:q[0]*32,vy:q[1]*32,vz:q[2]*32,dr:2,w:0,s:.11,s2:.05,l:R(.35,.8),c:c.map(v=>v*.6),k:4,st:.05})}}
 else{G.gauge=Math.min(60,G.gauge+30);pop({x:G.p.x,y:G.p.y+5,z:-60,D:60},'連続撃墜　全弾ゲージ +50%','#7df0a8')}hud()}
function loseLaser(){G.stk=0;if(!G.pw)return;G.pw--;say('自機',G.pw?'被弾でレーザーの出力が落ちた！':'レーザー砲が止まった。機関砲に戻す！')}
/* ---------- エース機と覚醒 ---------- */
function aceStep(e,rd,d){ // 前方450mほどで左右に振りながら飛び、時間が切れると上へ抜けて逃げる
 e.p=Math.min(e.p,.46);if(e.p>.3){e.u=Math.sin(G.t*.55+e.ph)*.66;e.v=e.v2+Math.sin(G.t*.8+e.ph)*.10}
 if(e.doom)return;if(!e.fl){if(e.p>.2)e.life-=d;if(e.life<=0&&G.state==='play'){e.fl=.0001;if(G.lock===e)G.lock=null;pop(e,'エース機　離脱',AL);say('敵機',pick(['遊びは終わりだ。また会おう。','腕はいい。だが遅い。','ここまでだな。離脱する。']))}}
 else{e.fl+=d;e.x+=e.fl*e.fl*60*Math.sign(e.x||1);e.y+=e.fl*e.fl*190;e.m.position.set(e.x,e.y,e.z);e.m.rotation.x-=e.fl*.5;if(e.fl>1.8)e.dead=true}
 if(R()<rd*40){const q=gx();PX.add({x:e.x+q[0]*9,y:e.y+q[1]*5,z:e.z+q[2]*9,vx:q[0]*8,vy:q[1]*8,vz:60,w:.2,s:.5+e.D*.0011,s2:.1,l:.5,c:[9,5.4,.9],k:4,st:.03})}}
function awaken(){const re=G.aw>0;G.aw=AWT;G.ban={t:0,a:re?'覚醒　延長':'覚醒',b:'1打で2文字。ミスしてもコンボは途切れない'};G.lf=-9;flash(.5);shake(.7);G.kick=1;if(!G.dead)A.awake();if(fx)G.rip.push({x:.5,y:.55,t:0,a:.05,m:1.1});say('自機',re?'まだ行ける……！':'見える……全部、見える！');
 for(let i=0;i<46;i++){const q=gx();PX.add({x:G.p.x,y:G.p.y,z:G.p.z,vx:q[0]*45,vy:q[1]*45,vz:q[2]*45,dr:2,w:0,s:.12,s2:.05,l:R(.4,.9),c:[2.4,7,12],k:4,st:.05})}hud()}
// 覚醒中の入力：1打で2文字進む。飛ばした文字をそのまま打っても受け付けるので、いつもの指の動きでも、表示を追う打ち方でも速くなる
const adv=(e,n)=>{for(let i=0;i<n&&!e.w.fin;i++){const c=e.w.rest[0];if(!c)break;e.w.type(c);e.au=(e.au||'')+c}};
/* レーザー：0番は機関砲の砲口から、1・2番は当たった敵から隣の敵へ */
const LZ=[];const spark=(e,c,n)=>{for(let i=0;i<n;i++){const q=gx();PX.add({x:e.x,y:e.y,z:e.z+4,vx:q[0]*90,vy:q[1]*90,vz:q[2]*90,w:.05,s:.4+e.D*.0008,s2:.1,l:.35,c:c.map(v=>v*.62),k:4,st:.06})}};
const fireBeam=(i,e,n,from)=>Object.assign(LZ[i],{t:.13,e,n,from});
const muzzle=()=>V3(F22.gun[0],F22.gun[1],F22.gun[2]-F22.CG).applyMatrix4(PL.matrixWorld);
function laser(e,n){const c=LZC[n];A.laser(clamp(e.x/300,-.6,.6),n);fireBeam(0,e,n,null);G.gun=.22;const m=muzzle();PX.add({x:m.x,y:m.y,z:m.z-.5,vx:0,vy:0,vz:0,w:0,s:1.7,s2:.6,l:.08,c:c.map(v=>v*.6),k:1});PX.add({x:e.x,y:e.y,z:e.z+5,vx:0,vy:0,vz:0,w:0,s:5+e.D*.02,s2:2,l:.12,c:c.map(v=>v*.55),k:1});spark(e,c,7)}
function mkLaser(){for(let b=0;b<3;b++){const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(36),3));g.setAttribute('aA',new THREE.BufferAttribute(new Float32Array(12),1));g.setIndex([0,1,3,1,4,3,1,2,4,2,5,4,6,7,9,7,10,9,7,8,10,8,11,10]);
 const m=new THREE.Mesh(g,X.mat(GL.ribV,GL.ribF,{uRC:RGB(1,1,1)},{transparent:true,depthWrite:false,depthTest:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));m.frustumCulled=false;m.renderOrder=7;m.visible=false;X.fx.add(m);LZ.push({m,g,t:0,e:null,n:0})}}
function beam(rd){for(const z of LZ){z.t-=rd;const on=z.t>0&&z.e&&PL.visible&&!G.demo;z.m.visible=on;if(!on)continue;const e=z.e,f=z.from,a=f?V3(f.x,f.y,f.z):muzzle(),b=V3(e.x,e.y,e.z),c=X.cam.position,k=clamp(z.t/.13,0,1),P=z.g.attributes.position.array,Al=z.g.attributes.aA.array,dir=b.clone().sub(a).normalize(),W=(f?.55:1)*[1.15,.75,1,1.15][z.n];
 [[2.4,.30],[.5,1]].forEach(([w,al],i)=>[a,b].forEach((p,j)=>{const v=p.clone().sub(c),L=v.length(),n=v.cross(dir).normalize().multiplyScalar(w*W*(.35+k*.65)*(.10+L*.0042));[-1,0,1].forEach((s,q)=>{const o=i*6+j*3+q;P.set([p.x+n.x*s,p.y+n.y*s,p.z+n.z*s],o*3);Al[o]=s?0:al*k})}));
 z.g.attributes.position.needsUpdate=z.g.attributes.aA.needsUpdate=true;z.m.material.uniforms.uRC.value.setRGB(...LZC[z.n])}}
function powerSetup(){mkLaser();G.pw=G.stk=G.aw=G.awv=0}
function powerStep(rd,d){if(G.aw>0&&G.state==='play'){G.aw=Math.max(0,G.aw-rd);if(!G.aw){G.awE=G.t;if(!G.end)say('自機','……戻ったか。続けるぞ。')}}if(G.demo||G.dead)G.aw=0;G.awv=lerp(G.awv||0,G.aw>0?1:0,1-Math.exp(-rd*(G.aw>0?9:4)));A.aw(G.aw>0&&G.state==='play');
 for(const m of PL.children)if(m.material?.uniforms.uAura)m.material.uniforms.uAura.value=G.awv*(.8+.2*Math.sin(G.t*9));X.fin.uniforms.uAw.value.set(G.awv,fx?G.awv:0);G.abM.uniforms.uAbC.value.setRGB(lerp(.35,.25,G.awv),lerp(.55,1.15,G.awv),lerp(1.4,2.3,G.awv));
 if(G.awv>.05&&PL.visible){for(let i=0;i<2;i++)if(R()<rd*60*G.awv){V0.set(R(-6.4,6.4),R(-.4,1),R(-5,7)).applyMatrix4(PL.matrixWorld);PX.add({x:V0.x,y:V0.y,z:V0.z,vx:R(-1,1),vy:R(-.5,2),vz:R(20,60),w:0,s:.07,s2:.03,l:R(.2,.45),c:[1.6,5,9],k:4,st:.05})}}
 beam(rd)}
