// 出題データとローマ字判定
/* ---------- 出題 ---------- */
const JA=[
"花火:はなび 空:そら 爆弾:ばくだん 夕日:ゆうひ 翼:つばさ 雲:くも 忍者:にんじゃ 雷:かみなり 太陽:たいよう 山:やま 海:うみ 桜:さくら 流星:りゅうせい 刀:かたな 虎:とら 風:かぜ 炎:ほのお 月:つき 星:ほし 列車:れっしゃ 時計:とけい 卵:たまご 電池:でんち 宇宙:うちゅう 地球:ちきゅう 餃子:ぎょうざ 味噌:みそ 光:ひかり 影:かげ 氷:こおり 森:もり 鬼:おに 鯨:くじら 狼:おおかみ 靴:くつ 眼鏡:めがね 波:なみ 基地:きち 無線:むせん 警報:けいほう 出撃:しゅつげき 迎撃:げいげき 熱風:ねっぷう 突風:とっぷう 笛:ふえ 豆腐:とうふ 牛丼:ぎゅうどん 部品:ぶひん 絶景:ぜっけい 野球:やきゅう",
"打ち上げ花火:うちあげはなび 緊急発進:きんきゅうはっしん 誘導ミサイル:ゆうどうミサイル 夕焼け空:ゆうやけぞら 全速前進:ぜんそくぜんしん 焼き肉定食:やきにくていしょく 入道雲:にゅうどうぐも 大爆発:だいばくはつ 正面突破:しょうめんとっぱ 危機一髪:ききいっぱつ 電光石火:でんこうせっか 炊飯器:すいはんき 冷蔵庫:れいぞうこ 新幹線:しんかんせん 味噌ラーメン:みそラーメン 天体観測:てんたいかんそく 遊園地:ゆうえんち 秘密基地:ひみつきち 一発逆転:いっぱつぎゃくてん 自動販売機:じどうはんばいき 防衛本部:ぼうえいほんぶ 百発百中:ひゃっぱつひゃくちゅう 目標接近:もくひょうせっきん 緊張感:きんちょうかん 猛スピード:もうスピード 火山噴火:かざんふんか 発射準備:はっしゃじゅんび 巨大ロボット:きょだいロボット 流れ星:ながれぼし 深夜残業:しんやざんぎょう 台風一過:たいふういっか 起死回生:きしかいせい 疾風迅雷:しっぷうじんらい 臨時列車:りんじれっしゃ 無重力:むじゅうりょく 煙突掃除:えんとつそうじ",
"敵の編隊が接近中:てきのへんたいがせっきんちゅう 街の平和を守り抜け:まちのへいわをまもりぬけ 弾幕が薄いぞ:だんまくがうすいぞ 逃げるなら今のうち:にげるならいまのうち 明日は必ず晴れる:あしたはかならずはれる 狙った獲物は逃さない:ねらったえものはのがさない 編隊を組み直せ:へんたいをくみなおせ 非常食を確保せよ:ひじょうしょくをかくほせよ 燃料はあとわずか:ねんりょうはあとわずか 上空から急降下:じょうくうからきゅうこうか 猫の手も借りたい:ねこのてもかりたい 冷静に狙いを定めろ:れいせいにねらいをさだめろ 応援部隊が到着した:おうえんぶたいがとうちゃくした 夕飯までに帰りたい:ゆうはんまでにかえりたい 警報が鳴り止まない:けいほうがなりやまない 指が止まったら負け:ゆびがとまったらまけ"
].map(s=>s.split(' ').map(w=>w.split(':')));
const JB="空中要塞があらわれた:くうちゅうようさいがあらわれた ここから先は通さない:ここからさきはとおさない 全砲門を開いて迎え撃て:ぜんほうもんをひらいてむかえうて 装甲が剥がれ落ちていく:そうこうがはがれおちていく 最後の一発に賭ける:さいごのいっぱつにかける 動力炉に狙いを定めろ:どうりょくろにねらいをさだめろ この空は渡さない:このそらはわたさない 街の明かりを消させるな:まちのあかりをけさせるな とどめの一撃を叩き込め:とどめのいちげきをたたきこめ".split(' ').map(w=>w.split(':'));
const EN=["fire sky boom jet wing star moon cat dog red gold bomb rush kick zero alpha beta nova iron laser quick jump view yes oil unit lock hit map ace","missile rocket thunder explode falling volcano engine gravity hunter jungle kingdom launch meteor network orbit planet quarter reactor shield turbine uranium victory warning yellow zipper airplane battery cannon danger","firestorm hurricane lightning avalanche battleship catastrophe demolition earthquake fireworks gunpowder helicopter interceptor juggernaut knockout locomotive mechanical nightmare overdrive pyrotechnics quicksilver radioactive skyscraper turbulence underground velocity warehouse"].map(s=>s.split(' '));
const EB="counterattack extraordinary intercontinental counterintelligence indestructible thunderstorm hypersonicmissile disintegration uncontrollable".split(' ');
const AZ=[..."abcdefghijklmnopqrstuvwxyz"];

