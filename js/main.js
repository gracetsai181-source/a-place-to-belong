// 猴丸子養成：主程式
'use strict';
{
const $ = (s, r = document) => r.querySelector(s);
const HOUR = 3600e3, WEEK = 7 * 24 * HOUR;
const KEY = 'hmz-save-v1';
window.petName = () => (S && S.name) || '猴丸子';
window.nameText = (t) => String(t).split('猴丸子').join(petName());
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------------- 圖檔替換系統 ----------------
// 規則：assets/<檔名>.png 存在就用圖片，否則用程式畫的暫代圖。
const ASSET = {};
let assetRerender = null;
// 背景圖用 jpg（檔案小很多），其他用 png
function assetURL(key) { return 'assets/' + key + (key.startsWith('bg_') ? '.jpg' : '.webp') + (/_walk\d$/.test(key) ? '?v=3' : ''); }   // 走路圖 2026-12-21 重做，加版本號避免讀到舊快取
function probe(key) {
  if (key in ASSET) return ASSET[key];
  ASSET[key] = 'wait';
  const im = new Image();
  im.onload = () => { ASSET[key] = 'ok'; assetRerender && assetRerender(); };
  im.onerror = () => { ASSET[key] = 'none'; assetRerender && assetRerender(); };
  im.src = assetURL(key);
  return 'wait';
}
function exprKey(o) {
  if (o.pose === 'hug') return 'hug';
  if (o.pose === 'up' || o.pose === 'reach') return o.expr === 'sleep' ? 'sleep' : 'reach';
  return o.expr || 'idle';
}
function charKey(o) { return o.id === 'hmz' ? `hmz_${o.stage}_${exprKey(o)}` : `${o.id}_${exprKey(o)}`; }
['baby', 'child', 'teen', 'adult'].forEach((st) => probe(`hmz_${st}_eatapple`));
['child', 'adult'].forEach((st) => { probe(`isshin_${st}_walk1`); probe(`isshin_${st}_walk2`); });   // 一心走路圖
['fly1', 'fly2', 'dive', 'caw'].forEach((k) => probe('crow_' + k));   // 烏鴉
// 烏鴉拍翅膀：fly1/fly2 兩格輪播（圖還沒載好時回傳空字串，改用舊的 SVG）
window.crowHTML = () => probe('crow_fly1') === 'ok' && probe('crow_fly2') === 'ok' ? `<div class="crowfr"><img class="c1" src="${assetURL('crow_fly1')}" alt=""><img class="c2" src="${assetURL('crow_fly2')}" alt=""></div>` : '';
['spring', 'summer', 'autumn', 'winter'].forEach((k) => { probe(`bg_${k}_day`); probe(`bg_${k}_night`); }); probe('bg_forest'); probe('bg_onsen');
function isshinWalkStage(st) { return st === 'teen' || st === 'adult' ? 'adult' : 'child'; }
window.isshinCanWalk = (st) => probe(`isshin_${isshinWalkStage(st)}_walk1`) === 'ok' && probe(`isshin_${isshinWalkStage(st)}_walk2`) === 'ok';
window.charHTML = function (o) {
  if (['baby', 'kuri', 'yama', 'toge'].includes(o.id) && ['sit', 'back', 'prone', 'lie'].includes(o.expr)) return `<img src="${assetURL(o.id + '_' + o.expr)}" alt="">`;   // 寶寶、阿栗休息圖（不分年紀）
  // 吃蘋果專用圖（hmz_<階段>_eatapple）沒有時，改用一般的 eat
  if (o.expr === 'eatapple' && probe(charKey(o)) !== 'ok') o = Object.assign({}, o, { expr: 'eat' });
  // 朋友可以有分階段的圖（例如 isshin_child_happy），沒有時再用不分階段的 isshin_happy
  // 這個階段沒有圖時，先借大一階段的圖，再借小一階段的（例如一心沒有少年版就用成年版）
  if (o.id === 'isshin' && /^walk\d$/.test(o.expr || '')) return `<img src="${assetURL(`isshin_${isshinWalkStage(o.stage)}_${o.expr}`)}" alt="">`;   // 一心走路圖：小猴版、成年版（少年借成年）
  if (['isshin', 'daishi', 'momo'].includes(o.id) && o.stage) { // 只有這三位有分階段的圖
    const ST = ['baby', 'child', 'teen', 'adult'], i = ST.indexOf(o.stage);
    const order = [o.stage, ST[i + 1], ST[i - 1], ST[i + 2], ST[i - 2]].filter(Boolean);
    // 休息姿勢：先在各年紀找同一個姿勢（少年借成年的躺姿），找不到才退回 idle
    if (['heart', 'leap'].includes(o.expr) && o.id === 'isshin') return `<img src="${assetURL('isshin_child_' + o.expr)}" alt="">`;   // 一心小時候的比愛心、飛撲
    if (['sit', 'back', 'prone', 'lie'].includes(o.expr) && ['isshin', 'momo', 'daishi'].includes(o.id)) {   // 一心、小桃只有小猴和成猴版休息圖
      const st = o.stage === 'teen' || o.stage === 'adult' ? 'adult' : 'child';
      return `<img src="${assetURL(`${o.id}_${st}_${o.expr}`)}" alt="">`;
    }
    for (const st of order) {
      const sk = `${o.id}_${st}_${exprKey(o)}`, si = `${o.id}_${st}_idle`;
      if (probe(sk) === 'ok') return `<img src="${assetURL(sk)}" alt="">`;
      if (ASSET[sk] === 'wait') return `<img src="${assetURL(sk)}" alt="">`;   // 還在載入：直接放正式圖，載好就會出現
      if (probe(si) === 'ok') return `<img src="${assetURL(si)}" alt="">`;
      if (ASSET[si] === 'wait') return `<img src="${assetURL(si)}" alt="">`;
    }
  }
  const key = charKey(o);
  if (probe(key) === 'ok') return `<img src="${assetURL(key)}" alt="">`;
  // 這個表情還沒有圖，但已經有 idle 圖：先用 idle 圖，畫風才一致
  const idle = key.replace(/_[a-z]+$/, '_idle');
  if (ASSET[key] === 'none' && probe(idle) === 'ok') return `<img src="${assetURL(idle)}" alt="">`;
  // 還在載入：先用已載好的 idle 圖，沒有就直接放正式圖（載好就出現），不再閃舊的暫代圖
  if (ASSET[key] === 'wait') return `<img src="${assetURL(probe(idle) === 'ok' ? idle : key)}" alt="">`;
  if (ASSET[key] === 'none' && ASSET[idle] === 'wait') return `<img src="${assetURL(idle)}" alt="">`;
  return monkeySVG(o);
};
window.assetImage = function (key, svgMaker) {
  const im = new Image();
  im.onerror = () => { im.onerror = null; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgMaker()); };
  if (ASSET[key] === 'none') im.onerror(); else im.src = assetURL(key);
  return im;
};
// 劇情背景：公園用當季白天、夜晚用當季夜晚、溫泉用冬天夜晚、森林用 bg_forest（有圖就用圖）
window.storyBgHTML = function (kind, season) {
  const SK = ['spring', 'summer', 'autumn', 'winter'][season] || 'spring';
  const key = kind === 'park' ? `bg_${SK}_day` : kind === 'night' ? `bg_${SK}_night` : kind === 'onsen' ? 'bg_onsen' : kind === 'forest' ? 'bg_forest' : '';
  const alt = kind === 'onsen' ? 'bg_winter_night' : '';
  for (const k of [key, alt]) if (k && probe(k) === 'ok') return `<img src="${assetURL(k)}" alt="" style="width:100%;height:100%;object-fit:cover">`;
  return storyBgSVG(kind, season);
};
function foodHTML(k) { return probe('food_' + k) === 'ok' ? `<img src="${assetURL('food_' + k)}" alt="">` : foodSVG(k); }
window.foodHTML = foodHTML;

// ---------------- 存檔 ----------------
function fresh() {
  return {
    v: 1, created: Date.now(), last: Date.now(), ageMs: 0,
    s: { food: 80, clean: 85, happy: 75, brave: 35 }, energy: 90, smart: 0, love: 0,
    friends: [], seen: [], sick: false, sickRisk: 0, medicated: false,
    sleeping: false, sleepUntil: 0, lastBully: 0, lastSeason: 0, lastStage: 'baby',
    married: false, baby: false, reconciled: false,
    lastGift: '', gifts: {}, swimSkill: 0, best: {}, plays: 0,
    set: { music: true, sfx: true, speed: 1, vol: 70, mute: false }, savedAt: 0,
  };
}
let S;
function load() {
  try { const t = localStorage.getItem(KEY); if (t) return Object.assign(fresh(), JSON.parse(t)); } catch (e) {}
  return fresh();
}
let saveTimer = 0, cloud = null, cloudBusy = false, cloudDirty = false;
function save(now) {
  if (window.hmzNoSave) return; // 匯入存檔時暫停，避免舊存檔蓋回去
  S.savedAt = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  cloudDirty = true;
}
function saveSoon() { clearTimeout(saveTimer); saveTimer = setTimeout(save, 800); }
async function cloudPush() {
  if (!cloud || cloudBusy || !cloudDirty) return;
  cloudBusy = true; cloudDirty = false;
  try { await cloud.ref.set({ json: JSON.stringify(S), savedAt: S.savedAt }); } catch (e) { cloudDirty = true; }
  cloudBusy = false;
}
async function cloudInit() {
  try {
    if (!window.claude || !window.claude.use) return;
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    if (!db || !user) return;
    const id = await user.id();
    if (!id) return;
    const ref = db.doc(`data/users/${id}/save`);
    const snap = await Promise.race([ref.get(), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 10000))]);
    if (snap && snap.exists && !(snap.metadata && snap.metadata.fromCache)) {
      const d = snap.data();
      if (d && d.savedAt > (S.savedAt || 0) + 5000) {
        S = Object.assign(fresh(), JSON.parse(d.json));
        S.last = Date.now(); renderAll(); toast('已載入雲端存檔');
      }
    }
    cloud = { ref };
    cloudDirty = true; cloudPush();
    setInterval(cloudPush, 30000);
  } catch (e) {}
}
async function desktopInit() {
  try {
    if (!window.claude || !window.claude.use) return;
    const d = await window.claude.use('desktop');
    if (!d || !d.install) return;
    const st = await d.install.state();
    if (st === 'available') { $('#installRow').hidden = false; $('#btnInstall').onclick = () => d.install.request().catch(() => {}); }
  } catch (e) {}
}

// ---------------- 時間、季節、成長 ----------------
const seasonsF = () => S.ageMs / WEEK;
const seasonIdx = () => Math.floor(seasonsF()) % 4;
const year = () => Math.floor(seasonsF() / 4) + 1;
function stageAt(f) { return f < 4 ? 'baby' : f < 10 ? 'child' : f < 17 ? 'teen' : 'adult'; }
function stage() { return stageAt(seasonsF()); }
function isshinStage() { return stageAt(seasonsF() + 4); } // 一心大一歲
function kuriStage() { return stageAt(Math.max(0, seasonsF() - 4)); } // 阿栗是小一歲的小小猴
function friendStage(id) { return id === 'isshin' ? isshinStage() : id === 'kuri' ? kuriStage() : ['yama', 'boss', 'baby'].includes(id) ? undefined : stage(); }
const STAGE_NAME = { baby: '幼猴', child: '小猴', teen: '少年猴', adult: '成猴' };
const isNight = () => { const h = new Date().getHours(); return h >= 19 || h < 6; };
const clamp = (v) => Math.max(0, Math.min(100, v));
const todayStr = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };

function add(stat, v) {
  if (stat === 'smart') S.smart = Math.max(0, S.smart + v);
  else if (stat === 'love') S.love = Math.max(0, S.love + v);
  else { S.s[stat] = clamp(S.s[stat] + v); if (S.sick && v > 0) S.s[stat] = Math.min(S.s[stat], 60); }
}

// 讓時間流動：realMs = 經過的真實時間
function advance(realMs) {
  if (realMs <= 0) return;
  const h = realMs / HOUR;
  const winter = seasonIdx() === 3 ? 1.3 : 1;
  const sleep = S.sleeping ? 0.4 : 1;
  const nFriends = S.friends.length;
  S.s.food = clamp(S.s.food - 4.2 * h * winter * sleep);
  S.s.clean = clamp(S.s.clean - 3 * h * sleep);
  if (S.energy == null) S.energy = 90;
  S.energy = clamp(S.sleeping ? S.energy + 18 * h : S.energy - 5 * h);
  S.s.happy = clamp(S.s.happy - (4 - Math.min(nFriends, 5) * 0.4) * h * winter * sleep);
  const lonely = S.s.happy < 40 ? 2.2 : 0.8;
  S.s.brave = clamp(S.s.brave - lonely * h * sleep * (nFriends >= 3 ? 0.6 : 1));
  // 生病風險
  if (S.s.food < 15 || S.s.clean < 12) S.sickRisk += h; else S.sickRisk = Math.max(0, S.sickRisk - h * 0.5);
  if (!S.sick && S.sickRisk > 3) { S.sick = true; S.medicated = false; }
  // 成長：照顧不好時長得比較慢
  const avg = (S.s.food + S.s.clean + S.s.happy + S.s.brave) / 4;
  const growth = (S.sick || avg < 30) ? 0.5 : 1;
  S.ageMs += realMs * (S.set.speed || 1) * growth;
  if (S.sleeping && Date.now() > S.sleepUntil) wake(true);
}

// ---------------- 畫面 ----------------
const scene = $('#scene'), pet = $('#pet'), pin = $('.pin', pet);
let tempExpr = null, tempPose = null, tempUntil = 0, wantHug = false, scared = false, bedtime = false, mode = 'idle';
let lastBg = '';

function petLook() {
  let expr = 'idle', pose = 'idle';
  if (S.sleeping) expr = probe(`hmz_${stage()}_lie`) === 'none' ? 'sleep' : S.sleepSide && probe(`hmz_${stage()}_lie2`) !== 'none' ? 'lie2' : 'lie';
  else if (Date.now() < tempUntil) { expr = tempExpr || 'idle'; pose = tempPose || 'idle'; }
  else if (scared) expr = 'scared';
  else if (S.sick) expr = 'sick';
  else if (bedtime) { expr = 'sleep'; pose = 'reach'; }
  else if (wantHug) { expr = 'happy'; pose = 'up'; }
  else if (S.s.food < 25 || S.s.happy < 25) expr = 'sad';
  else if (S.s.happy > 80) expr = 'happy';
  const extra = seasonIdx() === 3 ? ['scarf'] : [];
  return { id: 'hmz', stage: stage(), expr, pose, extra };
}
let lastLook = '';
// 走路時把圖切成「身體＋左腳＋右腳」三層，兩隻腳前後擺動
const LEGS = { baby: [84, 30, 70], child: [84, 30, 70], teen: [72, 36, 64], adult: [64, 37, 63] }; // 髖部高度%、腳的左右範圍%
function walkerHTML(src, st) {
  // 有走路專用圖（walk1/walk2）就輪流播放，比切腳更自然
  if (probe(`hmz_${st}_walk1`) === 'ok' && probe(`hmz_${st}_walk2`) === 'ok') return `<div class="walker frames"><img class="f1" src="${assetURL(`hmz_${st}_walk1`)}" alt=""><img class="f2" src="${assetURL(`hmz_${st}_walk2`)}" alt=""></div>`;
  const [hip, lo, hi] = LEGS[st] || LEGS.child;
  return `<div class="walker" style="--hip:${hip}%;--hip2:${hip - 4}%;--lo:${lo}%;--hi:${hi}%;--lc:${(lo + 50) / 2}%;--rc:${(hi + 50) / 2}%"><img class="wl" src="${src}" alt=""><img class="wr" src="${src}" alt=""><img class="wb" src="${src}" alt=""></div>`;
}
function renderPet(force) {
  Audio2.setVoice(stage());
  const o = petLook();
  pet.classList.toggle('lying', o.expr === 'lie' || o.expr === 'lie2');
  const walking = pet.classList.contains('walking');
  const k = JSON.stringify(o) + (ASSET[charKey(o)] || '') + (walking ? 'W' : '');
  if (k !== lastLook || force) {
    lastLook = k;
    let h = charHTML(o); const m = h.match(/^<img src="([^"]+)"/);
    if (walking && m) h = walkerHTML(m[1], o.stage);
    // 新圖還沒下載好時，先留著舊圖，載好再換，牠才不會一閃不見
    if (m && pin.firstElementChild) {
      const im = new Image(); im.src = m[1];
      if (im.complete && im.naturalWidth) pin.innerHTML = h;
      else { const want = k; im.onload = () => { if (lastLook === want) pin.innerHTML = h; }; im.onerror = () => { if (lastLook === want) pin.innerHTML = h; }; }
    } else pin.innerHTML = h;
  }
  pet.classList.toggle('tired', !S.sleeping && (S.s.food < 25 || S.sick || (S.energy ?? 90) < 20));
  renderGrime();
  pin.classList.toggle('tremble', scared && Date.now() >= tempUntil);
}
// 身上髒髒：乾淨值越低，污漬越多，還會有臭臭線和蒼蠅
const GRIME = [[34, 58], [62, 66], [45, 78], [70, 50], [30, 74], [55, 45], [40, 36], [66, 82]];
let lastGrime = -1;
function renderGrime() {
  const L = $('.grimeL', pet);
  const c = S.s.clean, n = mode === 'bath' ? 0 : c >= 70 ? 0 : c >= 50 ? 2 : c >= 35 ? 4 : c >= 20 ? 6 : 8;
  const lv = n + (c < 35 && mode !== 'bath' ? 100 : 0) + (c < 20 && mode !== 'bath' ? 1000 : 0);
  if (lv === lastGrime) return;
  lastGrime = lv;
  let h = GRIME.slice(0, n).map(([x, y], i) => `<i class="grime" style="left:${x - 7}%;top:${y - 6}%;width:${10 + (i % 3) * 3}%"></i>`).join('');
  if (c < 35) h += `<svg class="stink" viewBox="0 0 100 40"><path d="M20 38 q-8 -8 0 -16 t0 -16 M50 38 q-8 -8 0 -16 t0 -16 M80 38 q-8 -8 0 -16 t0 -16" stroke="#8fa35a" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/></svg>`;
  if (c < 20) h += `<i class="fly"></i><i class="fly f2"></i>`;
  if (L.dataset.h !== h) { L.innerHTML = h; L.dataset.h = h; }
}
// 需求提示：開口說，並讓要按的按鈕跳出箭頭
function hint(id) {
  document.querySelectorAll('#dock .hint').forEach((b) => b.classList.remove('hint'));
  if (!id) return;
  $('#' + id).classList.add('hint');
  clearTimeout(hint.t); hint.t = setTimeout(() => $('#' + id).classList.remove('hint'), 9000);
}
let lastNeed = 0;
function needTick() {
  if (rain.on) return;
  if (mode !== 'idle' || S.sleeping || storyOn || bannerOn || pd || drag || tripping || scared || S.clingy > 0) return;
  if (Date.now() - lastNeed < 14000) return;
  const e = S.energy ?? 90, baby = stage() === 'baby';
  let need = null;
  if (S.sick) need = [S.medicated ? '吃過藥了……想你陪我睡一下……' : '好難受……頭暈暈的，想吃藥……', S.medicated ? 'dSleep' : 'dFeed', 'sick'];
  else if (S.s.food < 35) need = [S.s.food < 20 ? (baby ? '好餓好餓……想喝奶奶……嗚嗚……' : '肚子好餓……沒有力氣了……快餵我……') : (baby ? '肚子餓餓了，想喝奶奶～' : '肚子咕嚕咕嚕叫……我餓了，想吃蘋果！'), 'dFeed', 'sad'];
  else if (e < 30 || (isNight() && e < 60)) need = [e < 15 ? '好睏……眼睛張不開了……（呵欠）' : '呼啊～好想睡覺喔，陪我睡好不好？', 'dSleep', 'sleep'];
  else if (S.s.clean < 35) need = [S.s.clean < 20 ? '身上臭臭的，還有蒼蠅……好討厭，幫我洗澡！' : '身上黏黏癢癢的……想洗澡！', 'dBath', 'sad'];
  else if (S.s.happy < 40) need = ['好無聊喔……陪我玩嘛～', 'dPlay', 'sad'];
  if (!need) return;
  lastNeed = Date.now(); lastIdleEvent = Date.now();
  say(need[0], 3800); expr(need[2], 2500); hint(need[1]);
}

