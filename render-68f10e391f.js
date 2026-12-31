// 描画パイプライン：不透明物 → 体積雲 → エフェクト → ブルーム → 仕上げ
const V3=(x,y,z)=>new THREE.Vector3(x,y,z),RGB=(r,g,b)=>new THREE.Color(r,g,b);
const STG=[
 {name:'蒼海',sun:[.62,.62,-1],sunC:[7.4,6.5,5.3],zen:[.014,.070,.27],hor:[.145,.33,.62],haze:[.235,.40,.60],glow:[.60,.66,.70],amb:[.22,.36,.62],fog:25000,cov:.30,cb:1500,ct:3100,alt:560,deep:[.006,.035,.060],shal:[.05,.34,.34],exp:.86,sat:1.22,cAmb:[.62,.78,1.05],cBot:[.24,.33,.47],sea:[.02,.07,.12],tint:[1,.95,.85],smoke:[.85,.87,.9]},
 {name:'黄昏',sun:[.42,.155,-1],sunC:[7.6,3.0,.95],zen:[.050,.085,.23],hor:[.30,.19,.29],haze:[.40,.20,.21],glow:[1.05,.38,.13],amb:[.24,.22,.38],fog:27000,cov:.74,cb:1250,ct:2700,alt:2980,deep:[.012,.02,.035],shal:[.06,.12,.13],exp:.86,sat:1.2,cAmb:[.40,.34,.56],cBot:[.21,.15,.25],sea:[.22,.13,.14],tint:[1,.6,.3],smoke:[.8,.78,.8]},
 {name:'月夜',sun:[-.50,.40,-1],sunC:[.80,1.0,1.45],zen:[.004,.011,.034],hor:[.022,.052,.105],haze:[.045,.085,.15],glow:[.13,.18,.28],amb:[.036,.062,.125],fog:21000,cov:.20,cb:1500,ct:2900,alt:700,deep:[.004,.018,.034],shal:[.02,.10,.12],exp:1.35,sat:1.2,cAmb:[.050,.082,.15],cBot:[.026,.036,.060],sea:[.006,.016,.032],tint:[.6,.75,1],smoke:[.8,.85,.95]},
 {name:'荒海',sun:[1,.25,-.16],sunC:[7.6,4.5,2.1],zen:[.040,.066,.105],hor:[.185,.225,.27],haze:[.300,.300,.300],glow:[1.0,.64,.34],amb:[.20,.235,.29],fog:15500,cov:.66,cb:1150,ct:2500,alt:30,deep:[.006,.026,.034],shal:[.03,.13,.14],exp:.90,sat:1.12,cAmb:[.40,.45,.54],cBot:[.155,.165,.19],sea:[.07,.085,.09],tint:[1,.82,.58],smoke:[.74,.74,.75],open:1,rough:1.75,sp:225}];
