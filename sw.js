// 蒼穹タイピング：開くたびに最新のページを取りに行き、通信できないときだけ保存した一式で起動する
// 部品のファイル名には中身から作った番号が付くので、保存済みのものはそのまま使い、変わったものだけ読み込む
const VER="e91649817c",PAGE="sokyu-page",CORE="sokyu-core",SND="sokyu-sound",FONT="sokyu-font",FILES=["three.min-170c6789f4.js", "vocab-917afe1296.js", "words-2916b5a900.js", "shaders-d928515df0.js", "models-ada00493ae.js", "jet-8ee97f3344.js", "f22-7d99d2300c.js", "foes-9501c67e33.js", "render-68f10e391f.js", "audio-1945fb13c3.js", "mfd-4b7e356bed.js", "tanker-ebbd1b506e.js", "ships-af0e66534c.js", "game-294d5fd42c.js", "stats-2d715105c9.js", "icon-192.png", "icon-512.png", "manifest.webmanifest"],KEEP=["snd/se-97ccf854b6.js", "snd/se2-5e88b83220.js", "snd/bgm_s0-2c9b3fed3e.js", "snd/bgm_s1-1e7897de7f.js", "snd/bgm_s2-d584967b54.js", "snd/bgm_s3-84bf76ec6e.js", "snd/bgm_boss-1e335fd4bb.js"];
const page=async()=>{const a=await fetch("./?t="+Date.now(),{cache:"no-store"});if(!a.ok)throw 0;return a};
addEventListener("install",e=>e.waitUntil((async()=>{const a=await page();if(!(await a.clone().text()).includes(VER))throw Error("配信の切り替え待ち");
 const c=await caches.open(CORE);await Promise.all(FILES.map(async u=>{if(!await c.match(u)){const m=await caches.match(new URL(u,registration.scope).href);await c.put(u,m||await fetch(u,{cache:"reload"}).then(r=>{if(!r.ok)throw 0;return r}))}}));await (await caches.open(PAGE)).put("./",a)})()));
addEventListener("activate",e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith("sokyu-")&&![PAGE,CORE,SND,FONT].includes(k))await caches.delete(k);
 for(const[n,l]of[[CORE,FILES],[SND,KEEP]]){const s=await caches.open(n);for(const r of await s.keys())if(!l.some(u=>r.url.endsWith("/"+u)))await s.delete(r)}await clients.claim()})()));
addEventListener("message",e=>{if(e.data==="go")skipWaiting()});
const keep=async(n,r)=>{const s=await caches.open(n),m=await s.match(r);if(m)return m;const a=await fetch(r);if(a.ok)s.put(r,a.clone()).catch(()=>{});return a};
addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
 if(u.host==="fonts.googleapis.com"||u.host==="fonts.gstatic.com"){e.respondWith(keep(FONT,r));return}
 if(!r.url.startsWith(registration.scope))return;const f=r.url.slice(registration.scope.length).split("?")[0];
 if(r.mode==="navigate"&&(f===""||f==="index.html")){e.respondWith((async()=>{const s=await caches.open(PAGE);try{const a=await Promise.race([page(),new Promise((o,x)=>setTimeout(x,5000))]);s.put("./",a.clone()).catch(()=>{});return a}catch{return await s.match("./")||fetch(r)}})());return}
 if(/-[0-9a-f]{10}\.\w+$/.test(f))e.respondWith(keep(f.startsWith("snd/")?SND:CORE,r));
 else if(FILES.includes(f))e.respondWith(fetch(r).catch(()=>caches.match(r,{ignoreSearch:true})))});
