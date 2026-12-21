// 離線快取（GitHub Pages 等自行架站用；在 Claude 網頁裡不會啟用）
// 這個檔案是範本：執行 tools/build_pages.py 打包時，會自動填入版本號與檔案清單。
const VERSION = '20261221-1606-d84993';
const CORE = ["index.html", "manifest.webmanifest", "icon.svg", "js/art.js?v=20261221zf", "js/scene.js?v=20261221zf", "js/audio.js?v=20261221zf", "js/story.js?v=20261221zf", "js/games.js?v=20261221zf", "js/main.js?v=20261221zf", "js/pwa.js?v=20261221zf", "icons/favicon-32.png", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png"];   // 程式與圖示：安裝時一次下載
const FILES = {"assets/baby_back.webp":"73835b3b00","assets/baby_happy.webp":"eff0b0ddf6","assets/baby_idle.webp":"aa6afd2b18","assets/baby_laugh.webp":"01a00bb91c","assets/baby_lie.webp":"e94a68c18a","assets/baby_prone.webp":"2df858c1a7","assets/baby_sad.webp":"b2f8658877","assets/baby_sit.webp":"10a9232374","assets/baby_sleep.webp":"e689f38237","assets/ban_idle.webp":"a24ee23e18","assets/ban_surprise.webp":"ac510479f5","assets/bg_autumn_day.jpg":"bd3eb44b13","assets/bg_autumn_night.jpg":"10661e3ab7","assets/bg_forest.jpg":"54213d5a81","assets/bg_onsen.jpg":"32e30d933b","assets/bg_spring_day.jpg":"03358966af","assets/bg_spring_night.jpg":"93e9d0bf0d","assets/bg_summer_day.jpg":"355a4993ff","assets/bg_summer_night.jpg":"365d470309","assets/bg_winter_day.jpg":"41f65f15c3","assets/bg_winter_night.jpg":"8208083491","assets/boss_happy.webp":"69c7b90d4a","assets/boss_idle.webp":"b365b66513","assets/boss_puff.webp":"84a173a8b4","assets/boss_sad.webp":"a9387203ee","assets/boss_surprise.webp":"c549c3a2c9","assets/crow_caw.webp":"e7c8402c20","assets/crow_dive.webp":"ecd10f9dd0","assets/crow_fly1.webp":"1860bfde6e","assets/crow_fly2.webp":"62d6749c80","assets/daishi_adult_back.webp":"a249f1d94e","assets/daishi_adult_happy.webp":"a70feb7fdc","assets/daishi_adult_idle.webp":"0344711933","assets/daishi_adult_laugh.webp":"3703904b35","assets/daishi_adult_lie.webp":"cdec099cb1","assets/daishi_adult_prone.webp":"5acfbddd77","assets/daishi_adult_puff.webp":"ee183dd71b","assets/daishi_adult_sad.webp":"2208e265cd","assets/daishi_adult_scared.webp":"92d8fd451e","assets/daishi_adult_sit.webp":"d1620cf191","assets/daishi_adult_surprise.webp":"a720a934c3","assets/daishi_child_back.webp":"788c419e3d","assets/daishi_child_happy.webp":"57d6a71640","assets/daishi_child_idle.webp":"00996cf388","assets/daishi_child_laugh.webp":"ec34cab1e8","assets/daishi_child_lie.webp":"e6fa22d820","assets/daishi_child_prone.webp":"914d1f1f2e","assets/daishi_child_puff.webp":"722e988538","assets/daishi_child_sad.webp":"8b900d1ccb","assets/daishi_child_scared.webp":"34be15b4ac","assets/daishi_child_sit.webp":"ad90008d49","assets/daishi_child_surprise.webp":"a7cf359b77","assets/daishi_teen_happy.webp":"116b059685","assets/daishi_teen_idle.webp":"a4fbd61abf","assets/daishi_teen_laugh.webp":"24696e4fa9","assets/daishi_teen_puff.webp":"f73805d456","assets/daishi_teen_sad.webp":"8a19c50eb8","assets/daishi_teen_scared.webp":"f3b12c5168","assets/daishi_teen_surprise.webp":"6f6fdaf9df","assets/food_apple.webp":"8b5b5df097","assets/food_banana.webp":"a75beaafac","assets/food_berry.webp":"5dfb508b35","assets/food_carrot.webp":"36efa840b7","assets/food_chestnut.webp":"b1fb13876d","assets/food_goya.webp":"e79fc50afe","assets/food_imo.webp":"c364988de4","assets/food_kaki.webp":"27f456436e","assets/food_medicine.webp":"708dd07747","assets/food_melon.webp":"e25193e533","assets/food_milk.webp":"7bec600ec8","assets/food_peach.webp":"85ef77ae94","assets/food_sprout.webp":"fdc1789ca5","assets/food_veggie.webp":"d6217d994d","assets/hmz_adult_back.webp":"847c091adf","assets/hmz_adult_climb.webp":"91aa24927c","assets/hmz_adult_dislike.webp":"79b98c1bbc","assets/hmz_adult_eat.webp":"baa3e4000b","assets/hmz_adult_eatapple.webp":"057020449f","assets/hmz_adult_happy.webp":"a9c3dae74d","assets/hmz_adult_heart.webp":"584ec1782a","assets/hmz_adult_hug.webp":"e00f6e8709","assets/hmz_adult_idle.webp":"f41f6779fc","assets/hmz_adult_jump.webp":"0613bca10a","assets/hmz_adult_laugh.webp":"7684158eb8","assets/hmz_adult_leap.webp":"78f189fe09","assets/hmz_adult_lie.webp":"21f7f9ac6f","assets/hmz_adult_lie2.webp":"1e5f7f1e6b","assets/hmz_adult_love.webp":"a0d2ad3090","assets/hmz_adult_prone.webp":"dc377e056d","assets/hmz_adult_puff.webp":"aacf2f229f","assets/hmz_adult_reach.webp":"84d49ba6eb","assets/hmz_adult_sad.webp":"af74c475e2","assets/hmz_adult_scared.webp":"f6ab294b57","assets/hmz_adult_sick.webp":"5870a3ad3c","assets/hmz_adult_sit.webp":"267f2345dc","assets/hmz_adult_sleep.webp":"4098767d4e","assets/hmz_adult_squat.webp":"a1f63743d7","assets/hmz_adult_surprise.webp":"f8049c1a21","assets/hmz_adult_walk1.webp":"03e8269faa","assets/hmz_adult_walk2.webp":"7b8b2cb70e","assets/hmz_baby_back.webp":"f0f0295873","assets/hmz_baby_climb.webp":"0e165ddc0d","assets/hmz_baby_dislike.webp":"bd7e655618","assets/hmz_baby_eat.webp":"cf40e6a215","assets/hmz_baby_eatapple.webp":"4c9bf4ea55","assets/hmz_baby_happy.webp":"9ea78f46f8","assets/hmz_baby_heart.webp":"19139e74d9","assets/hmz_baby_hug.webp":"c9de7b722e","assets/hmz_baby_idle.webp":"05fc2bd05d","assets/hmz_baby_jump.webp":"fe0007af36","assets/hmz_baby_laugh.webp":"b336a83e13","assets/hmz_baby_leap.webp":"62895032dc","assets/hmz_baby_lie.webp":"0fec72b43d","assets/hmz_baby_love.webp":"4aa2b1df2e","assets/hmz_baby_prone.webp":"cc02435da2","assets/hmz_baby_puff.webp":"f1e8b97727","assets/hmz_baby_reach.webp":"2f5735084c","assets/hmz_baby_sad.webp":"bf114957e1","assets/hmz_baby_scared.webp":"4392316700","assets/hmz_baby_sick.webp":"e74e271ef9","assets/hmz_baby_sit.webp":"370e994194","assets/hmz_baby_sleep.webp":"f2f4186837","assets/hmz_baby_squat.webp":"51962eb672","assets/hmz_baby_surprise.webp":"de80a59eda","assets/hmz_baby_walk1.webp":"87ef793f36","assets/hmz_baby_walk2.webp":"2fac7a5f9a","assets/hmz_child_back.webp":"02b1e0e69b","assets/hmz_child_climb.webp":"2669748f29","assets/hmz_child_dislike.webp":"5cceba0b34","assets/hmz_child_eat.webp":"cf8ee252b6","assets/hmz_child_eatapple.webp":"2ce673f8c9","assets/hmz_child_happy.webp":"7b6139db48","assets/hmz_child_heart.webp":"e9c10160c6","assets/hmz_child_hug.webp":"ffd90a8fb8","assets/hmz_child_idle.webp":"223e620001","assets/hmz_child_jump.webp":"2d3dff5776","assets/hmz_child_laugh.webp":"42a870159d","assets/hmz_child_leap.webp":"46717823cb","assets/hmz_child_lie.webp":"e33532feba","assets/hmz_child_love.webp":"79e041c8f1","assets/hmz_child_prone.webp":"510ae8704a","assets/hmz_child_puff.webp":"224479ca2d","assets/hmz_child_reach.webp":"4ba08cc448","assets/hmz_child_sad.webp":"2b7899117d","assets/hmz_child_scared.webp":"f106739ba5","assets/hmz_child_sick.webp":"32a533cff3","assets/hmz_child_sit.webp":"b7a339fc4f","assets/hmz_child_sleep.webp":"8da56d9912","assets/hmz_child_squat.webp":"2c11460e49","assets/hmz_child_surprise.webp":"f99e3dcfe6","assets/hmz_child_walk1.webp":"bc09def9eb","assets/hmz_child_walk2.webp":"e0a2441a5b","assets/hmz_teen_back.webp":"b52bfd18d0","assets/hmz_teen_climb.webp":"b99d97eb8a","assets/hmz_teen_dislike.webp":"dd32826abd","assets/hmz_teen_eat.webp":"3a15c7e23f","assets/hmz_teen_eatapple.webp":"518f2002b0","assets/hmz_teen_happy.webp":"e897fe7bec","assets/hmz_teen_heart.webp":"4eb7af3ac6","assets/hmz_teen_hug.webp":"5d2c33b555","assets/hmz_teen_idle.webp":"6455309562","assets/hmz_teen_jump.webp":"15dd30dd40","assets/hmz_teen_laugh.webp":"d42cb708d0","assets/hmz_teen_leap.webp":"140116edf9","assets/hmz_teen_lie.webp":"e9130a663e","assets/hmz_teen_lie2.webp":"30a11ef48f","assets/hmz_teen_love.webp":"d73d4a1eb5","assets/hmz_teen_prone.webp":"d0d12df227","assets/hmz_teen_puff.webp":"38b9124f7a","assets/hmz_teen_reach.webp":"73267f3a0f","assets/hmz_teen_sad.webp":"28298d248f","assets/hmz_teen_scared.webp":"03a305788b","assets/hmz_teen_sick.webp":"85fde024f9","assets/hmz_teen_sit.webp":"bd0009b18c","assets/hmz_teen_sleep.webp":"8225a7fb0c","assets/hmz_teen_squat.webp":"27e4ff62c0","assets/hmz_teen_surprise.webp":"14580cae88","assets/hmz_teen_walk1.webp":"3ba28a0cca","assets/hmz_teen_walk2.webp":"a20217904a","assets/isshin_adult_back.webp":"bc071abb33","assets/isshin_adult_happy.webp":"cf95d7c8f6","assets/isshin_adult_idle.webp":"b648f2042f","assets/isshin_adult_laugh.webp":"2714a3a06a","assets/isshin_adult_lie.webp":"e4d12a798a","assets/isshin_adult_love.webp":"1971bab18a","assets/isshin_adult_prone.webp":"2644f70706","assets/isshin_adult_puff.webp":"45b7138001","assets/isshin_adult_sad.webp":"9f6b8a9098","assets/isshin_adult_shy.webp":"728be932e4","assets/isshin_adult_sit.webp":"dda00bd912","assets/isshin_adult_walk1.webp":"e88ded1038","assets/isshin_adult_walk2.webp":"73e62a1223","assets/isshin_child_back.webp":"6f9fffbec0","assets/isshin_child_happy.webp":"31bbde6989","assets/isshin_child_heart.webp":"306c18875a","assets/isshin_child_idle.webp":"947bd11cb6","assets/isshin_child_laugh.webp":"c08a0c855e","assets/isshin_child_leap.webp":"a4242cd9df","assets/isshin_child_lie.webp":"69ca75fce5","assets/isshin_child_love.webp":"4e5c350557","assets/isshin_child_prone.webp":"b5d5dd18b0","assets/isshin_child_puff.webp":"065a1ce9d7","assets/isshin_child_sad.webp":"d2b4c6d613","assets/isshin_child_shy.webp":"64d7f441c2","assets/isshin_child_sit.webp":"6d0d9003ab","assets/isshin_child_sleep.webp":"2c688e91bf","assets/isshin_child_walk1.webp":"be118c9c3a","assets/isshin_child_walk2.webp":"614e88e867","assets/isshin_teen_happy.webp":"fb019f874a","assets/isshin_teen_idle.webp":"2754169187","assets/isshin_teen_laugh.webp":"a7b3e74e06","assets/isshin_teen_love.webp":"0df75fc2ac","assets/isshin_teen_puff.webp":"6e3b1b8ec0","assets/isshin_teen_sad.webp":"ffe066553c","assets/isshin_teen_shy.webp":"25dfa2af39","assets/kuri_back.webp":"1959174b67","assets/kuri_happy.webp":"16a8fa039c","assets/kuri_idle.webp":"1e3ac57377","assets/kuri_lie.webp":"bbd2899703","assets/kuri_prone.webp":"f86fedcb07","assets/kuri_sad.webp":"32a7f7f770","assets/kuri_scared.webp":"ac656fd356","assets/kuri_sit.webp":"e9c821fdad","assets/kuri_sleep.webp":"5c0497167f","assets/mao_happy.webp":"b57728d3bb","assets/mao_idle.webp":"e19c5069a6","assets/momo_adult_back.webp":"dd7c9d895a","assets/momo_adult_eat.webp":"d0eaff4014","assets/momo_adult_happy.webp":"80ef0b6f24","assets/momo_adult_idle.webp":"0704a07538","assets/momo_adult_laugh.webp":"8ab9de5ad0","assets/momo_adult_lie.webp":"8cf4d0e2a7","assets/momo_adult_prone.webp":"02fcecbf78","assets/momo_adult_puff.webp":"c783967c8e","assets/momo_adult_sad.webp":"fa29cb1dcf","assets/momo_adult_sit.webp":"4cb41712e6","assets/momo_adult_surprise.webp":"833bc75baa","assets/momo_child_back.webp":"03be266dd5","assets/momo_child_eat.webp":"cda06b18b6","assets/momo_child_happy.webp":"11bc1ac7d0","assets/momo_child_idle.webp":"7f9f8e9b8b","assets/momo_child_laugh.webp":"a38b3d1df1","assets/momo_child_lie.webp":"5de0de82b8","assets/momo_child_prone.webp":"008dd495b5","assets/momo_child_puff.webp":"64e096e90b","assets/momo_child_sad.webp":"fd8b8720d7","assets/momo_child_sit.webp":"357e505733","assets/momo_child_surprise.webp":"425c95b563","assets/momo_teen_eat.webp":"5483f082f5","assets/momo_teen_happy.webp":"fe906ff459","assets/momo_teen_idle.webp":"eb8dcd7d92","assets/momo_teen_laugh.webp":"9597896929","assets/momo_teen_puff.webp":"918af84f26","assets/momo_teen_sad.webp":"41d29a08dd","assets/momo_teen_surprise.webp":"4f80e3c2e1","assets/music_autumn.mp3":"901b145a2c","assets/music_spring.mp3":"0005143523","assets/music_summer.mp3":"b47a7c070a","assets/music_winter.mp3":"7852c400d9","assets/toge_back.webp":"cc579e5525","assets/toge_happy.webp":"9b53ac0b99","assets/toge_idle.webp":"f4a33829a2","assets/toge_laugh.webp":"16b65d46d8","assets/toge_lie.webp":"3576d52377","assets/toge_prone.webp":"c615c159dd","assets/toge_puff.webp":"694c375c94","assets/toge_sad.webp":"7f9e185847","assets/toge_scared.webp":"c63927d18a","assets/toge_shy.webp":"b393efd26b","assets/toge_sit.webp":"0a9707dbf0","assets/toge_surprise.webp":"ec1ed6017f","assets/yama_back.webp":"e9674ed0c1","assets/yama_bless.webp":"65c3e95320","assets/yama_happy.webp":"8ac4987166","assets/yama_hug.webp":"9ede85f2c0","assets/yama_idle.webp":"840e6b16d6","assets/yama_laugh.webp":"9f54f4dbda","assets/yama_lie.webp":"15b7945c23","assets/yama_point.webp":"a3e1152467","assets/yama_prone.webp":"bcf8293583","assets/yama_puff.webp":"e08498e78f","assets/yama_sad.webp":"d9ecea470f","assets/yama_scared.webp":"236b1faab2","assets/yama_sit.webp":"d91fa018cf","assets/yama_sleep.webp":"b894db3c70","assets/yama_surprise.webp":"4973bc6638","assets/yama_teach.webp":"fcf62f6072","assets/yama_walk1.webp":"5be38bfec6","assets/yama_walk2.webp":"fb3d8a0d7f"}; // 圖片、音樂：{ 路徑: 內容雜湊 }，檔案沒變就不重抓
const CORE_C = 'hmz-core-' + VERSION;
const ART_C = 'hmz-art';
const LISTED = Object.keys(FILES).length > 0;

const SCOPE = self.registration.scope;
const rel = (url) => (url.startsWith(SCOPE) ? decodeURIComponent(url.slice(SCOPE.length).split(/[?#]/)[0]) : null);
const keyOf = (path) => SCOPE + path + (FILES[path] ? '?h=' + FILES[path] : '');

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CORE_C).then((c) => c.addAll(CORE.map((p) => new Request(p, { cache: 'reload' })))));
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('hmz-') && k !== CORE_C && k !== ART_C) await caches.delete(k);
    // 刪掉已經不在清單裡（或內容換過）的舊圖
    if (LISTED) {
      const c = await caches.open(ART_C), want = new Set(Object.keys(FILES).map(keyOf));
      for (const r of await c.keys()) if (!want.has(r.url)) await c.delete(r);
    }
    await self.clients.claim();
  })());
});