// 画質：0最高（RTX 4070 SUPER級） 1高 2標準（GTX 1050級） 3軽量
// mx=画素密度の上限 cl=雲の縮小率 st=雲の段数 aa=輪郭の標本数 ts=地形の細かさ gr=地形の網目 lo=自動調整の下限
const Q=[{n:'最高',hq:3,mx:2,cl:2,st:84,aa:4,ao:1,vol:8,fxaa:1,ts:4096,gr:[176,64,24],lo:.62,bl:.55},{n:'高',hq:2,mx:1.25,cl:2,st:56,aa:4,ao:1,vol:5,fxaa:1,ts:2048,gr:[112,44,16],lo:.6,bl:.55},{n:'標準',hq:1,mx:1,cl:4,st:30,aa:0,ao:0,vol:0,fxaa:1,ts:2048,gr:[64,28,10],lo:.55,bl:.6},{n:'軽量',hq:0,mx:.75,cl:4,st:20,aa:0,ao:0,vol:0,fxaa:0,ts:1024,gr:[48,20,8],lo:.5,bl:.6}];
const X={q:2,W:900,H:600,ds:1};
X.init=function(cv){
 const r=X.r=new THREE.WebGLRenderer({canvas:cv,antialias:false,alpha:false,depth:false,powerPreference:'high-performance'});r.autoClear=false;r.info.autoReset=false;
 if(!r.capabilities.isWebGL2)throw Error('webgl2');r.extensions.get('EXT_color_buffer_float');r.extensions.get('OES_texture_float_linear');
 const u=X.u={};const U=(n,v)=>u[n]={value:v};
 for(const n of['uSun','uOff','uCam'])U(n,V3(0,1,0));for(const n of['uSunC','uZen','uHor','uHaze','uGlow','uAmb','uDeep','uShal','uCAmb','uCBot','uSeaC'])U(n,RGB(0,0,0));
 for(const n of['uSeaZ','uTime','uFogD','uNight','uCov','uCB','uCT','uFrame','uHQ'])U(n,0);for(const n of['uN2','uWave','uTer','uShT','uN3','uDepth','uShD'])U(n,null);U('uTerV',null);
 U('uIP',new THREE.Matrix4);U('uCW',new THREE.Matrix4);U('uShM',new THREE.Matrix4);U('uEnv',null);U('uShPx',1/2048);U('uNF',new THREE.Vector2(4,90000));U('uRes',new THREE.Vector2);U('uSteps',44);U('uPj',new THREE.Matrix4);u.uLP={value:[0,1,2,3].map(()=>new THREE.Vector4(0,0,0,0))};u.uLC={value:[0,1,2,3].map(()=>V3(0,0,0))};X.gpu=(()=>{try{const g=r.getContext(),e=g.getExtension('WEBGL_debug_renderer_info');return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):''}catch{return''}})();X.tq=r.getContext().getExtension('EXT_disjoint_timer_query_webgl2');X.tl=[];X.q=X.choose?X.choose():X.q;U('uPow',1);U('uRough',1);U('uVn',0);u.uVs={value:[0,1,2,3,4].map(()=>new THREE.Vector4(0,0,0,1))};u.uVd={value:[0,1,2,3,4].map(()=>new THREE.Vector4(1,1,1,0))};
 X.mat=(v,f,own={},o={})=>new THREE.ShaderMaterial({vertexShader:v,fragmentShader:f,uniforms:Object.assign({},u,Object.fromEntries(Object.entries(own).map(([k,v])=>[k,{value:v}]))),...o});
 X.qs=new THREE.Scene;X.qc=new THREE.Camera;X.qm=new THREE.Mesh(new THREE.PlaneGeometry(2,2));X.qm.frustumCulled=false;X.qs.add(X.qm);
 X.quad=(m,t,l)=>{X.qm.material=m;r.setRenderTarget(t||null,l);r.render(X.qs,X.qc)};
 X.pm=(f,own)=>X.mat(GL.quadV,f,own,{depthTest:false,depthWrite:false});
 X.rt=(w,h,o={})=>new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,...o});
 const rep={wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,anisotropy:4};
 const n3=new THREE.WebGL3DRenderTarget(64,64,64);Object.assign(n3.texture,{format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,wrapS:1000,wrapT:1000,wrapR:1000});n3.depthBuffer=false;
 const g3=X.pm(GL.genN3,{uZ:0});for(let i=0;i<64;i++){g3.uniforms.uZ.value=(i+.5)/64;X.quad(g3,n3,i)}u.uN3.value=n3.texture;
 const b8={...rep,type:THREE.UnsignedByteType};const n2=X.rt(512,512,b8);X.quad(X.pm(GL.genN2),n2);u.uN2.value=n2.texture;
 const wv=X.rt(512,512,rep);X.quad(X.pm(GL.genWave),wv);u.uWave.value=wv.texture;
 // 地形の高さマップは画質に応じた細かさで作り直せるようにする
 X.land=function(TS,op=X.S&&X.S.open?1:0){if(X.ts===TS&&X.op===op)return;X.ts=TS;X.op=op;const old=u.uTer.value;const h0=X.rt(TS,TS,{...rep,generateMipmaps:false,minFilter:THREE.LinearFilter,type:THREE.FloatType});X.quad(X.pm(GL.genTer,{uOpen:op}),h0);
  const te=X.rt(TS,TS,rep);X.quad(X.pm(GL.genTerN,{uT:h0.texture,uTx:1/TS}),te);X.teR?.dispose();X.teR=te;u.uTer.value=u.uTerV.value=te.texture;h0.dispose();X.shT?.dispose();const ss=TS>2048?2048:1024;X.shT=X.rt(ss,ss,b8);u.uShT.value=X.shT.texture;X.shM=X.pm(GL.genSh,{uT:te.texture});if(X.S)X.quad(X.shM,X.shT)};X.land(X.TS||Q[X.q].ts);
 // シーン
 const s=X.s=new THREE.Scene,cam=X.cam=new THREE.PerspectiveCamera(58,1,4,90000);
 const sky=new THREE.Mesh(new THREE.PlaneGeometry(2,2),X.mat(GL.quadV,GL.skyF,{},{depthWrite:false}));sky.renderOrder=10;
 const sea=X.sea=new THREE.Mesh(new THREE.PlaneGeometry(180000,180000,1,1).rotateX(-Math.PI/2),X.mat(GL.seaV,GL.seaF));sea.renderOrder=6;
 const chunk=(n,max)=>{const g=new THREE.InstancedBufferGeometry,p=[],I=[],m=n+3;for(let j=0;j<m;j++)for(let i=0;i<m;i++){const o=!i||!j||i===m-1||j===m-1;p.push(Math.min(Math.max(i-1,0),n)/n,Math.min(Math.max(j-1,0),n)/n,o?1:0,0)}for(let j=0;j<m-1;j++)for(let i=0;i<m-1;i++){const a=j*m+i;I.push(a,a+m,a+1,a+1,a+m,a+m+1)}
  g.setIndex(I);g.setAttribute('position4',new THREE.Float32BufferAttribute(p,4));const at=new THREE.InstancedBufferAttribute(new Float32Array(max*2),2);at.setUsage(THREE.DynamicDrawUsage);g.setAttribute('iOff',at);g.instanceCount=0;const me=new THREE.Mesh(g,X.terM);me.renderOrder=4;me.layers.enable(2);s.add(me);return{g,at,max,me}};
 X.terM=X.mat(GL.terV,GL.terF,{},{side:THREE.DoubleSide});const sets={};X.grid=k=>{for(const a in sets)for(const c of sets[a])c.me.visible=false;const g=Q[k].gr;const S=sets[k]=sets[k]||[chunk(g[0],40),chunk(g[1],140),chunk(g[2],700)];for(const c of S){c.me.visible=true;c.me.frustumCulled=false}[X.near,X.mid,X.farC]=S};X.grid(X.q);
 for(const m of[sky,sea]){m.frustumCulled=false;m.layers.enable(2);s.add(m)}s.traverse(o=>o.frustumCulled=false);
 X.fx=new THREE.Scene;
 // 機体に映り込む周囲の景色（1フレームに1面ずつ更新）
 X.envRT=new THREE.WebGLCubeRenderTarget(256,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});u.uEnv.value=X.envRT.texture;X.cc=new THREE.CubeCamera(6,90000,X.envRT);X.cc.coordinateSystem=r.coordinateSystem;X.cc.updateCoordinateSystem();for(const c of X.cc.children)c.layers.set(2);X.ef=0;
 X.env=(p,n)=>{X.cc.position.copy(p);X.cc.updateMatrixWorld(true);const sp=X.sea.position.clone();X.sea.position.set(p.x,0,p.z);X.sea.updateMatrixWorld();const q=u.uHQ.value;for(let i=0;i<n;i++){const f=X.ef++%6,c=X.cc.children[f];c.updateMatrixWorld();u.uCam.value.copy(p);u.uIP.value.copy(c.projectionMatrixInverse);u.uCW.value.copy(c.matrixWorld);u.uHQ.value=1;r.setRenderTarget(X.envRT,f);r.clear();r.render(s,c)}u.uHQ.value=q;X.sea.position.copy(sp)};
 X.jetMat=(o={})=>X.mat(GL.jetV,GL.jetF,{uPan:1,uHit:0,uUseS:0,uWin:0,uDec:0,uGlass:0,uPiv:V3(0,0,0),uCut:V3(0,0,0),uBrn:0,uDT:null,uDB:null,uDS:null,...o});
 X.sc=new THREE.OrthographicCamera(-11.4,11.4,11.4,-11.4,1,80);X.sc.layers.set(1);X.shadow=n=>{if(X.sn===n)return;X.sn=n;X.srt?.depthTexture.dispose();X.srt?.dispose();X.srt=new THREE.WebGLRenderTarget(n,n,{depthTexture:new THREE.DepthTexture(n,n,THREE.UnsignedIntType)});u.uShD.value=X.srt.depthTexture;u.uShPx.value=1/n};X.shadow(2048);X.dm=new THREE.MeshBasicMaterial;
 X.cloud=X.pm(GL.cloudF);X.comp=X.pm(GL.compF,{tS:null,tC:null,tAO:null,uPx:new THREE.Vector2,uBl:.85,uAO:0});X.aoM=X.pm(GL.aoF);X.fxaa=X.pm(GL.fxaaF,{tS:null,uPx:new THREE.Vector2});X.down=X.pm(GL.downF,{tS:null,uPx:new THREE.Vector2,uTh:0});X.up=X.pm(GL.upF,{tS:null,tB:null,uPx:new THREE.Vector2,uMix:.8});
 X.fin=X.pm(GL.finF,{tS:null,tB:null,uSS:V3(),uTint:RGB(1,1,1),uExp:1,uAsp:1,uAb:0,uSat:1,uRed:0,uFl:0,uCin:0,uHeat:new THREE.Vector4,uHtR:0,uSk:[0,1,2,3].map(()=>new THREE.Vector4(0,0,0,0))});
 X.bias=new THREE.Matrix4;X.fr=new THREE.Frustum;X.pv=new THREE.Matrix4};
