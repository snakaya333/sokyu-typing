// 計器盤：F-35の一枚ものの大型表示器を手本に、枠・レーダー・機体状態を1枚のキャンバスへ描く（通信文だけはHTML）
const MF={c:null,g:null,bg:null,W:0,H:0,q:1,t:0,sw:0,wv:Array(28).fill(0),hp:100,ga:0};
const CW='#eaf6f7',CY='#66d5ea',CD='#8fb0b6',CG='#7df0a8';
{const half=[[0.0,-79.5],[4.1,-68.5],[5.8,-60.6],[7.0,-51.5],[7.6,-39.9],[16.0,-32.3],[18.3,-8.1],[57.0,26.3],[57.0,36.3],[50.1,42.6],[25.6,50.7],[22.7,51.6],[37.5,64.5],[37.5,75.2],[23.7,79.5],[10.2,67.2],[10.1,49.9],[9.8,58.0],[5.7,62.2],[1.5,58.0],[1.0,50.7],[0.8,68.4],[0.0,69.3]];
 const P=(a,m)=>{const p=new Path2D;a.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));if(m)a.slice().reverse().forEach(([x,y])=>p.lineTo(-x,y));p.closePath();return p};
 MF.jet=P(half,1);MF.can=P([[0.0,-59.5],[3.6,-56.4],[4.7,-50.8],[5.0,-44.2],[4.3,-34.1],[2.5,-31.2]],1);const f=[[12.7,30.2],[25.3,41.7],[25.3,53.0],[12.3,65.0]];MF.fin=[P(f),P(f.map(([x,y])=>[-x,y]))];
 const l=new Path2D;for(const s of[-1,1])for(const a of[[[7.6,-39.9],[8.4,-26.5],[8.6,-14.4],[8.4,26.4],[8.0,46.5]],[[17.9,-7.2],[16.2,23.0],[15.5,48.2]],[[21.2,-1.8],[55.4,28.5]],[[25.8,40.9],[38.2,36.8]],[[38.6,40.4],[49.9,36.5]],[[0.0,-14.4],[17.2,-14.4]],[[0.0,26.4],[16.0,26.4]]])a.forEach(([x,y],i)=>i?l.lineTo(s*x,y):l.moveTo(s*x,y));MF.lin=l;
 const m=new Path2D;m.moveTo(0,-13);m.quadraticCurveTo(2,-11,2,-8);for(const[x,y]of[[2,-3],[4.6,0],[2,0],[2,8],[5,12],[2,12],[-2,12],[-5,12],[-2,8],[-2,0],[-4.6,0],[-2,-3],[-2,-8]])m.lineTo(x,y);m.quadraticCurveTo(-2,-11,0,-13);MF.msl=m}
