// 蒼穹タイピング：通信なしでも起動できるように、一式をPCの中に置く。新しい版はタイトル画面で入れ替わる
const CORE="sokyu-5bbcd45e98",SND="sokyu-sound",FONT="sokyu-font",FILES=["./", "three.min-170c6789f4.js", "vocab-917afe1296.js", "words-bd15bdc1de.js", "shaders-be57358c77.js", "models-ada00493ae.js", "jet-e5cc6e5c3a.js", "f35-567ac7cbee.js", "foes-e7e02677e9.js", "render-a82c0897d6.js", "audio-4cd88a6e74.js", "mfd-a6e5598a02.js", "power-aac018e695.js", "game-65978a4788.js", "icon-192.png", "icon-512.png", "manifest.webmanifest"],KEEP=["snd/se-97ccf854b6.js", "snd/se2-b461d667f4.js", "snd/bgm_aw-b411bbc413.js", "snd/bgm_s0-2c9b3fed3e.js", "snd/bgm_s1-1e7897de7f.js", "snd/bgm_s2-d584967b54.js", "snd/bgm_boss-1e335fd4bb.js"];
addEventListener("install",e=>e.waitUntil(caches.open(CORE).then(c=>c.addAll(FILES.map(u=>new Request(u,{cache:"reload"}))))));
addEventListener("activate",e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith("sokyu-")&&![CORE,SND,FONT].includes(k))await caches.delete(k);const s=await caches.open(SND);for(const r of await s.keys())if(!KEEP.some(u=>r.url.endsWith(u)))await s.delete(r);await clients.claim()})()));
addEventListener("message",e=>{if(e.data==="go")skipWaiting()});
const keep=async(n,r)=>{const s=await caches.open(n),m=await s.match(r);if(m)return m;const a=await fetch(r);if(a.ok)s.put(r,a.clone()).catch(()=>{});return a};
addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const h=new URL(r.url).host;
 if(h==="fonts.googleapis.com"||h==="fonts.gstatic.com"){e.respondWith(keep(FONT,r));return}
 if(!r.url.startsWith(registration.scope))return;
 e.respondWith((async()=>{if(KEEP.some(u=>r.url.endsWith(u)))return keep(SND,r);const c=await caches.open(CORE);return await c.match(r.mode==="navigate"?"./":r,{ignoreSearch:true})||fetch(r)})())});
