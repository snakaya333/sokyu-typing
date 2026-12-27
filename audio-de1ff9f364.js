// 効果音とBGM（すべてWeb Audioで合成）
window.SND={};
// 音源はfetchではなく<script>で読む。zipを解凍してHTMLを直接開いた場合（file://）、fetchはブラウザに止められるため
const sndFile=f=>new Promise((ok,ng)=>{const e=document.createElement('script');e.src=({"se": "snd/se-97ccf854b6.js", "se2": "snd/se2-5ba4974605.js", "bgm_aw": "snd/bgm_aw-b411bbc413.js", "bgm_s0": "snd/bgm_s0-2c9b3fed3e.js", "bgm_s1": "snd/bgm_s1-1e7897de7f.js", "bgm_s2": "snd/bgm_s2-d584967b54.js", "bgm_boss": "snd/bgm_boss-1e335fd4bb.js"})[f];e.onload=()=>{e.remove();ok()};e.onerror=()=>{e.remove();ng(Error(f))};document.head.appendChild(e)});
const sndBytes=n=>{const b=atob(SND[n]),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);delete SND[n];return a.buffer};
const A={on:true,ctx:null,n:0,st:0,
 init(){if(this.ctx){this.ctx.resume();this.load();return}try{const c=this.ctx=new(window.AudioContext||webkitAudioContext)();this.out=c.createGain();this.out.gain.value=this.on?.7:0;const k=c.createDynamicsCompressor();k.threshold.value=-9;k.ratio.value=6;k.attack.value=.004;k.release.value=.22;const pg=c.createGain(),sc=c.createWaveShaper(),cu=new Float32Array(1025);pg.gain.value=.5;for(let i=0;i<1025;i++)cu[i]=Math.tanh((i/512-1)*2)*.97;sc.curve=cu;this.out.connect(k).connect(pg).connect(sc).connect(c.destination);
  const b=this.nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  this.dist=c.createWaveShaper();const cv=new Float32Array(257);for(let i=0;i<257;i++)cv[i]=Math.tanh((i/128-1)*3.5);this.dist.curve=cv;this.dist.connect(this.out);
  const L=c.sampleRate*2.6|0,ir=c.createBuffer(2,L,c.sampleRate);for(let q=0;q<2;q++){const x=ir.getChannelData(q);for(let i=0;i<L;i++)x[i]=(Math.random()*2-1)*Math.pow(1-i/L,2.6)}
  this.rev=c.createConvolver();this.rev.buffer=ir;const rg=c.createGain();rg.gain.value=.5;this.rev.connect(rg).connect(this.out);
  this.mus=c.createGain();this.mus.gain.value=this.mb;this.mus.connect(this.out);
  const w=c.createBufferSource(),f=this.wf=c.createBiquadFilter();w.buffer=b;w.loop=true;f.type='bandpass';f.frequency.value=420;f.Q.value=.5;this.wg=c.createGain();this.wg.gain.value=0;w.connect(f).connect(this.wg).connect(this.out);w.start();this.load()}catch{this.ctx=null}},
 set(v){this.on=v;if(this.ctx)this.out.gain.value=v?.7:0},ok(){return this.ctx&&this.on},
 env(t,a,d,to,at=0){const g=this.ctx.createGain();if(at){g.gain.setValueAtTime(.0008,t);g.gain.linearRampToValueAtTime(a,t+at)}else g.gain.setValueAtTime(a,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);g.connect(to||this.out);return g},
 osc(ty,f0,f1,d,a,t,to,o={}){const c=this.ctx;t=t||c.currentTime;const s=c.createOscillator();s.type=ty;s.frequency.setValueAtTime(f0,t);if(f1!==f0)s.frequency.exponentialRampToValueAtTime(f1,t+d);s.detune.value=o.det||0;let n=s;if(o.lp){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(o.lp,t);f.frequency.exponentialRampToValueAtTime(o.lp*.4,t+d);n=s.connect(f)}n.connect(this.env(t,a,d,to,o.at));s.start(t);s.stop(t+d+.03)},
 noise(ty,f0,f1,d,a,t,to,q=.8){const c=this.ctx;t=t||c.currentTime;const s=c.createBufferSource(),f=c.createBiquadFilter();s.buffer=this.nb;s.loop=true;f.type=ty;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);s.connect(f).connect(this.env(t,a,d,to));s.start(t,Math.random());s.stop(t+d+.03)},
 // 機関砲：打鍵ごとに数発の連射。速く打つと前の連射を短く絞りながらつながり、途切れない唸りになる
 key(p){if(!this.ok())return;const b=this.pick('gun'),c=this.ctx,t=c.currentTime;if(!b){this.noise('bandpass',1500,500,.07,.45,0,this.dist,.8);return}
  if(this.gg)this.gg.gain.setTargetAtTime(.10,t,.035);const s=c.createBufferSource(),g=this.gg=c.createGain();s.buffer=b;s.playbackRate.value=(.95+Math.random()*.07)*(1+Math.min(p,16)*.004);g.gain.value=.62;s.connect(g).connect(this.out);s.start(t)},
 lock(){if(this.ok()){const t=this.ctx.currentTime;for(let i=0;i<3;i++)this.osc('square',1760,1760,.045,.07,t+i*.06)}},
 cancel(){if(this.ok()){this.osc('sine',900,420,.09,.12)}},
 miss(){if(this.ok())this.osc('sawtooth',140,70,.15,.22)},
 // 録音風に作り込んだ音源（snd/*.mp3）を読み込み、距離・方向・大きさに応じて鳴らす
 buf:{},last:{},v:[],
 load(){if(this.ld||!this.ctx)return;this.ld=1;Promise.all([sndFile('se'),sndFile('se2')]).then(()=>{for(const n of Object.keys(SND).filter(n=>!n.startsWith('bgm_')))this.ctx.decodeAudioData(sndBytes(n)).then(b=>{this.buf[n]=b;if(n==='eng')this.engine()}).catch(()=>{})}).catch(()=>{setTimeout(()=>{this.ld=0;this.load()},4000)})},
 engine(){const c=this.ctx,s=this.es=c.createBufferSource();s.buffer=this.buf.eng;s.loop=true;s.loopStart=.05;s.loopEnd=s.buffer.duration-.05;this.eg=c.createGain();this.eg.gain.value=0;s.connect(this.eg).connect(this.out);s.start()},
 pick(k){const a=Object.keys(this.buf).filter(n=>n.startsWith(k)&&n!==this.last[k]);if(!a.length)return this.buf[this.last[k]];const n=a[Math.random()*a.length|0];this.last[k]=n;return this.buf[n]},
 play(k,vol,o={}){const b=this.pick(k);if(!b)return false;const c=this.ctx,t=c.currentTime+(o.dl||0),s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),p=c.createStereoPanner();s.buffer=b;s.playbackRate.value=(o.rate||1)*(.93+Math.random()*.14);f.type='lowpass';f.frequency.value=o.lp||18000;g.gain.value=vol;p.pan.value=Math.max(-.7,Math.min(.7,o.pan||0));s.connect(f).connect(g).connect(p).connect(this.sfx||this.out);s.start(t);const v={g,s,t,vol,k};this.v.push(v);s.onended=()=>{this.v=this.v.filter(x=>x!==v)};
  while(this.v.length>14){const q=this.v.shift();q.g.gain.setTargetAtTime(0,c.currentTime,.12);q.s.stop(c.currentTime+.7)}return true},
 duck(a,d){if(!this.mus)return;const g=this.mus.gain,t=this.ctx.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(this.mb*a,t,.02);g.setTargetAtTime(this.mb,t+d,.35)},
 fire(n,dl=0){if(!this.ok())return;this.noise('lowpass',420,90,.16,.55);for(let i=0;i<Math.min(n,4);i++)if(!this.play('msl',.55-.07*i,{dl:dl+i*.09,pan:i%2?.3:-.3,rate:.95+.06*i})){this.noise('bandpass',350,2600,.9,.5,0,0,1);break}},
 boom(s,far=0,pan=0,lite=0){if(!this.ok())return;const t=this.ctx.currentTime;if(lite&&t-(this.lh||-1)<.055)return;if(lite)this.lh=t;
  const lp=lite?9000-far*5000:16000-far*9500,o={pan,lp,dl:Math.min(.10,far*.10)};
  if(lite){if(this.play('hit',(.42+.18*s)*(1-far*.4),o))return}
  else if(s>=2){if(this.play('huge',1.25,{lp:18000,pan:pan*.4})){this.play('big',.8,{dl:.32,pan:-pan});this.duck(.2,2.8);return}}
  else if(s>=1.35){if(this.play('big',1.05*(1-far*.25),o)){this.duck(.45,.7);return}}
  else if(this.play('mid',(.72+.28*s)*(1-far*.3),o)){this.play('far',.34,{dl:.16+far*.2,pan:-pan*.6});this.duck(.68,.22);return}
  this.noise('lowpass',2200,45,.9,.6,0,this.dist);this.osc('sine',120,26,.8,.8)},
 warn(){if(this.ok()){const t=this.ctx.currentTime;for(let i=0;i<4;i++)this.osc('square',i%2?880:1175,i%2?880:1175,.09,.09,t+i*.11)}},
 // 接近警報：低い「ビッ」と高い「ピッ」を重ねた2音。u（0〜1）が近さで、近いほど間隔が詰まる
 al:0,alert(u){if(!this.ok())return;const t=this.ctx.currentTime;if(t<this.al)return;this.al=t+.66-.42*u;for(let i=0;i<2;i++){const f=i?1480:1110,k=t+i*.085;this.osc('square',f,f,.10,.20,k,0,{lp:5200,at:.004});this.osc('sawtooth',f/4,f/4,.11,.17,k,0,{lp:1500,at:.004})}},
 up(n){if(this.ok()&&this.play('up',.85,{rate:.94+n*.07}))this.duck(.45,.7)},
 laser(pan,lv=0){if(!this.ok())return;const n=this.ctx.currentTime;if(this.lz&&n-this.lt<.09)this.lz.g.gain.setTargetAtTime(.12,n,.04);this.lt=n;if(this.play('laser',.55,{pan,rate:[1,1.16,1.02,.88][lv]}))this.lz=this.v[this.v.length-1];else this.osc('sawtooth',1900,160,.16,.25)},
 awake(){if(this.ok()){if(!this.play('awake',1.1))this.osc('sine',90,30,1,.8);this.duck(.15,.9)}},
 // 覚醒中だけ専用の曲に替え、元の曲は音を絞って流したまま待たせる
 aw(on){if(!this.ctx||on===!!this.as)return;const c=this.ctx,t=c.currentTime,m=this.mt.aw;if(on){if(!m||m==='wait')return;const s=c.createBufferSource(),g=c.createGain();s.buffer=m;s.loop=true;s.loopEnd=m.duration-.05;g.gain.value=1;s.connect(g).connect(this.mus);s.start(t+.5);this.as={s,g};this.cur?.g.gain.setTargetAtTime(0,t+.25,.08)}else{const a=this.as;this.as=null;a.g.gain.setTargetAtTime(0,t,.18);a.s.stop(t+1.2);if(this.cur&&!this.cur.off)this.cur.g.gain.setTargetAtTime(1,t+.1,.25)}},
 radio(){if(this.ok()){this.noise('bandpass',2400,2000,.09,.14,0,0,2);this.osc('sine',1300,1300,.05,.03)}},
 wind(v){if(!this.ctx)return;const t=this.ctx.currentTime;this.wg.gain.setTargetAtTime(v*.5,t,.4);if(this.eg){this.eg.gain.setTargetAtTime(v*1.5,t,.25);this.es.playbackRate.setTargetAtTime(.92+v*.9,t,.5)}},
 // BGM：曲ファイルを切り替えながら継ぎ目なく繰り返す（前後0.5秒は余白）
 LEN:{s0:46.82927437641723,s1:44.651156462585035,s2:43.636371882086166,boss:41.73913832199546},mb:.40,cur:null,mt:{},
 track(k){if(!this.ctx||this.mt[k])return;this.mt[k]='wait';sndFile('bgm_'+k).then(()=>this.ctx.decodeAudioData(sndBytes('bgm_'+k))).then(b=>{this.mt[k]=b}).catch(()=>{setTimeout(()=>{delete this.mt[k]},4000)})},
 stopM(f=.5){const c=this.cur;if(!c)return;this.cur=null;const t=this.ctx.currentTime;c.g.gain.cancelScheduledValues(t);c.g.gain.setTargetAtTime(0,t,f/3);c.s.stop(t+f*2)},
 music(on,boss,end){if(!this.ctx)return;if(end){this.stopM(1);if(this.as)this.aw(false);return}
  if(!on){if(this.cur&&!this.cur.off){this.cur.off=1;this.cur.g.gain.setTargetAtTime(0,this.ctx.currentTime,.08)}if(this.as)this.aw(false);return}
  if(this.cur&&this.cur.off){this.cur.off=0;if(!this.as)this.cur.g.gain.setTargetAtTime(1,this.ctx.currentTime,.12)}
  const k=boss?'boss':'s'+this.st;this.track(k);if(this.cur){this.track('aw');this.track('boss');if(this.st<2)this.track('s'+(this.st+1))}
  const b=this.mt[k];if(!b||b==='wait'||(this.cur&&this.cur.k===k))return;const old=this.cur;this.stopM(boss?.25:1.2);
  const c=this.ctx,t=c.currentTime+.03,s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.loop=true;s.loopStart=.5;s.loopEnd=.5+this.LEN[k];g.gain.setValueAtTime(old&&!boss?0:1,t);if(old&&!boss)g.gain.linearRampToValueAtTime(1,t+1);if(this.as){g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(0,t)}s.connect(g).connect(this.mus);s.start(t,.5);this.cur={k,s,g,off:0}}};