/* ローマ字表：先頭が表示用、残りは別の打ち方 */
const KT={};
"あ a|い i yi|う u wu|え e|お o|か ka ca|き ki|く ku cu qu|け ke|こ ko co|さ sa|し shi si ci|す su|せ se ce|そ so|た ta|ち chi ti|つ tsu tu|て te|と to|な na|に ni|ぬ nu|ね ne|の no|は ha|ひ hi|ふ fu hu|へ he|ほ ho|ま ma|み mi|む mu|め me|も mo|や ya|ゆ yu|よ yo|ら ra|り ri|る ru|れ re|ろ ro|わ wa|を wo|が ga|ぎ gi|ぐ gu|げ ge|ご go|ざ za|じ ji zi|ず zu|ぜ ze|ぞ zo|だ da|ぢ di|づ du|で de|ど do|ば ba|び bi|ぶ bu|べ be|ぼ bo|ぱ pa|ぴ pi|ぷ pu|ぺ pe|ぽ po|ゔ vu|ー -|ぁ la xa|ぃ li xi|ぅ lu xu|ぇ le xe|ぉ lo xo|ゃ lya xya|ゅ lyu xyu|ょ lyo xyo|ふぁ fa|ふぃ fi|ふぇ fe|ふぉ fo|てぃ thi|でぃ dhi|うぃ wi|うぇ we|しぇ she sye|ちぇ che tye|じぇ je zye".split('|').forEach(l=>{const[k,...v]=l.split(' ');KT[k]=v});
for(const[k,cs]of Object.entries({き:'ky',に:'ny',ひ:'hy',み:'my',り:'ry',ぎ:'gy',び:'by',ぴ:'py',し:'sh sy',ち:'ch ty cy',じ:'j zy jy'}))[...'ゃゅょ'].forEach((s,i)=>KT[k+s]=cs.split(' ').map(c=>c+'auo'[i]));
const toHira=s=>s.replace(/[ァ-ヴ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));