// 角を落とした枠
function cham(g,x,y,w,h,c){g.beginPath();g.moveTo(x+c,y);g.lineTo(x+w,y);g.lineTo(x+w,y+h-c);g.lineTo(x+w-c,y+h);g.lineTo(x,y+h);g.lineTo(x,y+c);g.closePath()}
function mtx(g,s,x,y,z,c,al='left',w=600,f){g.font=`${w} ${z}px ${f||(HF+','+JF)}`;g.textAlign=al;g.fillStyle=c;g.fillText(s,x,y)}
function mfdSize(){const d=$('deck'),W=d.clientWidth,H=d.clientHeight,c=$('mfd');if(!W||!H)return false;const q=Math.min(devicePixelRatio||1,2);if(MF.W===W&&MF.H===H&&MF.q===q&&MF.st===G.stage)return true;
 const nar=W<760,s=clamp(H/200,.8,1.3),bz=nar?6:Math.round(34*s),tp=Math.round(12*s),bt=nar?6:Math.round(10*s),x0=bz,y0=tp,w=W-bz*2,h=H-tp-bt,th=nar?0:Math.round(27*s),gap=5,wl=nar?0:clamp(w*.27,220,430),wr=nar?clamp(w*.36,128,240):clamp(w*.29,250,450);
 Object.assign(MF,{W,H,q,st:G.stage,s,nar,bz,x0,y0,w,h,th,L:{x:x0+gap,y:y0+gap+th,w:wl,h:h-gap*2-th},R:{x:x0+w-gap-wr,y:y0+gap+th,w:wr,h:h-gap*2-th}});
 const cx=x0+gap+(nar?0:wl+gap);MF.C={x:cx,y:MF.L.y,w:MF.R.x-gap-cx,h:MF.L.h};MF.hd=Math.round(22*s);
 c.width=W*q;c.height=H*q;MF.g=c.getContext('2d');const lg=$('log').style;lg.left=MF.C.x+8+'px';lg.top=MF.C.y+MF.hd+3+'px';lg.width=MF.C.w-14+'px';lg.height=MF.C.h-MF.hd-8+'px';
 const b=MF.bg=document.createElement('canvas');b.width=c.width;b.height=c.height;const g=b.getContext('2d');g.scale(q,q);g.textBaseline='middle';
 // 計器盤本体：つや消しの樹脂と、空の色を拾う縁
 let k=g.createLinearGradient(0,0,0,H);k.addColorStop(0,'#2b3033');k.addColorStop(.12,'#1a1e20');k.addColorStop(1,'#0b0d0e');g.fillStyle=k;g.fillRect(0,0,W,H);
 g.globalAlpha=.05;for(let i=0;i<W*H/26;i++){g.fillStyle=i&1?'#fff':'#000';g.fillRect(Math.random()*W,Math.random()*H,1,1)}g.globalAlpha=1;
 const sk=['#bfe2f5','#ffb27a','#8fb6e8','#e6cfa8'][G.stage];k=g.createLinearGradient(0,0,W,0);k.addColorStop(0,'#0000');k.addColorStop(.5,sk);k.addColorStop(1,'#0000');g.globalAlpha=.5;g.fillStyle=k;g.fillRect(0,0,W,1.5);g.globalAlpha=1;
 // 両脇の押しボタンとねじ
 if(!nar)for(const sx of[0,1]){const bw=bz*.5,X=sx?W-bz+(bz-bw)/2+1:(bz-bw)/2-1,n=5,ph=h/n;for(let i=0;i<n;i++){const y=y0+ph*i+ph*.2,hh=ph*.6;g.fillStyle='#050607';g.beginPath();g.roundRect(X-2,y-2,bw+4,hh+4,4);g.fill();k=g.createLinearGradient(0,y,0,y+hh);k.addColorStop(0,'#474e52');k.addColorStop(.16,'#2c3235');k.addColorStop(1,'#1b1f21');g.fillStyle=k;g.beginPath();g.roundRect(X,y,bw,hh,3);g.fill();g.fillStyle='#d6e6e8';g.globalAlpha=.75;const mx=X+bw/2,my=y+hh/2,r=bw*.2;g.lineWidth=1.4;g.strokeStyle='#d6e6e8';g.beginPath();
   if(i===0){g.moveTo(mx-r,my+r*.6);g.lineTo(mx,my-r*.6);g.lineTo(mx+r,my+r*.6)}else if(i===4){g.moveTo(mx-r,my-r*.6);g.lineTo(mx,my+r*.6);g.lineTo(mx+r,my-r*.6)}else if(i===2)g.arc(mx,my,r*.8,0,TAU);else{g.moveTo(mx-r,my);g.lineTo(mx+r,my);if(i===1){g.moveTo(mx,my-r);g.lineTo(mx,my+r)}}g.stroke();g.globalAlpha=1}}
 // ガラス面
 g.fillStyle='#000';g.beginPath();g.roundRect(x0-3,y0-3,w+6,h+6,9);g.fill();g.strokeStyle='#59636a';g.lineWidth=1;g.beginPath();g.roundRect(x0-3.5,y0-3.5,w+7,h+7,9);g.stroke();
 k=g.createLinearGradient(0,y0,0,y0+h);k.addColorStop(0,'#0b1519');k.addColorStop(1,'#04090b');g.fillStyle=k;g.beginPath();g.roundRect(x0,y0,w,h,7);g.fill();
 for(const[p,t]of[[MF.L,'レーダー'],[MF.C,'通信'],[MF.R,'機体状態']]){if(p.w<10)continue;cham(g,p.x+.5,p.y+.5,p.w-1,p.h-1,9*s);k=g.createLinearGradient(0,p.y,0,p.y+p.h);k.addColorStop(0,'#0d2229');k.addColorStop(1,'#061015');g.fillStyle=k;g.fill();g.strokeStyle='#335660';g.lineWidth=1;g.stroke();
  g.save();cham(g,p.x+.5,p.y+.5,p.w-1,p.h-1,9*s);g.clip();g.fillStyle='#17353f';g.fillRect(p.x,p.y,p.w,MF.hd);g.restore();g.strokeStyle=CY;g.lineWidth=2;g.beginPath();g.moveTo(p.x+9*s,p.y+1);g.lineTo(p.x+9*s+44*s,p.y+1);g.moveTo(p.x+p.w-1,p.y+p.h-9*s-18);g.lineTo(p.x+p.w-1,p.y+p.h-9*s);g.lineTo(p.x+p.w-9*s,p.y+p.h-1);g.lineTo(p.x+p.w-9*s-18,p.y+p.h-1);g.stroke();
  mtx(g,t,p.x+12*s,p.y+MF.hd/2+1,Math.max(12,13*s),CW,'left',700,JF)}
 // レーダーの固定目盛り
 if(!nar){const p=MF.L,A=1.08,top=p.y+MF.hd+13*s,cy=p.y+p.h-13*s,r=Math.min(cy-top,(p.w/2-14*s)/Math.sin(A)),cx=p.x+p.w/2;Object.assign(MF,{rx:cx,ry:cy,rr:r,A});const a0=-Math.PI/2-A,a1=-Math.PI/2+A;
  k=g.createRadialGradient(cx,cy,0,cx,cy,r);k.addColorStop(0,'#0f3b45');k.addColorStop(1,'#08202700');g.fillStyle=k;g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,r,a0,a1);g.fill();
  g.lineWidth=1;for(const[m,o]of[[500,.4],[1000,.4],[1500,.95]]){g.globalAlpha=o;g.strokeStyle=CY;g.beginPath();g.arc(cx,cy,MF.rd(m),a0,a1);g.stroke()}g.globalAlpha=.4;g.beginPath();for(const a of[a0,a1]){g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r)}g.stroke();
  g.globalAlpha=.85;g.strokeStyle=AL;g.setLineDash([3,4]);g.beginPath();g.arc(cx,cy,MF.rd(300),a0,a1);g.stroke();g.setLineDash([]);g.globalAlpha=1;
  for(const m of[500,1000])mtx(g,m,cx+Math.cos(a1)*MF.rd(m)+4,cy+Math.sin(a1)*MF.rd(m)+4,Math.max(11,11*s),CD)}
 // ガラスの映り込み
 g.save();g.beginPath();g.roundRect(x0,y0,w,h,7);g.clip();k=g.createLinearGradient(x0,y0,x0+h*2.2,y0+h*1.1);k.addColorStop(0,'#ffffff16');k.addColorStop(.45,'#ffffff07');k.addColorStop(.46,'#ffffff00');g.fillStyle=k;g.fillRect(x0,y0,w,h);g.restore();return true}
