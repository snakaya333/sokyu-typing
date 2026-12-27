// パワーアップ：正確な連続撃墜で僚機が増え、金色のエース機を落とすと覚醒する
const STK=()=>mode==='ch'?15:5,AWT=10,WG=[];
/* ---------- 僚機 ---------- */
// 軽い外板を使ったF-35。影は落とさず、材質は自機と同じ
function mkWing(s){const g=new THREE.Group,t=PL.dec,add=(q,pv,o)=>{const m=new THREE.Mesh(q,X.jetMat({uDec:1,uDT:t.top,uDB:t.bot,uDS:t.side,uPiv:pv||V3(0,0,0),...o}));m.frustumCulled=false;if(pv)m.position.copy(pv);g.add(m);return m};
 add(F35.geo.lod);add(F35.geo.parts);const gl=add(F35.geo.glass,null,{uGlass:1});gl.material.transparent=true;gl.material.depthWrite=false;gl.renderOrder=20;
 for(const k of['sR','sL','fR','fL']){const p=PL.part[k];add(p.geometry,p.position.clone())}
 g.visible=false;X.s.add(g);const ab=new THREE.Mesh(AB[0].geometry,G.abM);ab.frustumCulled=false;ab.matrixAutoUpdate=false;ab.renderOrder=6;ab.visible=false;X.fx.add(ab);
 return{g,ab,s,on:0,k:0,out:0,x:0,y:0,z:0,roll:0,gun:0}}
function wings(rd,d){const n=G.demo||G.dead?0:Math.min(2,G.pw),nar=X.cam.aspect<1?.5:X.cam.aspect<1.4?.8:1;
 WG.forEach((w,i)=>{const want=i<n;if(want&&!w.on){w.on=1;w.k=0;w.out=0;w.x=G.p.x+w.s*30;w.roll=0}if(!want&&w.on){w.on=0;w.out=.0001}
  if(G.demo||G.dead){w.on=0;w.out=0}w.g.visible=w.ab.visible=!!(w.on||w.out)&&PL.visible;if(!w.g.visible)return;
  if(w.on)w.k=Math.min(1,w.k+rd/2.2);else{w.out+=rd;if(w.out>2.2){w.out=0;w.g.visible=w.ab.visible=false;return}}
  const e=ss(0,1,w.k),o=w.out,ox=w.x,A=STG[G.stage].alt,tx=G.p.x*.72+w.s*lerp(34,17.5,e)*nar+Math.sin(G.t*.7+i*2)*.7,ty=(G.p.y-A)*.5-2.6+Math.sin(G.t*.9+i*3)*.5,tz=lerp(46,-11-i*2.5,e);
  w.x=lerp(w.x,tx,1-Math.exp(-rd*2.6));w.y=lerp(w.y||ty,ty,1-Math.exp(-rd*2.6));w.z=tz;const vx=(w.x-ox)/Math.max(rd,.001);w.roll=lerp(w.roll,clamp(-vx*.06,-.8,.8),1-Math.exp(-rd*3));
  w.g.position.set(w.x+w.s*o*o*16,A+w.y+o*o*9,w.z-o*o*22);w.g.rotation.set(.05+o*.35,-w.s*o*.25,w.roll+w.s*.16*e-w.s*Math.min(1.3,o*1.9)+Math.sin(G.t*1.3+i)*.02,'YXZ');w.g.updateMatrixWorld();
  w.ab.matrix.copy(w.g.matrixWorld).multiply(M0.makeTranslation(0,0,6.45)).multiply(M0.makeScale(.96,.96,6.4));w.ab.matrixWorldNeedsUpdate=true;
  V0.set(0,0,6.6).applyMatrix4(w.g.matrixWorld);PX.add({x:V0.x,y:V0.y,z:V0.z,vx:0,vy:0,vz:0,w:0,s:1.4,s2:1,l:d*1.9+.0001,c:[3.4,1.5,.7].map(v=>v*(G.stage===2?.6:1)),k:1});
  if(o&&R()<rd*50)PX.add({x:w.g.position.x,y:w.g.position.y,z:w.g.position.z+5,vx:R(-2,2),vy:R(-1,2),vz:0,w:.5,s:.8,s2:4.5,l:1.2,h:.4,c:[.12,.12,.12],a:.8,vr:R(-1,1)})})}