function renderBg() {
  const k = seasonIdx() + (isNight() ? 'n' : 'd');
  if (k === lastBg) return;
  lastBg = k;
  const night = isNight(), si = seasonIdx();
  const key = `bg_${SEASONS[si].key}_${night ? 'night' : 'day'}`;
  $('.bg', scene).innerHTML = probe(key) === 'ok' ? `<img src="${assetURL(key)}" alt="" style="width:100%;height:100%;object-fit:cover">` : sceneSVG(si, night);
  document.body.style.background = night ? '#2b2f5e' : SEASONS[si].sky[1];
  // 季節粒子
  const P = $('.particles', scene); let h = '';
  if (si === 1) { if (night) for (let i = 0; i < 14; i++) h += `<span class="firefly" style="left:${Math.random() * 95}%;top:${30 + Math.random() * 50}%;animation-delay:${Math.random() * 5}s"></span>`; }
  else for (let i = 0; i < 14; i++) {
    const inner = si === 0 ? `<svg viewBox="0 0 20 20"><ellipse cx="10" cy="10" rx="6" ry="4" fill="#ffc2d4"/></svg>` : si === 2 ? `<svg viewBox="0 0 20 20"><ellipse cx="10" cy="10" rx="7" ry="4" fill="${i % 2 ? '#e8743b' : '#f2a93b'}"/></svg>` : `<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="4" fill="#fff"/></svg>`;
    h += `<i style="left:${Math.random() * 100}%;animation-delay:${-Math.random() * 7}s;animation-duration:${6 + Math.random() * 5}s">${inner}</i>`;
  }
  P.innerHTML = h;
}
const STAT_INFO = [['food', '飽足', '#ff9f43'], ['clean', '乾淨', '#4fb2e8'], ['happy', '快樂', '#ff6f9a'], ['brave', '勇氣', '#8a6be0']];
function renderHud() {
  $('#stats').innerHTML = STAT_INFO.map(([k, n, c]) => `<div class="st ${S.s[k] < 25 ? 'low' : ''}"><b><span>${n}</span><span>${Math.round(S.s[k])}</span></b><div class="bar"><i style="width:${S.s[k]}%;background:${c}"></i></div></div>`).join('');
  const st = stage();
  $('#nameChip').textContent = petName();
  $('#stageChip').textContent = S.baby ? '成猴・爸爸' : STAGE_NAME[st];
  const si = seasonIdx(), pct = Math.floor((seasonsF() % 1) * 100);
  $('#seasonChip').textContent = `第${year()}年・${SEASONS[si].name[0]}　${pct}%`;
  const lv = 1 + Math.floor(Math.sqrt(S.smart / 10));
  const tags = [`聰明 Lv.${lv}`, `關愛 ${Math.floor(S.love)}`];
  if (loveOpen()) tags.push(`一心 ♥ ${Math.round(S.heart || 0)}`);
  tags.push(`朋友 ${S.friends.length}/5`);
  const warn = [];
  if (S.sick) warn.push(S.medicated ? '吃過藥了，陪牠睡一覺' : '生病了：餵藥');
  else if (S.s.food < 25) warn.push('沒力氣，肚子餓');
  if (S.sleeping) tags.push('睡覺中');
  $('#meta').innerHTML = tags.map((t) => `<span class="chip">${t}</span>`).join('') + warn.map((t) => `<span class="chip" style="color:#d9453f">${t}</span>`).join('');
  $('#dFeed').classList.toggle('alert', S.s.food < 25 || S.sick);
  $('#dBath').classList.toggle('alert', S.s.clean < 25);
  $('#dSleep').classList.toggle('alert', (S.sick && S.medicated) || (isNight() && !S.sleeping));
}
// 背景裡的朋友
let friendTimer = 0, isshinVisit = 0;
function renderFriends() {
  const L = $('#friendsLayer');
  const show = [];
  if (S.married || loveOpen()) show.push('isshin');
  if (kuriNeed && !show.includes('kuri')) show.push('kuri');
  const visiting = Date.now() < isshinVisit && S.friends.includes('isshin') && !show.includes('isshin');
  if (visiting) show.push('isshin');
  // 朋友來玩的時間固定：每 2 小時換一批，同一時段不會忽隱忽現；晚上大家回家睡覺
  const d = new Date(), slot = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}-${Math.floor(d.getHours() / 2)}`;
  const roll = (id) => { let h = 7; for (const c of id + slot) h = (h * 31 + c.charCodeAt(0)) % 100003; return (h % 100) / 100; };
  const night = isNight();
  if (S.friends.includes('isshin') && !show.includes('isshin')) show.unshift('isshin'); // 一心固定陪著牠（wu 決定）
  const inv = invited();
  if (inv.length) { for (const f of inv) if (show.length < 3 && !show.includes(f)) show.push(f); }
  else if (!night) {
    const others = S.friends.filter((f) => !show.includes(f));
    if (S.reconciled) others.push('toge');
    for (const f of others) if (show.length < 3 && roll(f) < 0.6) show.push(f);
  }
  let h = '';
  show.forEach((id, i) => {
    const left = [17, 83, 31][i];
    const st = friendStage(id);
    h += `<div class="friend ${i === 1 ? 'flip' : ''} ${visiting && id === 'isshin' ? 'runin' : ''} ${id === 'isshin' && loveOpen() && !S.loveMet ? 'lovecall' : ''} ${(id === 'kuri' && st === 'baby') || id === 'baby' ? 'tiny' : ''}" data-f="${id}" style="left:${left}%${i === 2 ? ';bottom:36%;--fk:.7' : ''}"><div class="pin">${charHTML({ id, stage: st, expr: friendFace(id) })}</div></div>`;
  });
  if (S.baby) h += `<div class="friend" data-f="baby" style="left:62%;bottom:14%"><div class="pin ${babyNeed ? 'tremble' : ''}">${charHTML({ id: 'baby', expr: babyNeed ? 'sad' : 'happy' })}</div></div>`;
  // 只有成員或狀態改變才重畫（表情由 friendFaces 就地更換，避免朋友位置跳動）
  const key = h.replace(/<div class="pin[^]*?<\/div><\/div>/g, '');
  if (L.dataset.k === key) { friendFaces(); return; }
  L.dataset.k = key;
  L.innerHTML = h;
  L.querySelectorAll('.friend[data-f]').forEach((f) => { f.dataset.e = friendFace(f.dataset.f); });
  const ri = L.querySelector('.friend.runin[data-f="isshin"] .pin');
  if (ri && isshinCanWalk(isshinStage())) {   // 一心跑進來時換腳走路
    let k = 0; const iv = setInterval(() => { k ^= 1; ri.innerHTML = charHTML({ id: 'isshin', stage: isshinStage(), expr: 'walk' + (k + 1) }); }, 170);
    ri.innerHTML = charHTML({ id: 'isshin', stage: isshinStage(), expr: 'walk1' });
    setTimeout(() => { clearInterval(iv); ri.innerHTML = charHTML({ id: 'isshin', stage: isshinStage(), expr: friendFace('isshin') }); }, 1200);
  }
  nudgeFriends();
}
// ---- 朋友表情：會隨猴丸子的狀況、時間、被點時改變 ----
const FEX = {
  isshin: ['idle', 'happy', 'laugh', 'love', 'puff', 'sad', 'shy', 'sleep'], daishi: ['idle', 'happy', 'laugh', 'surprise', 'sad', 'puff', 'scared'],
  momo: ['idle', 'happy', 'laugh', 'eat', 'surprise', 'sad', 'puff'], kuri: ['idle', 'happy', 'sad', 'scared', 'sleep'],
  yama: ['idle', 'happy', 'laugh', 'surprise', 'sleep', 'sad', 'puff', 'scared', 'hug'], toge: ['idle', 'happy', 'laugh', 'surprise', 'sad', 'scared', 'puff', 'shy'], baby: ['idle', 'happy', 'laugh', 'sad', 'sleep'],
};
const fOver = {};
const REST_FR = ['isshin', 'momo', 'daishi'];   // 有休息圖（sit/back/prone/lie）的朋友：一心、小桃（小猴＋成猴，少年借成猴）
function hasRest(id) { return ['baby', 'kuri', 'yama', 'toge'].includes(id) || (REST_FR.includes(id) && ['child', 'teen', 'adult'].includes(friendStage(id))); }   // 寶寶也有休息圖 baby_<姿勢>
function isshinRest() { return hasRest('isshin'); }
function fPick(id, prefs) { const L = FEX[id] || ['idle', 'happy']; return prefs.find((e) => L.includes(e)) || 'happy'; }
function friendFace(id) {
  if (id === 'baby') return babyNeed ? 'sad' : S.sleeping ? 'lie' : fOver.baby && Date.now() < fOver.baby.until ? fOver.baby.e : 'happy';
  if (id === 'kuri' && kuriNeed) return 'sad';
  if (scared) return fPick(id, id === 'isshin' ? ['surprise', 'puff', 'sad'] : ['scared', 'surprise', 'sad']);
  if (id === 'isshin' && S.jealous) return 'puff';
  const o = fOver[id]; if (o && Date.now() < o.until) return o.e;
  if (S.sick) return fPick(id, ['sad']);
  if (S.sleeping) return hasRest(id) ? 'lie' : fPick(id, ['sleep', 'idle']);
  if (id === 'isshin' && loveOpen() && (S.heart || 0) >= 50) return 'shy';
  return fPick(id, ['happy']);
}
function friendFace0(id, e, ms) { fOver[id] = { e: fPick(id, Array.isArray(e) ? e : [e]), until: Date.now() + ms }; friendFaces(); }
function friendFaces() {
  document.querySelectorAll('#friendsLayer .friend[data-f]').forEach((f) => {
    const id = f.dataset.f, e = friendFace(id);
    const lying = ['back', 'prone', 'lie'].includes(e), lx = parseFloat(f.style.left) || 50;
    f.classList.toggle('restL', lying && lx < 50); f.classList.toggle('restR', lying && lx >= 50);   // 躺下的圖比較寬，往畫面內挪一點
    if (f.dataset.e === e) return;
    f.dataset.e = e;
    const pin = f.querySelector('.pin'), html = charHTML({ id, stage: friendStage(id), expr: e });
    const tmp = document.createElement('div'); tmp.innerHTML = html; const im = tmp.querySelector('img');
    if (im && !im.complete) { const go = () => { if (f.dataset.e === e) pin.innerHTML = html; }; im.onload = go; im.onerror = go; setTimeout(go, 2500); } else pin.innerHTML = html;
  });
}
// 沒事時朋友會自己換表情：笑一笑、驚訝、小桃偷吃東西……
setInterval(() => {
  if (document.hidden) return;
  const fs = [...document.querySelectorAll('#friendsLayer .friend[data-f]')]; if (!fs.length) { return; }
  if (Math.random() < 0.3) { const id = fs[Math.floor(Math.random() * fs.length)].dataset.f; let dur = 2500 + Math.random() * 2500; const opts = { momo: ['eat', 'laugh', 'idle'], daishi: ['laugh', 'surprise', 'idle'], yama: ['laugh', 'idle', 'teach', 'bless'], toge: ['laugh', 'idle', 'happy', 'shy'], kuri: ['idle', 'happy'], isshin: ['laugh', 'idle', 'love'], baby: ['laugh', 'idle'] }[id] || ['idle']; let pick = opts[Math.floor(Math.random() * opts.length)]; if (hasRest(id) && Math.random() < 0.5) { pick = ['sit', 'back', 'prone'][Math.floor(Math.random() * 3)]; dur = 8000 + Math.random() * 6000; }
  if (id === 'isshin' && friendStage('isshin') === 'child' && Math.random() < 0.25) { pick = Math.random() < 0.5 ? 'heart' : 'leap'; dur = pick === 'leap' ? 1400 : 3000; } if (!S.sleeping && !scared) { fOver[id] = { e: pick, until: Date.now() + dur }; friendFaces(); } }
  friendFaces(); if (!pet.classList.contains('walking')) nudgeFriends();   // 猴丸子躲雨、被移到別處時，朋友也會讓開
}, 2000);
// 朋友和猴丸子站太近會重疊：同一排的朋友自己往旁邊讓開
function nudgeFriends(px) {
  if (px == null) { const r = scene.getBoundingClientRect(), pr = pet.getBoundingClientRect(); if (!r.width) return; px = (pr.left + pr.width / 2 - r.left) / r.width * 100; }
  const fr = [...document.querySelectorAll('#friendsLayer .friend')].filter((f) => !f.style.bottom || f.style.bottom === '20%');
  const taken = [];
  for (const f of fr) {
    let fx = parseFloat(f.style.left);
    if (Math.abs(fx - px) < 25) {
      const side = fx < px ? -1 : 1;
      let nx = px + side * 27;
      if (nx < 12 || nx > 88) nx = px - side * 27;
      fx = Math.min(88, Math.max(12, nx));
    }
    if (taken.some((t) => Math.abs(t - fx) < 18)) fx = Math.min(88, Math.max(12, fx + (fx < 50 ? 20 : -20)));
    taken.push(fx);
    if (parseFloat(f.style.left) !== fx) f.style.left = fx + '%';
  }
}
const FRIEND_TALK = {
  isshin: ['弟弟～今天也一起玩吧！', '我摘了花要送你～', '有姐姐在，什麼都不用怕。', '跌倒了嗎？姐姐幫你吹吹。'],
  daishi: ['要不要去探險？', '我今天爬到最高的岩石了！', '有人欺負你就叫我！'],
  momo: ['你有沒有吃的？嘻嘻～', '柿子好甜喔！', '一起去溫泉吧～'],
  kuri: ['猴丸子哥哥等等我！', '我、我今天沒有哭喔！', '哥哥抱抱～', '哥哥最厲害了！'],
  yama: ['呵呵，今天的風很舒服。', '勇敢，是願意保護別人的心。'],
  toge: ['上次謝啦……兄弟。', '這顆栗子給你，不是搶的喔！'],
  baby: ['嘰嘰！', '爸爸抱抱～'],
};

function renderAll() { renderBg(); renderPet(true); renderHud(); renderFriends(); }
function renderStart() {
  const sp = $('#start'); if (!sp) return;
  const si = seasonIdx(), night = isNight(), key = `bg_${SEASONS[si].key}_${night ? 'night' : 'day'}`;
  $('.bg', sp).innerHTML = probe(key) === 'ok' ? `<img src="${assetURL(key)}" alt="" style="width:100%;height:100%;object-fit:cover;display:block">` : sceneSVG(si, night);
  $('.pic', sp).innerHTML = charHTML({ id: 'hmz', stage: stage(), expr: 'happy' });
}
assetRerender = () => { clearTimeout(assetRerender.t); assetRerender.t = setTimeout(() => { lastBg = ''; renderAll(); renderStart(); StoryPlayer.refresh && StoryPlayer.refresh(); }, 200); };

// ---------------- 小動畫與提示 ----------------
let sayT = 0;
function say(t, ms = 2200) {
  const el = $('#say'); el.textContent = nameText(t); el.classList.add('on');
  clearTimeout(sayT); sayT = setTimeout(() => el.classList.remove('on'), ms);
}
function toast(t) {
  const el = document.createElement('div'); el.className = 'toast'; el.textContent = nameText(t);
  $('#app').appendChild(el); setTimeout(() => el.remove(), 2500);
}
function floatAt(x, y, html, cls = '') {
  const r = scene.getBoundingClientRect();
  const el = document.createElement('div'); el.className = 'floatfx ' + cls;
  el.style.left = (x - r.left - 15) + 'px'; el.style.top = (y - r.top - 15) + 'px';
  el.innerHTML = html; scene.appendChild(el); setTimeout(() => el.remove(), 1300);
}
const HEART = `<svg viewBox="0 0 20 20">${heartSVG(10, 10, 7)}</svg>`;
const MOUTH_Y = { baby: 0.62, child: 0.53, teen: 0.37, adult: 0.27 };
function mouthY() { return MOUTH_Y[stage()] || 0.4; }
function petCenter(ry = 0.35) { const r = pet.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * ry }; }
function hearts(n = 3) { const c = petCenter(0.25); for (let i = 0; i < n; i++) setTimeout(() => floatAt(c.x + (Math.random() - 0.5) * 80, c.y, HEART), i * 150); }
function gain(text) { const c = petCenter(0.15); floatAt(c.x - 20, c.y, text, 'txt'); }
function expr(e, ms = 1500, pose = null) {
  if (e === 'surprise' && tempExpr !== 'surprise') { const r = pet.getBoundingClientRect(); floatAt(r.left + r.width * 0.5, r.top + r.height * 0.02, '<b style="font-size:34px;color:#ff6b5b;font-weight:900">!</b>'); }
  tempExpr = e; tempPose = pose; tempUntil = Date.now() + ms; renderPet(); setTimeout(() => renderPet(), ms + 30); }
function anim(cls) { pin.classList.remove('hop', 'shake', 'spin', 'puffanim', 'flyhug'); void pin.offsetWidth; pin.classList.add(cls); setTimeout(() => pin.classList.remove(cls), 1500); }
function changed() { renderHud(); saveSoon(); }

// ---------------- 手勢：撫摸、戳、長按 ----------------
let pd = null, holdT = 0, holdRAF = 0, pokes = [], petAcc = 0, petGainCD = 0;
function region(e) {
  const r = pet.getBoundingClientRect();
  const rx = (e.clientX - r.left) / r.width, ry = (e.clientY - r.top) / r.height;
  if (ry < 0.43) return 'head';
  if (ry < 0.85) return 'belly';
  return 'feet';
}
function setRing(p) {
  const ring = $('#ring');
  ring.classList.toggle('on', p > 0);
  $('circle', ring).setAttribute('stroke-dasharray', `${p * 100} 100`);
}
pet.addEventListener('pointerdown', (e) => {
  stopActing();
  if (mode !== 'idle') return;
  Audio2.unlock();
  pet.setPointerCapture(e.pointerId);
  pd = { x: e.clientX, y: e.clientY, t: Date.now(), dist: 0, lx: e.clientX, ly: e.clientY, hold: false, reg: region(e) };
  clearTimeout(holdT);
  if (!(rain.on && !rain.sheltered && !scared)) holdT = setTimeout(startHold, 450);   // 下雨沒躲時按住就是要拖，不算長按
});
pet.addEventListener('pointermove', (e) => {
  if (!pd || mode !== 'idle') return;
  const d = Math.hypot(e.clientX - pd.lx, e.clientY - pd.ly);
  pd.dist += d; pd.lx = e.clientX; pd.ly = e.clientY;
  if (pd.dist > 25 && !pd.hold) clearTimeout(holdT);
  if (rain.on && !rain.sheltered && !pd.hold && pd.dist > 25) {
    rain.dragging = true;
    const r = scene.getBoundingClientRect();
    placePetAt(e.clientX - r.left, e.clientY - r.top + pet.getBoundingClientRect().height * 0.45);
    const c = cavePoint();
    $('#shelter') && $('#shelter').classList.toggle('near', Math.hypot(e.clientX - r.left - c.x, e.clientY - r.top - c.y) < 70);
    return;
  }
  if (!pd.hold && pd.dist > 25 && !S.sleeping && !scared) {
    // 撫摸
    petAcc += d;
    if (region(e) === 'head') expr('happy', 900);
    else expr('laugh', 900);
    if (petAcc > 140) {
      petAcc = 0;
      Audio2.sfx(region(e) === 'head' ? 'heart' : 'giggle');
      floatAt(e.clientX, e.clientY, HEART);
      if (Date.now() > petGainCD) { add('happy', 3); add('love', 1); petGainCD = Date.now() + 1500; changed(); }
      if (Math.random() < 0.15) say(region(e) === 'head' ? '好舒服～' : '好癢喔哈哈！');
    }
  }
});
function endPointer(e) {
  if (!pd) return;
  clearTimeout(holdT);
  if (rain.dragging) {
    rain.dragging = false; pd = null;
    const r = scene.getBoundingClientRect(), c = cavePoint();
    if (rain.on && Math.hypot(e.clientX - r.left - c.x, e.clientY - r.top - c.y) < 80) shelterNow();
    else { resetPetPos(); say(S.sleeping ? '（呼……呼……還要再拖到大樹下喔）' : '我還要玩水嘛～', 1800); }
    return;
  }
  if (pd.hold) endHold(false);
  else if (pd.dist < 15 && Date.now() - pd.t < 400) tap(pd.reg, e);
  pd = null;
}
pet.addEventListener('pointerup', endPointer);
pet.addEventListener('pointercancel', endPointer);

// 點地面 → 猴丸子走過去
let walkT = null;
function walkTo(cx, cy, quiet) {
  const r = scene.getBoundingClientRect();
  let lx = Math.min(86, Math.max(14, cx / r.width * 100));
  let bt = Math.min(30, Math.max(4, (r.height - cy) / r.height * 100));
  const cur = pet.getBoundingClientRect();
  const fromX = (cur.left + cur.width / 2 - r.left), toX = lx / 100 * r.width;
  const fromB = r.bottom - cur.bottom, toB = bt / 100 * r.height;
  const dist = Math.hypot(toX - fromX, toB - fromB);
  if (dist < 12) return;
  const sec = Math.min(3, Math.max(0.5, dist / 130));
  const k = Math.max(0.8, Math.min(1.08, 1 - (bt - 13) * 0.011)); // 越遠越小
  pet.classList.toggle('flip', toX < fromX - 4);
  pet.classList.add('walking'); renderPet(true);
  pet.style.transition = `left ${sec}s ease-in-out, bottom ${sec}s ease-in-out, width ${sec}s ease-in-out`;
  pet.style.left = lx + '%'; pet.style.bottom = bt + '%';
  pet.dataset.k = k; pet.style.width = `min(${62 * k}%, ${300 * k}px)`;
  nudgeFriends(lx);
  if (!quiet) expr('happy', sec * 1000 + 300);
  if (!quiet && Math.random() < 0.25) say(['走囉走囉～', '嘿咻嘿咻！', '去那邊看看！', '我自己會走路喔！'][Math.floor(Math.random() * 4)], 1400);
  clearTimeout(walkT);
  walkT = setTimeout(() => {
    pet.classList.remove('walking'); renderPet(true);
    if (rain.on && !rain.sheltered) {
      const c = cavePoint(), pr = pet.getBoundingClientRect();
      if (Math.hypot(pr.left + pr.width / 2 - r.left - c.x, pr.bottom - r.top - c.y) < 90) shelterNow();
    }
  }, sec * 1000);
  return sec;
}

// ---------------- 自己活動：沒人理牠時會走來走去、蹲下、跳、爬樹 ----------------
let lastUserAct = Date.now(), acting = null, actT = [];
document.addEventListener('pointerdown', () => { lastUserAct = Date.now(); }, true);
function actLater(fn, ms) { actT.push(setTimeout(fn, ms)); }
function stopActing() {
  actT.forEach(clearTimeout); actT = [];
  if (tripping) { tripping = false; pin.classList.remove('swingfx', 'climbing'); resetPetPos(); }
  if (!acting) return;
  pin.classList.remove('squat', 'bigjump', 'climbing', 'lookaround');
  if (pet.classList.contains('walking')) { pet.classList.remove('walking'); renderPet(true); }
  if (acting === 'climb') resetPetPos();
  acting = null;
}
function canAct() {
  return mode === 'idle' && started && !S.sleeping && !scared && !bedtime && !wantHug && !(S.clingy > 0) && !rain.on &&
    !storyOn && !bannerOn && !pd && !drag && !tripping && Date.now() - lastUserAct > 5000 && Date.now() > tempUntil &&
    !pet.classList.contains('walking') && ![...document.querySelectorAll('.panel')].some((x) => !x.hidden) && $('#game').hidden;
}
function randomGround() {
  const r = scene.getBoundingClientRect();
  return [r.width * (0.2 + Math.random() * 0.6), r.height * (1 - (0.06 + Math.random() * 0.2))];
}
const ACTS = {
  wander() {
    const [x, y] = randomGround(); const sec = walkTo(x, y, true) || 0;
    if (Math.random() < 0.3) say(['嘿咻嘿咻～', '去那邊看看！', '啦啦啦～'][Math.floor(Math.random() * 3)], 1500);
    return sec * 1000 + 300;
  },
  squat() {
    const real = probe(`hmz_${stage()}_squat`) === 'ok';
    if (real) expr('squat', 2600); else { pin.classList.add('squat'); expr('surprise', 2600); }
    say(['咦？地上有螞蟻！', '這是什麼？圓圓的石頭！', '蹲下來看小花～', '好香的花喔～'][Math.floor(Math.random() * 4)], 2400);
    actLater(() => pin.classList.remove('squat'), 2600);
    return 2800;
  },
  jump() {
    const leap = probe(`hmz_${stage()}_leap`) === 'ok' && Math.random() < 0.5;   // 有飛撲圖時一半機率用飛撲
    expr(leap ? 'leap' : probe(`hmz_${stage()}_jump`) === 'ok' ? 'jump' : 'laugh', 2000); pin.classList.add('bigjump'); Audio2.sfx('pop');
    if (Math.random() < 0.5) say(['跳高高！', '嘿！嘿！', '我跳得好高喔！'][Math.floor(Math.random() * 3)], 1500);
    actLater(() => pin.classList.remove('bigjump'), 1900);
    return 2100;
  },
  look() {
    pin.classList.add('lookaround'); expr('idle', 2400);
    actLater(() => { pet.classList.toggle('flip'); }, 800);
    actLater(() => { pet.classList.toggle('flip'); pin.classList.remove('lookaround'); }, 1700);
    return 2400;
  },
  play() { playTrip(); return 500; },
  heart() {
    // 對玩家比愛心
    expr('heart', 3000); hearts(4); Audio2.sfx('heart');
    say([`最喜歡${S.owner || '你'}了！`, '送你一顆愛心～', '愛你喔！嘿嘿。'][Math.floor(Math.random() * 3)], 2600);
    return 3200;
  },
  rest() {
    // 休息：坐下、仰躺曬太陽、趴著托腮（有這個年紀的圖才會做）
    const opts = ['sit', 'back', 'prone'].filter((k) => probe(`hmz_${stage()}_${k}`) === 'ok');
    const k = opts[Math.floor(Math.random() * opts.length)];
    const L = { sit: ['坐下來休息一下～', '嗯……今天天氣真好。'], back: ['躺著曬太陽好舒服～', '呼～看雲朵飄過去……'], prone: ['趴著發呆……嘿嘿。', '在想什麼呢？在想你呀！'] }[k];
    expr(k, 6000); say(L[Math.floor(Math.random() * L.length)], 2400);
    return 6200;
  },
  climb() {
    // 走到大樹下 → 往上爬 → 在樹上待一下 → 滑下來
    const c = cavePoint(), r = c.r;
    const sec = walkTo(c.x + 30, c.y, true) || 0.5;
    actLater(() => {
      const lx = Math.min(86, Math.max(12, c.x / r.width * 100));
      const k = 0.62;
      pet.classList.remove('walking'); pet.classList.toggle('flip', probe(`hmz_${stage()}_climb`) === 'ok'); renderPet(true);
      pin.classList.add('climbing'); if (probe(`hmz_${stage()}_climb`) === 'ok') expr('climb', 3200); else expr('reach', 3200, 'up');
      pet.style.transition = 'left 2.6s ease-in-out, bottom 2.6s ease-in-out, width 2.6s ease-in-out';
      pet.style.left = lx + '%'; pet.style.bottom = (100 - c.y / r.height * 100) + 22 + '%';
      pet.dataset.k = k; pet.style.width = `min(${62 * k}%, ${300 * k}px)`;
      say('嘿咻……嘿咻……我要爬樹！', 2400);
    }, sec * 1000 + 100);
    actLater(() => { pin.classList.remove('climbing'); expr('laugh', 2600); say(['我爬到樹上了！好高喔～', '從上面看得好遠！', '你看你看！我在這裡～'][Math.floor(Math.random() * 3)], 2600); hearts(2); }, sec * 1000 + 2800);
    actLater(() => { expr('surprise', 900); pet.style.transition = 'left .9s ease-in, bottom .9s ease-in, width .9s ease-in'; pet.style.bottom = '13%'; pet.style.width = ''; delete pet.dataset.k; say('咻～溜下來！', 1200); }, sec * 1000 + 5600);
    actLater(() => { const [x, y] = randomGround(); walkTo(x, y, true); }, sec * 1000 + 6600);
    return sec * 1000 + 8800;
  },
};

// ---------------- 牠主動來找你（白天）：送禮物、比愛心、表演、討抱抱 ----------------
let visit = null, visitT = 0, nextVisit = Date.now() + 30000;
const VISIT_GIFTS = [
  [['🌸', '一朵櫻花'], ['🍀', '四葉幸運草'], ['🌼', '一朵小黃花'], ['🐞', '一隻小瓢蟲（看完要放生喔）']],
  [['🐚', '一個漂亮貝殼'], ['🍉', '一片西瓜'], ['🪨', '一顆圓圓的小石頭'], ['🌻', '一朵向日葵']],
  [['🍁', '一片紅楓葉'], ['🌰', '一顆栗子'], ['🍄', '一朵小蘑菇（不能吃喔）'], ['🍂', '一片好大的落葉']],
  [['❄️', '一片雪花'], ['🍊', '一顆柚子'], ['☃️', '一個迷你雪人'], ['🫐', '一串冬天的小果子']],
];
function visitBubble(html) {
  let b = $('.vbub', pet);
  if (!html) { b && b.remove(); return; }
  if (!b) { b = document.createElement('div'); b.className = 'vbub'; pet.appendChild(b); }
  b.innerHTML = html;
}
function endVisit() { clearTimeout(visitT); visit = null; visitBubble(null); if (acting === 'visit') acting = null; }
function startVisit() {
  const st = stage(), types = ['gift', 'gift', 'show', 'hug'];
  if (probe(`hmz_${st}_heart`) === 'ok') types.push('heart', 'heart');
  const type = types[Math.floor(Math.random() * types.length)];
  nextVisit = Date.now() + 90000 + Math.random() * 90000;
  acting = 'visit';
  const r = scene.getBoundingClientRect();
  const sec = walkTo(r.width * (0.4 + Math.random() * 0.2), r.height * 0.92, true) || 0;
  say(S.owner ? `${S.owner}～${S.owner}～` : '嘿～看這邊～', 1500);
  actLater(() => beginVisit(type), sec * 1000 + 250);
}
function beginVisit(type) {
  if (mode !== 'idle' || S.sleeping || scared) { acting = null; return; }
  const who = S.owner || '你';
  acting = 'visit';
  visit = { type };
  Audio2.sfx('pop');
  if (type === 'gift') {
    const g = VISIT_GIFTS[seasonIdx()][Math.floor(Math.random() * 4)];
    visit.gift = g;
    expr('reach', 10000); visitBubble(g[0]);
    say(`${who}，我撿到${g[1].replace(/（.*）/, '')}，送給你！（點牠收下）`, 4000);
  } else if (type === 'heart') {
    expr('heart', 10000); visitBubble('💗<small>?</small>');
    say(`我比愛心給你……${who}也愛我嗎？（點牠回一個愛心）`, 4000);
  } else if (type === 'show') {
    say(['你看你看！我學會一個新招喔！', '注意看喔～我要表演了！', '我練習了好久，給你看！'][Math.floor(Math.random() * 3)], 2000);
    setTimeout(() => {
      if (!visit) return;
      const leap = probe(`hmz_${stage()}_leap`) === 'ok';
      expr(leap ? 'leap' : 'laugh', 1500); pin.classList.add('bigjump'); Audio2.sfx('pop');
      setTimeout(() => { pin.classList.remove('bigjump'); if (!visit) return; expr('happy', 8000, 'up'); visitBubble('👏'); say('厲害嗎？厲害嗎？（點牠拍拍手）', 3500); }, 1700);
    }, 1600);
  } else {
    endVisit();
    wantHug = true; renderPet(); Audio2.sfx('coo'); say(['我好想你喔～抱抱！（長按抱牠）', '可以抱我一下嗎？（長按抱牠）'][Math.floor(Math.random() * 2)], 3500);
    setTimeout(() => { if (wantHug) { wantHug = false; renderPet(); } }, 15000);
    return;
  }
  visitT = setTimeout(() => {
    if (!visit) return;
    const t = visit.type; endVisit();
    if (mode !== 'idle') return;
    expr('sad', 2200);
    say({ gift: '……你在忙嗎？那我先幫你收起來喔。', heart: '……嗯，你在忙對不對？沒關係～', show: '……沒看到喔？那下次再表演給你看。' }[t] || '……', 2600);
  }, 11000);
}
function answerVisit() {
  const v = visit; endVisit(); tempUntil = 0;
  const c = petCenter(0.2);
  if (v.type === 'gift') {
    S.giftBox = S.giftBox || {}; S.giftBox[v.gift[0]] = (S.giftBox[v.gift[0]] || 0) + 1;
    const n = Object.values(S.giftBox).reduce((a, b) => a + b, 0);
    floatAt(c.x, c.y, `<span style="font-size:34px">${v.gift[0]}</span>`);
    add('love', 3); add('happy', 5); expr('laugh', 2000); hearts(6); Audio2.sfx('sparkle'); gain('關愛 +3');
    const note = (v.gift[1].match(/（(.*)）/) || [])[1];
    say(note ? `嘿嘿，${note}～` : ['嘿嘿，你喜歡嗎？', '下次再找更漂亮的給你！', '耶！你收下了！'][Math.floor(Math.random() * 3)], 2400);
    toast(`收到${v.gift[1].replace(/（.*）/, '')}！（第 ${n} 份禮物）`);
  } else if (v.type === 'heart') {
    for (let i = 0; i < 8; i++) setTimeout(() => floatAt(c.x + (Math.random() - 0.5) * 120, c.y + (Math.random() - 0.5) * 60, HEART), i * 90);
    add('love', 3); add('happy', 6); expr('love', 2400); Audio2.sfx('heart'); gain('關愛 +3');
    say(['耶！你也愛我！', '我們是互相喜歡的～嘿嘿！', '心心收到了！'][Math.floor(Math.random() * 3)], 2400);
  } else if (v.type === 'show') {
    for (let i = 0; i < 4; i++) setTimeout(() => floatAt(c.x + (Math.random() - 0.5) * 100, c.y, '<span style="font-size:26px">👏</span>'), i * 120);
    add('happy', 5); add('brave', 2); expr('laugh', 2200); anim('hop'); Audio2.sfx('giggle'); gain('快樂 +5');
    say(['嘿嘿，我好厲害對不對！', '我還會更多喔！', '被誇獎了～好開心！'][Math.floor(Math.random() * 3)], 2400);
  }
  changed();
}
window.hmzVisit = (t) => { stopActing(); endVisit(); beginVisit(t); };

function idleAct() {
  if (acting) return;
  if (!canAct()) return;
  if (!isNight() && Date.now() > nextVisit && (S.energy ?? 90) >= 25 && S.s.food >= 25 && !S.sick) { startVisit(); return; }
  const st = stage();
  const pool = ['wander', 'wander', 'wander', 'squat', 'jump', 'look'];
  if (st !== 'baby') pool.push('climb');
  pool.push('play');
  if (probe(`hmz_${st}_heart`) === 'ok') pool.push('heart');
  if (['sit', 'back', 'prone'].some((k) => probe(`hmz_${st}_${k}`) === 'ok')) pool.push('rest', 'rest');
  if ((S.energy ?? 90) < 25 || S.s.food < 25) pool.splice(0, pool.length, 'look');
  const name = pool[Math.floor(Math.random() * pool.length)];
  acting = name;
  const ms = ACTS[name]();
  actLater(() => { acting = null; if (name === 'climb') pin.classList.remove('climbing'); }, ms);
}
setInterval(() => { if (Math.random() < 0.7) idleAct(); }, 3000);
window.hmzAct = (name) => { stopActing(); acting = name; const ms = ACTS[name](); actLater(() => { acting = null; pin.classList.remove('climbing'); }, ms); };
scene.addEventListener('pointerdown', (e) => {
  const t = e.target;
  if (!(t === scene || t.classList.contains('bg') || t.id === 'friendsLayer' || t.closest('.bg'))) return;
  if (mode !== 'idle' || pd) return;
  Audio2.unlock();
  const r = scene.getBoundingClientRect(), y = e.clientY - r.top;
  if (y < r.height * 0.55) return; // 只點地面（下半部）才走
  if (S.sleeping) { say('呼……呼……（牠在睡覺）', 1500); return; }
  if (rain.on && rain.sheltered) { say('外面在下雨，我乖乖躲在樹下～', 1500); return; }
  walkTo(e.clientX - r.left, y);
});

function tap(reg, e) {
  if (S.sleeping) { say('呼……呼……（輕輕摸摸就好）'); return; }
  if (visit) { answerVisit(); return; }
  const now = Date.now();
  pokes = pokes.filter((t) => now - t < 3500); pokes.push(now);
  if (pokes.length >= 6 && !scared) {
    pokes = []; expr('puff', 2200); anim('puffanim'); Audio2.sfx('puff');
    say('哼！不要一直戳我啦！'); add('happy', -3); changed(); return;
  }
  if (scared) { say(['嗚嗚……好可怕……抱抱我（長按陪牠）', '不要走……我好怕……（長按陪牠）', '咿……（縮成一團，長按陪牠）'][Math.floor(Math.random() * 3)], 2200); Audio2.sfx('whimper'); return; }
  if (S.clingy > 0) { say('抱抱嘛～（長按抱我）'); anim('hop'); Audio2.sfx('coo'); return; }
  if (wantHug) { say('抱抱！（長按抱牠）'); return; }
  if (reg === 'belly') { expr('laugh', 1200); anim('hop'); Audio2.sfx('giggle'); say(['嘻嘻嘻！', '好癢！', '哈哈哈～'][Math.floor(Math.random() * 3)], 1200); add('happy', 1); }
  else if (reg === 'head') { expr('happy', 1200); Audio2.sfx('pop'); }
  else { expr('surprise', 900); anim('hop'); Audio2.sfx('pop'); }
  changed();
}
function startHold() {
  if (!pd) return;
  pd.hold = true;
  const t0 = Date.now(), dur = scared ? 1800 : 1200;
  if (bedtime) say('牽著我的手……陪我睡……');
  else if (scared) say('好可怕……');
  const step = () => {
    if (!pd || !pd.hold) return;
    const p = Math.min(1, (Date.now() - t0) / dur);
    setRing(p);
    if (p >= 1) return endHold(true);
    holdRAF = requestAnimationFrame(step);
  };
  step();
}
function endHold(done) {
  cancelAnimationFrame(holdRAF); setRing(0);
  if (pd) pd.hold = false;
  if (!done) return;
  pd = null;
  if (bedtime) { goSleep(true); return; }
  if (S.sleeping) { say('（握著你的手指，睡得好香）'); add('love', 1); changed(); return; }
  if (scared && S.thunderWoke) {
    scared = false; S.thunderWoke = false; S.sleeping = true; add('brave', 8); add('love', 3);
    Audio2.sfx('heart'); hearts(4); gain('勇氣 +8'); renderPet(); say('有你抱著……我不怕了……呼……呼……', 3500); changed(); return;
  }
  if (scared) {
    scared = false; add('brave', 12); add('love', 2); expr('happy', 2000, 'up'); anim('hop');
    Audio2.sfx('sparkle'); say('有你在，我不怕了！'); hearts(4); gain('勇氣 +12');
  } else if (S.clingy > 0) {
    S.clingy--; add('love', 4); add('happy', 8); expr('love', 2200, 'hug'); Audio2.sfx('coo'); hearts(5);
    lastCling = Date.now() + 1500;
    if (S.clingy > 0) { say(['還要！再抱一下～', '嘿嘿，再一次！', '不要放開我嘛～'][S.clingy % 3], 2500); gain('關愛 +4'); }
    else { wantHug = false; add('love', 10); pet.classList.remove('clingy'); say('嘿嘿，最喜歡你了！不要再離開那麼久喔！', 3500); hearts(10); gain('關愛 +14'); Audio2.sfx('level'); }
  } else if (wantHug) {
    wantHug = false; add('love', 4); add('happy', 8); expr('love', 2200, 'hug');
    Audio2.sfx('heart'); say('最喜歡你了！'); hearts(5); gain('關愛 +4');
  } else {
    add('brave', 3); add('love', 1); add('happy', 2); expr('love', 1600, 'hug'); Audio2.sfx('heart'); hearts(2);
    say(['暖暖的～', '抱抱！', '我會加油的！'][Math.floor(Math.random() * 3)]);
  }
  changed();
}

// ---------------- 餵食（拖曳果子到嘴邊） ----------------
const FAVORITE = 'apple', LIKES = ['apple', 'kaki', 'imo', 'peach', 'banana', 'berry'], DISLIKE = ['goya', 'veggie', 'carrot'], HATE = ['veggie', 'carrot'];
function trayFoods() {
  const si = seasonIdx();
  const list = Object.keys(FOODS).filter((k) => FOODS[k].season === si);
  list.unshift('apple');
  list.push('banana', 'veggie', 'carrot', 'goya');
  if (stage() === 'baby') list.unshift('milk');
  if (S.sick) list.unshift('medicine');
  return list;
}
function openFeed() {
  closeModes(); mode = 'feed';
  const box = $('#tray .foods');
  box.innerHTML = trayFoods().map((k) => `<div class="food" data-k="${k}">${foodHTML(k)}${FOODS[k].name}</div>`).join('');
  $('#tray').classList.add('on');
  if (S.sleeping) { say('（牠睡著了……要先按「睡覺」叫醒牠才會吃喔）', 3000); return; }
  say(S.sick ? '把藥丸拖到我嘴邊……' : stage() === 'baby' ? '喝奶奶！把奶瓶拿到我嘴邊，拿著不要放喔～' : '把食物拖到我嘴邊！');
}
let drag = null;
$('#tray').addEventListener('pointerdown', (e) => {
  const f = e.target.closest('.food'); if (!f) return;
  Audio2.unlock();
  e.preventDefault();
  const k = f.dataset.k;
  const el = document.createElement('div'); el.className = 'drag'; el.innerHTML = foodHTML(k);
  document.body.appendChild(el);
  drag = { k, el };
  moveDrag(e);
  if (!S.sleeping) { expr('surprise', 60000); }
});
function nearMouth(x, y) { const m = petCenter(mouthY()), r = pet.getBoundingClientRect(); return Math.hypot(x - m.x, y - m.y) < Math.max(60, r.width * 0.3); }
function moveDrag(e) {
  if (!drag) return;
  drag.x = e.clientX; drag.y = e.clientY;
  if (drag.k === 'milk' && !S.sleeping) {
    const m = petCenter(mouthY()), r = pet.getBoundingClientRect();
    const radius = Math.max(60, r.width * 0.3) * (drag.drinking ? 1.9 : 1);
    if (Math.hypot(e.clientX - m.x, e.clientY - m.y) < radius) {
      if (S.s.food >= 92 && !drag.drinking) {
        if (!drag.fullSaid) { drag.fullSaid = true; say('肚子飽飽了，喝不下了～', 1800); expr('dislike', 1200); }
      } else {
        drag.el.style.left = (m.x + r.width * 0.16) + 'px'; drag.el.style.top = (m.y + r.width * 0.02) + 'px';
        drag.el.style.transform = 'translate(-50%,-50%) rotate(-55deg)';
        if (!drag.drinking) { drag.drinking = true; drag.t = performance.now(); drag.start = S.s.food; say('咕嘟咕嘟……', 1500); drinkLoop(); }
        return;
      }
    } else if (drag.drinking) { drag.drinking = false; drag.el.style.transform = ''; expr('surprise', 60000); say('還沒喝完……', 1200); }
  }
  drag.el.style.left = e.clientX + 'px'; drag.el.style.top = e.clientY + 'px';
}
function drinkLoop() {
  if (!drag || !drag.drinking) return;
  const now = performance.now(), dt = (now - drag.t) / 1000; drag.t = now;
  drag.milk = Math.max(0, (drag.milk ?? 1) - dt / 6);
  drag.el.innerHTML = foodSVG('milk', drag.milk);
  if (Date.now() >= tempUntil - 50 || tempExpr !== 'eat') expr('eat', 600);
  if (Math.random() < dt * 1.6) Audio2.sfx('gulp');
  if (!drag.lastSay || now - drag.lastSay > 1600) { drag.lastSay = now; drag.sayN = (drag.sayN || 0) + 1; say(['咕嘟咕嘟……', '嗯嗯……好好喝……', '咕嘟……咕嘟……'][drag.sayN % 3] + `（${Math.round((1 - drag.milk) * 100)}%）`, 1700); }
  if (drag.milk <= 0 || (drag.start ?? 0) + (1 - drag.milk) * 40 >= 100) {
    const d = drag; drag = null;
    setTimeout(() => { d.el.style.transition = 'opacity .4s'; d.el.style.opacity = '0'; setTimeout(() => d.el.remove(), 450); }, 1200);
    drinkDone(1 - d.milk, true); return;
  }
  requestAnimationFrame(drinkLoop);
}
function drinkDone(frac, full) {
  tempUntil = 0;
  if (frac < 0.05) { renderPet(); return; }
  add('food', 40 * frac); add('happy', 8 * frac); add('love', 1 + 2 * frac);
  if (S.clingy > 0 && frac > 0.3) say('你餵我喝奶奶了！好幸福～', 2200);
  else say(full ? '咕嘟咕嘟……喝飽了！嗝～' : '還想再喝一點……', 2000);
  expr(full ? 'love' : 'happy', 1500); Audio2.sfx('yum'); if (full) { hearts(3); setTimeout(() => Audio2.sfx('burp'), 700); }
  gain('飽足 +' + Math.round(40 * frac)); changed();
}
window.addEventListener('pointermove', moveDrag);
window.addEventListener('pointerup', (e) => {
  if (!drag) return;
  const { k, el, milk } = drag; drag = null; el.remove();
  if (S.sleeping) { tempUntil = 0; renderPet(); if (nearMouth(e.clientX, e.clientY)) say('（呼……呼……睡得好香，等牠醒來再吃吧）', 2600); return; }
  if (k === 'milk') { if (milk != null) return drinkDone(1 - milk, false); if (nearMouth(e.clientX, e.clientY)) say('拿著奶瓶不要放，讓我慢慢喝嘛～'); tempUntil = 0; renderPet(); return; }
  tempUntil = 0;
  const m = petCenter(mouthY()), r = pet.getBoundingClientRect();
  const near = Math.hypot(e.clientX - m.x, e.clientY - m.y) < Math.max(60, r.width * 0.3);
  if (!near) { renderPet(); return; }
  feed(k);
});
function feed(k) {
  if (S.sleeping) { say('（睡著了……等牠醒來再吃吧）'); return; }
  if (k === 'medicine') {
    if (!S.sick) { expr('dislike', 1500); anim('shake'); Audio2.sfx('no'); say('我沒生病呀～不要吃藥！'); return; }
    S.medicated = true; expr('dislike', 1200); Audio2.sfx('gulp');
    say('苦苦的……可是我會乖乖吃。現在想睡覺了……'); add('love', 2); changed(); return;
  }
  if (HATE.includes(k)) {
    expr('dislike', 2200); anim('shake'); Audio2.sfx('yuck'); add('happy', -3);
    say(k === 'carrot' ? ['紅蘿蔔！不要不要不要！', '紅紅的、硬硬的……我不要吃！'][Math.floor(Math.random() * 2)] : ['不要吃菜菜！我最討厭菜菜了！', '菜菜苦苦的……嗚嗚，換蘋果好不好？'][Math.floor(Math.random() * 2)], 2500);
    changed(); return;
  }
  if (DISLIKE.includes(k)) { expr('dislike', 1600); anim('shake'); Audio2.sfx('yuck'); say('苦苦的，不要！'); add('happy', -2); changed(); return; }
  if (S.s.food >= 96) { expr('dislike', 1200); anim('shake'); Audio2.sfx('burp'); say('吃不下了～肚子圓滾滾！'); return; }
  if (k === FAVORITE) {
    add('food', 30); add('happy', 12); add('love', 3);
    expr('eatapple', 1400); Audio2.sfx('crunch');
    setTimeout(() => { expr('love', 2000, 'up'); anim('spin'); Audio2.sfx('apple'); hearts(6); }, 1300);
    say(S.s.food >= 95 ? '蘋果好好吃！吃飽飽了～肚子圓滾滾！' : ['蘋果！最最最喜歡了！', '脆脆甜甜的～蘋果是世界上最好吃的！', '還有蘋果嗎？嘿嘿～'][Math.floor(Math.random() * 3)], 2200);
    gain('飽足 +30　快樂 +12'); changed(); return;
  }
  const liked = LIKES.includes(k);
  add('food', liked ? 26 : 18); add('happy', liked ? 6 : 2); add('love', liked ? 2 : 1);
  expr('eat', 1400); Audio2.sfx('eat'); setTimeout(() => { expr(liked ? 'love' : 'happy', 1200); Audio2.sfx('yum'); }, 1300);
  say(S.s.food >= 95 ? '嗝～吃飽了！謝謝你～' : liked ? `最喜歡${FOODS[k].name}了！` : '嚼嚼……好吃！', 1800);
  gain(liked ? '飽足 +26' : '飽足 +18');
  changed();
}

// ---------------- 洗澡（搓泡泡） ----------------
let dirt = [], bubbles = 0, rubbing = null;
function openBath() {
  if (S.sleeping) { say('（睡著了，等牠醒來再洗吧）'); return; }
  closeModes(); mode = 'bath'; renderGrime();
  const n = Math.max(2, Math.ceil((100 - S.s.clean) / 14));
  dirt = [];
  const L = $('.dirtL', pet); L.innerHTML = '';
  for (let i = 0; i < n; i++) {
    const d = { x: 25 + Math.random() * 50, y: 30 + Math.random() * 55, a: 1 };
    const el = document.createElement('i'); el.className = 'dirt';
    el.style.left = d.x - 7 + '%'; el.style.top = d.y - 6 + '%';
    d.el = el; L.appendChild(el); dirt.push(d);
  }
  bubbles = 0; $('.bubL', pet).innerHTML = '';
  $('#btnRinse').hidden = true;
  $('#bathbar .msg').textContent = nameText('用手指在猴丸子身上搓一搓，搓出泡泡！');
  $('#bathbar').classList.add('on');
  expr('surprise', 1000); say('要洗澡了嗎？');
}
function rubAt(e) {
  const r = pet.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width * 100, y = (e.clientY - r.top) / r.height * 100;
  if (x < 5 || x > 95 || y < 5 || y > 98) return;
  if (Math.random() < 0.35) {
    const b = document.createElement('i'); b.className = 'bub';
    const sz = 6 + Math.random() * 10;
    b.style.cssText = `left:${x - sz / 2}%;top:${y - sz / 2}%;width:${sz}%`;
    $('.bubL', pet).appendChild(b); bubbles++;
    if (Math.random() < 0.4) Audio2.sfx('bubble');
  }
  if (Math.random() < 0.25) Audio2.sfx('scrub');
  for (const d of dirt) if (d.a > 0 && Math.hypot(d.x - x, d.y - y) < 14) { d.a -= 0.06; d.el.style.opacity = Math.max(0, d.a); }
  if (Math.random() < 0.05) expr(Math.random() < 0.5 ? 'laugh' : 'happy', 800);
  const left = dirt.filter((d) => d.a > 0).length;
  if (left === 0 && bubbles > 12 && $('#btnRinse').hidden) {
    $('#btnRinse').hidden = false;
    $('#bathbar .msg').textContent = '洗得好乾淨！按「沖水」把泡泡沖掉吧。';
    Audio2.sfx('sparkle');
  }
}
pet.addEventListener('pointerdown', (e) => { if (mode === 'bath') { pet.setPointerCapture(e.pointerId); rubbing = true; rubAt(e); } });
pet.addEventListener('pointermove', (e) => { if (mode === 'bath' && rubbing) rubAt(e); });
pet.addEventListener('pointerup', () => { rubbing = false; });
$('#btnRinse').onclick = () => {
  const sh = document.createElement('div'); sh.className = 'shower'; scene.appendChild(sh);
  Audio2.sfx('shower');
  setTimeout(() => {
    sh.remove(); $('.bubL', pet).innerHTML = ''; $('.dirtL', pet).innerHTML = '';
    const before = S.s.clean;
    S.s.clean = S.sick ? 60 : 100; add('happy', 6); add('love', 3);
    if (before < 20) S.sickRisk = 0;
    closeModes(); expr('love', 2000); anim('spin'); Audio2.sfx('sparkle'); hearts(3);
    say('香噴噴！謝謝你～'); gain('乾淨 100'); changed();
  }, 1800);
};

function closeModes() {
  stopActing();
  mode = 'idle'; lastGrime = -1;
  $('#tray').classList.remove('on'); $('#bathbar').classList.remove('on');
  $('.dirtL', pet).innerHTML = ''; $('.bubL', pet).innerHTML = '';
}
document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => {
  const t = b.dataset.close;
  if (t === 'tray' || t === 'bath') closeModes(); else $('#' + t).hidden = true;
  Audio2.sfx('click');
}));

// ---------------- 睡覺 ----------------
function sleepBtn() {
  closeModes();
  if (S.sleeping) { wake(false); return; }
  bedtime = true; wantHug = false; renderPet(); Audio2.sfx('yawn');
  say(isNight() ? '好睏……可以牽著我的手指嗎？（長按猴丸子）' : '想睡午覺……牽著我的手（長按猴丸子）', 4000);
  setTimeout(() => { if (bedtime) { bedtime = false; renderPet(); } }, 20000);
}
function goSleep(withYou) {
  bedtime = false;
  S.sleeping = true; S.sleepSide = Math.random() < 0.5 ? 1 : 0; S.energy = Math.max(S.energy || 0, 40);
  S.sleepUntil = Date.now() + (isNight() ? 8 : 1) * HOUR;
  add('happy', 5); add('love', withYou ? 3 : 1);
  if (stage() === 'baby') { Audio2.sfx('lullaby'); say('（你輕輕哼著搖籃曲，牠握著你的手指睡著了）', 3500); }
  if (S.sick && S.medicated) {
    S.sick = false; S.medicated = false; S.sickRisk = 0; S.s.food = Math.max(S.s.food, 40); S.s.clean = Math.max(S.s.clean, 40);
    setTimeout(() => { wake(true); expr('love', 2500, 'up'); say('病好了！謝謝你一直陪著我！', 3000); hearts(6); Audio2.sfx('level'); changed(); }, 3500);
  }
  Audio2.sfx('heart'); hearts(2); renderPet(); changed();
}
function wake(natural) {
  S.sleeping = false; renderPet();
  if (!natural) { expr('sad', 1200); say('揉揉眼睛……早安……'); } else { expr('happy', 1500, 'up'); }
  changed();
}

// ---------------- 小遊戲 ----------------
const GAME_ICON = { dive: `<svg viewBox="0 0 100 100"><rect x="10" y="30" width="10" height="60" fill="#9a6a3e"/><rect x="6" y="26" width="46" height="8" rx="3" fill="#ff8a5b"/><path d="M40 30 Q70 0 78 60" stroke="#4a2f22" stroke-width="4" stroke-dasharray="6 5" fill="none"/><rect x="0" y="72" width="100" height="28" fill="#4fb2e8"/><circle cx="78" cy="68" r="6" fill="#fff"/><circle cx="88" cy="64" r="4" fill="#fff"/></svg>`, catch: foodSVG('kaki'), vine: `<svg viewBox="0 0 100 100"><path d="M20 0 Q40 50 70 80" stroke="#4d8b33" stroke-width="8" fill="none"/><circle cx="70" cy="80" r="14" fill="#a8876b"/></svg>`, onsen: `<svg viewBox="0 0 100 100"><ellipse cx="50" cy="70" rx="42" ry="18" fill="#5fb3b8"/><path d="M32 52 q-8 -12 0 -22 q8 -10 0 -22 M50 52 q-8 -12 0 -22 q8 -10 0 -22 M68 52 q-8 -12 0 -22 q8 -10 0 -22" stroke="#ff7a59" stroke-width="6" fill="none" stroke-linecap="round"/></svg>`, swim: `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="#6fc3f0"/><path d="M14 56 Q30 44 46 56 T78 56" stroke="#fff" stroke-width="6" fill="none"/></svg>` };
GAME_ICON.hide = `<svg viewBox="0 0 100 100"><circle cx="50" cy="56" r="34" fill="#5aa845"/><circle cx="30" cy="62" r="22" fill="#6cbf5a"/><circle cx="72" cy="62" r="22" fill="#6cbf5a"/><circle cx="62" cy="30" r="12" fill="#f2a093"/><circle cx="58" cy="28" r="2.5" fill="#2b1d17"/><circle cx="66" cy="28" r="2.5" fill="#2b1d17"/></svg>`;
GAME_ICON.snow = `<svg viewBox="0 0 100 100"><circle cx="50" cy="70" r="24" fill="#fff" stroke="#b8c8de" stroke-width="3"/><circle cx="50" cy="36" r="16" fill="#fff" stroke="#b8c8de" stroke-width="3"/><path d="M50 38 l14 3 l-14 3Z" fill="#ff8a2a"/><circle cx="45" cy="32" r="2.5" fill="#333"/><circle cx="55" cy="32" r="2.5" fill="#333"/></svg>`;
const GAME_DESC = { catch: '接住掉下來的柿子，變得更聰明', vine: '抓準時機放手，練出勇氣', swim: '左右交替划手，越練游得越遠', dive: '從跳台跳進水裡，翻滾、頭朝下入水，練出勇氣', hide: '找出躲起來的牠，變得更聰明', snow: '滾雪球疊雪人，訓練專注力', onsen: '跳進溫泉暖呼呼，泡得剛好最舒服' };
const SEASON_NAME = ['春天', '夏天', '秋天', '冬天'];
function openPlay() {
  closeModes();
  if (S.sleeping) { say('（睡著了……讓牠多睡一下）'); return; }
  if (S.sick) { say('我生病了，沒力氣玩……', 2500); expr('sick', 1500); return; }
  if (S.s.food < 20) { say('肚子好餓，沒力氣玩……', 2500); expr('sad', 1500); hint('dFeed'); return; }
  if ((S.energy ?? 90) < 15) { say('好睏喔……眼睛快張不開了，想先睡覺……', 2500); expr('sleep', 1500); hint('dSleep'); return; }
  const si = seasonIdx(), st = stage();
  let extra = '';
  if (st === 'baby') extra = `<button class="gamebtn" data-x="talk"><svg viewBox="0 0 100 100"><path d="M14 20 H86 V66 H44 L26 84 V66 H14Z" fill="#ffd34d"/><circle cx="34" cy="43" r="5" fill="#4a2f22"/><circle cx="50" cy="43" r="5" fill="#4a2f22"/><circle cx="66" cy="43" r="5" fill="#4a2f22"/></svg><div><b>教牠說話<small style="font-size:12px;margin-left:8px;color:#ff7a59">幼猴限定</small></b><span>一個詞一個詞慢慢教，最後牠會叫你</span></div></button>`;
  if (st === 'child') extra = `<button class="gamebtn" data-x="school"><svg viewBox="0 0 100 100"><path d="M10 40 L50 18 L90 40 L50 62Z" fill="#6cbf5a"/><path d="M28 50 V70 Q50 84 72 70 V50 L50 62Z" fill="#4d8b33"/></svg><div><b>猴山學校<small style="font-size:12px;margin-left:8px;color:#ff7a59">小猴限定</small></b><span>山爺爺出題，答對變聰明</span></div></button>`;
  const list = Object.entries(MiniGames.LIST).sort((a, b) => (b[1].season === si) - (a[1].season === si));
  $('#gameList').innerHTML = extra + list.map(([id, g]) => {
    const needSwim = id === 'dive' && (S.swimSkill || 0) < 3;
    const open = (g.season < 0 || g.season === si) && !needSwim;
    const tag = g.season < 0 ? '一年四季' : `${SEASON_NAME[g.season]}限定`;
    return `<button class="gamebtn" data-g="${id}" ${open ? '' : 'disabled style="opacity:.45"'}>${GAME_ICON[id]}<div><b>${g.name}<small style="font-size:12px;margin-left:8px;color:${open ? '#ff7a59' : '#888'}">${tag}</small></b><span>${open ? GAME_DESC[id] : g.season >= 0 && g.season !== si ? `等到${SEASON_NAME[g.season]}才能玩喔` : `先學游泳 3 次才能學跳水（現在 ${S.swimSkill || 0} 次）`}${S.best[id] ? `　最佳：${S.best[id]}` : ''}</span></div></button>`;
  }).join('');
  $('#pPlay').hidden = false;
}
$('#gameList').addEventListener('click', (e) => {
  const x = e.target.closest('[data-x]');
  if (x) { $('#pPlay').hidden = true; if (x.dataset.x === 'talk') openTalk(); else openQuiz(); return; }
  const b = e.target.closest('[data-g]'); if (!b || b.disabled) return;
  $('#pPlay').hidden = true;
  const id = b.dataset.g;
  $('#game').hidden = false;
  MiniGames.start(id, $('#game'), { stage: stage(), season: seasonIdx(), swimSkill: S.swimSkill, diveSkill: S.diveSkill || 0, diveSeen: S.diveSeen || [] }, (res) => {
    $('#game').hidden = true;
    if (!res) return;
    const sc = res.score;
    S.best[id] = Math.max(S.best[id] || 0, sc); S.plays++;
    add('happy', 10); add('food', -5); add('clean', -6); S.energy = clamp((S.energy ?? 90) - 10); add('love', 3 + Math.min(10, sc / 2));
    let r = '';
    if (id === 'catch') { add('smart', 2 + sc / 3); r = `聰明 +${Math.round(2 + sc / 3)}`; }
    if (id === 'vine') { add('brave', 3 + sc * 2); add('smart', 1); r = `勇氣 +${3 + sc * 2}`; }
    if (id === 'hide') { add('smart', 2 + sc); add('happy', 4); r = `聰明 +${2 + sc}`; }
    if (id === 'snow') { add('smart', 2 + sc); add('brave', 2); r = `聰明 +${2 + sc}`; }
    if (id === 'dive') { S.diveSkill = (S.diveSkill || 0) + 1; const lv = S.diveSkill > 4 ? 2 : S.diveSkill > 2 ? 1 : 0; S.diveSeen = [...new Set([...(S.diveSeen || []), lv])]; add('brave', 4 + sc); r = `勇氣 +${4 + sc}　跳水 ${S.diveSkill} 次${S.diveSkill === 2 ? '　下次挑戰中跳台！' : S.diveSkill === 4 ? '　下次挑戰高跳台！' : ''}`; }
    if (id === 'onsen') { add('clean', 6 + 15); add('happy', 4 + Math.min(10, sc / 2)); if (S.sick) S.sickRisk = 0; else S.sickRisk = Math.max(0, (S.sickRisk || 0) - 1); r = `乾淨 +15　身體暖呼呼${S.sick ? '，感冒舒服多了' : ''}`; }
    if (id === 'swim') { S.swimSkill++; add('brave', 4); add('smart', 2); const ap = res.apples || 0; if (ap) add('food', ap * 4); r = `勇氣 +4　游泳技巧 Lv.${S.swimSkill}${ap ? `　飽足 +${ap * 4}` : ''}`; }
    showBanner({ title: res.text, text: `快樂 +10　${r}`, expr: 'laugh', pose: 'up', btn: '好開心！' });
    Audio2.sfx('level'); changed();
  });
});
$('#gQuit').onclick = () => { MiniGames.stop(); $('#game').hidden = true; };

// ---------------- 每日小禮物 ----------------
const GIFTS = ['櫻花瓣', '漂亮的小石頭', '松果', '紅楓葉', '雪花結晶', '小貝殼', '四葉草', '彩色羽毛'];
let giftTaps = 0;
$('#gift').onclick = (e) => {
  Audio2.unlock();
  giftTaps++;
  $('#gift').style.transform = `rotate(${giftTaps % 2 ? 12 : -12}deg)`;
  Audio2.sfx('gift');
  if (giftTaps < 3) { say('拆開看看！再點一下～'); return; }
  giftTaps = 0; $('#gift').classList.remove('on'); $('#gift').style.transform = '';
  S.lastGift = todayStr();
  const g = GIFTS[Math.floor(Math.random() * GIFTS.length)];
  S.gifts[g] = (S.gifts[g] || 0) + 1;
  add('love', 5); add('happy', 5);
  Audio2.sfx('sparkle'); hearts(4);
  showBanner({ title: '今日小禮物', text: `猴丸子撿到了「${g}」要送給你！\n關愛 +5`, expr: 'love', pose: 'reach', btn: '謝謝猴丸子' });
  changed();
};
function checkGift() { $('#gift').classList.toggle('on', S.lastGift !== todayStr() && S.seen.includes('birth')); }

// ---------------- 朋友、相簿、設定 ----------------
const FRIEND_DESC = {
  isshin: ['一心', '大一歲的小姐姐，從小一起長大，會保護你、安慰你。', '關愛 10'],
  daishi: ['大石', '同齡的男孩，愛冒險、講義氣。', '第 2 季後・關愛 80'],
  momo: ['小桃', '愛吃愛笑的開心果。', '第 4 季後・關愛 200'],
  kuri: ['阿栗', '比猴丸子小一歲的小小猴，膽小愛哭，要猴丸子當哥哥照顧他。', '第 6 季後・關愛 350'],
  yama: ['山爺爺', '猴山最老的智者，會教大家很多事。', '第 9 季後・關愛 550'],
};
// 玩家可以邀請最多 2 位朋友白天來陪牠（一心固定在）；沒邀請時朋友隨機來玩
function invited() { return (S.invite || []).filter((f) => f !== 'isshin' && (S.friends.includes(f) || (f === 'toge' && S.reconciled))).slice(0, 2); }
function invBtn(id) {
  if (id === 'isshin') return `<div class="invtag">一直陪在身邊</div>`;
  const on = invited().includes(id);
  return `<button class="invbtn ${on ? 'on' : ''}" data-inv="${id}">${on ? '✓ 在陪牠玩（點一下請他回家）' : '邀請來陪牠'}</button>`;
}
$('#friendCards').addEventListener('click', (e) => {
  const b = e.target.closest('[data-inv]'); if (!b) return;
  const id = b.dataset.inv; let L = invited();
  if (L.includes(id)) L = L.filter((x) => x !== id);
  else { if (L.length >= 2) { toast('最多邀請 2 位朋友，先請一位回家吧'); return; } L.push(id); }
  S.invite = L; Audio2.sfx('click'); renderFriends(); openFriends(); changed();
  if (L.includes(id)) toast(isNight() ? `${CHARS[id].name}帶著枕頭來陪牠過夜囉！` : `${CHARS[id].name}來陪牠玩囉！`);
});
function openFriends() {
  const st = stage();
  let h = Object.entries(FRIEND_DESC).map(([id, [n, d, need]]) => {
    const has = S.friends.includes(id);
    return `<div class="card ${has ? '' : 'lock'}"><div class="pic">${charHTML({ id, stage: friendStage(id), expr: 'happy' })}</div><h3>${has ? n : '？？？'}</h3><p>${has ? d : '解鎖條件：' + need}</p>${has ? invBtn(id) : ''}</div>`;
  }).join('');
  if (S.seen.includes('bully')) {
    h += ['boss', 'toge', 'ban', 'mao'].map((id) => `<div class="card"><div class="pic">${charHTML({ id, stage: id === 'boss' ? undefined : st, expr: S.reconciled ? 'happy' : 'idle' })}</div><h3>${CHARS[id].name}</h3><p>${S.reconciled ? '已經和好的黑爪家族' : '黑爪家族，常常欺負落單的小猴'}</p>${S.reconciled && id === 'toge' ? invBtn(id) : ''}</div>`).join('');
  }
  if (loveOpen()) h = `<button class="btn" id="btnLove" style="grid-column:1/-1">和一心相處（好感度 ${Math.round(S.heart || 0)}）</button>` + h;
  $('#friendCards').innerHTML = h.split('猴丸子').join(esc(petName()));   // 介紹文字裡的「猴丸子」換成玩家取的名字
  if ($('#btnLove')) $('#btnLove').onclick = () => { $('#pFriends').hidden = true; if (!S.loveMet) { S.loveMet = true; renderFriends(); } openLove(); };
  const BL = ['還只會害怕', '會小聲說「不要」', '會保護朋友', '會勇敢說不'];
  $('#friendSub').textContent = nameText(`已經交到 ${S.friends.length} 位朋友。朋友越多，越不容易被欺負。可以邀請 2 位朋友來陪牠，白天晚上都在（沒邀請時大家白天輪流來）。` + (S.bullyCount ? `面對黑爪家族：${BL[S.bullyBest || 0]}。` : ''));
  $('#pFriends').hidden = false;
}
let albumAll = false;   // 開發者「試看所有劇情」：不解鎖、不記錄
function openAlbum(all) {
  albumAll = !!all;
  $('#albumList').innerHTML = STORY_LIST.map((id) => {
    const ok = albumAll || S.seen.includes(id);
    return `<button data-s="${id}" ${ok ? '' : 'disabled'}><span>${ok ? esc(nameText(STORY_TITLE[id])) : '？？？（還沒解鎖）'}</span><span>${ok ? '重看 ▸' : ''}</span></button>`;
  }).join('');
  const gs = Object.entries(S.gifts).map(([g, n]) => `${g} ×${n}`).join('、');
  $('#giftList').textContent = gs || nameText('還沒有。每天打開遊戲，猴丸子都會準備一份小禮物。');
  $('#pAlbum').hidden = false;
}
$('#albumList').addEventListener('click', (e) => {
  const b = e.target.closest('[data-s]'); if (!b || b.disabled) return;
  $('#pAlbum').hidden = true;
  playStory(b.dataset.s, true, false, null, albumAll);
});
function openSet() {
  musicUI(); $('#sSfx').checked = S.set.sfx; $('#sSpeed').value = String(S.set.speed || 1);
  $('#devInfo').textContent = `目前：出生後 ${seasonsF().toFixed(2)} 季（${STAGE_NAME[stage()]}），聰明 ${Math.round(S.smart)}，關愛 ${Math.round(S.love)}`;
  $('#devBox').hidden = localStorage.getItem('hmz-dev') !== '1';   // 開發者選項預設藏起來
  $('#devPassRow').hidden = true; devPassCode().then((c) => { $('#devPassRow').hidden = !!c; });   // 還沒設密碼時顯示「設定密碼」
  $('#pSet').hidden = false;
}
// 連點「設定」標題 7 下：開啟／關閉開發者選項（只記在這台裝置）
// 密碼：網站上有 devpass.txt（裡面是密碼的 SHA-256 代碼）時要輸入密碼才能打開；
// 沒有這個檔時，連點 7 下可以設定密碼並下載 devpass.txt，放進網站資料夾上傳後就生效。
let devTaps = 0, devTapT = 0;
async function devHash(pw) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('hmz-dev:' + pw));
  return [...new Uint8Array(buf)].map((x) => x.toString(16).padStart(2, '0')).join('');
}
async function devPassCode() {
  try {
    const r = await fetch('devpass.txt?t=' + Date.now(), { cache: 'no-store' });
    const t = r.ok ? (await r.text()).trim() : '';
    const code = /^[0-9a-f]{64}$/.test(t) ? t : '';
    localStorage.setItem('hmz-devpass', code);
    return code;
  } catch (e) { return localStorage.getItem('hmz-devpass') || ''; }   // 離線時用上次看到的
}
function devSet(on) {
  localStorage.setItem('hmz-dev', on ? '1' : '0');
  $('#devBox').hidden = !on;
  toast(on ? '開發者選項已開啟' : '開發者選項已關閉');
}
async function devSetupPass() {
  const p1 = prompt('設定開發者密碼（英文或數字，至少 4 個字）');
  if (p1 == null) return;
  if (p1.length < 4) return toast('密碼太短了');
  const p2 = prompt('再輸入一次密碼確認');
  if (p2 !== p1) return toast('兩次輸入的密碼不一樣');
  const h = await devHash(p1);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([h + '\n'], { type: 'text/plain' }));
  a.download = 'devpass.txt'; document.body.appendChild(a); a.click(); a.remove();
  devSet(true);
  alert('已下載 devpass.txt（在「下載」資料夾）。\n把它放進網站資料夾（和 index.html 同一層），用 GitHub Desktop 上傳後，密碼就會生效。');
}
$('#btnDevPass').onclick = () => devSetupPass();
$('#setTitle').addEventListener('click', async () => {
  devTaps = Date.now() - devTapT < 800 ? devTaps + 1 : 1; devTapT = Date.now();
  if (devTaps < 7) return;
  devTaps = 0;
  if (localStorage.getItem('hmz-dev') === '1') return devSet(false);   // 關閉不用密碼
  const code = await devPassCode();
  if (code) {
    const pw = prompt('請輸入開發者密碼');
    if (pw == null) return;
    if (await devHash(pw) === code) devSet(true); else toast('密碼不對');
    return;
  }
  // 還沒有設定密碼
  if (!confirm('還沒有設定開發者密碼。\n要現在設定嗎？\n（按「取消」只在這台裝置打開，不設密碼）')) return devSet(true);
  devSetupPass();
});
$('#sMusic').onchange = (e) => { setMusicOn(e.target.checked); };
$('#sVol').oninput = (e) => { setVol(Number(e.target.value)); };
// 右上角喇叭：點一下打開音量小窗（靜音＋音量拉桿）
// 喇叭的音量同時管音樂和音效；靜音會把兩個都關掉（設定裡還能分別關音樂或音效）
function musicUI() {
  const v = S.set.vol ?? 70, on = !S.set.mute && v > 0;
  $('#btnMute').classList.toggle('muted', !on);
  $('#volMute').textContent = S.set.mute ? '取消靜音' : '靜音';
  $('#volRange').value = v; $('#sVol').value = v; $('#sMusic').checked = S.set.music;
  $('#volNum').textContent = S.set.mute ? '關' : v;
}
function setMusicOn(on) { S.set.music = on; Audio2.unlock(); Audio2.setMusic(on); if (on) { Audio2.reset(); Audio2.music(seasonIdx()); } musicUI(); save(); }
function setMute(on) { S.set.mute = on; Audio2.unlock(); Audio2.setMute(on); if (!on) { Audio2.reset(); Audio2.music(seasonIdx()); Audio2.sfx('pop'); } musicUI(); save(); }
function setVol(v) { S.set.vol = v; Audio2.setVolume(v / 100); if (v > 0 && S.set.mute) setMute(false); musicUI(); saveSoon(); }
$('#btnMute').onclick = (e) => { e.stopPropagation(); Audio2.unlock(); $('#volPop').hidden = !$('#volPop').hidden; musicUI(); };
$('#volMute').onclick = () => setMute(!S.set.mute);
$('#volRange').oninput = (e) => setVol(Number(e.target.value));
document.addEventListener('pointerdown', (e) => { if (!$('#volPop').hidden && !e.target.closest('#volPop,#btnMute')) $('#volPop').hidden = true; }, true);
$('#sSfx').onchange = (e) => { S.set.sfx = e.target.checked; Audio2.setSfx(S.set.sfx); if (S.set.sfx) Audio2.sfx('pop'); save(); };
// 試聽音效（設定 → 開發者選項）：名稱就是 assets/sfx/<名稱>.mp3 的檔名
const SFX_LABEL = { click: '按鈕', pop: '戳一下', crunch: '咬蘋果', apple: '吃蘋果好開心', eat: '嚼嚼', yum: '好吃', yuck: '討厭青菜', gulp: '咕嘟喝奶', burp: '打嗝', bubble: '泡泡', scrub: '搓泡泡', shower: '沖水', splash: '水花', giggle: '咯咯笑', coo: '撒嬌', whimper: '害怕嗚嗚', sneeze: '打噴嚏', yawn: '打哈欠', puff: '生氣鼓臉', thunder: '打雷', caw: '烏鴉', rain: '雨聲', heart: '愛心', sparkle: '閃亮', level: '完成', grow: '長大了', friend: '交到新朋友', gift: '拆禮物', whoosh: '咻', fireworks: '煙火', bells: '婚禮鐘聲', cheer: '歡呼', lullaby: '搖籃曲', tick: '旁白', no: '不要（吃藥）', talk_isshin: '一心說話', talk_daishi: '大石說話', talk_yama: '山爺爺說話' };
$('#sfxPick').innerHTML = Object.entries(SFX_LABEL).map(([k, v]) => `<option value="${k}">${v}（${k}）</option>`).join('');
let sfxDemoT = 0;
$('#sfxPlay').onclick = () => {
  const k = $('#sfxPick').value; Audio2.unlock();
  if (k === 'rain') { Audio2.rain(true, 'demo'); clearTimeout(sfxDemoT); sfxDemoT = setTimeout(() => Audio2.rain(false, 'demo'), 4000); }
  else if (k.startsWith('talk_')) Audio2.talk(k.slice(5)); else Audio2.sfx(k);
};
$('#sSpeed').onchange = (e) => { S.set.speed = Number(e.target.value); save(); };
const dev = (id, fn) => { $(id).onclick = () => { fn(); renderAll(); save(); openSet(); toast('完成'); }; };
dev('#devSeason', () => { S.ageMs = (Math.floor(seasonsF()) + 1) * WEEK + 1000; });
dev('#devFill', () => { S.s = { food: 100, clean: 100, happy: 100, brave: 100 }; S.sick = false; S.sickRisk = 0; });
dev('#devLove', () => { S.love += 200; });
dev('#devDrop', () => { S.s = { food: 18, clean: 15, happy: 20, brave: 15 }; });
dev('#devSick', () => { S.sick = true; S.medicated = false; });
dev('#devBully', () => { forceBully = true; S.lastBully = 0; });
dev('#devRain', () => { weather('rain'); });
dev('#devThunder', () => { scareThunder(); });
dev('#devAway', () => { S.last -= 8 * HOUR; S.awaySim = true; });
let resetArm = 0;
$('#btnReset').onclick = () => {
  if (Date.now() - resetArm > 3000) { resetArm = Date.now(); $('#btnReset').textContent = '確定要重來嗎？再按一次'; return; }
  S = fresh(); save(); location.reload();
};

$('#dFeed').onclick = () => { hint(null); Audio2.sfx('click'); openFeed(); };
$('#dBath').onclick = () => { hint(null); Audio2.sfx('click'); openBath(); };
$('#dPlay').onclick = () => { hint(null); Audio2.sfx('click'); openPlay(); };
$('#dSleep').onclick = () => { hint(null); Audio2.sfx('click'); sleepBtn(); };
$('#dFriends').onclick = () => { Audio2.sfx('click'); openFriends(); };
$('#dAlbum').onclick = () => { Audio2.sfx('click'); openAlbum(); };
$('#devStories').onclick = () => { Audio2.sfx('click'); $('#pSet').hidden = true; openAlbum(true); };
$('#btnSet').onclick = () => { Audio2.sfx('click'); openSet(); };
$('#friendsLayer').addEventListener('click', (e) => {
  const f = e.target.closest('[data-f]'); if (!f) return;
  const id = f.dataset.f, lines = FRIEND_TALK[id] || ['嘰！'];
  if (careClick(id)) return;
  if (id === 'isshin' && loveOpen()) { Audio2.sfx('heart'); if (!S.loveMet) { S.loveMet = true; renderFriends(); } openLove(); return; }
  const el = f.querySelector('.pin'); el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop');
  if (!scared && !(id === 'kuri' && kuriNeed)) friendFace0(id, ['laugh', 'happy'], 2500);
  toast(`${CHARS[id].name}：「${lines[Math.floor(Math.random() * lines.length)]}」`);
  Audio2.sfx('pop'); add('happy', 1); changed();
});

// ---------------- 取名 ----------------
let nameFirst = false;
function openName(first) {
  nameFirst = first;
  $('#nameIn').value = S.name || '';
  $('#nameIn').placeholder = '猴丸子';
  $('#pName .close').hidden = first;
  $('#ownerSetRow').hidden = first; $('#ownerSet').value = S.owner || '';   // 設定裡也能改牠怎麼叫你
  $('#pName').hidden = false;
  setTimeout(() => $('#nameIn').focus(), 50);
}
$('#nameForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const v = $('#nameIn').value.replace(/\s+/g, ' ').trim().slice(0, 8);
  S.name = v || '猴丸子';
  if (!nameFirst) { const o = $('#ownerSet').value.replace(/\s+/g, '').slice(0, 6); if (o) S.owner = o; }
  $('#pName').hidden = true;
  renderHud(); save(); Audio2.sfx('sparkle'); hearts(4);
  if (nameFirst) { say(`我叫${S.name}！（試著摸摸牠的頭、搔搔肚子吧）`, 4500); expr('love', 2000, 'up'); }
  else toast(S.owner ? `現在牠叫做「${S.name}」，叫你「${S.owner}」` : `現在牠叫做「${S.name}」了`);
});
$('#btnRename').onclick = () => { $('#pSet').hidden = true; openName(false); };

// ---------------- 幼猴：教說話 ----------------
// 用瀏覽器內建語音讓牠開口（音調調高、放慢，像小寶寶）
const Voice = {
  pick() {
    const vs = window.speechSynthesis ? speechSynthesis.getVoices() : [];
    return vs.find((v) => /zh[-_]TW/i.test(v.lang)) || vs.find((v) => /zh[-_](HK|Hant)/i.test(v.lang)) || vs.find((v) => /^zh/i.test(v.lang)) || null;
  },
  say(text, baby = true, then) {
    if (!window.speechSynthesis || !S.set.sfx || S.set.mute) { then && then(); return; }
    const u = new SpeechSynthesisUtterance(text.replace(/[（(].*?[）)]/g, '').replace(/…+/g, '，'));
    const v = this.pick(); if (v) u.voice = v;
    u.lang = v ? v.lang : 'zh-TW';
    u.pitch = baby ? 2 : 1.1; u.rate = baby ? 0.75 : 0.9; u.volume = 1;
    u.onend = () => then && then();
    speechSynthesis.speak(u);
  },
  stop() { window.speechSynthesis && speechSynthesis.cancel(); },
};
window.Voice = Voice;
if (window.speechSynthesis) speechSynthesis.getVoices();
const WORDS = ['蘋果', '抱抱', '花花', '一心'];
function openTalk() {
  const n = S.words || 0, fast = (S.set.speed || 1) > 1;
  const wait = !fast && S.lastTalk && Date.now() - S.lastTalk < 2 * HOUR;
  const last = n >= WORDS.length;
  const word = last ? (S.owner || '？？') : WORDS[n];
  talkStep = 0;
  $('#talkSub').textContent = nameText(`猴丸子已經學會 ${n} 個詞。學會 ${WORDS.length} 個詞以後，就能教牠叫你了。`);
  $('#talkPic').innerHTML = charHTML({ id: 'hmz', stage: stage(), expr: 'surprise' });
  $('#talkWord').textContent = last && !S.owner ? '叫你' : word;
  $('#talkSay').textContent = wait ? '（剛學完，讓牠休息一下，等一下再來）' : '咿？';
  $('#ownerRow').hidden = !(last && !S.owner);
  $('#btnTalk').hidden = last && !S.owner;
  $('#btnTalk').textContent = `說「${word}」給牠聽`;
  $('#btnTalk').disabled = wait;
  $('#pTalk').hidden = false;
}
let talkStep = 0;
$('#ownerRow').addEventListener('click', (e) => {
  const b = e.target.closest('[data-owner]'); if (!b) return;
  S.owner = b.dataset.owner; S.lastTalk = 0; save(); Audio2.sfx('click'); openTalk();
});
// 玩家自己決定稱呼（例如阿嬤、哥哥）
$('#btnOwnerIn').onclick = () => {
  const v = $('#ownerIn').value.replace(/\s+/g, '').slice(0, 6);
  if (!v) { $('#ownerIn').focus(); return; }
  S.owner = v; S.lastTalk = 0; save(); Audio2.sfx('click'); openTalk();
};
$('#btnTalk').onclick = () => {
  const n = S.words || 0, last = n >= WORDS.length;
  if (last && !S.owner) return;
  const word = last ? S.owner : WORDS[n];
  talkStep++;
  const a = word[0];
  const lines = [`${a}……？`, `${a}、${a}……${word.length > 1 ? word[1] + '……' : ''}`, `${word}！`];
  const line = lines[Math.min(talkStep, 3) - 1];
  $('#talkSay').textContent = line;
  // 你先說一次，牠再跟著學
  Voice.stop(); Voice.say(word, false, () => setTimeout(() => Voice.say(line, true), 250));
  $('#talkPic').innerHTML = charHTML({ id: 'hmz', stage: stage(), expr: talkStep >= 3 ? 'laugh' : talkStep === 2 ? 'idle' : 'surprise', pose: talkStep >= 3 ? 'up' : 'idle' });
  Audio2.sfx(talkStep >= 3 ? 'sparkle' : 'pop');
  if (talkStep >= 3) {
    S.lastTalk = Date.now(); add('smart', 4); add('love', 3);
    $('#btnTalk').disabled = true;
    if (last) { setTimeout(() => { $('#pTalk').hidden = true; S.words = n + 1; playStory('firstword', false, false, () => { add('love', 20); }); }, 900); }
    else { S.words = n + 1; $('#talkSub').textContent = nameText(`學會「${word}」了！猴丸子已經學會 ${n + 1} 個詞。`); }
    changed();
  }
};

// ---------------- 小猴：猴山學校 ----------------
const QUIZ = [
  ['日本獼猴是全世界住得最北的非人類靈長類，牠們最北住在哪裡？', ['青森縣下北半島', '北海道知床', '九州阿蘇山', '沖繩本島'], '下北半島冬天常在零下，牠們靠厚毛過冬，所以又被叫做「雪猴」。'],
  ['長野縣地獄谷野猿公苑最有名的是什麼景象？', ['猴子冬天泡溫泉', '猴子在海邊捕魚', '猴子住在山洞裡', '猴子用石頭敲堅果'], '那裡的猴子會在下雪天泡進溫泉取暖，是全世界少見的畫面。'],
  ['宮崎縣幸島的猴子，因為哪個行為讓學者開始研究「動物文化」？', ['用海水洗番薯', '冬天泡溫泉', '用石頭打開貝殼', '用樹葉蓋小屋'], '1953 年一隻年輕母猴開始洗番薯，之後同伴和下一代也學會了。'],
  ['猴群冬天擠成一團互相取暖，日文把這叫做什麼？', ['猿團子', '猿飯糰', '猿麻糬', '猿壽司'], '「猿団子（さるだんご）」：一顆一顆擠在一起，就像糰子一樣。'],
  ['日本獼猴的尾巴大約有多長？', ['約 10 公分，很短', '和身體差不多長', '比身體還長', '完全沒有尾巴'], '日本獼猴尾巴很短，是牠們和其他獼猴最好認的差別之一。'],
  ['日本獼猴冬天找不到果實時，主要靠吃什麼撐過去？', ['樹皮和冬芽', '只吃魚', '冬眠什麼都不吃', '只吃雪'], '猴子不會冬眠，冬天會啃樹皮、冬芽，日子過得很辛苦。'],
  ['猴子之間互相「理毛」，最主要的作用是什麼？', ['維繫感情、安撫情緒', '把蝨子當主食', '比賽誰力氣大', '宣示地盤'], '理毛是猴子的社交時間，就像人和好朋友聊天一樣。'],
  ['下列哪一種動物「不是」靈長類？', ['樹懶', '狐猴', '眼鏡猴', '狒狒'], '樹懶屬於異關節總目，和食蟻獸是親戚，不是猴子的親戚。'],
  ['黑猩猩、大猩猩被稱為「猿」而不是「猴」，外觀上最明顯的差別是？', ['沒有尾巴', '會爬樹', '有手指', '會吃水果'], '猿類沒有尾巴，猴類大多有尾巴。'],
  ['柿子的澀味主要來自哪一種成分？', ['單寧', '檸檬酸', '咖啡因', '乳酸'], '可溶性單寧會讓舌頭發麻，變成不溶性之後就不澀了。'],
  ['澀柿子常見的「去澀」方法是什麼？', ['用酒精或二氧化碳處理', '放進冰箱冷藏', '加糖一起煮', '曬太陽十分鐘'], '酒精或二氧化碳能讓單寧變成不溶性；做成柿餅慢慢風乾也可以。'],
  ['楓葉秋天轉紅，主要是葉子裡生成了哪一種色素？', ['花青素', '葉綠素', '黑色素', '血紅素'], '葉綠素分解後，黃色的類胡蘿蔔素露出來，紅色則是新生成的花青素。'],
  ['蘋果、櫻桃、桃子、草莓，都屬於哪一科植物？', ['薔薇科', '葫蘆科', '芸香科', '茄科'], '這些好吃的水果都是玫瑰的遠親喔。'],
  ['蘋果切開後慢慢變成褐色，主要原因是？', ['酵素讓多酚氧化', '細菌開始繁殖', '糖分融化了', '水分蒸發了'], '泡一下淡鹽水或檸檬水，就能延緩變色。'],
  ['栗子外面那層刺刺的外殼，在植物學上叫什麼？', ['殼斗', '豆莢', '花萼', '種皮'], '殼斗是殼斗科植物的特徵，橡實的「小帽子」也是殼斗。'],
  ['溫泉蛋的蛋白比蛋黃還軟，原因是？', ['蛋黃凝固的溫度比蛋白低', '蛋白比較少', '煮得比較久', '溫泉水有鹽分'], '約 65～70°C 時蛋黃先凝固，蛋白要更高溫才會完全變硬。'],
  ['溫泉常聞到的「硫磺味」，其實主要是哪種氣體的味道？', ['硫化氫', '二氧化碳', '氧氣', '氮氣'], '純硫磺幾乎沒有味道，像臭蛋的是硫化氫。'],
  ['雪花的基本形狀通常是幾角形？', ['六角形', '五角形', '四角形', '八角形'], '水分子結冰時排成六角形的結構，所以雪花大多是六個角。'],
  ['為什麼在雪地裡容易「雪盲」？', ['雪會反射大部分陽光', '雪會自己發光', '雪地離太陽比較近', '下雪時紫外線特別少'], '新雪能反射大部分的紫外線，眼睛會受傷，所以滑雪要戴護目鏡。'],
  ['看到閃電後 6 秒才聽到雷聲，雷大約離你多遠？', ['約 2 公里', '約 200 公尺', '約 20 公里', '就在頭頂上'], '聲音每秒約走 340 公尺，6 秒大約 2 公里。'],
  ['打雷的時候，哪裡最危險？', ['空地上孤立的大樹下', '車子裡', '鋼筋水泥建築裡', '遠離高處的室內'], '下雨可以躲樹下，但打雷時要離開孤立的大樹，雷容易打在高處。'],
  ['地球會有四季變化，主要是因為？', ['地軸傾斜', '地球離太陽忽遠忽近', '月亮的引力', '雲的多寡'], '北半球夏天其實是地球離太陽比較遠的時候喔。'],
  ['北半球白天最長的是哪一個節氣？', ['夏至', '春分', '秋分', '冬至'], '夏至大約在 6 月 21 日前後。'],
  ['二十四節氣的「立春」，大約在國曆幾月？', ['2 月初', '1 月初', '3 月底', '4 月初'], '立春約在 2 月 4 日前後，是二十四節氣的第一個。'],
  ['日本的「櫻前線」（櫻花開花的預測線）通常怎麼移動？', ['由南往北', '由北往南', '由東往西', '全國同一天開'], '從九州一路往北，大約 5 月才到北海道。'],
  ['月亮從滿月到下一次滿月，大約幾天？', ['約 29.5 天', '約 7 天', '約 15 天', '約 40 天'], '這叫一個「朔望月」，農曆的一個月就是這樣來的。'],
  ['烏鴉被認為非常聰明，下列哪一項是真的？', ['能記住人的臉好幾年', '會說完整的句子', '完全不會使用工具', '夜視能力比貓頭鷹好'], '研究發現烏鴉會記得對牠們不友善的人，還會告訴同伴。'],
  ['蜜蜂跳「搖擺舞」是為了什麼？', ['告訴同伴花蜜的方向和距離', '求偶', '暖身', '趕走敵人'], '搖擺的角度代表方向，搖擺的時間代表距離。'],
  ['成語「朝三暮四」原本的故事，主角是誰？', ['養猴人和猴子', '農夫和牛', '漁夫和魚', '獵人和狐狸'], '出自《莊子》：早上三顆晚上四顆猴子生氣，改成早上四顆晚上三顆就開心了。'],
  ['孫悟空在《西遊記》裡是在哪裡出生的？', ['花果山', '五指山', '火焰山', '峨嵋山'], '花果山水簾洞是牠的家，五指山是牠被壓了五百年的地方。'],
  ['十二生肖裡，猴排在第幾位？', ['第九', '第七', '第五', '第十一'], '子鼠、丑牛、寅虎、卯兔、辰龍、巳蛇、午馬、未羊、申猴。'],
  ['日光東照宮有名的「三猿」雕刻，分別代表什麼？', ['不看、不聽、不說', '不吃、不睡、不玩', '春、夏、秋', '過去、現在、未來'], '「見ざる、聞かざる、言わざる」，日文「ざる」和「猿」同音。'],
  ['樹上的柿子每天數量變成前一天的兩倍，第 10 天長滿整棵樹。第幾天剛好長滿一半？', ['第 9 天', '第 5 天', '第 8 天', '第 7 天'], '既然每天翻倍，前一天就是一半。'],
  ['3 隻猴子 3 分鐘吃完 3 根香蕉。照這個速度，9 隻猴子 9 分鐘可以吃幾根？', ['27 根', '9 根', '3 根', '81 根'], '一隻猴子 3 分鐘吃 1 根，9 分鐘吃 3 根，9 隻就是 27 根。'],
  ['一個竹籃和一顆柿子共 110 元，竹籃比柿子貴 100 元。柿子多少錢？', ['5 元', '10 元', '1 元', '50 元'], '柿子 5 元、竹籃 105 元，加起來 110 元。'],
  ['猴丸子往南走 1 公里、往東走 1 公里、再往北走 1 公里，竟然回到原點，還看到一隻熊。熊是什麼顏色？', ['白色', '棕色', '黑色', '灰色'], '只有從北極點出發才辦得到，所以是北極熊！'],
  ['朋友被欺負後不想說話，比較好的做法是？', ['先陪著他，等他願意再聽他說', '一直追問發生什麼事', '叫他忘了就好', '幫他去打回來'], '陪伴本身就是很大的力量。'],
  ['MATH', [], ''], ['MATH', [], ''],
];
let quiz = null;
function openQuiz() {
  const pool = QUIZ.slice().sort(() => Math.random() - 0.5).slice(0, 5);
  quiz = { qs: pool, i: 0, right: 0 };
  $('#quizPic').innerHTML = charHTML({ id: 'yama', expr: 'teach' });
  showQ();
  $('#pQuiz').hidden = false;
}
function showQ() {
  const [q, opts, note] = quiz.qs[quiz.i];
  let text = q, options = opts, art = '';
  quiz.note = note || '';
  if (q === 'MATH') {
    const a = 4 + Math.floor(Math.random() * 6), b = 3 + Math.floor(Math.random() * 5), c = 2 + Math.floor(Math.random() * 6);
    text = `山爺爺把柿子分給 ${a} 隻小猴，每隻 ${b} 顆，最後還剩 ${c} 顆。原本一共有幾顆柿子？`;
    const ans = a * b + c;
    options = [ans, a * b - c, a * (b + c), (a + 1) * b + c].map(String);
    quiz.note = `${a} × ${b} ＋ ${c} ＝ ${ans}。`;
  }
  quiz.ans = options[0];
  $('#quizSub').textContent = nameText(`山爺爺的問題 ${quiz.i + 1} / 5，幫猴丸子一起回答吧！`);
  $('#quizQ').textContent = nameText(text); $('#quizArt').innerHTML = art;
  $('#quizOpts').innerHTML = options.slice().sort(() => Math.random() - 0.5).map((o) => `<button data-a="${esc(o)}"><span>${esc(o)}</span><span>▸</span></button>`).join('');
}
function nextQ() {
  quiz.lock = false; quiz.i++;
  if (quiz.i < 5) return showQ();
  $('#pQuiz').hidden = true;
  add('smart', 3 * quiz.right + 2); add('happy', 6); S.plays++;
  S.best.school = Math.max(S.best.school || 0, quiz.right);
  showBanner({ title: `答對了 ${quiz.right} 題！`, text: `山爺爺：「${quiz.right >= 4 ? '了不起，連我都要佩服了。' : '學到新東西了呢。'}」\n聰明 +${3 * quiz.right + 2}`, expr: 'laugh', pose: 'up', btn: '明天再來上課' });
  changed();
}
$('#quizOpts').addEventListener('click', (e) => {
  if (e.target.closest('[data-next]')) return nextQ();
  const b = e.target.closest('[data-a]'); if (!b || !quiz || quiz.lock) return;
  const ok = b.dataset.a === quiz.ans;
  quiz.lock = true;
  if (ok) quiz.right++;
  Audio2.sfx(ok ? 'sparkle' : 'no');
  $('#quizQ').innerHTML = `${ok ? '答對了！呵呵，真聰明。' : `差一點點！答案是「${esc(quiz.ans)}」。`}${quiz.note ? `<div style="font-size:15px;font-weight:500;margin-top:8px;line-height:1.5;color:#6b4a36">山爺爺：${esc(nameText(quiz.note))}</div>` : ''}`;
  $('#quizOpts').querySelectorAll('[data-a]').forEach((x) => { x.disabled = true; if (x.dataset.a === quiz.ans) { x.style.cssText = 'background:#c9efb0;color:#2d6a1f;font-weight:800;opacity:1;border-color:#7ccf6a'; } else if (x === b) x.style.cssText = 'background:#ffd6d6;color:#b03a3a;opacity:1'; else x.style.opacity = '.5'; });
  $('#quizOpts').insertAdjacentHTML('beforeend', `<button data-next="1" style="background:#ff8a5b;color:#fff;justify-content:center"><span>${quiz.i < 4 ? '下一題' : '下課囉'}</span></button>`);
});

// ---------------- 少年猴：照顧阿栗；成猴：照顧寶寶 ----------------
let kuriNeed = null, babyNeed = null;
const KURI_NEEDS = {
  '肚子餓了': ['阿栗肚子餓了在哭！點阿栗，讓猴丸子分他吃的', '來，蘋果分你一半～慢慢吃喔。'],
  '跌倒了': ['阿栗跌倒了在哭！點阿栗，讓猴丸子去扶他', '不痛不痛，哥哥幫你呼呼～'],
  '怕烏鴉': ['阿栗被烏鴉嚇哭了！點阿栗，讓猴丸子保護他', '別怕，哥哥站在你前面！烏鴉飛走囉。'],
  '想找人玩': ['阿栗一個人好寂寞……點阿栗，陪他玩', '來，哥哥教你盪鞦韆！抓緊喔～'],
  '睏了': ['阿栗揉眼睛想睡覺了，點阿栗哄他睡', '睡吧睡吧，哥哥唱歌給你聽……'],
};
function careEvent() {
  const st = stage();
  if ((st === 'child' || st === 'teen') && S.friends.includes('kuri') && !kuriNeed) {
    const ks = Object.keys(KURI_NEEDS);
    kuriNeed = ks[Math.floor(Math.random() * ks.length)];
    renderFriends(); toast(KURI_NEEDS[kuriNeed][0]); return true;
  }
  if (S.baby && !babyNeed) {
    babyNeed = ['餓了', '想睡覺', '想要抱抱'][Math.floor(Math.random() * 3)];
    renderFriends(); toast(`寶寶哭了，好像${babyNeed}……點寶寶，教猴丸子當爸爸`); return true;
  }
  return false;
}
function careClick(id) {
  if (id === 'kuri' && kuriNeed) {
    const n = kuriNeed; kuriNeed = null; document.querySelectorAll('.toast').forEach((t) => t.remove()); add('brave', 4); add('love', 4); add('smart', 1); add('happy', 4);
    S.kuriCare = (S.kuriCare || 0) + 1;
    say(KURI_NEEDS[n][1], 3200); expr('love', 2000, 'hug'); hearts(4);
    if (n === '睏了') Audio2.sfx('lullaby');
    if (S.kuriCare === 1 || S.kuriCare % 5 === 0) setTimeout(() => toast(`阿栗：「最喜歡猴丸子哥哥了！」（已經照顧阿栗 ${S.kuriCare} 次）`), 1800);
    renderFriends(); changed(); return true;
  }
  if (id === 'baby' && babyNeed) {
    const n = babyNeed; babyNeed = null; document.querySelectorAll('.toast').forEach((t) => t.remove()); add('love', 5); add('happy', 6);
    if (n === '餓了') say('寶寶乖，爸爸餵你喝奶奶～', 3000);
    else if (n === '想睡覺') { say('爸爸唱歌給你聽……睡吧睡吧～', 3000); Audio2.sfx('lullaby'); }
    else say('爸爸抱抱！高高～', 3000);
    expr('love', 2200, 'hug'); hearts(5); renderFriends(); changed(); return true;
  }
  return false;
}

// ---------------- 成猴：和一心談戀愛 ----------------
const LOVE_GIFTS = [
  { k: 'flower', name: '野花', pts: 8, line: '好香……你還記得我最喜歡花。', icon: () => `<svg viewBox="0 0 100 100"><path d="M50 90 V55" stroke="#4caf46" stroke-width="6"/>${flowerSVG(50, 40, 26, '#ff9ec2', '#ffd84d')}</svg>` },
  { k: 'apple', name: '蘋果', pts: 10, line: '這是你最愛的蘋果耶……你要給我？（臉紅）', icon: () => foodSVG('apple') },
  { k: 'kaki', name: '柿子', pts: 5, line: '謝謝！甜甜的，跟你一樣。', icon: () => foodSVG('kaki') },
  { k: 'carrot', name: '紅蘿蔔', pts: 1, line: '……你是不是自己不想吃，才拿來給我的？哼～', icon: () => foodSVG('carrot') },
];
const DATE_NEED = [0, 25, 50, 75];
const loveOpen = () => stage() === 'adult' && S.friends.includes('isshin') && !S.married;
function loveDay() {
  const t = todayStr();
  if (!S.loveDay || S.loveDay.d !== t) S.loveDay = { d: t, gifts: 0, dates: 0 };
  return S.loveDay;
}
function openLove(line) {
  const h = Math.round(S.heart || 0), day = loveDay(), fast = (S.set.speed || 1) > 1;
  $('#loveFill').style.width = h + '%';
  $('#loveSub').textContent = nameText(`一心的好感度 ${h} / 100。好感度滿了，猴丸子就能向一心求婚。`);
  $('#lovePic').innerHTML = charHTML({ id: 'isshin', stage: isshinStage(), expr: S.jealous ? 'puff' : h >= 50 ? 'shy' : 'happy' });
  $('#loveSay').textContent = nameText(line || (S.jealous ? '一心：「哼……小桃送你的桃子好吃嗎？」' : h >= 75 ? '一心：「跟你在一起的時候，時間過得好快喔。」' : h >= 40 ? '一心：「今天……要一起去哪裡嗎？」' : '一心：「弟弟，今天也要乖乖的喔！」'));
  const giftsLeft = fast ? 99 : 3 - day.gifts;
  $('#giftRow').innerHTML = LOVE_GIFTS.map((g, i) => `<button class="food" data-lg="${i}" ${giftsLeft > 0 ? '' : 'disabled style="opacity:.4"'}>${g.icon()}${g.name}</button>`).join('') + `<p class="note" style="width:100%">${giftsLeft > 0 ? `今天還能送 ${Math.min(giftsLeft, 3)} 次` : '今天送夠了，明天再送吧'}</p>`;
  const dateOk = fast || day.dates < 1;
  $('#dateList').innerHTML = DATE_NEED.map((need, i) => {
    const ok = h >= need, seen = S.seen.includes('date' + i);
    return `<button data-date="${i}" ${ok && dateOk ? '' : 'disabled'}><span>${ok ? STORY_TITLE['date' + i] : `？？？（好感度 ${need} 解鎖）`}</span><span>${ok ? (dateOk ? (seen ? '再約一次 ▸' : '去約會 ▸') : '明天再約') : ''}</span></button>`;
  }).join('');
  $('#pLove').hidden = false;
}
function addHeart(n) {
  const before = S.heart || 0;
  S.heart = Math.min(100, before + n);
  if (before < 100 && S.heart >= 100) toast('一心的好感度滿了！');
  changed();
}
$('#giftRow').addEventListener('click', (e) => {
  const b = e.target.closest('[data-lg]'); if (!b || b.disabled) return;
  const g = LOVE_GIFTS[Number(b.dataset.lg)];
  loveDay().gifts++;
  let pts = g.pts, line = g.line;
  if (S.jealous && g.k !== 'carrot') { pts *= 2; S.jealous = false; line = '……好啦，原諒你。可是下次只能收我的禮物喔！'; }
  addHeart(pts); add('love', 2); Audio2.sfx(g.k === 'carrot' ? 'no' : 'heart');
  openLove('一心：「' + line + '」');
  if (g.k !== 'carrot') { const r = $('#lovePic').getBoundingClientRect(); for (let i = 0; i < 4; i++) setTimeout(() => floatAt(r.left + r.width / 2 + (Math.random() - 0.5) * 60, r.top + 20, HEART), i * 120); }
});
$('#dateList').addEventListener('click', (e) => {
  const b = e.target.closest('[data-date]'); if (!b || b.disabled) return;
  const i = Number(b.dataset.date), first = !S.seen.includes('date' + i);
  loveDay().dates++;
  $('#pLove').hidden = true;
  playStory('date' + i, false, false, () => { addHeart(first ? 14 : 6); add('happy', 10); add('love', 5); openLove(); });
});

// ---------------- 橫幅 ----------------
let bannerQ = [], bannerOn = false;
function showBanner(b) { bannerQ.push(b); if (!bannerOn) nextBanner(); }
function nextBanner() {
  const b = bannerQ.shift();
  if (!b) { bannerOn = false; $('#banner').hidden = true; return; }
  bannerOn = true;
  const el = $('#banner');
  $('.pic', el).innerHTML = charHTML({ id: b.id || 'hmz', stage: b.stage || stage(), expr: b.expr || 'happy', pose: b.pose || 'idle', extra: seasonIdx() === 3 ? ['scarf'] : [] });
  $('h2', el).textContent = nameText(b.title);
  $('p', el).textContent = nameText(b.text || '');
  $('p', el).style.whiteSpace = 'pre-line';
  $('.bbtns', el).innerHTML = `<button class="btn">${b.btn || '好'}</button>`;
  $('.bbtns button', el).onclick = () => { Audio2.sfx('click'); b.then && b.then(); nextBanner(); };
  el.hidden = false;
}

// ---------------- 劇情觸發 ----------------
let storyOn = false, forceBully = false;
function braveLv() {
  // 勇氣值決定能做到哪一步，但每次被欺負最多只進步一階：慢慢學會
  const byStat = S.s.brave >= 70 ? 3 : S.s.brave >= 55 ? 2 : S.s.brave >= 40 ? 1 : 0;
  return Math.min(byStat, S.bullyBest || 0, 3);
}
let lastCtx = null;
// 相簿重看時，用當時的年紀（舊存檔沒記錄時，用該劇情通常發生的季數）
const STORY_AT = { birth: 0, isshin: 0, firstword: 1, daishi: 1, momo: 3, isshin2: 4.5, kuri: 5, explore: 6, yama: 8, sports: 11.5, toge: 13, date0: 17, date1: 17, date2: 17, date3: 17, propose: 18, wedding: 18, babyborn: 22, finale: 25 };
function storyCtx(brave, at, preview) {
  const f = at == null ? seasonsF() : at;
  const friends = at == null ? S.friends.slice() : (preview ? FRIEND_RULES.map((r) => r[0]) : S.friends).filter((id) => { const r = FRIEND_RULES.find((x) => x[0] === id); return !r || r[1] <= f; });
  lastCtx = { owner: S.owner || '你', friends, stage: stageAt(f), isshinStage: stageAt(f + 4), kuriStage: stageAt(Math.max(0, f - 4)), season: at == null ? seasonIdx() : Math.floor(f) % 4, brave, braveLv: braveLv(), reconciled: at == null ? !!S.reconciled : f >= 13 && (preview || !!S.reconciled), kids: at == null ? !!S.baby : f >= 22 && (preview || !!S.baby) };
  return lastCtx;
}
function playStory(id, replay, brave, after, preview) {
  storyOn = true; closeModes();
  S.seenAt = S.seenAt || {};
  const sf = seasonsF();
  let at = null;
  if (preview) at = STORY_AT[id] != null ? STORY_AT[id] : sf;
  else if (replay) at = S.seenAt[id] != null ? S.seenAt[id] : STORY_AT[id] != null ? Math.min(STORY_AT[id], sf) : null;
  StoryPlayer.open(id, storyCtx(brave, at, preview), () => {
    storyOn = false;
    if (preview) { Audio2.music(seasonIdx()); renderAll(); return; }
    if (!replay && S.seenAt[id] == null) S.seenAt[id] = Math.round(sf * 100) / 100;
    if (!S.seen.includes(id)) S.seen.push(id);
    after && after();
    Audio2.music(seasonIdx());
    renderAll(); save();
  });
}
const FRIEND_RULES = [['isshin', 0, 10], ['daishi', 1, 80], ['momo', 3, 200], ['kuri', 5, 350], ['yama', 8, 550]];
function checkEvents() {
  if (storyOn || bannerOn || !$('#game').hidden || !started || mode !== 'idle' || pd || drag || [...document.querySelectorAll('.panel')].some((x) => !x.hidden)) return;
  const sf = seasonsF();
  if (!S.seen.includes('birth')) return playStory('birth', false, false, () => openName(true));
  // 季節與成長
  const si = Math.floor(sf);
  if (si > S.lastSeason) {
    S.lastSeason = si;
    const sea = SEASONS[si % 4];
    const tips = ['櫻花開了，嫩芽和草莓都好好吃！', '夏天到了，去水邊學游泳、吃西瓜吧！', '楓葉紅了，柿子和栗子成熟了！', '下雪了，冬天肚子餓得比較快，記得多陪牠泡溫泉。'];
    Audio2.music(si % 4); lastBg = ''; renderAll();
    showBanner({ title: `第${Math.floor(si / 4) + 1}年・${sea.name}來了`, text: tips[si % 4], expr: 'happy', pose: 'up', btn: '好！' });
    return;
  }
  const st = stage();
  if (st !== S.lastStage) {
    S.lastStage = st; Audio2.sfx('grow'); renderAll();
    showBanner({ title: `猴丸子長大了！`, text: `變成${STAGE_NAME[st]}了。謝謝你一路的照顧。`, expr: 'love', pose: 'up', btn: '好棒！' });
    return;
  }
  // 可以和一心談戀愛了：跳出提醒一次（之後一心頭上會冒愛心，直到第一次點她）
  if (loveOpen() && !S.loveTold) {
    S.loveTold = true; Audio2.sfx('heart'); renderAll();
    showBanner({ id: 'isshin', stage: isshinStage(), expr: 'shy', title: '心動的季節來了 ♥', text: '猴丸子和一心都長大了。\n每次看到一心，猴丸子的心就噗通噗通跳……\n\n點畫面上的一心，或到「朋友」裡選「和一心相處」，就能送她禮物、約她出去。好感度到 100，就能向她求婚喔！', btn: '去找一心'  });
    changed(); return;
  }
  // 季節節慶：每一季過了四成左右，和朋友一起過節
  const sIdx = Math.floor(sf);
  S.festDone = S.festDone || [];
  if (sf - sIdx >= 0.4 && !S.festDone.includes(sIdx) && S.friends.length) {
    S.festDone.push(sIdx);
    return playStory('fest' + (sIdx % 4), false, false, () => { add('happy', 15); add('love', 8); add('smart', 2); toast('節慶回憶已收進相簿'); });
  }
  if (!S.seen.includes('firstword') && sf >= 3.5) {
    if (!S.owner) { S.words = WORDS.length; S.lastTalk = 0; toast('牠好像想叫你了！選一個稱呼吧'); return openTalk(); }
    S.words = WORDS.length + 1; return playStory('firstword', false, false, () => add('love', 20));
  }
  if (!S.seen.includes('explore') && sf >= 6 && S.friends.includes('daishi')) return playStory('explore', false, false, () => { add('brave', 10); add('smart', 3); });
  if (!S.seen.includes('isshin2') && sf >= 4.5 && S.friends.includes('isshin')) return playStory('isshin2', false, false, () => { add('brave', 8); add('happy', 10); add('love', 5); });
  if (!S.seen.includes('sports') && sf >= 11.5 && S.friends.includes('daishi')) return playStory('sports', false, false, () => { add('brave', 8); add('happy', 10); });
  for (const [id, minS, love] of FRIEND_RULES) {
    if (!S.friends.includes(id)) {
      if (sf >= minS && S.love >= love) return playStory(id, false, false, () => { S.friends.push(id); Audio2.sfx('friend'); add('happy', 15); add('brave', 8); toast(`交到新朋友：${CHARS[id].name}！`); renderFriends(); });
      break;
    }
  }
  // 欺負事件
  const unhappy = S.s.happy < 30 || S.s.brave < 25;
  const firstBully = !S.seen.includes('bully') && sf >= 1.5;
  const againBully = S.seen.includes('bully') && !S.reconciled && Date.now() - S.lastBully > 36 * HOUR / (S.set.speed || 1) && ((unhappy && S.friends.length < 4) || sf - (S.lastBullyAge || 0) >= 0.7);
  if (forceBully || firstBully || againBully) {
    forceBully = false; S.lastBully = Date.now(); S.lastBullyAge = sf;
    return playStory('bully', false, false, () => {
      const lv = lastCtx && lastCtx.result != null ? lastCtx.result : 0;
      S.bullyCount = (S.bullyCount || 0) + 1;
      S.bullyBest = Math.max(S.bullyBest || 0, lv);
      if (lv >= 3) { add('brave', 6); add('smart', 3); add('love', 3); }
      else if (lv === 2) { add('brave', 5); add('love', 3); }
      else if (lv === 1) { add('brave', 3); add('happy', -3); }
      else { add('happy', S.friends.length ? -5 : -15); add('brave', -2); scared = true; }
      if (scared) say('嗚……好可怕……（長按陪著牠）', 4000);
      else toast(['', '猴丸子學會說「不要」了', '猴丸子學會保護朋友了', '猴丸子學會勇敢說不了'][lv]);
    });
  }
  if (!S.reconciled && sf >= 13 && S.s.brave >= 60 && S.friends.length >= 5 && (S.bullyBest || 0) >= 2) return playStory('toge', false, false, () => { S.reconciled = true; add('brave', 15); add('love', 20); toast('黑爪家族成為朋友了！'); });
  if (!S.married && sf >= 18 && (S.heart || 0) >= 100) return playStory('propose', false, false, () => { S.married = true; add('love', 30); });
  if (S.married && !S.seen.includes('wedding')) return playStory('wedding', false, false, () => { add('love', 20); add('happy', 20); toast('婚禮回憶已收進相簿'); });
  if (S.married && !S.baby && sf >= 22) return playStory('babyborn', false, false, () => { S.baby = true; add('love', 30); });
  if (S.baby && !S.seen.includes('finale') && sf >= 25) return playStory('finale', false, false, () => { add('love', 50); });
}
$('#story').addEventListener('pointerdown', () => StoryPlayer.holdDown());
['pointerup', 'pointercancel', 'pointerleave'].forEach((t) => $('#story').addEventListener(t, () => StoryPlayer.holdUp()));
$('#story').addEventListener('click', (e) => {
  if (e.target.closest('.st-skip')) { StoryPlayer.close(); return; }
  StoryPlayer.next();
});

// ---------------- 撒嬌與小事件 ----------------
let lastIdleEvent = Date.now();
// ---------------- 個性：怕烏鴉打雷、好奇天氣、愛玩遊樂設施 ----------------
const NAIVE = ['為什麼天空是藍色的呀？', '那朵雲看起來好像棉花糖，好想咬一口！', '螞蟻搬東西好厲害喔～', '我的影子一直跟著我耶！', '你看你看，我會轉圈圈！', '石頭底下會不會住著小精靈？'];
function isshinComfort() {
  if (!S.friends.includes('isshin') || Math.random() < 0.3) return;
  setTimeout(() => {
    if (!scared) return;
    // 一心不在畫面上時，先跑過來再安慰牠
    const here = !!$('#friendsLayer [data-f="isshin"]');
    if (!here) { isshinVisit = Date.now() + 20000; renderFriends(); setTimeout(() => renderFriends(), 20500); }
    setTimeout(() => {
      const el = $('#friendsLayer [data-f="isshin"] .pin'); if (el) { el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop'); }
      toast('一心：「不怕不怕，姐姐在這裡！」');
      add('brave', 3); add('love', 1); changed();
    }, here ? 0 : 1300);
  }, 2500);
}
function scareThunder() {
  if (S.sleeping) return thunderWake();
  stopActing();
  scared = true; Audio2.sfx('thunder'); setTimeout(() => Audio2.sfx('whimper'), 1300);
  const f = document.createElement('div'); f.className = 'flashfx'; scene.appendChild(f); setTimeout(() => f.remove(), 900);
  say('轟隆隆……打雷了！好可怕！（長按陪牠）', 3500); renderPet(); isshinComfort();
  setTimeout(() => { if (scared) { scared = false; renderPet(); } }, 25000);
}
// 睡覺時打雷：被吵醒、害怕，長按抱牠就會再睡著
function thunderWake() {
  S.sleeping = false; S.thunderWoke = true; scared = true; Audio2.sfx('thunder'); setTimeout(() => Audio2.sfx('whimper'), 1300);
  const f = document.createElement('div'); f.className = 'flashfx'; scene.appendChild(f); setTimeout(() => f.remove(), 900);
  renderPet(); anim('hop'); say('轟隆隆！……嗚哇，被雷吵醒了……好可怕！（長按抱牠，哄牠再睡）', 4000); isshinComfort(); changed();
  setTimeout(() => { if (S.thunderWoke) { S.thunderWoke = false; scared = false; renderPet(); say('嗚……睡不著了……', 2500); changed(); } }, 25000);
}
function scareCrow() {
  const c = document.createElement('div'); c.className = 'crow';
  c.innerHTML = crowHTML() || `<svg viewBox="0 0 100 60"><path d="M10 30 Q30 5 50 28 Q70 5 90 30 Q70 22 55 34 L60 48 L50 42 L40 48 L45 34 Q30 22 10 30Z" fill="#1d1a22"/><circle cx="50" cy="30" r="9" fill="#1d1a22"/><path d="M57 29 l10 3 l-10 3Z" fill="#555"/><circle cx="53" cy="27" r="2" fill="#ff5a3c"/></svg>`;
  scene.appendChild(c); setTimeout(() => c.remove(), 5000);
  Audio2.sfx('caw');
  setTimeout(() => {
    scared = true; renderPet(); anim('hop'); Audio2.sfx('whimper');
    say('是烏鴉！黑黑的好可怕……不要過來！（長按陪牠）', 3500); isshinComfort();
    setTimeout(() => { if (scared) { scared = false; renderPet(); } }, 20000);
  }, 900);
}
let weatherT = 0;
// 下雨：猴丸子只顧著玩水，要玩家把牠拖到山洞躲雨
const rain = { on: false, until: 0, sheltered: false, wet: 0, lastLine: 0, dragging: false };
const BG_CAVE = { spring: [60, 485], summer: [60, 480], autumn: [60, 505], winter: [55, 445] };
function cavePoint() {
  const r = scene.getBoundingClientRect(), k = Math.max(r.width / 400, r.height / 700);
  const ox = (r.width - 400 * k) / 2, oy = r.height - 700 * k;
  // 有正式背景圖時，用那張圖裡大樹根部的位置（400×700 座標）
  const sk = SEASONS[seasonIdx()].key, img = probe(`bg_${sk}_${isNight() ? 'night' : 'day'}`) === 'ok' && BG_CAVE[sk];
  const [tx, ty] = img || [48, 585];
  return { x: Math.max(55, ox + tx * k), y: oy + ty * k, r }; // 左邊大樹下
}
function showShelter(on) {
  let m = $('#shelter');
  if (!on) { if (m) m.remove(); return; }
  if (!m) { m = document.createElement('div'); m.id = 'shelter'; m.innerHTML = '<span>拖到大樹下躲雨</span>'; scene.appendChild(m); }
  const c = cavePoint();
  m.style.left = c.x + 'px'; m.style.top = c.y + 'px';
}
function placePetAt(cx, cy, k) {
  const r = scene.getBoundingClientRect(), w = pet.getBoundingClientRect().width / (parseFloat(pet.dataset.k || 1));
  pet.style.transition = 'none';
  pet.style.left = (cx / r.width * 100) + '%';
  pet.style.bottom = ((r.height - cy) / r.height * 100) + '%';
  if (k) { pet.dataset.k = k; pet.style.width = `min(${62 * k}%, ${300 * k}px)`; }
}
function resetPetPos() { const w = pet.classList.contains('walking'); pet.classList.remove('flip', 'walking'); if (w) renderPet(true); pet.style.transition = 'left 1.2s, bottom 1.2s, width 1.2s'; pet.style.left = pet.style.bottom = pet.style.width = ''; delete pet.dataset.k; }
function startRain() {
  stopActing();
  Audio2.rain(true); Audio2.rainMuffle(false);
  rain.on = true; rain.until = Date.now() + 45000; rain.sheltered = false; rain.wet = 0; rain.lastLine = Date.now();
  showShelter(true);
  toast('下雨了！把牠拖到大樹下躲雨，不然會感冒喔');
}
function shelterNow() {
  rain.sheltered = true; showShelter(false); Audio2.rainMuffle(true);
  const c = cavePoint(), r = c.r;
  pet.style.transition = 'left .6s, bottom .6s, width .6s';
  pet.style.left = (c.x - r.left) / r.width * 100 + '%';
  pet.style.left = (c.x / r.width * 100) + '%';
  pet.style.bottom = ((r.height - c.y) / r.height * 100 - 2) + '%';
  pet.dataset.k = 0.5; pet.style.width = 'min(31%, 150px)';
  expr('happy', 2500); Audio2.sfx('sparkle'); hearts(3);
  say(S.sleeping ? '（呼……呼……被你抱到大樹下，睡得更香了）' : rain.wet > 10 ? '哈……哈啾！還好你帶我來大樹下躲雨～' : '大樹像一把大雨傘！謝謝你帶我來躲雨～', 3000);
  add('love', 3); changed();
}
function rainTick() {
  if (!rain.on) return;
  const now = Date.now();
  if (!rain.sheltered) {
    rain.wet++;
    add('clean', -0.3);
    if (now - rain.lastLine > 8000 && mode === 'idle' && !pd) {
      rain.lastLine = now;
      const L = ['下雨好好玩！我要踩水窪～', '啪嗒啪嗒！雨滴打在頭上好好笑！', '我要接雨滴喝！', '哈……哈啾！咦？我怎麼一直打噴嚏？', '全身都濕答答了，嘻嘻～'];
      if (S.sleeping) say(rain.wet > 20 ? '（哈啾……睡夢中淋濕了，縮成一團）' : '（雨滴在牠身上……牠還在睡，快把牠拖到大樹下）', 3000);
      else { say(rain.wet > 20 ? L[3] : L[Math.floor(Math.random() * 3)], 3000); Audio2.sfx(rain.wet > 20 ? 'sneeze' : 'giggle'); anim('hop'); expr(rain.wet > 20 ? 'sad' : 'laugh', 1500, rain.wet > 20 ? 'idle' : 'up'); }
    }
    showShelter(true);
  }
  if (now > rain.until) endRain();
}
function endRain() {
  rain.on = false; showShelter(false); Audio2.rain(false);
  const W = $('#weather'); W.innerHTML = ''; W.className = 'particles';
  if (rain.sheltered) {
    say('雨停了！謝謝你帶我躲雨，我們出去玩吧～', 3000); add('love', 2);
  } else if (rain.wet >= 30) {
    S.sick = true; S.medicated = false;
    say('哈啾！哈啾！好冷……我好像感冒了……', 3500); expr('sick', 2500); Audio2.sfx('sneeze'); toast('淋雨太久，感冒了！快餵藥、陪牠睡覺');
  } else if (rain.wet >= 12) {
    S.sickRisk += 2; add('clean', -10);
    say('哈啾！濕答答的有點冷……', 3000); Audio2.sfx('sneeze');
  }
  resetPetPos(); changed();
}
function weather(kind) {
  if (kind === 'rain') startRain();
  const W = $('#weather'); clearTimeout(weatherT);
  let h = '';
  const n = kind === 'rain' ? 50 : 30;
  for (let i = 0; i < n; i++) {
    const inner = kind === 'rain' ? `<svg viewBox="0 0 20 20"><line x1="10" y1="0" x2="8" y2="18" stroke="#5b8fd6" stroke-width="2.5"/></svg>` : kind === 'snow' ? `<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="5" fill="#fff"/></svg>` : kind === 'petal' ? `<svg viewBox="0 0 20 20"><ellipse cx="10" cy="10" rx="7" ry="4" fill="#ffc2d4"/></svg>` : `<svg viewBox="0 0 20 20"><ellipse cx="10" cy="10" rx="8" ry="4" fill="${i % 2 ? '#e8743b' : '#f2a93b'}"/></svg>`;
    h += `<i class="${kind === 'rain' ? 'fast' : ''}" style="left:${Math.random() * 100}%;animation-delay:${-Math.random() * 6}s;animation-duration:${kind === 'rain' ? 0.6 + Math.random() * 0.3 : 4 + Math.random() * 4}s">${inner}</i>`;
  }
  W.innerHTML = h; W.className = 'particles weather ' + kind;
  const L = { rain: ['哇！下雨了！水珠滴滴答答的～', '雨滴是從雲朵上溜滑梯下來的嗎？'], snow: ['哇！白白的，是下雪了！', '雪花冰冰涼涼的，可以吃嗎？'], petal: ['哇～花瓣在跳舞！', '我要接住最漂亮的那一片！'], leaf: ['葉子飄下來了！紅紅黃黃的好漂亮！', '我要接住那片楓葉送給你！'] }[kind];
  if (S.sleeping) say(kind === 'rain' ? '（下雨了！牠還在睡……快把牠拖到大樹下）' : '（外面好漂亮，牠還在睡呢）', 3000); else { expr('surprise', 1500); anim('hop'); say(L[0], 3000); }
  if (kind !== 'rain') setTimeout(() => { if (mode === 'idle' && !S.sleeping) { expr('happy', 3500, 'up'); anim('hop'); say(L[1], 3000); add('smart', 2); add('happy', 4); changed(); } }, 4000);
  if (kind !== 'rain') weatherT = setTimeout(() => { W.innerHTML = ''; W.className = 'particles'; }, 40000);
}
function weatherEvent() {
  const si = seasonIdx();
  const opts = si === 3 ? ['snow', 'snow'] : si === 0 ? ['petal', 'rain'] : si === 2 ? ['leaf', 'rain'] : ['rain'];
  weather(opts[Math.floor(Math.random() * opts.length)]);
}
// 在遊樂設施爬上爬下：位置依每季背景圖裡的設施（400×700 座標）
let tripping = false;
const PLAY = {
  spring: { slide: [[243, 405], [288, 368]], swing: [347, 397], climb: [[373, 402], [373, 378]] },
  summer: { slide: [[242, 467], [290, 425]], swing: [340, 457], climb: [[140, 423], [127, 402]] },
  autumn: { slide: [[243, 455], [290, 413]], swing: [350, 448], climb: [[173, 443], [167, 402]] },
  winter: { slide: [[300, 450], [340, 395]], swing: [293, 420], climb: [[153, 397], [143, 372]] },
};
function bgPt(x, y) {
  const r = scene.getBoundingClientRect(), k = Math.max(r.width / 400, r.height / 700);
  const ox = (r.width - 400 * k) / 2, oy = (r.height - 700 * k) / 2; // 背景圖 cover 置中
  return { left: (ox + x * k) / r.width * 100, bottom: (r.height - (oy + y * k)) / r.height * 100 };
}
function farK(y) { return Math.max(0.15, Math.min(0.26, 0.18 + (y - 420) * 0.0015)); } // 越遠越小
function movePet(x, y, ms, k, walking) {
  const p = bgPt(x, y), cur = pet.getBoundingClientRect(), rr = scene.getBoundingClientRect();
  pet.classList.toggle('flip', p.left / 100 * rr.width < cur.left + cur.width / 2 - rr.left - 4);
  pet.classList.toggle('walking', !!walking); renderPet(true);
  pet.style.transition = `left ${ms}ms ease-in-out, bottom ${ms}ms ease-in-out, width ${ms}ms ease-in-out`;
  pet.style.left = p.left + '%'; pet.style.bottom = p.bottom + '%';
  pet.dataset.k = k; pet.style.width = `min(${62 * k}%, ${300 * k}px)`;
}
function playTrip() {
  const bgOk = probe(`bg_${SEASONS[seasonIdx()].key}_${isNight() ? 'night' : 'day'}`) === 'ok';
  if (tripping || !bgOk) return;
  const P = PLAY[SEASONS[seasonIdx()].key]; if (!P) return;
  const kind = ['slide', 'slide', 'swing', 'climb'][Math.floor(Math.random() * 4)];
  if (kind === 'climb' && stage() === 'baby') return;
  stopActing(); tripping = true;
  const st = stage(), has = (e) => probe(`hmz_${st}_${e}`) === 'ok';
  const seq = [];
  if (kind === 'slide') {
    const [b, t] = P.slide;
    seq.push(() => { say('溜滑梯！我要去玩～', 2200); movePet(b[0], b[1], 2600, farK(b[1]), true); return 2700; });
    seq.push(() => { if (has('climb')) expr('climb', 1600); movePet(t[0] + 6, t[1], 1500, farK(t[1]), false); pin.classList.add('climbing'); return 1600; });
    seq.push(() => { pin.classList.remove('climbing'); expr('laugh', 1500); say('好高喔！看我溜下去～', 1600); return 1300; });
    seq.push(() => { expr(has('jump') ? 'jump' : 'laugh', 900); movePet(b[0], b[1] - 4, 700, farK(b[1]), false); say('咻～～！', 1200); return 900; });
    seq.push(() => { expr('laugh', 1500); say('再玩一次！', 1500); return 1200; });
  } else if (kind === 'swing') {
    const w = P.swing;
    seq.push(() => { say('盪鞦韆！推我推我～', 2200); movePet(w[0], w[1] + 2, 2600, farK(w[1]), true); return 2700; });
    seq.push(() => { expr(has('sit') ? 'sit' : 'laugh', 3000); pin.classList.add('swingfx'); say('飛高高～', 1800); return 3000; });
    seq.push(() => { pin.classList.remove('swingfx'); expr('laugh', 1200); say('好好玩！', 1500); return 1200; });
  } else {
    const [b, t] = P.climb;
    seq.push(() => { say('我要爬到最上面！', 2200); movePet(b[0], b[1], 2600, farK(b[1]), true); return 2700; });
    seq.push(() => { if (has('climb')) expr('climb', 1900); pin.classList.add('climbing'); movePet(t[0], t[1], 1800, farK(t[1]), false); return 1900; });
    seq.push(() => { pin.classList.remove('climbing'); expr('laugh', 1800); say('嘿咻嘿咻……爬到最上面了！', 1800); return 1800; });
    seq.push(() => { movePet(b[0], b[1], 900, farK(b[1]), false); return 1000; });
  }
  // 走回前面的草地
  seq.push(() => { const p = randomGround(), rr = scene.getBoundingClientRect(); pet.classList.add('walking'); renderPet(true); pet.style.transition = 'left 2.6s ease-in-out, bottom 2.6s ease-in-out, width 2.6s ease-in-out'; pet.style.left = p[0] / rr.width * 100 + '%'; pet.style.bottom = (rr.height - p[1]) / rr.height * 100 + '%'; pet.style.width = ''; delete pet.dataset.k; pet.classList.toggle('flip', false); return 2700; });
  let i = 0;
  const next = () => {
    if (i >= seq.length || mode !== 'idle' || !tripping) { pet.classList.remove('walking'); pin.classList.remove('swingfx', 'climbing'); renderPet(true); tripping = false; add('happy', 5); changed(); return; }
    const ms = seq[i++](); setTimeout(next, ms);
  };
  next();
}
window.kuriStage = kuriStage;
window.__hmzTest = { rain, endRain, weather, scareCrow, scareThunder, playTrip, careEvent, careClick, openQuiz, playStory, calm: () => { scared = false; renderPet(); }, fface: (id, e, ms = 9000) => { fOver[id] = { e, until: Date.now() + ms }; friendFaces(); } };
function randomEvents() {
  if (S.clingy > 0 || tripping || rain.on) return;
  if (S.sleeping && mode === 'idle' && !storyOn && !bannerOn && !pd && S.thunderNight !== S.sleepUntil && !document.hidden && Math.random() < 0.003) { S.thunderNight = S.sleepUntil; thunderWake(); return; }   // 睡覺時偶爾打雷（每次睡覺最多一次）
  if (mode !== 'idle' || S.sleeping || storyOn || bannerOn || pd) return;
  if (Date.now() - lastIdleEvent < 25000) return;
  lastIdleEvent = Date.now();
  const r = Math.random();
  if (!wantHug && !scared && r < 0.2) { wantHug = true; renderPet(); Audio2.sfx('coo'); say(['抱抱～', '伸手要抱抱！', '過來嘛～'][Math.floor(Math.random() * 3)], 3000); setTimeout(() => { wantHug = false; renderPet(); }, 15000); }
  else if (!scared && r < 0.33) { (Math.random() < 0.5 ? scareCrow : scareThunder)(); }
  else if (r < 0.4 && loveOpen() && S.friends.includes('momo') && !S.jealous && (S.heart || 0) < 100) { S.jealous = true; renderFriends(); toast('小桃送了猴丸子一顆桃子……一心好像有點吃醋了'); say('咦？一心怎麼鼓著臉？（點一心，送她禮物哄哄她）', 3500); changed(); }
  else if (r < 0.5 && (stage() === 'child' || stage() === 'teen' || S.baby) && careEvent()) {}
  else if (r < 0.48) weatherEvent();
  else if (r < 0.7) playTrip();
  else if (S.s.food < 40) say(stage() === 'baby' ? '想喝奶奶……' : '肚子咕嚕咕嚕……想吃蘋果……');
  else if (S.s.clean < 40) say('身上癢癢的，想洗澡……');
  else { anim('hop'); say(NAIVE[Math.floor(Math.random() * NAIVE.length)], 3000); }
}

// 久沒來：飛撲抱住螢幕
// 黏人撒嬌：離開 8 小時以上回來後，要抱好幾次才會滿足
let lastCling = 0;
const CLING = ['抱抱～抱抱～', '我好想你喔……', '你不要再走那麼久了好不好？', '一直一直在等你耶……', '再抱一下嘛！', '陪我玩嘛～不要走～', '你看你看，我在這裡！'];
function clingTick() {
  if (!(S.clingy > 0) || mode !== 'idle' || S.sleeping || storyOn || bannerOn || pd || drag) { pet.classList.remove('clingy'); return; }
  pet.classList.add('clingy');
  if (!wantHug) { wantHug = true; renderPet(); }
  if (Date.now() - lastCling < 6500) return;
  lastCling = Date.now();
  const hungry = S.s.food < 60 && Math.random() < 0.5;
  say(hungry ? (stage() === 'baby' ? '肚子好餓……想喝奶奶～' : '肚子咕嚕咕嚕……好餓喔，餵我嘛～') : CLING[Math.floor(Math.random() * CLING.length)], 3500);
  anim('hop'); Audio2.sfx('coo');
}
function welcomeBack(awayMs) {
  if (awayMs < 3 * HOUR || !S.seen.includes('birth')) return;
  setTimeout(() => {
    anim('flyhug'); expr('love', 2500, 'hug'); Audio2.sfx('coo');
    const h = Math.round(awayMs / HOUR);
    if (awayMs >= 8 * HOUR && !S.sick) {
      S.clingy = 4; lastCling = Date.now(); save();
      say(`你終於回來了！我等了你 ${h} 個小時，好想你好想你！`, 3500);
      hearts(8); return;
    }
    say(S.sick ? '你終於回來了……我生病了……' : S.s.happy < 30 ? `你去哪裡了？我等了好久（${h} 小時）……` : '你回來了！好想你！', 3500);
    hearts(6);
  }, 600);
}

// ---------------- 主迴圈 ----------------
let started = false;
function tick() {
  const now = Date.now();
  const dt = now - S.last; S.last = now;
  if (S.awaySim) { S.awaySim = false; advance(dt); welcomeBack(dt); }
  else advance(dt);
  renderBg(); renderPet(); renderHud(); checkGift();
  checkEvents(); rainTick(); needTick(); randomEvents(); clingTick();
  if (now % 60000 < 1000) renderFriends();
}

function boot() {
  S = load();
  const away = Date.now() - S.last;
  advance(away); S.last = Date.now();
  if (S.set.vol == null) S.set.vol = 70;
  // 舊存檔：以前喇叭的「靜音」是把音樂關掉；現在喇叭靜音會同時關音樂和音效
  if (S.set.mute == null) { S.set.mute = S.set.music === false; S.set.music = true; }
  Audio2.setVolume(S.set.vol / 100); Audio2.setMusic(S.set.music); Audio2.setSfx(S.set.sfx); Audio2.setMute(S.set.mute); musicUI();
  // 先把目前階段的猴丸子和朋友的表情圖都載進來，講話換表情時才不會等
  ['idle', 'happy', 'laugh', 'surprise', 'sad', 'puff', 'love', 'eat', 'sleep', 'scared', 'reach', 'hug', 'dislike', 'sick', 'walk1', 'walk2', 'squat', 'jump', 'climb', 'lie', 'lie2', 'sit', 'back', 'prone', 'leap', 'heart'].forEach((e) => probe(`hmz_${stage()}_${e}`));
  S.friends.forEach((f) => { const st = friendStage(f); ['idle', 'happy', 'laugh', 'sad', 'surprise', 'puff'].forEach((e) => { probe(st ? `${f}_${st}_${e}` : `${f}_${e}`); }); });
  renderAll(); checkGift();
  const sp = $('#start');
  renderStart();
  if (S.seen.includes('birth')) $('p', sp).textContent = `${STAGE_NAME[stage()]}${petName()}在等你・點一下開始`;
  sp.onclick = () => {
    Audio2.unlock(); Audio2.music(seasonIdx());
    sp.remove(); started = true;
    welcomeBack(away);
    tick(); setInterval(tick, 1000);
    setTimeout(checkSound, 1200);
  };
  // 任何一次點擊都試著把聲音叫醒；叫不醒就顯示「開啟聲音」按鈕
  document.addEventListener('pointerdown', () => { if (started && Audio2.state !== 'running') Audio2.unlock(); }, true);
  function checkSound() {
    if (S.set.mute || !(S.set.music || S.set.sfx) || Audio2.state === 'running') { $('#soundFix') && $('#soundFix').remove(); return; }
    if ($('#soundFix')) return;
    const b = document.createElement('button'); b.id = 'soundFix'; b.className = 'btn'; b.textContent = '沒有聲音？點我開啟';
    b.style.cssText = 'position:absolute;z-index:6;left:50%;top:150px;transform:translateX(-50%);font-size:15px';
    b.onclick = () => { Audio2.unlock(); Audio2.reset(); Audio2.music(seasonIdx()); Audio2.sfx('sparkle'); setTimeout(checkSound, 600); };
    scene.appendChild(b);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { save(); cloudPush(); } });
  window.addEventListener('pagehide', () => save());
  setInterval(save, 15000);
  cloudInit(); desktopInit();
  window.hmzSave = save; // 給 js/pwa.js 匯出存檔用（離線快取與安裝也在 pwa.js）
}
boot();
}
