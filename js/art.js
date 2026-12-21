// 猴丸子養成：暫代美術（程式繪製 SVG）
// 每張圖都有對應的檔名；把同名 PNG 放進 assets/ 就會自動取代暫代圖。
'use strict';

const STAGE_SHAPE = {
  baby:  { hr: 62, brx: 40, bry: 40, bcy: 56 },
  child: { hr: 55, brx: 46, bry: 52, bcy: 62 },
  teen:  { hr: 50, brx: 50, bry: 62, bcy: 68 },
  adult: { hr: 48, brx: 56, bry: 70, bcy: 72 },
};

// 角色設定（id 也是圖檔名的開頭）
const CHARS = {
  hmz:    { name: '猴丸子', fur: '#a8876b', acc: [] },
  isshin: { name: '一心',   fur: '#bf9b7d', acc: ['flower', 'lashes'] },
  daishi: { name: '大石',   fur: '#8d6f56', acc: ['bandage'] },
  momo:   { name: '小桃',   fur: '#b68e6d', acc: ['peachclip'] },
  kuri:   { name: '阿栗',   fur: '#ab8f77', acc: ['chestnut'], stage: 'baby' },
  yama:   { name: '山爺爺', fur: '#bdb4aa', acc: ['beard', 'cane'], stage: 'adult' },
  boss:   { name: '黑爪老大', fur: '#5d4a3b', acc: ['angry', 'darkpaw'], stage: 'adult' },
  toge:   { name: '刺頭',   fur: '#6d5747', acc: ['spiky', 'darkpaw'] },
  ban:    { name: '斑斑',   fur: '#8a7461', acc: ['spots'] },
  mao:    { name: '毛毛',   fur: '#9c8572', acc: ['fluffy'] },
  baby:   { name: '寶寶',   fur: '#b0907a', acc: ['bow'], stage: 'baby' },
};

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) + amt, g = ((n >> 8) & 255) + amt, b = (n & 255) + amt;
  r = Math.max(0, Math.min(255, r)); g = Math.max(0, Math.min(255, g)); b = Math.max(0, Math.min(255, b));
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