X.stage=function(i){const S=X.S=STG[i],u=X.u;X.land(X.ts);u.uRough.value=S.rough||1;u.uVn.value=0;u.uSun.value.set(...S.sun).normalize();for(const[a,b]of Object.entries({uSunC:'sunC',uZen:'zen',uHor:'hor',uHaze:'haze',uGlow:'glow',uAmb:'amb',uDeep:'deep',uShal:'shal',uCAmb:'cAmb',uCBot:'cBot',uSeaC:'sea'}))u[a].value.setRGB(...S[b],THREE.LinearSRGBColorSpace);
 u.uFogD.value=S.fog;u.uNight.value=i===2?1:0;u.uCov.value=S.cov;u.uCB.value=S.cb;u.uCT.value=S.ct;X.fin.uniforms.uTint.value.setRGB(...S.tint);X.fin.uniforms.uSat.value=S.sat;X.quad(X.shM,X.shT);X.envN=0};
X.size=function(w,h){X.W=w;X.H=h;const q=Q[X.q],p=Math.min(devicePixelRatio||1,q.mx)*X.ds,W=Math.max(2,w*p|0),H=Math.max(2,h*p|0);X.u.uHQ.value=q.hq;X.shadow(q.hq>2?4096:2048);X.envN=0;X.vol=q.vol;if(X.gq!==X.q){X.gq=X.q;if(!X.TS)X.land(q.ts);X.grid(X.q)}X.r.setPixelRatio(1);X.r.setSize(W,H,false);X.pw=W;X.ph=H;
 for(const t of X.tg||[]){t.depthTexture?.dispose();t.dispose()}X.tg=[];const k=(a,b,o)=>{const t=X.rt(Math.max(1,a|0),Math.max(1,b|0),o);X.tg.push(t);return t};
 X.a=k(W,H,{depthBuffer:true,samples:q.aa,depthTexture:new THREE.DepthTexture(W,H,THREE.UnsignedIntType)});X.u.uDepth.value=X.a.depthTexture;X.b=k(W,H);X.c=k(W/q.cl,H/q.cl);X.ao=q.ao?k(W/2,H/2,{type:THREE.UnsignedByteType}):null;X.f=q.fxaa?k(W,H,{type:THREE.UnsignedByteType}):null;X.u.uSteps.value=q.st;X.comp.uniforms.uBl.value=q.bl;X.comp.uniforms.uAO.value=q.ao;
 X.bl=[];X.bu=[];for(let i=0;i<6;i++){const d=2**(i+1);X.bl.push(k(W/d,H/d));if(i<5)X.bu.push(k(W/d,H/d))}
 X.u.uRes.value.set(W,H);X.fin.uniforms.uAsp.value=W/H;X.cam.aspect=w/h;X.cam.updateProjectionMatrix()};
