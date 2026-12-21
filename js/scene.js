// 猴丸子養成：四季猴山背景（有遠近層次與光影的版本，覆蓋 art.js 的 sceneSVG / tree）
'use strict';

const SCENE_PAL = [
  { sky: ['#8fd0ff', '#cfeaff', '#ffe6f0'], far1: '#cfe3cc', far2: '#a3d394', ground: ['#c2ea9c', '#7fc65f', '#5aa845'], rock: ['#d6bb98', '#a88a6c', '#7a5f48'], leaf: ['#ffe1ea', '#ffb6cd', '#ee87ac'], sun: '#fff6c8' },
  { sky: ['#2f9cf0', '#86cff9', '#e1f5ff'], far1: '#9fd0b0', far2: '#5daf72', ground: ['#9fe271', '#55b54a', '#3a8f36'], rock: ['#cbab88', '#9a7c5e', '#6c5340'], leaf: ['#9ae07f', '#55b852', '#2f8a3e'], sun: '#fffbe0' },
  { sky: ['#ff8c55', '#ffc488', '#ffeacb'], far1: '#ecbd8c', far2: '#cf7d45', ground: ['#ecd08a', '#c9974e', '#9c6c34'], rock: ['#d3a983', '#a37b5b', '#6f513c'], leaf: ['#ffc15a', '#f0742c', '#b83f1d'], sun: '#ffe2a8' },
  { sky: ['#93a9cb', '#c6d4ea', '#eef3fa'], far1: '#eaf0f7', far2: '#c7d4e6', ground: ['#ffffff', '#e8eef7', '#c9d6e8'], rock: ['#e6ebf2', '#b3bdcc', '#7d889b'], leaf: ['#ffffff', '#eef3fa', '#cdd9ea'], sun: '#ffffff' },
];