// 自機が1機落とすたび、僚機が手近な敵の単語を先頭から削る（1文字の出題では、間を置いて1機落とす）
function assist(){WG.forEach((w,i)=>{if(!w.on||w.k<.7)return;G.q.push({t:G.t+.18+i*.22,f(){if(!w.on||G.state!=='play'||G.cine||G.end)return;
  const c=alive().filter(e=>e!==G.lock&&!e.ace&&!e.as&&e.p>.05).sort((a,b)=>(a.ty==='boss')-(b.ty==='boss')||b.p-a.p);
  if(mode==='ch'){const e=c.find(e=>e.ty!=='boss');if(!e||G.t<(w.cd||0))return;w.cd=G.t+2.5;e.doom=true;e.as=1;tracer(w,e);G.q.push({t:G.t+.3,f(){if(e.dead)return;e.dead=true;boom(e.x,e.y,e.z,24,tier(),{vz:-20});kill(e,25)}});return}
  const n=G.pw>=3?3:2,us=new Set(alive().map(e=>e.w.rest[0]));
  for(const e of c){if(e.w.done!==(e.w.sv?.done||'')||e.w.rest.length<n+2)continue;let k=n;for(const q of[n,n-1,n+1])if(q>0&&q<=e.w.rest.length-2&&!us.has(e.w.rest[q])){k=q;break}
   const cut=e.w.rest.slice(0,k);for(const q of cut)e.w.type(q);e.w.sv={done:e.w.done,st:e.w.st,n:0};e.au=cut;e.auT=G.t;e.hit=.8;e.pop=1;e.as=e.ty==='boss'?0:(e.asN=(e.asN||0)+1)>=2;tracer(w,e);pop(e,'僚機  −'+k+'文字','#8fe3ff');return}}})})}
function tracer(w,e){A.wingGun(w.s*.6);for(let i=0;i<6;i++)G.q.push({t:G.t+i*.022,f(){V0.set(F35.gun[0],F35.gun[1],F35.gun[2]-F35.CG).applyMatrix4(w.g.matrixWorld);const m=[V0.x,V0.y,V0.z],T=.11+e.D*.00011,q=[e.x+R(-2.5,2.5),e.y+R(-2,2),e.z],v=[0,1,2].map(k=>(q[k]-m[k])/T);
  PX.add({x:m[0],y:m[1],z:m[2],vx:v[0],vy:v[1],vz:v[2],w:0,s:.06+e.D*.0001,s2:.06+e.D*.0007,l:T,c:[2.5,7,11],k:4,st:.010});PX.add({x:m[0],y:m[1],z:m[2],vx:0,vy:0,vz:0,w:0,s:.7,s2:.3,l:.03,c:[8,7,5],k:1});
  if(i===5)for(let j=0;j<8;j++){const d=gx();PX.add({x:e.x,y:e.y,z:e.z+4,vx:d[0]*70,vy:d[1]*70,vz:d[2]*70,w:.05,s:.35+e.D*.0007,s2:.1,l:.35,c:[4,8,11],k:4,st:.06})}}})}
function streak(){G.stk++;if(G.stk<STK())return;G.stk=0;
 if(G.pw<3){G.pw++;const a=['','僚機1　参戦','僚機2　参戦','編隊　最大強化'][G.pw],b=['','撃墜のたびに、近くの敵の文字を削る','2機で援護する','僚機が削る文字が増えた'][G.pw];G.ban={t:0,a,b:'ノーミス'+STK()+'連続撃墜　'+b};say('僚機',['','待たせたな、隊長。右翼につく！','2番機も合流した。左は任せろ！','編隊の呼吸が合ってきた。一気に行くぞ！'][G.pw]);A.play('join',G.pw<3?.8:.5,{lp:16000})}
 else{G.gauge=Math.min(60,G.gauge+30);pop({x:G.p.x,y:G.p.y+5,z:-60,D:60},'連続撃墜　全弾ゲージ +50%','#7df0a8')}hud()}