// 畫一隻獼猴。o = {id, stage, expr, pose, extra:[]}
function monkeySVG(o) {
  const c = CHARS[o.id] || CHARS.hmz;
  const stage = o.stage || c.stage || 'baby';
  const S = STAGE_SHAPE[stage];
  const expr = o.expr || 'idle', pose = o.pose || 'idle';
  const acc = [...c.acc, ...(o.extra || [])];
  const HMZ_FUR = { baby: '#3d3431', child: '#5c4d43', teen: '#83705f', adult: '#ab8c6c' };
  const fur = o.id === 'hmz' ? HMZ_FUR[stage] : o.id === 'baby' ? HMZ_FUR.baby : c.fur, furD = shade(fur, -28), furL = shade(fur, 40);
  const face = expr === 'sick' ? '#e9b3aa' : '#f2a093', faceD = '#dd8576';
  const paw = acc.includes('darkpaw') ? '#3b2d24' : face;
  const { hr, brx, bry, bcy } = S;
  const hy = -22; // 頭中心
  let s = '';

  // 尾巴
  s += `<ellipse cx="${brx * 0.75}" cy="${bcy + bry * 0.45}" rx="${hr * 0.16}" ry="${hr * 0.1}" fill="${furD}" transform="rotate(-30 ${brx * 0.75} ${bcy + bry * 0.45})"/>`;
  // 腳
  for (const sx of [-1, 1]) {
    s += `<ellipse cx="${sx * brx * 0.52}" cy="${bcy + bry * 0.78}" rx="${brx * 0.34}" ry="${bry * 0.32}" fill="${furD}"/>`;
    s += `<ellipse cx="${sx * brx * 0.6}" cy="${bcy + bry * 1.02}" rx="${brx * 0.3}" ry="${bry * 0.13}" fill="${paw}"/>`;
  }
  // 身體
  s += `<ellipse cx="0" cy="${bcy}" rx="${brx}" ry="${bry}" fill="${fur}"/>`;
  s += `<ellipse cx="0" cy="${bcy + bry * 0.12}" rx="${brx * 0.62}" ry="${bry * 0.7}" fill="${furL}" opacity=".75"/>`;
  if (acc.includes('spots')) s += `<circle cx="${-brx * 0.5}" cy="${bcy - bry * 0.2}" r="${brx * 0.14}" fill="${furD}"/><circle cx="${brx * 0.45}" cy="${bcy + bry * 0.3}" r="${brx * 0.11}" fill="${furD}"/>`;
  // 手臂
  const armR = brx * 0.22;
  for (const sx of [-1, 1]) {
    const shx = sx * brx * 0.82, shy = bcy - bry * 0.45;
    let ex, ey;
    if (pose === 'up') { ex = sx * (brx + hr * 0.45); ey = hy - hr * 0.55; }
    else if (pose === 'hug') { ex = sx * brx * 0.15; ey = bcy - bry * 0.05; }
    else if (pose === 'wave' && sx === 1) { ex = brx + hr * 0.5; ey = hy - hr * 0.3; }
    else if (pose === 'reach' && sx === 1) { ex = brx + hr * 0.7; ey = bcy - bry * 0.4; }
    else { ex = sx * (brx * 1.02); ey = bcy + bry * 0.42; }
    s += `<line x1="${shx}" y1="${shy}" x2="${ex}" y2="${ey}" stroke="${furD}" stroke-width="${armR * 2}" stroke-linecap="round"/>`;
    s += `<circle cx="${ex}" cy="${ey}" r="${armR * 1.05}" fill="${paw}"/>`;
  }
  if (acc.includes('scarf')) {
    s += `<path d="M ${-brx * 0.8} ${bcy - bry * 0.78} Q 0 ${bcy - bry * 0.5} ${brx * 0.8} ${bcy - bry * 0.78} L ${brx * 0.75} ${bcy - bry * 0.6} Q 0 ${bcy - bry * 0.3} ${-brx * 0.75} ${bcy - bry * 0.6} Z" fill="#d9453f"/><rect x="${brx * 0.25}" y="${bcy - bry * 0.62}" width="${brx * 0.22}" height="${bry * 0.55}" rx="5" fill="#c23a35"/>`;
  }
  if (acc.includes('fluffy')) s += `<ellipse cx="0" cy="${bcy - bry * 0.7}" rx="${brx * 0.95}" ry="${bry * 0.28}" fill="${furL}"/>`;
  if (acc.includes('cane')) s += `<path d="M ${brx * 1.1} ${bcy + bry * 1.05} L ${brx * 1.1} ${bcy - bry * 0.2} q 0 -14 -14 -14" stroke="#7a5230" stroke-width="7" fill="none" stroke-linecap="round"/>`;

  // 頭
  s += `<g transform="translate(0 ${hy})">`;
  for (const sx of [-1, 1]) {
    s += `<circle cx="${sx * hr * 0.98}" cy="${hr * 0.02}" r="${hr * 0.27}" fill="${fur}"/><circle cx="${sx * hr * 0.98}" cy="${hr * 0.02}" r="${hr * 0.16}" fill="${faceD}"/>`;
  }
  s += `<circle cx="0" cy="0" r="${hr}" fill="${fur}"/>`;
  // 頭頂毛
  if (acc.includes('spiky')) {
    s += `<path d="M ${-hr * 0.55} ${-hr * 0.75} L ${-hr * 0.4} ${-hr * 1.25} L ${-hr * 0.15} ${-hr * 0.88} L 0 ${-hr * 1.35} L ${hr * 0.15} ${-hr * 0.88} L ${hr * 0.4} ${-hr * 1.25} L ${hr * 0.55} ${-hr * 0.75} Z" fill="${furD}"/>`;
  } else {
    s += `<path d="M ${-hr * 0.18} ${-hr * 0.92} Q 0 ${-hr * 1.22} ${hr * 0.12} ${-hr * 0.96} Q ${hr * 0.25} ${-hr * 1.15} ${hr * 0.3} ${-hr * 0.86}" fill="${fur}" stroke="${furD}" stroke-width="2"/>`;
  }
  // 臉（日本獼猴的粉紅心形臉）
  const f = hr;
  s += `<path d="M 0 ${-f * 0.38} C ${f * 0.22} ${-f * 0.78} ${f * 0.88} ${-f * 0.6} ${f * 0.72} ${f * 0.06} C ${f * 0.66} ${f * 0.58} ${f * 0.3} ${f * 0.8} 0 ${f * 0.8} C ${-f * 0.3} ${f * 0.8} ${-f * 0.66} ${f * 0.58} ${-f * 0.72} ${f * 0.06} C ${-f * 0.88} ${-f * 0.6} ${-f * 0.22} ${-f * 0.78} 0 ${-f * 0.38} Z" fill="${face}"/>`;
  if (expr === 'sick') s += `<path d="M ${-f * 0.6} ${-f * 0.3} Q 0 ${-f * 0.5} ${f * 0.6} ${-f * 0.3} L ${f * 0.5} ${-f * 0.05} Q 0 ${-f * 0.15} ${-f * 0.5} ${-f * 0.05} Z" fill="#8fb4e6" opacity=".45"/>`;
  // 腮紅
  const puff = expr === 'puff';
  for (const sx of [-1, 1]) {
    if (puff) s += `<circle cx="${sx * f * 0.45}" cy="${f * 0.32}" r="${f * 0.24}" fill="#f7b2a6" stroke="${faceD}" stroke-width="1.5"/>`;
    s += `<ellipse cx="${sx * f * 0.47}" cy="${f * 0.3}" rx="${f * 0.13}" ry="${f * 0.08}" fill="#ff6f86" opacity=".42"/>`;
  }
  // 眼睛
  const er = f * (stage === 'baby' ? 0.135 : 0.115), ex = f * 0.3, ey = 0;
  const ink = '#2b1d17';
  const dotEye = (sx, scale = 1) => `<circle cx="${sx * ex}" cy="${ey}" r="${er * scale}" fill="${ink}"/><circle cx="${sx * ex + er * 0.35}" cy="${ey - er * 0.38}" r="${er * 0.35 * scale}" fill="#fff"/>`;
  const arcEye = (sx, up = true) => `<path d="M ${sx * ex - er} ${ey + (up ? er * 0.3 : -er * 0.2)} Q ${sx * ex} ${ey + (up ? -er * 1.1 : er * 1.1)} ${sx * ex + er} ${ey + (up ? er * 0.3 : -er * 0.2)}" stroke="${ink}" stroke-width="${er * 0.45}" fill="none" stroke-linecap="round"/>`;
  const brow = (sx, tilt) => `<path d="M ${sx * ex - er} ${ey - er * 2 + sx * tilt} L ${sx * ex + er} ${ey - er * 2 - sx * tilt}" stroke="${shade(fur, -55)}" stroke-width="${er * 0.4}" stroke-linecap="round"/>`;
  for (const sx of [-1, 1]) {
    if (['happy', 'eat', 'love', 'shy'].includes(expr)) s += arcEye(sx, true);
    else if (expr === 'laugh') s += `<path d="M ${sx * ex - er * sx} ${ey - er} L ${sx * ex + er * 0.6 * sx} ${ey} L ${sx * ex - er * sx} ${ey + er}" stroke="${ink}" stroke-width="${er * 0.45}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    else if (expr === 'sleep') s += arcEye(sx, false);
    else if (expr === 'dislike') s += `<line x1="${sx * ex - er}" y1="${ey}" x2="${sx * ex + er}" y2="${ey}" stroke="${ink}" stroke-width="${er * 0.45}" stroke-linecap="round"/>`;
    else if (expr === 'scared' || expr === 'surprise') s += `<circle cx="${sx * ex}" cy="${ey}" r="${er * 1.25}" fill="#fff" stroke="${ink}" stroke-width="2"/><circle cx="${sx * ex}" cy="${ey}" r="${er * 0.55}" fill="${ink}"/>`;
    else if (expr === 'sick') s += `<path d="M ${sx * ex - er} ${ey} Q ${sx * ex} ${ey + er * 0.9} ${sx * ex + er} ${ey}" stroke="${ink}" stroke-width="${er * 0.4}" fill="none" stroke-linecap="round"/>`;
    else s += dotEye(sx, expr === 'sad' ? 0.9 : 1);
    if (acc.includes('lashes') && !['sleep', 'happy', 'eat', 'love', 'laugh'].includes(expr)) s += `<path d="M ${sx * (ex + er * 0.7)} ${ey - er * 0.6} l ${sx * er * 0.6} ${-er * 0.5}" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>`;
    if (expr === 'sad' || expr === 'scared' || expr === 'sick') s += brow(sx, -er * 0.5);
    if (expr === 'puff' || acc.includes('angry')) s += brow(sx, er * 0.55);
  }
  if (acc.includes('beard')) {
    for (const sx of [-1, 1]) s += `<path d="M ${sx * ex - er * 1.3} ${ey - er * 1.9} Q ${sx * ex} ${ey - er * 3} ${sx * ex + er * 1.3} ${ey - er * 1.9}" stroke="#fff" stroke-width="${er * 0.7}" fill="none" stroke-linecap="round"/>`;
  }
  // 鼻子
  s += `<circle cx="${-f * 0.06}" cy="${f * 0.27}" r="${f * 0.03}" fill="${faceD}"/><circle cx="${f * 0.06}" cy="${f * 0.27}" r="${f * 0.03}" fill="${faceD}"/>`;
  // 嘴巴
  const my = f * 0.47;
  if (expr === 'shy') { for (const sx of [-1, 1]) s += `<ellipse cx="${sx * f * 0.45}" cy="${f * 0.28}" rx="${f * 0.2}" ry="${f * 0.12}" fill="#ff4f73" opacity=".55"/>`; s += `<path d="M ${-f * 0.08} ${my} Q 0 ${my + f * 0.06} ${f * 0.08} ${my}" stroke="#9b3b3b" stroke-width="3" fill="none" stroke-linecap="round"/>`; }
  else if (expr === 'happy' || expr === 'love') s += `<path d="M ${-f * 0.16} ${my - 3} Q 0 ${my + f * 0.2} ${f * 0.16} ${my - 3} Z" fill="#9b3b3b"/>`;
  else if (expr === 'laugh') s += `<path d="M ${-f * 0.22} ${my - 4} Q 0 ${my + f * 0.32} ${f * 0.22} ${my - 4} Z" fill="#9b3b3b"/><ellipse cx="0" cy="${my + f * 0.1}" rx="${f * 0.09}" ry="${f * 0.05}" fill="#ff8f9a"/>`;
  else if (expr === 'eat') s += `<ellipse class="chew" cx="0" cy="${my}" rx="${f * 0.12}" ry="${f * 0.08}" fill="#9b3b3b"/>`;
  else if (expr === 'surprise' || expr === 'sleep') s += `<ellipse cx="0" cy="${my}" rx="${f * 0.06}" ry="${f * 0.08}" fill="#9b3b3b"/>`;
  else if (expr === 'puff') s += `<circle cx="0" cy="${my}" r="${f * 0.04}" fill="#9b3b3b"/>`;
  else if (expr === 'dislike' || expr === 'scared' || expr === 'sick') s += `<path d="M ${-f * 0.16} ${my} q ${f * 0.08} ${-f * 0.06} ${f * 0.16} 0 t ${f * 0.16} 0" stroke="#9b3b3b" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
  else if (expr === 'sad') s += `<path d="M ${-f * 0.12} ${my + 4} Q 0 ${my - f * 0.1} ${f * 0.12} ${my + 4}" stroke="#9b3b3b" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  else s += `<path d="M ${-f * 0.12} ${my - 2} Q 0 ${my + f * 0.1} ${f * 0.12} ${my - 2}" stroke="#9b3b3b" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  if (acc.includes('beard')) s += `<path d="M ${-f * 0.4} ${f * 0.55} Q 0 ${f * 1.25} ${f * 0.4} ${f * 0.55} Q 0 ${f * 0.8} ${-f * 0.4} ${f * 0.55} Z" fill="#f4efe8"/>`;
  // 眼淚 / 汗
  if (expr === 'sad' || expr === 'scared') s += `<path d="M ${ex + er * 0.6} ${ey + er * 1.2} q 5 9 0 13 q -5 -4 0 -13 Z" fill="#7cc4ff"/>`;
  if (expr === 'sick') s += `<path d="M ${f * 0.72} ${-f * 0.3} q 6 10 0 15 q -6 -5 0 -15 Z" fill="#7cc4ff"/>`;
  // 頭飾
  if (acc.includes('flower')) s += flowerSVG(f * 0.62, -f * 0.72, f * 0.2, '#ff9ec2', '#ffd84d');
  if (acc.includes('peachclip')) s += flowerSVG(-f * 0.6, -f * 0.7, f * 0.18, '#ffc1d6', '#ff7aa8');
  if (acc.includes('bow')) s += `<path d="M 0 ${-f * 0.9} l ${-f * 0.25} ${-f * 0.14} v ${f * 0.28} Z M 0 ${-f * 0.9} l ${f * 0.25} ${-f * 0.14} v ${f * 0.28} Z" fill="#ff8fb1"/><circle cx="0" cy="${-f * 0.9}" r="${f * 0.06}" fill="#ff6f9a"/>`;
  if (acc.includes('chestnut')) s += `<path d="M ${-f * 0.6} ${-f * 0.6} Q 0 ${-f * 1.5} ${f * 0.6} ${-f * 0.6} Q 0 ${-f * 0.45} ${-f * 0.6} ${-f * 0.6} Z" fill="#8a4b23"/><path d="M ${-f * 0.5} ${-f * 0.66} Q 0 ${-f * 0.52} ${f * 0.5} ${-f * 0.66}" stroke="#e8c48a" stroke-width="4" fill="none"/>`;
  if (acc.includes('bandage')) s += `<g transform="rotate(-20 ${-f * 0.55} ${-f * 0.45})"><rect x="${-f * 0.72}" y="${-f * 0.52}" width="${f * 0.36}" height="${f * 0.14}" rx="4" fill="#ffe2b8"/><circle cx="${-f * 0.54}" cy="${-f * 0.45}" r="2" fill="#d9b88a"/></g>`;
  if (acc.includes('veil')) s += `<path d="M ${-f * 0.8} ${-f * 0.6} Q 0 ${-f * 1.3} ${f * 0.8} ${-f * 0.6} L ${f * 1.1} ${f * 0.9} Q 0 ${f * 0.5} ${-f * 1.1} ${f * 0.9} Z" fill="#fff" opacity=".55"/>` + flowerSVG(0, -f * 0.95, f * 0.16, '#fff', '#ffd84d');
  if (acc.includes('crown')) s += `<path d="M ${-f * 0.3} ${-f * 0.85} l ${f * 0.1} ${-f * 0.25} l ${f * 0.1} ${f * 0.14} l ${f * 0.1} ${-f * 0.2} l ${f * 0.1} ${f * 0.2} l ${f * 0.1} ${-f * 0.14} l ${f * 0.1} ${f * 0.25} Z" fill="#ffd34d"/>`;
  s += `</g>`;
  if (expr === 'sleep') s += `<text x="${hr * 0.9}" y="${hy - hr * 0.9}" class="zzz" font-size="${hr * 0.4}" fill="#5b6bbf" font-weight="700">z</text>`;
  if (expr === 'love') s += heartSVG(hr * 0.9, hy - hr * 0.9, hr * 0.25);
  return `<svg viewBox="-115 -105 230 270" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
}

function flowerSVG(x, y, r, petal, mid) {
  let s = '';
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 2 / 5;
    s += `<circle cx="${x + Math.cos(a) * r * 0.7}" cy="${y + Math.sin(a) * r * 0.7}" r="${r * 0.55}" fill="${petal}"/>`;
  }
  return s + `<circle cx="${x}" cy="${y}" r="${r * 0.38}" fill="${mid}"/>`;
}
function heartSVG(x, y, r, col = '#ff5d84') {
  return `<path d="M ${x} ${y + r * 0.9} C ${x - r * 1.6} ${y - r * 0.2} ${x - r * 0.6} ${y - r * 1.4} ${x} ${y - r * 0.4} C ${x + r * 0.6} ${y - r * 1.4} ${x + r * 1.6} ${y - r * 0.2} ${x} ${y + r * 0.9} Z" fill="${col}"/>`;
}

// ---------- 食物與道具 ----------
const FOODS = {
  sprout:   { name: '嫩芽', season: 0, color: '#8fd16a' },
  berry:    { name: '草莓', season: 0, color: '#ff4d5e' },
  peach:    { name: '桃子', season: 1, color: '#ffb3a1' },
  melon:    { name: '西瓜', season: 1, color: '#4fb15a' },
  kaki:     { name: '柿子', season: 2, color: '#ff8a1f' },
  chestnut: { name: '栗子', season: 2, color: '#8a4b23' },
  apple:    { name: '蘋果', season: -1, color: '#e8383d' },
  imo:      { name: '地瓜', season: 3, color: '#b54d7a' },
  banana:   { name: '香蕉', season: -1, color: '#ffd84d' },
  goya:     { name: '苦瓜', season: -1, color: '#5ca84a' },
  veggie:   { name: '青菜', season: -1, color: '#5fb84c' },
  carrot:   { name: '紅蘿蔔', season: -1, color: '#ff8a2a' },
  medicine: { name: '藥丸', season: -2, color: '#7fb8ff' },
  milk:     { name: '奶瓶', season: -3, color: '#fffdf5' },
};

function foodSVG(k, level = 1) {
  const c = (FOODS[k] || {}).color || '#999';
  let s = '';
  switch (k) {
    case 'milk': {
      const top = 36 + (1 - level) * 52;
      s = `<path d="M44 8 Q50 2 56 8 L57 22 L43 22Z" fill="#ffb3c7"/><rect x="36" y="20" width="28" height="10" rx="3" fill="#ff8fb1"/><rect x="32" y="30" width="36" height="62" rx="12" fill="#e9f6ff" stroke="#bfe0f5" stroke-width="3"/><clipPath id="mk${Math.round(level * 100)}"><rect x="34" y="32" width="32" height="58" rx="10"/></clipPath><rect x="34" y="${top}" width="32" height="${92 - top}" fill="${c}" clip-path="url(#mk${Math.round(level * 100)})"/><path d="M38 44 H46 M38 58 H46 M38 72 H46" stroke="#9cc8e6" stroke-width="2"/><rect x="58" y="36" width="4" height="46" rx="2" fill="#fff" opacity=".7"/>`;
      break;
    }
    case 'sprout': s = `<path d="M50 85 V50" stroke="#5c9e3d" stroke-width="7" stroke-linecap="round"/><path d="M50 55 Q20 50 22 25 Q45 28 50 55Z" fill="${c}"/><path d="M50 50 Q80 42 78 18 Q55 22 50 50Z" fill="#a8e07a"/>`; break;
    case 'berry': s = `<path d="M50 88 Q18 60 25 40 Q50 30 75 40 Q82 60 50 88Z" fill="${c}"/><path d="M30 36 L40 24 L50 32 L60 24 L70 36Z" fill="#4caf50"/>` + [[40, 50], [55, 52], [48, 66], [62, 64], [36, 62]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2" ry="3" fill="#ffe57a"/>`).join(''); break;
    case 'peach': s = `<circle cx="50" cy="56" r="30" fill="${c}"/><path d="M50 28 Q42 56 50 84" stroke="#f08d7c" stroke-width="3" fill="none"/><path d="M50 28 Q66 10 80 22 Q66 34 50 28Z" fill="#6cbf5a"/>`; break;
    case 'melon': s = `<path d="M12 45 A38 38 0 0 0 88 45 Z" fill="${c}"/><path d="M18 45 A32 32 0 0 0 82 45 Z" fill="#ff5468"/>` + [[35, 55], [50, 62], [65, 55], [42, 68], [58, 68]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.5" ry="4" fill="#2b1d17"/>`).join(''); break;
    case 'kaki': s = `<ellipse cx="50" cy="58" rx="33" ry="28" fill="${c}"/><path d="M34 36 L50 30 L66 36 L58 44 L50 38 L42 44Z" fill="#4d8b33"/><rect x="47" y="22" width="6" height="10" rx="2" fill="#6b4a2b"/><ellipse cx="38" cy="52" rx="6" ry="4" fill="#ffc07a"/>`; break;
    case 'chestnut': s = `<path d="M50 20 Q82 50 78 72 Q50 90 22 72 Q18 50 50 20Z" fill="${c}"/><path d="M24 70 Q50 84 76 70 Q72 80 50 86 Q28 80 24 70Z" fill="#e8c48a"/><ellipse cx="40" cy="45" rx="5" ry="9" fill="#a8683b"/>`; break;
    case 'apple': s = `<path d="M50 34 Q80 20 84 52 Q82 84 58 86 Q50 82 42 86 Q18 84 16 52 Q20 20 50 34Z" fill="${c}"/><path d="M50 34 Q52 22 56 16" stroke="#6b4a2b" stroke-width="4" fill="none"/><path d="M54 24 Q70 12 74 24 Q62 30 54 24Z" fill="#6cbf5a"/>`; break;
    case 'imo': s = `<path d="M14 58 Q20 34 50 34 Q84 36 88 54 Q82 74 50 74 Q20 76 14 58Z" fill="${c}"/><path d="M50 74 Q50 50 72 44" stroke="#ffd38a" stroke-width="3" fill="none" opacity=".6"/>`; break;
    case 'banana': s = `<path d="M22 30 Q20 78 78 80 Q86 76 80 70 Q36 66 34 28Z" fill="${c}"/><path d="M22 30 L30 24 L34 28" fill="#6b4a2b"/>`; break;
    case 'veggie': s = `<path d="M50 90 Q46 60 30 30 Q22 14 36 12 Q48 14 50 40 Q52 14 64 12 Q78 14 70 30 Q54 60 50 90Z" fill="${c}"/><path d="M50 88 Q49 60 42 30 M50 88 Q51 60 58 30" stroke="#e8f6dc" stroke-width="4" fill="none"/><path d="M28 28 Q18 40 30 50 M72 28 Q82 40 70 50" stroke="#3f9a35" stroke-width="5" fill="none"/>`; break;
    case 'carrot': s = `<path d="M38 30 Q50 26 62 30 Q60 60 50 92 Q40 60 38 30Z" fill="${c}"/><path d="M42 44 h8 M46 58 h7 M44 72 h6" stroke="#d9661a" stroke-width="3" stroke-linecap="round"/><path d="M50 30 Q40 10 34 8 M50 30 Q50 8 52 4 M50 30 Q60 10 68 8" stroke="#4caf46" stroke-width="6" fill="none" stroke-linecap="round"/>`; break;
    case 'goya': s = `<ellipse cx="50" cy="52" rx="20" ry="36" fill="${c}" transform="rotate(-25 50 52)"/>` + [[44, 36], [54, 48], [44, 58], [56, 66], [48, 72]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#7ccc5a"/>`).join(''); break;
    case 'medicine': s = `<rect x="22" y="36" width="56" height="28" rx="14" fill="#fff" transform="rotate(-25 50 50)"/><path d="M50 36 H64 A14 14 0 0 1 64 64 H50Z" fill="${c}" transform="rotate(-25 50 50)"/>`; break;
    default: s = `<circle cx="50" cy="50" r="30" fill="${c}"/>`;
  }
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
}

// ---------- 背景：猴山四季 ----------
const SEASONS = [
  { key: 'spring', name: '春天', sky: ['#9fd6ff', '#ffe5ee'], far: '#b6d7a8', hill: '#a8dc8a', ground: '#9bd37f', tree: ['#ffc2d4', '#ff9fbd'], fruit: '#ff9fbd' },
  { key: 'summer', name: '夏天', sky: ['#56bdfc', '#d4f1ff'], far: '#7cc48a', hill: '#78c963', ground: '#6dc25a', tree: ['#4fae5a', '#3d9a4c'], fruit: '#ffb3a1' },
  { key: 'autumn', name: '秋天', sky: ['#ffb46e', '#ffe7c4'], far: '#c99a5d', hill: '#d9b36a', ground: '#d6ac63', tree: ['#e8743b', '#f2a93b'], fruit: '#ff8a1f' },
  { key: 'winter', name: '冬天', sky: ['#a9c2e2', '#eef4fb'], far: '#d7e2ee', hill: '#eef3fa', ground: '#f6f9ff', tree: ['#ffffff', '#e3ecf7'], fruit: '#e8383d' },
];

function sceneSVG(season, night) {
  const S = SEASONS[season];
  const sky = night ? ['#1b2150', '#4b4b8f'] : S.sky;
  let s = `<defs><linearGradient id="sky${season}${night ? 'n' : 'd'}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs>`;
  s += `<rect width="400" height="700" fill="url(#sky${season}${night ? 'n' : 'd'})"/>`;
  if (night) {
    for (let i = 0; i < 40; i++) { const x = (i * 97) % 400, y = (i * 53) % 300; s += `<circle cx="${x}" cy="${y}" r="${1 + (i % 3) * 0.6}" fill="#fff" opacity="${0.4 + (i % 5) * 0.12}"/>`; }
    s += `<circle cx="320" cy="90" r="30" fill="#fff6c9"/><circle cx="334" cy="80" r="28" fill="${sky[0]}"/>`;
  } else {
    s += `<circle cx="330" cy="90" r="34" fill="#fff3b0" opacity=".9"/>`;
    s += cloud(70, 110, 1) + cloud(250, 170, 0.7);
  }
  const dim = night ? 0.55 : 1;
  const tint = (c) => night ? shade(c, -70) : c;
  // 遠山
  s += `<path d="M0 360 L70 250 L140 330 L220 220 L300 320 L360 260 L400 300 V700 H0Z" fill="${tint(S.far)}"/>`;
  if (season === 3) s += `<path d="M58 270 L70 250 L84 272 L76 268 L70 276Z M208 240 L220 220 L234 242 L224 238 L218 246Z" fill="#fff"/>`;
  // 猴山（岩山）
  s += `<path d="M90 520 Q110 360 200 330 Q300 350 320 520Z" fill="${tint(season === 3 ? '#cfd8e3' : '#b49a7e')}"/>`;
  s += `<path d="M130 450 Q160 420 190 440 M220 400 Q250 380 280 410" stroke="${tint('#8f7a62')}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  if (season === 3) s += `<path d="M150 360 Q200 320 255 355 Q230 350 200 345 Q175 350 150 360Z" fill="#fff"/>`;
  // 吊橋與繩索
  s += `<path d="M40 330 Q120 380 200 335" stroke="${tint('#7a5230')}" stroke-width="4" fill="none"/>`;
  for (let i = 0; i < 7; i++) { const t = i / 6, x = 40 + t * 160, y = 330 + Math.sin(t * Math.PI) * 26 - t * -5; s += `<line x1="${x}" y1="${y - 14}" x2="${x}" y2="${y}" stroke="${tint('#9b6b3e')}" stroke-width="3"/>`; }
  // 鞦韆架
  s += `<g stroke="${tint('#8b5a2b')}" stroke-width="8" stroke-linecap="round"><line x1="30" y1="560" x2="55" y2="420"/><line x1="120" y1="560" x2="95" y2="420"/><line x1="45" y1="420" x2="105" y2="420"/></g>`;
  s += `<g class="swing"><line x1="65" y1="420" x2="65" y2="505" stroke="${tint('#6b4a2b')}" stroke-width="3"/><line x1="88" y1="420" x2="88" y2="505" stroke="${tint('#6b4a2b')}" stroke-width="3"/><rect x="58" y="503" width="38" height="8" rx="3" fill="${tint('#c8884a')}"/></g>`;
  // 溜滑梯
  s += `<g><rect x="300" y="440" width="10" height="120" fill="${tint('#9a6b3d')}"/><rect x="345" y="440" width="10" height="120" fill="${tint('#9a6b3d')}"/><rect x="295" y="435" width="65" height="12" rx="4" fill="${tint('#c8884a')}"/><path d="M300 447 Q260 520 240 560 L258 562 Q280 520 315 450Z" fill="${tint('#ffb84d')}"/></g>`;
  // 樹
  s += tree(30, 600, S, season, night) + tree(370, 610, S, season, night);
  // 地面
  s += `<path d="M0 560 Q200 525 400 560 V700 H0Z" fill="${tint(S.ground)}"/>`;
  if (season === 1) s += `<ellipse cx="80" cy="640" rx="70" ry="18" fill="${tint('#6fc3f0')}" opacity=".85"/>`;
  if (season === 3) {
    s += `<ellipse cx="320" cy="645" rx="75" ry="20" fill="${tint('#9fd8e8')}"/><ellipse cx="320" cy="645" rx="80" ry="22" fill="none" stroke="${tint('#a7a3a0')}" stroke-width="8"/>`;
    s += `<g class="steam" fill="#fff" opacity=".6"><circle cx="300" cy="620" r="10"/><circle cx="330" cy="610" r="12"/><circle cx="350" cy="622" r="8"/></g>`;
  }
  if (season === 2) for (let i = 0; i < 8; i++) s += `<ellipse cx="${20 + i * 50}" cy="${600 + (i % 3) * 25}" rx="9" ry="5" fill="${i % 2 ? '#e8743b' : '#f2a93b'}" transform="rotate(${i * 40} ${20 + i * 50} ${600 + (i % 3) * 25})" opacity="${dim}"/>`;
  if (season === 0) for (let i = 0; i < 9; i++) s += flowerSVG(15 + i * 46, 610 + (i % 3) * 22, 6, i % 2 ? '#fff' : '#ffd1e0', '#ffd84d');
  return `<svg viewBox="0 0 400 700" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
}
function cloud(x, y, k) {
  return `<g fill="#fff" opacity=".9" transform="translate(${x} ${y}) scale(${k})"><ellipse cx="0" cy="0" rx="40" ry="18"/><ellipse cx="-25" cy="5" rx="25" ry="14"/><ellipse cx="28" cy="6" rx="26" ry="13"/><ellipse cx="5" cy="-12" rx="24" ry="16"/></g>`;
}
function tree(x, base, S, season, night) {
  const t = (c) => night ? shade(c, -70) : c;
  let s = `<path d="M${x - 12} ${base} L${x - 7} ${base - 170} L${x + 7} ${base - 170} L${x + 12} ${base}Z" fill="${t('#7a5230')}"/>`;
  s += `<path d="M${x} ${base - 120} L${x - 40} ${base - 175} M${x} ${base - 140} L${x + 40} ${base - 190}" stroke="${t('#7a5230')}" stroke-width="8" stroke-linecap="round"/>`;
  if (season === 3) {
    s += `<path d="M${x - 50} ${base - 178} q 10 -8 20 0 M${x + 30} ${base - 194} q 10 -8 20 0" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`;
    s += `<circle cx="${x}" cy="${base - 190}" r="34" fill="${t('#ffffff')}" opacity=".85"/>`;
  } else {
    for (const [dx, dy, r] of [[0, -200, 60], [-45, -170, 42], [45, -175, 44], [-20, -235, 38], [25, -230, 40]])
      s += `<circle cx="${x + dx}" cy="${base + dy}" r="${r}" fill="${t(dx < 0 ? S.tree[1] : S.tree[0])}"/>`;
    if (season >= 1) for (const [dx, dy] of [[-30, -180], [20, -210], [35, -165], [-10, -240]]) s += `<circle cx="${x + dx}" cy="${base + dy}" r="7" fill="${t(S.fruit)}"/>`;
  }
  return s;
}

// 劇情場景背景
function storyBgSVG(kind, season) {
  if (kind === 'onsen') return sceneSVG(3, true);
  if (kind === 'forest') {
    const s = SEASONS[season];
    let g = `<rect width="400" height="700" fill="${shade(s.ground, -60)}"/>`;
    for (let i = 0; i < 7; i++) g += tree(30 + i * 60, 620 + (i % 2) * 30, s, season, true);
    g += `<path d="M0 600 Q200 560 400 600 V700 H0Z" fill="${shade(s.ground, -80)}"/>`;
    return `<svg viewBox="0 0 400 700" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">${g}</svg>`;
  }
  if (kind === 'night') return sceneSVG(season, true);
  return sceneSVG(season, false);
}