/* 長文（通常の敵に混ぜる）と要塞戦の文章 */
const LONG="雲の切れ間から敵影:くものきれまからてきえい 高度を上げて追いかけろ:こうどをあげておいかけろ 燃料の残りに気をつけろ:ねんりょうののこりにきをつけろ 太陽を背にして近づけ:たいようをせにしてちかづけ 視界が開けてきた:しかいがひらけてきた 右の翼に注意しろ:みぎのつばさにちゅういしろ 海面すれすれを飛べ:かいめんすれすれをとべ 今日の夕飯はカレーです:きょうのゆうはんはカレーです 明日の会議は中止です:あしたのかいぎはちゅうしです 財布を家に忘れてきた:さいふをいえにわすれてきた 電車が五分遅れている:でんしゃがごふんおくれている 山の上から街を見下ろす:やまのうえからまちをみおろす 冷たい風が頬をなでる:つめたいかぜがほおをなでる 遠くで雷が鳴っている:とおくでかみなりがなっている 静かな夜に星が流れる:しずかなよるにほしがながれる 急がば回れと人は言う:いそがばまわれとひとはいう 猿も木から落ちる:さるもきからおちる 石の上にも三年:いしのうえにもさんねん 七転び八起き:ななころびやおき 塵も積もれば山となる:ちりもつもればやまとなる 早起きは三文の得:はやおきはさんもんのとく 花より団子:はなよりだんご 笑う門には福来たる:わらうかどにはふくきたる 案ずるより産むが易し:あんずるよりうむがやすし 百聞は一見にしかず:ひゃくぶんはいっけんにしかず 継続は力なり:けいぞくはちからなり 能ある鷹は爪を隠す:のうあるたかはつめをかくす 井の中の蛙大海を知らず:いのなかのかわずたいかいをしらず 温かいお茶が飲みたい:あたたかいおちゃがのみたい 新しい靴で出かけよう:あたらしいくつででかけよう 窓の外は一面の銀世界:まどのそとはいちめんのぎんせかい 充電が残り一パーセント:じゅうでんがのこりいちパーセント 犬が雪の中を走り回る:いぬがゆきのなかをはしりまわる 駅前のラーメン屋に集合:えきまえのラーメンやにしゅうごう 予定より早く片付いた:よていよりはやくかたづいた 目の前に虹がかかった:めのまえににじがかかった 風向きが変わり始めた:かざむきがかわりはじめた 通信に雑音が混じる:つうしんにざつおんがまじる 滑走路の灯が見えた:かっそうろのひがみえた 全機そろって帰還せよ:ぜんきそろってきかんせよ".split(' ').map(w=>w.split(':'));
JB.push(..."主砲の発射まであと十秒:しゅほうのはっしゃまであとじゅうびょう 右舷の砲台を沈黙させろ:うげんのほうだいをちんもくさせろ 雲を切り裂いて突き進め:くもをきりさいてつきすすめ 恐れるな正面から撃ち抜け:おそれるなしょうめんからうちぬけ 要塞の心臓部がむき出しだ:ようさいのしんぞうぶがむきだしだ 仲間の思いを翼に乗せて:なかまのおもいをつばさにのせて ここで落ちるわけにはいかない:ここでおちるわけにはいかない 警告熱源が急速に接近中:けいこくねつげんがきゅうそくにせっきんちゅう 防壁が消えた今が好機だ:ぼうへきがきえたいまがこうきだ 残った弾をすべて叩き込め:のこったたまをすべてたたきこめ 空を取り戻す戦いが始まる:そらをとりもどすたたかいがはじまる 煙の向こうに光が見える:けむりのむこうにひかりがみえる 両翼のエンジンを破壊せよ:りょうよくのエンジンをはかいせよ 指先にすべてを集中しろ:ゆびさきにすべてをしゅうちゅうしろ 巨体が大きく傾き始めた:きょたいがおおきくかたむきはじめた 朝日が昇る前に決着をつける:あさひがのぼるまえにけっちゃくをつける 誰一人欠けずに帰るんだ:だれひとりかけずにかえるんだ 反撃の時間はもう終わりだ:はんげきのじかんはもうおわりだ 逃げ場はどこにも残っていない:にげばはどこにものこっていない 最後まで目をそらすな:さいごまでめをそらすな 装甲の継ぎ目を狙い続けろ:そうこうのつぎめをねらいつづけろ 限界を超えて加速しろ:げんかいをこえてかそくしろ 街の灯りが待っている:まちのあかりがまっている 静寂を破る一撃を放て:せいじゃくをやぶるいちげきをはなて".split(' ').map(w=>w.split(':')));
EB.push(..."administration communication characteristics responsibilities transformation internationally environmental representative classification congratulations misunderstanding straightforward telecommunications revolutionary investigation recommendation sophisticated electromagnetic synchronization thermodynamics".split(' '));

/* 出題：語の長さ（0短い〜2長い）と難易度で選び、最近出した語は避ける */
const POOL={ja:[],en:VEN.map((s,i)=>[...new Set([...EN[i],...s.split(' ')])])},RECENT=[];
{const B={};for(const n in VOC){B[n]=[[],[],[]];for(const t of VOC[n].split(' ')){const[w,r=w]=t.split(':'),l=[...r].length;B[n][l<=3?0:l<=5?1:2].push([w,r])}}
 // 新人はN5〜N3、熟練はN5〜N2、撃墜王はN3〜N1
 [[5,4,3],[5,4,3,2],[3,2,1]].forEach((ns,lv)=>POOL.ja[lv]=[0,1,2].map(i=>[...ns.flatMap(n=>B[n][i]),...JA[i]]))}