// 背景慢慢把所有圖片抓進快取（音樂播過才存，省流量）
let warming = null;
function warm() {
  if (warming) return warming;
  warming = (async () => {
    const c = await caches.open(ART_C);
    for (const p of Object.keys(FILES)) {
      if (/\.mp3$/i.test(p)) continue;
      if (await c.match(keyOf(p))) continue;
      try { const r = await fetch(p, { cache: 'reload' }); if (r.ok) await c.put(keyOf(p), r); } catch (err) { break; } // 離線就先停
    }
  })().finally(() => { warming = null; });
  return warming;
}

self.addEventListener('message', (e) => {
  if (e.data === 'skipWaiting') self.skipWaiting();
  else if (e.data === 'warm') e.waitUntil(warm());
});

async function rangeResponse(req, full) {
  const buf = await full.arrayBuffer();
  const size = buf.byteLength;
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.get('range') || '');
  let start = 0, end = size - 1;
  if (m && m[1]) { start = +m[1]; if (m[2]) end = Math.min(+m[2], size - 1); }
  else if (m && m[2]) start = Math.max(0, size - +m[2]);
  return new Response(buf.slice(start, end + 1), {
    status: 206, statusText: 'Partial Content',
    headers: { 'Content-Type': full.headers.get('Content-Type') || 'audio/mpeg', 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes' },
  });
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const path = rel(req.url);
  if (path === null) return; // 別的網站不處理

  // 打開遊戲：先用快取的 index.html（離線也能開），更新由「有新版本」提示處理
  if (req.mode === 'navigate') {
    e.respondWith(caches.match('index.html', { ignoreSearch: true, cacheName: CORE_C }).then((r) => r || fetch(req)));
    return;
  }

  // 圖片與音樂：快取優先
  if (path.startsWith('assets/')) {
    if (LISTED && !FILES[path]) return; // 不存在的圖（遊戲會試著找）直接交給網路
    e.respondWith((async () => {
      const c = await caches.open(ART_C), key = keyOf(path);
      const hit = await c.match(key);
      const isRange = req.headers.has('range');
      if (hit) return isRange ? rangeResponse(req, hit) : hit;
      if (isRange) {
        // 音樂第一次播放：照常串流，同時在背景把整首存起來
        e.waitUntil(fetch(path).then((r) => (r.status === 200 ? c.put(key, r) : null)).catch(() => {}));
        return fetch(req);
      }
      const r = await fetch(req);
      if (r.status === 200) c.put(key, r.clone());
      return r;
    })());
    return;
  }

  // 程式、圖示：快取優先，沒有才上網
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((r) => r || fetch(req)));
});