let sceneSeq = 0;
function sceneSVG(season, night) {
  const P = SCENE_PAL[season];
  const u = 'sc' + (sceneSeq++) + '_';
  const g = (id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${u}${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map((c, i) => `<stop offset="${i / (stops.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const rg = (id, a, b, cx = 0.35, cy = 0.3) => `<radialGradient id="${u}${id}" cx="${cx}" cy="${cy}" r="0.75"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;
  const F = (id) => `url(#${u}${id})`;
  let d = '<defs>';
  d += g('sky', P.sky) + g('far1', [shade(P.far1, 15), P.far1]) + g('far2', [shade(P.far2, 20), shade(P.far2, -15)]);
  d += g('ground', P.ground) + g('rock', [P.rock[0], P.rock[1], P.rock[2]], 1, 0.3) + g('wood', ['#b8834f', '#7d5230'], 1, 0);
  d += g('water', season === 3 ? ['#bfe6f0', '#7fc0d6'] : ['#8fd8ff', '#3a9ad6']);
  d += rg('leafA', P.leaf[0], P.leaf[1]) + rg('leafB', P.leaf[1], P.leaf[2]);
  d += rg('sunglow', P.sun, P.sun + '00', 0.5, 0.5);
  d += `<filter id="${u}blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>`;
  d += `<filter id="${u}soft"><feGaussianBlur stdDeviation="2"/></filter>`;
  d += '</defs>';
  let s = d;
  // 天空與太陽
  s += `<rect width="400" height="700" fill="${F('sky')}"/>`;
  if (!night) s += `<circle cx="${season === 2 ? 300 : 320}" cy="${season === 2 ? 210 : 95}" r="90" fill="${F('sunglow')}"/><circle cx="${season === 2 ? 300 : 320}" cy="${season === 2 ? 210 : 95}" r="32" fill="${P.sun}"/>`;
  // 雲（夏天是大積雨雲、冬天是厚雲層）
  if (season === 1) s += bigCloud(80, 190, 1.4, u) + bigCloud(300, 150, 1);
  else if (season === 3) s += `<path d="M0 60 Q60 20 120 50 Q180 10 250 45 Q320 15 400 50 V0 H0Z" fill="#dfe6f1" opacity=".9"/>` + puffCloud(260, 150, 0.8);
  else s += puffCloud(80, 120, 1) + puffCloud(260, 180, 0.7);
  // 遠山（帶空氣透視）
  s += `<path d="M-10 330 L60 230 L110 280 L180 190 L250 270 L320 210 L410 300 V420 H-10Z" fill="${F('far1')}"/>`;
  if (season === 3 || season === 0) s += `<path d="M160 216 L180 190 L202 220 L190 214 L180 224 L170 214Z M302 232 L320 210 L340 236 L328 230 L320 238Z" fill="#fff" opacity="${season === 3 ? 1 : 0.8}"/>`;
  s += `<path d="M-10 360 Q60 300 130 330 Q210 280 290 320 Q350 290 410 320 V460 H-10Z" fill="${F('far2')}"/>`;
  // 遠處樹林點綴
  for (let i = 0; i < 12; i++) { const x = 10 + i * 35, y = 335 + ((i * 37) % 20); s += `<circle cx="${x}" cy="${y}" r="${12 + (i % 3) * 3}" fill="${shade(P.leaf[2], 10)}" opacity=".55"/>`; }
  s += `<rect y="300" width="400" height="120" fill="${P.sky[2]}" opacity=".25"/>`; // 霧氣，增加遠近感
  // 猴山岩山（左亮右暗）
  s += `<ellipse cx="205" cy="540" rx="130" ry="18" fill="#000" opacity=".18" filter="url(#${u}blur)"/>`;
  s += `<path d="M80 540 Q85 430 130 390 Q160 340 205 330 Q260 330 290 380 Q330 430 332 540Z" fill="${F('rock')}"/>`;
  s += `<path d="M205 330 Q260 330 290 380 Q330 430 332 540 L260 540 Q275 440 230 370Z" fill="#000" opacity=".12"/>`;
  s += `<path d="M110 450 Q150 425 190 440 M215 395 Q245 378 275 398 M150 500 Q190 485 230 498" stroke="${shade(P.rock[0], 25)}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M112 456 Q150 432 190 446 M217 401 Q245 385 275 404" stroke="${P.rock[2]}" stroke-width="3" fill="none" opacity=".6"/>`;
  s += `<path d="M185 470 Q205 445 225 470 L225 500 L185 500Z" fill="${shade(P.rock[2], -30)}" opacity=".7"/>`; // 小洞穴
  if (season === 3) s += `<path d="M150 372 Q205 312 262 360 Q240 352 210 350 Q180 352 150 372Z M118 420 Q130 400 150 405 L140 420Z" fill="#fff"/>`;
  if (season === 0) for (const [x, y] of [[140, 430], [255, 420], [175, 505]]) s += flowerSVG(x, y, 5, '#fff', '#ffd84d');
  // 夏天：岩山上的瀑布
  if (season === 1) s += `<path d="M262 385 Q268 450 262 545 L284 545 Q290 450 282 385Z" fill="#bfe9ff" opacity=".9"/><path d="M268 395 V540 M276 395 V540" stroke="#fff" stroke-width="2" opacity=".8" stroke-dasharray="10 8"/>`;
  // 吊橋
  s += `<path d="M30 335 Q115 390 200 338" stroke="#6b4a2b" stroke-width="4" fill="none"/><path d="M30 320 Q115 372 200 323" stroke="#8a6238" stroke-width="2.5" fill="none"/>`;
  for (let i = 1; i < 9; i++) { const t = i / 9, x = 30 + t * 170, y = 335 + Math.sin(t * Math.PI) * 30; s += `<rect x="${x - 5}" y="${y - 3}" width="10" height="5" rx="1" fill="#a8743f"/><line x1="${x}" y1="${y - 15}" x2="${x}" y2="${y - 2}" stroke="#8a6238" stroke-width="1.5"/>`; }
  // 地面（上淺下深）
  s += `<path d="M-10 545 Q200 505 410 545 V710 H-10Z" fill="${F('ground')}"/>`;
  s += `<path d="M175 545 Q200 540 225 545 Q260 620 300 710 L100 710 Q140 620 175 545Z" fill="${season === 3 ? '#e4ebf5' : shade(P.ground[1], 35)}" opacity=".6"/>`; // 透視小路
  // 鞦韆
  s += `<ellipse cx="78" cy="580" rx="52" ry="8" fill="#000" opacity=".18" filter="url(#${u}soft)"/>`;
  s += `<g stroke-linecap="round"><line x1="32" y1="580" x2="55" y2="440" stroke="${F('wood')}" stroke-width="9"/><line x1="122" y1="580" x2="99" y2="440" stroke="${F('wood')}" stroke-width="9"/><line x1="45" y1="442" x2="110" y2="442" stroke="#8b5a2b" stroke-width="9"/></g>`;
  s += `<g class="swing"><line x1="66" y1="442" x2="66" y2="528" stroke="#6b4a2b" stroke-width="2.5"/><line x1="88" y1="442" x2="88" y2="528" stroke="#6b4a2b" stroke-width="2.5"/><rect x="58" y="526" width="38" height="8" rx="3" fill="#c8884a"/><rect x="58" y="532" width="38" height="3" fill="#8b5a2b"/></g>`;
  // 溜滑梯
  s += `<ellipse cx="300" cy="582" rx="62" ry="9" fill="#000" opacity=".18" filter="url(#${u}soft)"/>`;
  s += `<rect x="305" y="458" width="10" height="122" fill="${F('wood')}"/><rect x="348" y="458" width="10" height="122" fill="${F('wood')}"/><rect x="300" y="452" width="64" height="12" rx="4" fill="#c8884a"/>`;
  s += `<path d="M305 464 Q268 532 248 576 L268 580 Q290 534 320 468Z" fill="#ffb84d"/><path d="M305 464 Q268 532 248 576 L255 577 Q282 532 310 466Z" fill="#fff" opacity=".35"/>`;
  if (season === 3) s += `<rect x="300" y="447" width="64" height="7" rx="3" fill="#fff"/><path d="M42 436 H112 V442 H42Z" fill="#fff"/>`;
  // 季節專屬景物
  if (season === 0) { // 春：小溪與蝴蝶
    s += `<path d="M-10 625 Q60 600 110 620 Q150 640 120 670 Q100 690 140 710 L60 710 Q30 690 50 668 Q70 645 30 640 Q0 636 -10 640Z" fill="${F('water')}" opacity=".85"/><path d="M20 630 Q50 625 70 632 M70 660 Q90 655 105 662" stroke="#fff" stroke-width="2" opacity=".7" fill="none"/>`;
    s += butterfly(200, 470, '#ffd34d') + butterfly(340, 520, '#ffffff');
  }
  if (season === 1) { // 夏：瀑布下的水池與向日葵
    s += `<ellipse cx="275" cy="560" rx="60" ry="14" fill="${F('water')}"/><ellipse cx="275" cy="556" rx="40" ry="6" fill="#fff" opacity=".4"/>`;
    for (const [x, y, k] of [[30, 640, 1], [70, 655, 0.8], [365, 650, 0.9]]) s += sunflower(x, y, k);
  }
  if (season === 2) { // 秋：柿子樹旁的落葉堆
    for (let i = 0; i < 18; i++) { const x = 20 + (i * 53) % 380, y = 590 + (i * 29) % 100; s += `<ellipse cx="${x}" cy="${y}" rx="8" ry="4" fill="${P.leaf[i % 3]}" transform="rotate(${i * 37} ${x} ${y})"/>`; }
    s += `<ellipse cx="350" cy="660" rx="40" ry="14" fill="${P.leaf[2]}"/><ellipse cx="345" cy="652" rx="30" ry="10" fill="${P.leaf[1]}"/>`;
  }
  if (season === 3) { // 冬：溫泉與雪人
    s += `<ellipse cx="315" cy="650" rx="78" ry="22" fill="#7f8796"/><ellipse cx="315" cy="646" rx="66" ry="16" fill="${F('water')}"/><ellipse cx="300" cy="642" rx="35" ry="5" fill="#fff" opacity=".5"/>`;
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; s += `<ellipse cx="${315 + Math.cos(a) * 76}" cy="${650 + Math.sin(a) * 20}" rx="12" ry="7" fill="${i % 2 ? '#9aa3b2' : '#8a93a3'}"/><ellipse cx="${315 + Math.cos(a) * 76}" cy="${646 + Math.sin(a) * 20}" rx="10" ry="3" fill="#fff"/>`; }
    s += `<g class="steam" fill="#fff" opacity=".55"><circle cx="295" cy="615" r="12"/><circle cx="322" cy="600" r="15"/><circle cx="345" cy="618" r="10"/></g>`;
    s += `<ellipse cx="60" cy="676" rx="30" ry="6" fill="#000" opacity=".12"/><circle cx="60" cy="650" r="26" fill="#fff"/><circle cx="60" cy="612" r="18" fill="#fff"/><circle cx="54" cy="608" r="2.5" fill="#333"/><circle cx="66" cy="608" r="2.5" fill="#333"/><path d="M60 614 l10 3 l-10 2Z" fill="#ff8a1f"/><path d="M44 624 Q60 632 76 624" stroke="#d9453f" stroke-width="5" fill="none"/>`;
    s += `<ellipse cx="50" cy="660" rx="10" ry="6" fill="#dfe6f1"/>`;
  }
  // 兩旁的樹（前景，比較大，有亮暗面）
  s += tree(20, 640, null, season, night, u) + tree(385, 650, null, season, night, u);
  // 最前景的草叢（更深的顏色，拉出景深）
  const fg = season === 3 ? '#d5dfec' : shade(P.ground[2], -15);
  s += `<path d="M-10 710 Q10 670 40 690 Q60 660 90 692 Q105 680 120 710Z" fill="${fg}"/><path d="M290 710 Q310 678 335 695 Q360 668 385 690 Q400 680 410 690 V710Z" fill="${fg}"/>`;
  if (season === 0) for (let i = 0; i < 7; i++) s += flowerSVG(140 + i * 22, 690 - (i % 2) * 10, 5, i % 2 ? '#ffd1e0' : '#fff', '#ffd84d');
  // 夜晚：整體罩上夜色，再畫月亮星星
  if (night) {
    s += `<rect width="400" height="700" fill="#1b2160" opacity=".55" style="mix-blend-mode:multiply"/>`;
    s += `<rect width="400" height="700" fill="#2a2f6e" opacity=".25"/>`;
    for (let i = 0; i < 40; i++) { const x = (i * 97) % 400, y = (i * 53) % 280; s += `<circle cx="${x}" cy="${y}" r="${1 + (i % 3) * 0.6}" fill="#fff" opacity="${0.4 + (i % 5) * 0.12}"/>`; }
    s += `<circle cx="320" cy="90" r="60" fill="#fff6c9" opacity=".12"/><mask id="${u}moon"><rect width="400" height="700" fill="#fff"/><circle cx="332" cy="82" r="24" fill="#000"/></mask><circle cx="320" cy="90" r="26" fill="#fff6c9" mask="url(#${u}moon)"/>`;
    if (season === 3) s += `<g class="steam" fill="#fff" opacity=".35"><circle cx="295" cy="615" r="12"/><circle cx="322" cy="600" r="15"/></g>`;
  }
  return `<svg viewBox="0 0 400 700" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
}

function puffCloud(x, y, k) {
  return `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="0" cy="10" rx="48" ry="12" fill="#000" opacity=".05"/><g fill="#fff"><ellipse cx="0" cy="0" rx="42" ry="18"/><ellipse cx="-26" cy="5" rx="26" ry="14"/><ellipse cx="30" cy="6" rx="26" ry="13"/><ellipse cx="6" cy="-13" rx="25" ry="17"/></g><ellipse cx="0" cy="8" rx="38" ry="8" fill="#dfe9f5" opacity=".7"/></g>`;
}
function bigCloud(x, y, k) {
  return `<g transform="translate(${x} ${y}) scale(${k})"><g fill="#fff"><circle cx="0" cy="-30" r="34"/><circle cx="-32" cy="-5" r="28"/><circle cx="32" cy="-8" r="30"/><circle cx="-55" cy="15" r="20"/><circle cx="55" cy="15" r="22"/><rect x="-70" y="10" width="140" height="22" rx="11"/></g><rect x="-70" y="20" width="140" height="12" rx="6" fill="#d6e8f7"/></g>`;
}
function butterfly(x, y, c) {
  return `<g transform="translate(${x} ${y})"><ellipse cx="-5" cy="-3" rx="6" ry="4" fill="${c}" transform="rotate(-30 -5 -3)"/><ellipse cx="5" cy="-3" rx="6" ry="4" fill="${c}" transform="rotate(30 5 -3)"/><ellipse cx="-4" cy="3" rx="4" ry="3" fill="${c}"/><ellipse cx="4" cy="3" rx="4" ry="3" fill="${c}"/><rect x="-1" y="-6" width="2" height="12" rx="1" fill="#4a2f22"/></g>`;
}
function sunflower(x, y, k) {
  let s = `<g transform="translate(${x} ${y}) scale(${k})"><line x1="0" y1="0" x2="0" y2="50" stroke="#3d8b37" stroke-width="5"/><ellipse cx="9" cy="28" rx="10" ry="5" fill="#4caf46"/>`;
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; s += `<ellipse cx="${Math.cos(a) * 13}" cy="${Math.sin(a) * 13}" rx="7" ry="4" fill="#ffd23f" transform="rotate(${i * 30} ${Math.cos(a) * 13} ${Math.sin(a) * 13})"/>`; }
  return s + `<circle r="9" fill="#7a4a22"/><circle r="6" cx="-2" cy="-2" fill="#8f5a2c"/></g>`;
}

// 樹：樹幹有亮暗面，樹冠是有光澤的球狀
function tree(x, base, S, season, night, u) {
  const P = SCENE_PAL[season];
  const F = (id) => u ? `url(#${u}${id})` : null;
  let s = `<ellipse cx="${x}" cy="${base}" rx="55" ry="10" fill="#000" opacity=".2"/>`;
  s += `<path d="M${x - 14} ${base} L${x - 8} ${base - 180} L${x + 8} ${base - 180} L${x + 14} ${base}Z" fill="#7a5230"/><path d="M${x + 2} ${base} L${x + 2} ${base - 180} L${x + 8} ${base - 180} L${x + 14} ${base}Z" fill="#5a3b20"/>`;
  s += `<path d="M${x} ${base - 120} L${x - 42} ${base - 180} M${x} ${base - 145} L${x + 44} ${base - 198}" stroke="#7a5230" stroke-width="9" stroke-linecap="round"/>`;
  if (season === 3) {
    s += `<path d="M${x - 50} ${base - 184} q 12 -10 24 0 M${x + 32} ${base - 202} q 12 -10 24 0 M${x - 12} ${base - 182} q 12 -10 24 0" stroke="#fff" stroke-width="9" stroke-linecap="round"/>`;
    s += `<path d="M${x - 6} ${base - 180} L${x - 2} ${base - 230} M${x - 4} ${base - 205} L${x - 22} ${base - 228}" stroke="#7a5230" stroke-width="6" stroke-linecap="round"/><circle cx="${x - 2}" cy="${base - 232}" r="7" fill="#fff"/>`;
    return s;
  }
  const blobs = [[0, -205, 62], [-48, -172, 44], [48, -178, 46], [-22, -245, 40], [26, -240, 42]];
  // 暗部（後層）
  for (const [dx, dy, r] of blobs) s += `<circle cx="${x + dx + 4}" cy="${base + dy + 6}" r="${r}" fill="${P.leaf[2]}"/>`;
  // 亮部（前層，用放射漸層做出立體感）
  for (const [dx, dy, r] of blobs) s += `<circle cx="${x + dx}" cy="${base + dy}" r="${r * 0.92}" fill="${F ? F(dx < 0 ? 'leafA' : 'leafB') : P.leaf[1]}"/>`;
  if (season >= 1) {
    const fruit = season === 2 ? '#ff8a1f' : '#ffb3a1';
    for (const [dx, dy] of [[-30, -185], [20, -215], [38, -170], [-8, -248], [-50, -205]]) s += `<circle cx="${x + dx}" cy="${base + dy}" r="7" fill="${fruit}"/><circle cx="${x + dx - 2}" cy="${base + dy - 2}" r="2" fill="#fff" opacity=".6"/>`;
  }
  if (season === 0) for (const [dx, dy] of [[-20, -210], [30, -190], [5, -250], [-45, -170]]) s += flowerSVG(x + dx, base + dy, 5, '#fff', '#ffd84d');
  return s;
}