function pickWord(mode,tier,lv){let w;const P=mode==='ja'?POOL.ja[lv]:POOL.en;for(let i=0;i<12;i++){const a=mode==='ja'&&tier===2&&Math.random()<.45?(Math.random()<.3?JA[2]:LONG):P[tier];w=a[Math.random()*a.length|0];if(!RECENT.includes(Array.isArray(w)?w[0]:w))break}RECENT.push(Array.isArray(w)?w[0]:w);if(RECENT.length>400)RECENT.shift();return w}

/* 打ち方のクセ：かな1単位ごとに、実際に使った綴りの点数を持つ。使うたび全体を0.8倍して1点足す */
const HB={d:{},on:true,
 std(u){if(u==='ん')return'n';if(u==='ん!'||u==='ん$')return u==='ん$'?'n':'nn';if(u==='っ')return'dup';return(KT[u]||[u])[0]},
 // まだ打っていない綴りは、同じ系統の行から推測する（じ→zi なら じゃ→zya、し→si なら しゃ→sya）
 fam:{'じ':{zi:'zy'},'し':{si:'sy'},'ち':{ti:'ty'}},
 get(u){if(!this.on)return this.std(u);const o=this.d[u];if(o){let b=null,m=0;for(const r in o)if(o[r]>m){m=o[r];b=r}if(b)return b}
  const f=u.length===2&&this.fam[u[0]];if(f&&'ゃゅょ'.includes(u[1])){const y=f[this.get(u[0])];if(y)return y+{'ゃ':'a','ゅ':'u','ょ':'o'}[u[1]]}
  if(u==='じ'||u==='し'||u==='ち')for(const y of'ゃゅょ'){const q=this.d[u+y];if(q){const[r]=Object.entries(q).sort((a,b)=>b[1]-a[1])[0],k=Object.keys(this.fam[u])[0];if(r.startsWith(this.fam[u][k]))return k}}
  return this.std(u)},
 // 小さい文字は x でも打てるが、案内はつねに l で出す（xtu で覚えても ltu と数える）
 ell(u,r){return u[0]!=='ん'&&r[0]==='x'?'l'+r.slice(1):r},
 fix(d){for(const u in d){const o={};for(const r in d[u]){const q=this.ell(u,r);o[q]=(o[q]||0)+d[u][r]}d[u]=o}return d},
 learn(L){if(!this.on)return false;let ch=false;for(const[u,r0]of L){const r=this.ell(u,r0);const b=this.get(u),o=this.d[u]=this.d[u]||{[b]:1};for(const k in o)o[k]*=.8;o[r]=(o[r]||0)+1;for(const k in o)if(o[k]<.05)delete o[k];if(this.get(u)!==b)ch=true}this.save?.();return ch},
 list(){return Object.keys(this.d).filter(u=>this.get(u)!==this.std(u)).map(u=>{const r=this.get(u);return u==='っ'?'っ→'+r:u[0]==='ん'?(u==='ん$'?'語末のん→':'ん→')+r:u+'→'+(r==='*'?this.get(u[0])+this.get(u[1]):r)})}};