X.terrain=function(){const c=X.cam,oz=X.u.uOff.value.z,L=2048,b=new THREE.Box3,N=[X.near,X.mid,X.farC],n=[0,0,0];X.pv.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);X.fr.setFromProjectionMatrix(X.pv);const cx=Math.floor(c.position.x/L),cz=Math.floor((c.position.z+oz)/L),R=13;
 for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const x=(cx+i)*L,z=(cz+j)*L-oz,d=Math.hypot(x+L/2-c.position.x,z+L/2-c.position.z);if(d>R*L)continue;b.min.set(x,-200,z);b.max.set(x+L,2700,z+L);if(!X.fr.intersectsBox(b))continue;let k=d<4200?0:d<11000?1:2;if(n[k]>=N[k].max)continue;N[k].at.array[n[k]*2]=x;N[k].at.array[n[k]*2+1]=z;n[k]++}
 N.forEach((g,k)=>{g.g.instanceCount=n[k];g.at.needsUpdate=true})};
X.render=function(o){const r=X.r,u=X.u,c=X.cam,g2=r.getContext();
 // GPUの描画時間を実測する（対応ブラウザのみ）
 let tm=null;if(X.tq){while(X.tl.length&&g2.getQueryParameter(X.tl[0],g2.QUERY_RESULT_AVAILABLE)){const q=X.tl.shift();if(!g2.getParameter(X.tq.GPU_DISJOINT_EXT))X.ms=g2.getQueryParameter(q,g2.QUERY_RESULT)/1e6,X.msn=(X.msn||0)+1;g2.deleteQuery(q)}if(X.tl.length<4){tm=g2.createQuery();g2.beginQuery(X.tq.TIME_ELAPSED_EXT,tm)}}
 c.updateMatrixWorld();if(u.uHQ.value>1.5){X.terrain();X.env(o.p,X.envN?1:6);X.envN=1}u.uCam.value.setFromMatrixPosition(c.matrixWorld);u.uIP.value.copy(c.projectionMatrixInverse);u.uCW.value.copy(c.matrixWorld);u.uFrame.value=(u.uFrame.value+1)%8;X.sea.position.set(c.position.x,0,c.position.z);X.terrain();
 X.sc.position.copy(o.p).addScaledVector(u.uSun.value,40);X.sc.lookAt(o.p);X.sc.updateMatrixWorld();u.uShM.value.multiplyMatrices(X.sc.projectionMatrix,X.sc.matrixWorldInverse);
 X.s.overrideMaterial=X.dm;r.setRenderTarget(X.srt);r.clear();r.render(X.s,X.sc);X.s.overrideMaterial=null;
 r.setRenderTarget(X.a);r.clear();r.render(X.s,c);
 u.uPj.value.copy(c.projectionMatrix);if(X.ao){X.quad(X.aoM,X.ao);X.comp.uniforms.tAO.value=X.ao.texture}X.quad(X.cloud,X.c);const cu=X.comp.uniforms;cu.tS.value=X.a.texture;cu.tC.value=X.c.texture;cu.uPx.value.set(1/X.c.width,1/X.c.height);X.quad(X.comp,X.b);
 r.setRenderTarget(X.b);r.render(X.fx,c);
 let src=X.b;const d=X.down.uniforms;X.bl.forEach((t,i)=>{d.tS.value=src.texture;d.uPx.value.set(1/src.width,1/src.height);d.uTh.value=i?0:(u.uNight.value?.55:1.25);X.quad(X.down,t);src=t});
 const p=X.up.uniforms;for(let i=4;i>=0;i--){p.tS.value=src.texture;p.tB.value=X.bl[i].texture;p.uPx.value.set(1/src.width,1/src.height);X.quad(X.up,X.bu[i]);src=X.bu[i]}
 const f=X.fin.uniforms;f.tS.value=X.b.texture;f.tB.value=src.texture;const s=u.uSun.value.clone().multiplyScalar(5e4).add(c.position).project(c),front=u.uSun.value.dot(c.getWorldDirection(V3()));f.uSS.value.set(s.x*.5+.5,s.y*.5+.5,front>0?Math.min(1,front*2)*(u.uNight.value?.5:1):0);f.uExp.value=X.S.exp*(o.exp||1);f.uAb.value=o.ab||0;f.uRed.value=o.red||0;f.uFl.value=o.fl||0;f.uCin.value=o.cin||0;
 X.quad(X.fin,X.f||null);if(X.f){X.fxaa.uniforms.tS.value=X.f.texture;X.fxaa.uniforms.uPx.value.set(1/X.pw,1/X.ph);X.quad(X.fxaa,null)}if(tm){g2.endQuery(X.tq.TIME_ELAPSED_EXT);X.tl.push(tm)}};

