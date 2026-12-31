// 打鍵の記録と分析：文字（日本語はかな1字ずつ）とワードごとに、速さとミスを集計する
// 速さ＝同じワードの中で、前の正しいキーから次の正しいキーまでの時間。ワードの1打目は敵を選ぶ時間が混ざるので数えない
const AN={s:null,last:0,cut:0,open:false,tab:'now',GAP:2500,now:()=>performance.now(),
 reset(){this.s={c:{},w:{},k:0,t:0,md:mode,saved:0};this.last=0;this.cut=1},
 // c:文字 → k速さを測れた打鍵数 t合計ミリ秒 n出た回数 mミスした回数
 ch(u){return this.s.c[u]||(this.s.c[u]={k:0,t:0,n:0,m:0})},
 // いま打つべき文字（っか のような組は、1打目が「っ」、残りが次の字）
 unit(w){const s=w.st[0];if(!w.show)return w.rest[0];const u=w.k.slice(s.b,s.q);return u.length>1&&u[0]==='っ'?(s.i?u.slice(1):'っ'):u},
 miss(w){if(!this.s||!w.rest)return;const p=w.done.length;if(w.mp===p)return;w.mp=p;w.er=(w.er||0)+1;this.ch(this.unit(w)).m++},
 hit(w){const S=this.s;if(!S)return;const t=this.now(),L=w.lg||(w.lg=[]);let d=t-this.last;if(this.cut||d>this.GAP||(!L.length&&S.md!=='ch'))d=null;this.cut=0;this.last=t;L.push(d);
  if(!w.fin)return;const add=(u,ds)=>{const o=this.ch(u);o.n++;for(const x of ds)if(x!==null){o.k++;o.t+=x}};let i=0;
  if(w.show)for(const[b,q,n]of w.seg){const u=w.k.slice(b,q),ds=L.slice(i,i+n);i+=n;if(u.length>1&&u[0]==='っ'){add('っ',ds.slice(0,1));add(u.slice(1),ds.slice(1))}else add(u,ds)}
  else[...w.k].forEach((c,j)=>add(c,L.slice(j,j+1)));
  const g=L.filter(x=>x!==null),tt=g.reduce((a,b)=>a+b,0);S.k+=g.length;S.t+=tt;if(S.md!=='ch'&&L.length>2){const id=w.show||w.k,o=S.w[id]||(S.w[id]={r:w.show?w.k:'',k:0,t:0,n:0,m:0});o.k+=g.length;o.t+=tt;o.n++;o.m+=w.er||0}},
 // 通算はこの端末のブラウザに残す。ワードは新しい500語まで
 all(m){const a=store.get('an_'+m,null);return a&&a.c&&a.w?a:{c:{},w:{},k:0,t:0,p:0}},
 save(){const S=this.s;if(!S||S.saved||!Object.keys(S.c).length)return;S.saved=1;const a=this.all(S.md);for(const g of['c','w'])for(const id in S[g]){const x=S[g][id],o=a[g][id]||{k:0,t:0,n:0,m:0};delete a[g][id];if(g==='w')o.r=x.r;for(const q of['k','t','n','m'])o[q]=Math.round(o[q]+x[q]);a[g][id]=o}
  const ks=Object.keys(a.w);for(const id of ks.slice(0,Math.max(0,ks.length-500)))delete a.w[id];a.k+=S.k;a.t=Math.round(a.t+S.t);a.p++;store.set('an_'+S.md,a)},
 // 並べ替え：平均より遅いほど、ミスが多いほど苦手。回数の少ないものは平均に寄せて、まぐれを上位に出さない
 rank(D,g,min){const av=D.k?D.t/D.k:0;if(!av)return{av:0,bad:[],good:[]};const K=g==='c'?3:2,l=Object.entries(D[g]).filter(([,o])=>o.k>=min).map(([id,o])=>{const p=(o.t+K*av)/(o.k+K)/av,e=o.m/(o.n+1);return{id,...o,v:o.k/o.t*1000,x:av/(o.t/o.k),bad:p*(1+1.5*e),e}}).sort((a,b)=>b.bad-a.bad),N=g==='c'?8:6;
  return{av,bad:l.filter(o=>o.bad>1.04).slice(0,N),good:l.filter(o=>o.bad<.97&&o.m/o.n<=.1).reverse().slice(0,N)}},
 data(){return this.tab==='all'?this.all(this.s?this.s.md:mode):this.s||{c:{},w:{},k:0,t:0}},
 weak(){return this.s?this.rank(this.s,'c',2).bad.slice(0,3).map(o=>this.nm(o.id)):[]},nm:u=>/^[a-z]$/.test(u)?u.toUpperCase():u,
 view(){const D=this.data(),md=this.s?this.s.md:mode,al=this.tab==='all',esc=s=>s.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'),c=this.rank(D,'c',al?4:2),w=this.rank(D,'w',2),f=x=>(x||0).toFixed(1);
  const sum=o=>Object.values(o).reduce((a,q)=>[a[0]+q.n,a[1]+q.m],[0,0]),[n,m]=sum(D.c);$('aSum').innerHTML=c.av?`平均の速さ<b>${f(1000/c.av)}</b>打/秒<i></i>打った文字<b>${n.toLocaleString()}</b><i></i>ミス<b>${m.toLocaleString()}</b>回${al?`<i></i><b>${D.p}</b>回分の合計`:''}`:'';
  const row=(o,g)=>`<li><span class="q${g==='w'?' wd':''}">${esc(this.nm(o.id))}${g==='w'&&o.r&&o.r!==o.id?`<small>${esc(o.r)}</small>`:''}</span><span class="bar" aria-hidden="true"><i style="width:${Math.min(100,o.x*50).toFixed(0)}%"></i></span><span class="v"><b>${f(o.v)}</b>打/秒</span><span class="m${o.m?' on':''}">${o.m?`ミス${o.m}`:'ミスなし'}<small>${o.n}回中</small></span></li>`;
  const col=(t,k,l,g)=>`<section class="${k}"><h3>${t}</h3>${l.length?`<ul>${l.map(o=>row(o,g)).join('')}</ul>`:`<p>${c.av?(k==='bad'?'目立って苦手なものはありません':'もう少し打つと表示されます'):'記録がまだありません'}</p>`}</section>`;
  $('aGrid').className=md==='ch'?'one':'';$('aGrid').innerHTML=col('苦手な文字','bad',c.bad,'c')+col('得意な文字','good',c.good,'c')+(md==='ch'?'':col('苦手なワード','bad',w.bad,'w')+col('得意なワード','good',w.good,'w'));
  $('a-'+this.tab).checked=true},
 show(o){this.open=o;if(o){this.tab='now';this.view()}$('ana').hidden=!o;$('over').hidden=o;$('tools').hidden=o;if(o){$('ana').scrollTop=0;$('bABack').focus()}else{$('bAna').focus();G.oAt=performance.now()}}};
$('bAna').onclick=()=>AN.show(true);$('bABack').onclick=()=>AN.show(false);$('aTab').addEventListener('change',e=>{AN.tab=e.target.value;AN.view()});