MF.rd=m=>Math.pow(clamp(m/1500,0,1),.72)*MF.rr;
const rpos=(x,D)=>{const a=-Math.PI/2+clamp(Math.atan2(x,Math.max(D,30))*1.5,-MF.A*.95,MF.A*.95),d=MF.rd(D);return[MF.rx+Math.cos(a)*d,MF.ry+Math.sin(a)*d]};
function mfd(){if(!mfdSize())return;const now=performance.now(),dt=Math.min(.1,(now-MF.t)/1000);if(dt<.030&&!window.__stop)return;MF.t=now;
 const g=MF.g,{q,s,W,H,x0,y0,w,h,th,nar}=MF,z=v=>Math.max(12,v*s),bl=Math.sin(G.t*12)>-.1,en=foes(),near=en.some(e=>e.near),inc=G.mi.some(m=>m.foe),full=G.gauge>=60;
 g.setTransform(q,0,0,q,0,0);g.drawImage(MF.bg,0,0,W,H);g.textBaseline='middle';g.lineJoin='round';
 // 上段：戦況と警告灯
 if(!nar){const y=y0+5+th/2-1,b=G.en.find(e=>e.b),it=[['残敵',String(G.left+en.length)],['撃墜',G.kills],['命中率',G.keys?Math.round(G.hit/G.keys*100)+'%':'--'],['時間',String(G.playT/60|0).padStart(2,'0')+':'+String((G.playT|0)%60).padStart(2,'0')]];if(b)it[0]=['護衛',String(en.filter(e=>e!==b).length)];
  let x=x0+16*s;for(const[l,v]of it){mtx(g,l,x,y,z(13),CD,'left',700,JF);x+=g.measureText(l).width+7*s;mtx(g,v,x,y,z(18),CW);x+=Math.max(g.measureText(v).width,24*s)+20*s}
  // 補給機の状態と、この空域で呼べる残り回数
  const te=tkr(),pw=!te||te.tk>3?(G.tkn>0?'待機':'なし'):te.tk<2?'接近中':te.tk<3?'接続中':'給油中',on=te&&te.tk<4,bx0=x0+w-7-clamp(w*.082,66*s,104*s)*4-15-14*s;
  if(bx0-x>200*s){let X=bx0;mtx(g,pw,X,y,z(14),on?TKC:G.tkn>0?CG:CD,'right',900,JF);X-=Math.max(g.measureText(pw).width,44*s)+12*s;for(let i=TKN;i--;){g.save();g.translate(X-(TKN-1-i)*13*s,y);g.transform(1,0,-.3,1,0,0);g.fillStyle=i<G.tkn?CG:'#1b3239';g.fillRect(-9*s,-6*s,9*s,12*s);g.restore()}X-=TKN*13*s+9*s;mtx(g,'補給機',X,y,z(13),CD,'right',700,JF)}
  const wn=[['接近',near,AL,1],['ミサイル',inc,RE,1],['損傷',G.hp<=40,RE,0],['全弾発射',full,CG,0]],bw=clamp(w*.082,66*s,104*s);let bx=x0+w-7-bw*4-5*3;for(const[l,on,c,f]of wn){const lit=on&&(!f||bl);g.beginPath();g.roundRect(bx,y0+6,bw,th-6,3);g.fillStyle=lit?c:'#0a1418';g.fill();g.strokeStyle=on?c:'#2a4149';g.lineWidth=1;g.stroke();mtx(g,l,bx+bw/2,y,z(13),lit?'#0a0f10':on?c:'#58727a','center',900,JF);bx+=bw+5}}
 // レーダー
 if(!nar){const{rx,ry,rr,A,L}=MF,ph=G.t*1.5,sw=Math.sin(ph)*A*.97,dir=Math.sign(Math.cos(ph))||1;g.save();for(let i=0;i<16;i++){const a=-Math.PI/2+sw-dir*i*.028;if(Math.abs(a+Math.PI/2)>A)break;g.globalAlpha=.20*(1-i/16);g.fillStyle=CY;g.beginPath();g.moveTo(rx,ry);g.arc(rx,ry,rr,a-dir*.030,a,dir<0);g.fill()}g.globalAlpha=.9;g.strokeStyle='#c8f6ff';g.lineWidth=1.3;g.beginPath();g.moveTo(rx,ry);g.lineTo(rx+Math.sin(sw)*rr,ry-Math.cos(sw)*rr);g.stroke();g.restore();
  // 方位目盛り：機首の向きに合わせて流れる
  const hdg=([42,268,315,96][G.stage]-(G.ny||0)*70+G.t*.6+720)%360;for(let a=Math.ceil((hdg-60)/10)*10;a<=hdg+60;a+=10){const u=(a-hdg)/60*A;if(Math.abs(u)>A*.98)continue;const mj=a%30===0,sn=Math.sin(u),cs=Math.cos(u);g.strokeStyle=CY;g.globalAlpha=mj?.95:.5;g.lineWidth=1;g.beginPath();g.moveTo(rx+sn*rr,ry-cs*rr);g.lineTo(rx+sn*(rr-(mj?7:4)*s),ry-cs*(rr-(mj?7:4)*s));g.stroke()}g.globalAlpha=1;
  mtx(g,'方位 '+String(Math.round(hdg)%360).padStart(3,'0'),L.x+L.w-10*s,L.y+MF.hd/2+1,z(13),CY,'right',600);
  {const nr=en.filter(e=>e.D!==undefined&&e.p>.01).sort((a,b)=>a.D-b.D)[0],t=G.lock,yy=L.y+MF.hd+12*s;for(const[lb,e,al,xx]of[['最接近',nr,'left',L.x+10*s],['目標',t,'right',L.x+L.w-10*s]]){mtx(g,lb,xx,yy,z(12),CD,al,700,JF);mtx(g,e?Math.round(e.D)+' m':'--',xx,yy+16*s,z(14),!e?CD:e===t&&al==='right'?RE:e.near?AL:CW,al)}}
  for(const m of G.mi)if(m.pp){const[x,y]=rpos(m.pp[0],-m.pp[2]);g.fillStyle=m.foe?RE:'#fff';g.beginPath();g.arc(x,y,m.foe?3:1.7,0,TAU);g.fill()}
  for(const e of G.en){if(e.D===undefined||e.p<.01||e.tk>1||e.sink>3)continue;const[x,y]=rpos(e.x,e.D),B=e.b,k=s*(B?1.25:1),c=e.tk?TKC:e===G.lock||e.doom?RE:e.near?AL:CG,vx=clamp((e.bk||0)*.7,-.8,.8);
   if(e===G.lock){g.strokeStyle=RE;g.lineWidth=1.2;g.setLineDash([4,3]);g.beginPath();g.moveTo(rx,ry-8*s);g.lineTo(x,y);g.stroke();g.setLineDash([]);const r=(B?17:10)*s,o=r*.5;g.lineWidth=1.8;g.beginPath();for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]]){g.moveTo(x+i*r,y+j*(r-o));g.lineTo(x+i*r,y+j*r);g.lineTo(x+i*(r-o),y+j*r)}g.stroke()}
   g.save();g.translate(x,y);g.rotate(vx);g.fillStyle=c;g.strokeStyle='#04090b';g.lineWidth=1;g.beginPath();if(B){for(const[i,j]of[[0,7],[4,1],[14,-3],[14,-6],[0,-5],[-14,-6],[-14,-3],[-4,1]])g.lineTo(i*k,j*k)}else for(const[i,j]of TY[e.ty].sea?[[0,8],[3,3],[3,-7],[-3,-7],[-3,3]]:e.ty==='heli'?[[0,4],[4,0],[0,-4],[-4,0]]:[[0,6],[5,-5],[0,-2.5],[-5,-5]])g.lineTo(i*k,j*k);g.closePath();g.fill();g.stroke();g.restore()}
  g.save();g.translate(rx,ry-1);g.scale(.13*s,.13*s);g.fillStyle='#fff';g.fill(MF.jet);g.restore()}
 // 通信：話している相手の表示と声の波形
 {const C=MF.C,on=G.say,y=C.y+MF.hd/2+1,n=MF.wv.length;for(let i=0;i<n;i++)MF.wv[i]=lerp(MF.wv[i],on&&G.state==='play'?(.25+.75*Math.random())*Math.sin((i+.5)/n*Math.PI):0,.35);const c=on?({'自機':'#d5f7e4','敵機':RE,'僚機':'#8fd8ff','補給機':TKC}[on.w]||'#8fd8ff'):CD,ww=Math.min(84*s,C.w*.28),wx=C.x+C.w-10*s-ww;g.fillStyle=c;for(let i=0;i<n;i++){const v=Math.max(1,MF.wv[i]*MF.hd*.72);g.fillRect(wx+i*ww/n,y-v/2,ww/n*.55,v)}if(C.w>300)mtx(g,on?(on.w==='敵機'?'傍受：敵機':on.w==='自機'?'送信中':'受信：'+on.w):'待受中',wx-9*s,y,z(12.5),c,'right',700,JF)}
 // 機体状態
 {const P=MF.R,hp=Math.max(0,G.hp);MF.hp=lerp(MF.hp,hp,.14);MF.ga=lerp(MF.ga,G.gauge/60,.25);const col=v=>v>.66?CG:v>.33?AL:RE,hc=col((hp-7)/100),y1=P.y+MF.hd,ph=P.h-MF.hd,hit=G.red>.05;
  let rx=P.x+10*s,rw=P.w-20*s;
  if(!nar){const R=Math.min(ph*.5-7*s,P.w*.24),cx=P.x+R+13*s,cy=y1+ph/2,a0=Math.PI*.75,aw=Math.PI*1.5,N=30;
   for(let i=0;i<N;i++){const a=a0+aw*(i+.12)/N,b=a0+aw*(i+.88)/N;g.lineWidth=5*s;g.strokeStyle=i<Math.ceil(MF.hp/100*N-.02)?hc:'#1b3239';g.beginPath();g.arc(cx,cy,R-2.5*s,a,b);g.stroke()}
   const k=(R*2-17*s)/176;g.save();g.translate(cx+(hit&&fx?R*.04*Math.sin(G.t*70):0),cy+2*s);g.scale(k,k);
   // 傷んだ部位から黄、赤に変わる
   const zn=[[4,-80,60,115,100],[-60,35,120,50,82],[-60,-80,56,115,66],[-12,-80,24,60,50]];g.save();g.clip(MF.jet);const gr=g.createLinearGradient(-54,-78,54,76);gr.addColorStop(0,'#2f7d66');gr.addColorStop(1,'#123f38');g.fillStyle=gr;g.fillRect(-60,-80,120,160);for(const[x,y,a,b,m]of zn){const v=hp<m-45?2:hp<m?1:0;if(v){g.fillStyle=v>1?'#c93324':'#b98a12';g.fillRect(x,y,a,b)}}if(hit){g.globalAlpha=clamp(G.red,0,1)*.8;g.fillStyle='#ff6a55';g.fillRect(-60,-80,120,160);g.globalAlpha=1}
   const ab=clamp(.35+(G.kick||0)*.6,0,1);g.fillStyle=`rgba(255,190,110,${ab})`;g.fillRect(-11,52,22,11);g.restore();
   g.lineWidth=1/k;g.strokeStyle='#eafff566';g.stroke(MF.lin);g.strokeStyle='#eafff5aa';for(const f of MF.fin)g.stroke(f);g.fillStyle='#e9c46a55';g.fill(MF.can);g.stroke(MF.can);g.lineWidth=1.5/k;g.strokeStyle='#eafff5';g.stroke(MF.jet);g.restore();
   rx=cx+R+14*s;rw=P.x+P.w-12*s-rx}
  // 右側：数値と全弾発射（ミサイル8発の絵が順に点く）
  const u=ph/(nar?100:128),yy=v=>y1+v*u;
  mtx(g,'機体耐久',rx,yy(16),z(13),CD,'left',700,JF);mtx(g,Math.round(MF.hp)+'%',rx+rw,yy(nar?16:18),z(nar?20:28),hp<=40&&!bl?'#ffb0a6':hc,'right',600);
  const by=yy(nar?29:35);g.fillStyle='#1b3239';g.fillRect(rx,by,rw,5*s);g.fillStyle=hc;g.fillRect(rx,by,rw*MF.hp/100,5*s);
  const t0=nar?50:60;mtx(g,full&&rw>132*s?'スペースで全弾発射':'全弾発射',rx,yy(t0),z(13),full?(bl?AL:'#fff'):CD,'left',700,JF);if(!full)mtx(g,Math.round(G.gauge/60*100)+'%',rx+rw,yy(t0),z(16),CW,'right');
  const n=8,mw=rw/n,mh=yy(nar?92:119)-yy(nar?62:73),mk=Math.min(mh/27,mw/11.5);for(let i=0;i<n;i++){const f=clamp(MF.ga*n-i,0,1);g.save();g.translate(rx+mw*(i+.5),yy(nar?77:96));g.scale(mk,mk);g.fillStyle='#18303a';g.fill(MF.msl);if(f>0){g.save();g.beginPath();g.rect(-7,12.5-26*f,14,26*f);g.clip();g.fillStyle=full?(bl?AL:'#fff'):CG;g.fill(MF.msl);g.restore()}g.lineWidth=.8/mk;g.strokeStyle=full?AL:'#5f8a92';g.stroke(MF.msl);g.restore()}}
 if(G.red>.05&&fx){g.save();g.beginPath();g.roundRect(x0,y0,w,h,7);g.clip();g.globalAlpha=clamp(G.red,0,1)*.30;g.fillStyle='#ff3a28';for(let i=0;i<5;i++)g.fillRect(x0,y0+Math.random()*h,w,1+Math.random()*7);g.restore()}}