/* ---------- 粒子（煙・炎・火花・衝撃波を1回の描画にまとめる） ---------- */
const PX={max:2600,l:[]};
PX.init=function(){const g=new THREE.InstancedBufferGeometry;g.setIndex([0,1,2,0,2,3]);g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));PX.a={};for(const n of['iA','iB','iC','iD']){const a=PX.a[n]=new THREE.InstancedBufferAttribute(new Float32Array(PX.max*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,a)}g.instanceCount=0;PX.g=g;
 const m=new THREE.Mesh(g,X.mat(GL.fxV,GL.fxF,{},{transparent:true,depthTest:false,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor}));m.frustumCulled=false;m.renderOrder=5;X.fx.add(m)};
PX.add=function(o){if(PX.l.length>=PX.max)return;o.m=o.l;o.r=o.r??Math.random()*6.28;o.sd=Math.random();PX.l.push(o)};
PX.step=function(d,sp){let j=0;for(const p of PX.l){p.l-=d;if(p.l<=0)continue;const k=Math.exp(-(p.dr||0)*d);p.vx*=k;p.vy=p.vy*k-(p.g||0)*d;p.vz*=k;p.wd=p.w??1;if(p.wa)p.w=Math.min(1,p.w+p.wa*d);p.x+=p.vx*d;p.y+=p.vy*d;p.z+=(p.vz+sp*p.wd)*d;if(p.vr)p.r+=p.vr*d;if(p.z<90)PX.l[j++]=p}PX.l.length=j};
PX.draw=function(){const c=X.cam.position,L=PX.l;for(const p of L)p.q=(p.x-c.x)**2+(p.y-c.y)**2+(p.z-c.z)**2;L.sort((a,b)=>b.q-a.q);const{iA,iB,iC,iD}=PX.a,A=iA.array,B=iB.array,C=iC.array,D=iD.array;let i=0;for(const p of L){const t=1-p.l/p.m,e=1-(1-t)*(1-t);A[i]=p.x;A[i+1]=p.y;A[i+2]=p.z;A[i+3]=p.s+(p.s2-p.s)*e;B[i]=p.r;B[i+1]=t;B[i+2]=p.h||0;B[i+3]=p.sd;C[i]=p.c[0];C[i+1]=p.c[1];C[i+2]=p.c[2];C[i+3]=p.a??1;const q=p.st||.04;D[i]=p.vx*q;D[i+1]=p.vy*q;D[i+2]=p.vz*q;D[i+3]=p.k||0;i+=4}
 for(const a of[iA,iB,iC,iD])a.needsUpdate=true;PX.g.instanceCount=L.length};