function expand(k,p){ // 位置pから打てる [ローマ字, 次の位置, 学習用の記録]。クセに合う綴りが先頭に来る
  const c=k[p],n=k[p+1],o=[],by=(u,a)=>{const b=HB.get(u);return a.map((x,i)=>[x,x[3]===b?-1:i]).sort((x,y)=>x[1]-y[1]).map(x=>x[0])};
  if(c==='ん'){const free=!n||!/[aiueony]/.test((KT[n]||['x'])[0][0]),u=!n?'ん$':free?'ん':'ん!';return by(u,(free?['n','nn','xn']:['nn','xn']).map(r=>[r,p+1,[[u,r]],r]))}
  if(c==='っ'){const a=[];if(n&&n!=='っ'&&n!=='ん')for(const[r,q,l]of expand(k,p+1))if(!/^[aiueon-]/.test(r))a.push([r[0]+r,q,[['っ','dup'],...l],'dup']);for(const r of['ltu','xtu','ltsu','xtsu'])a.push([r,p+1,n?[['っ',r]]:[],r]);return by('っ',a)}
  const one=v=>by(c,(KT[c]||[c]).map(r=>[r,p+1,[...(v?[[c+n,'*']]:[]),...(KT[c]&&KT[c].length>1?[[c,r]]:[])],r]));
  if(n&&KT[c+n]){const a=by(c+n,KT[c+n].map(r=>[r,p+2,[[c+n,r]],r])),b=one(1);return HB.get(c+n)==='*'?[...b,...a]:[...a,...b]}
  return one(0);
}
class Word{
  constructor(show,kana){this.show=show;this.k=kana;this.reset()}
  at(p,h=null){return p>=this.k.length?[{end:1,r:'',i:0,q:p,h}]:expand(this.k,p).map(([r,q,l])=>({r,i:0,b:p,q,h,l}))}
  hint(){const s=this.st[0];let t=s.r.slice(s.i),p=s.q;while(p<this.k.length){const[r,q]=expand(this.k,p)[0];t+=r;p=q}this.rest=t}
  // 表記のどこまで打ったか（0〜表記の文字数、小数あり）。かなは1字ずつ、漢字は読みの長さで割り振る
  prog(){if(!this.map)this.map=align(this.show,this.k);if(this.fin)return this.map[this.k.length];const s=this.st[0];if(!s.r)return this.map[this.k.length];const p=s.b+(s.q-s.b)*s.i/s.r.length,f=p|0,m=this.map;return m[f]+((m[f+1]??m[f])-m[f])*(p-f)}
  can(c){return this.st.some(s=>s.r[s.i]===c)}
  type(c){const n=[];for(const s of this.st)if(s.r[s.i]===c){if(s.i+1<s.r.length)n.push({...s,i:s.i+1});else n.push(...this.at(s.q,{l:s.l,p:s.h}))}
    if(!n.length)return false;this.done+=c;const e=n.find(s=>s.end);if(e){this.fin=true;this.rest='';this.path=[];for(let h=e.h;h;h=h.p)this.path.unshift(...(h.l||[]));return true}this.st=n;this.hint();return true}
  // sv：僚機が削った所。解除しても、そこまでは打ち終えた扱いのまま残す
  reset(){if(this.sv){this.done=this.sv.done;this.st=this.sv.st}else{this.done='';this.st=this.at(0)}this.hint()}
  copy(){return Object.assign(Object.create(Word.prototype),this)}
  get own(){return this.done.slice(this.sv?this.sv.done.length:0)}
}
/* 表記と読みの対応表：読みのi文字目までが、表記の何文字目までに当たるか */
function align(show,k){const S=[...show],H=S.map(c=>toHira(c)),kn=c=>/[ぁ-ゖー]/.test(c),kj=c=>/[一-鿿々〆ヵヶ0-9０-９A-Za-z]/.test(c),runs=[];
 for(let i=0;i<S.length;i++){const t=kn(H[i])?0:kj(S[i])?1:2,l=runs[runs.length-1];if(l&&l.t===t)l.n++;else runs.push({t,a:i,n:1})}
 let m=null;for(const min of[1,0]){m=k.match(RegExp('^'+runs.map(r=>r.t===0?'('+H.slice(r.a,r.a+r.n).join('')+')':r.t===1?`(.{${min?r.n:1},}?)`:'()').join('')+'$'));if(m)break}
 const o=[0];if(!m){align.ng=(align.ng||0)+1;for(let i=1;i<=k.length;i++)o.push(S.length*i/k.length);return o}
 runs.forEach((r,j)=>{const L=m[j+1].length;if(r.t===2){o[o.length-1]=r.a+r.n;return}for(let i=1;i<=L;i++)o.push(r.a+r.n*i/L)});return o}
const mk=a=>Array.isArray(a)?new Word(a[0],toHira(a[1])):new Word('',a);