function loseWing(){G.stk=0;if(!G.pw)return;G.pw--;say('僚機',G.pw<2?'被弾した！　すまん、いったん離脱する！':'編隊が乱れた。立て直すぞ！')}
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
/* レーザー */
let LZ;function laser(e){A.laser(clamp(e.x/300,-.6,.6));LZ.t=.13;LZ.e=e;G.gun=.22;V0.set(F35.gun[0],F35.gun[1],F35.gun[2]-F35.CG).applyMatrix4(PL.matrixWorld);PX.add({x:V0.x,y:V0.y,z:V0.z-.5,vx:0,vy:0,vz:0,w:0,s:1.7,s2:.6,l:.08,c:[3,8,13],k:1});
 PX.add({x:e.x,y:e.y,z:e.z+5,vx:0,vy:0,vz:0,w:0,s:5+e.D*.02,s2:2,l:.12,c:[2.5,7,12],k:1});for(let i=0;i<7;i++){const q=gx();PX.add({x:e.x,y:e.y,z:e.z+4,vx:q[0]*90,vy:q[1]*90,vz:q[2]*90,w:.05,s:.4+e.D*.0008,s2:.1,l:.35,c:[3,8,13],k:4,st:.06})}}
function mkLaser(){const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(36),3));g.setAttribute('aA',new THREE.BufferAttribute(new Float32Array(12),1));g.setIndex([0,1,3,1,4,3,1,2,4,2,5,4,6,7,9,7,10,9,7,8,10,8,11,10]);
 const m=new THREE.Mesh(g,X.mat(GL.ribV,GL.ribF,{uRC:RGB(1,1,1)},{transparent:true,depthWrite:false,depthTest:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));m.frustumCulled=false;m.renderOrder=7;m.visible=false;X.fx.add(m);LZ={m,g,t:0,e:null}}
function beam(rd){LZ.t-=rd;const on=LZ.t>0&&LZ.e&&PL.visible;LZ.m.visible=on;if(!on)return;const e=LZ.e,a=V3(F35.gun[0],F35.gun[1],F35.gun[2]-F35.CG).applyMatrix4(PL.matrixWorld),b=V3(e.x,e.y,e.z),c=X.cam.position,k=clamp(LZ.t/.13,0,1),P=LZ.g.attributes.position.array,Al=LZ.g.attributes.aA.array,dir=b.clone().sub(a).normalize();
 [[2.4,.30],[.5,1]].forEach(([w,al],i)=>[a,b].forEach((p,j)=>{const v=p.clone().sub(c),L=v.length(),n=v.cross(dir).normalize().multiplyScalar(w*(.35+k*.65)*(.10+L*.0042));[-1,0,1].forEach((s,q)=>{const o=i*6+j*3+q;P.set([p.x+n.x*s,p.y+n.y*s,p.z+n.z*s],o*3);Al[o]=s?0:al*k})}));
 LZ.g.attributes.position.needsUpdate=LZ.g.attributes.aA.needsUpdate=true;LZ.m.material.uniforms.uRC.value.setRGB(5,13,22)}
function powerSetup(){mkLaser();WG.push(mkWing(1),mkWing(-1));G.pw=G.stk=G.aw=G.awv=0}
function powerStep(rd,d){if(G.aw>0&&G.state==='play'){G.aw=Math.max(0,G.aw-rd);if(!G.aw){G.awE=G.t;if(!G.end)say('自機','……戻ったか。続けるぞ。')}}if(G.demo||G.dead)G.aw=0;G.awv=lerp(G.awv||0,G.aw>0?1:0,1-Math.exp(-rd*(G.aw>0?9:4)));A.aw(G.aw>0&&G.state==='play');
 for(const m of PL.children)if(m.material?.uniforms.uAura)m.material.uniforms.uAura.value=G.awv*(.8+.2*Math.sin(G.t*9));X.fin.uniforms.uAw.value.set(G.awv,fx?G.awv:0);G.abM.uniforms.uAbC.value.setRGB(lerp(.35,.25,G.awv),lerp(.55,1.15,G.awv),lerp(1.4,2.3,G.awv));
 if(G.awv>.05&&PL.visible){for(let i=0;i<2;i++)if(R()<rd*60*G.awv){V0.set(R(-5.2,5.2),R(-.4,1),R(-5,6)).applyMatrix4(PL.matrixWorld);PX.add({x:V0.x,y:V0.y,z:V0.z,vx:R(-1,1),vy:R(-.5,2),vz:R(20,60),w:0,s:.07,s2:.03,l:R(.2,.45),c:[1.6,5,9],k:4,st:.05})}}
 wings(rd,d);beam(rd)}