/* ---------- 爆発の光と、立体の爆発 ---------- */
const LT={l:[],add(x,y,z,R,c,l){this.l.push({x,y,z,R,c,l,m:l})},
 step(d,sp){for(const p of this.l){p.l-=d;p.z+=sp*.05*d}this.l=this.l.filter(p=>p.l>0);const k=p=>{const t=p.l/p.m;return t*t*Math.min(1,(1-t)*14+.35)};const a=this.l.sort((a,b)=>b.R*k(b)-a.R*k(a)).slice(0,4);for(let i=0;i<4;i++){const p=a[i],P=X.u.uLP.value[i];if(!p){P.set(0,0,0,0);continue}P.set(p.x,p.y,p.z,p.R);const f=k(p);X.u.uLC.value[i].set(p.c[0]*f,p.c[1]*f,p.c[2]*f)}}};
const VOL={l:[],p:[],init(){for(let i=0;i<8;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),X.mat(GL.volV,GL.volF,{uC:V3(),uR:1,uA:0,uSd:0,uTn:V3(1,1,1)},{transparent:true,depthTest:false,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor}));m.frustumCulled=false;m.visible=false;m.renderOrder=4;X.fx.add(m);this.p.push(m)}},
 add(x,y,z,R,tn,l,w){if(!X.vol)return false;if(this.l.length>=X.vol)this.l.shift();this.l.push({x,y,z,R,tn,l,m:l,w,s:Math.random()*9});return true},
 step(d,sp){for(const p of this.l){p.l-=d;p.w=Math.min(1,p.w+.25*d);p.z+=sp*p.w*d;p.y+=p.R*.05*d}this.l=this.l.filter(p=>p.l>0&&p.z<p.R*.6+30);this.l.sort((a,b)=>a.z-b.z);this.p.forEach((m,i)=>{const p=this.l[i];m.visible=!!p;if(!p)return;const u=m.material.uniforms;u.uC.value.set(p.x,p.y,p.z);u.uR.value=p.R;u.uA.value=1-p.l/p.m;u.uSd.value=p.s;u.uTn.value.set(...p.tn);m.renderOrder=4+i*.01})}};
