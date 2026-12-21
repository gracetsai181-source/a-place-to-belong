// 猴丸子養成：小遊戲（接柿子、盪藤蔓、學游泳）
'use strict';

function svgImage(svg) {
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  return img;
}

const MiniGames = (() => {
  const W = 360, H = 600;
  let cv, g, raf = 0, running = false, endCb = null, game = null, hud, hint;
  const imgs = {};
  function img(key, maker) { return imgs[key] || (imgs[key] = maker()); }

  function setup(container) {
    cv = container.querySelector('canvas');
    hud = container.querySelector('.g-hud');
    hint = container.querySelector('.g-hint');
    cv.width = W * 2; cv.height = H * 2;
    g = cv.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0);
  }
  function toLocal(e) {
    const r = cv.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
  }
  function monkeyImg(ctx, expr, pose) {
    const k = `m_${ctx.stage}_${expr}_${pose}`;
    return img(k, () => assetImage(`hmz_${ctx.stage}_${expr === 'idle' && pose === 'up' ? 'reach' : expr}`, () => monkeySVG({ id: 'hmz', stage: ctx.stage, expr, pose })));
  }
  function swimImg(ctx) { return img('swim_' + ctx.stage, () => assetImage(`hmz_${ctx.stage}_leap`, () => '<svg xmlns="http://www.w3.org/2000/svg" width="2" height="2"/>')); }
  function foodImg(k) { return img('f_' + k, () => assetImage('food_' + k, () => foodSVG(k))); }
  function burImg() { return img('bur', () => svgImage(`<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><g stroke="#5c7a2a" stroke-width="5">${Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2; return `<line x1="50" y1="50" x2="${50 + Math.cos(a) * 44}" y2="${50 + Math.sin(a) * 44}"/>`; }).join('')}</g><circle cx="50" cy="50" r="28" fill="#8fbf3d"/></svg>`)); }
  function draw(im, x, y, w, h) { if (im.complete && im.naturalWidth) g.drawImage(im, x - w / 2, y - h / 2, w, h); }

  function loop(t) {
    if (!running) return;
    const now = t / 1000;
    const dt = Math.min(0.05, now - (game.last || now)); game.last = now;
    game.update(dt); game.render();
    raf = requestAnimationFrame(loop);
  }
  function finish(result) {
    running = false; cancelAnimationFrame(raf);
    cv.onpointerdown = cv.onpointermove = cv.onpointerup = null;
    window.onkeydown = window.onkeyup = null;
    const cb = endCb; endCb = null; cb && cb(result);
  }

  // ---------- 接柿子 ----------
  function catchGame(ctx) {
    const s = { x: W / 2, items: [], score: 0, time: 30, spawn: 0, dizzy: 0, combo: 0 };
    const goods = ctx.season === 2 ? ['kaki', 'kaki', 'chestnut'] : ctx.season === 1 ? ['peach', 'melon', 'kaki'] : ctx.season === 3 ? ['apple', 'imo', 'kaki'] : ['berry', 'kaki', 'banana'];
    hint.textContent = nameText('左右拖動猴丸子，接住果子！小心刺刺的栗毬。');
    cv.onpointerdown = cv.onpointermove = (e) => { if (e.buttons || e.pointerType !== 'mouse' || e.type === 'pointerdown') s.x = Math.max(30, Math.min(W - 30, toLocal(e).x)); };
    window.onkeydown = (e) => { if (e.key === 'ArrowLeft') s.x -= 30; if (e.key === 'ArrowRight') s.x += 30; s.x = Math.max(30, Math.min(W - 30, s.x)); };
    return {
      update(dt) {
        s.time -= dt; if (s.time <= 0) return finish({ score: s.score, text: `接到 ${s.score} 個果子！` });
        s.spawn -= dt; s.dizzy = Math.max(0, s.dizzy - dt);
        if (s.spawn <= 0) { s.spawn = Math.max(0.35, 0.9 - (30 - s.time) * 0.018); s.items.push({ x: 20 + Math.random() * (W - 40), y: -20, v: 140 + Math.random() * 80 + (30 - s.time) * 5, bad: Math.random() < 0.22, k: goods[Math.floor(Math.random() * goods.length)], r: Math.random() * 6 }); }
        for (const it of s.items) {
          it.y += it.v * dt; it.r += dt * 2;
          if (!it.hit && it.y > H - 110 && it.y < H - 60 && Math.abs(it.x - s.x) < 44) {
            it.hit = true;
            if (it.bad) { s.dizzy = 1; s.combo = 0; s.score = Math.max(0, s.score - 2); Audio2.sfx('no'); }
            else { s.score++; s.combo++; Audio2.sfx(s.combo % 5 === 0 ? 'sparkle' : 'pop'); }
          }
        }
        s.items = s.items.filter((it) => !it.hit && it.y < H + 30);
        hud.textContent = `果子 ${s.score}　剩下 ${Math.ceil(s.time)} 秒`;
      },
      render() {
        const S = SEASONS[ctx.season];
        const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, S.sky[0]); gr.addColorStop(1, S.sky[1]);
        g.fillStyle = gr; g.fillRect(0, 0, W, H);
        g.fillStyle = S.tree[0]; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(i * 70, 10, 60, 0, 7); g.fill(); }
        g.fillStyle = S.ground; g.fillRect(0, H - 50, W, 50);
        for (const it of s.items) { g.save(); g.translate(it.x, it.y); g.rotate(Math.sin(it.r) * 0.3); draw(it.bad ? burImg() : foodImg(it.k), 0, 0, 40, 40); g.restore(); }
        const m = monkeyImg(ctx, s.dizzy > 0 ? 'scared' : 'happy', 'up');
        draw(m, s.x, H - 95, 110, 130);
      },
    };
  }

  // ---------- 盪藤蔓 ----------
  function vineGame(ctx) {
    const G = 900, L = 170;
    const vines = [];
    let ax = 80;
    for (let i = 0; i < 40; i++) { vines.push({ x: ax, L: L - 10 + Math.random() * 20 }); ax += 140 + Math.random() * 45 + Math.min(i * 2, 40); }   // 間距放寬：前面幾條比較近，越後面越遠
    const s = { vine: 0, th: -0.9, om: 0, fly: false, px: 0, py: 0, vx: 0, vy: 0, cam: 0, lives: 3, score: 0, msg: 0 };
    hint.textContent = nameText('盪到最前面、快要往回時點一下放手，就能飛到下一條藤蔓！');
    const release = () => {
      if (s.fly) return;
      const v = vines[s.vine];
      s.fly = true;
      s.px = v.x + Math.sin(s.th) * v.L; s.py = 70 + Math.cos(s.th) * v.L;
      s.vx = v.L * s.om * Math.cos(s.th); s.vy = -v.L * s.om * Math.sin(s.th);
      Audio2.sfx('whoosh');
    };
    cv.onpointerdown = release;
    window.onkeydown = (e) => { if (e.key === ' ' || e.key === 'Enter') release(); };
    return {
      update(dt) {
        if (!s.fly) {
          const v = vines[s.vine];
          s.om += -(G / v.L) * Math.sin(s.th) * dt;
          // 自動「盪高」，讓擺幅保持在 0.95 左右
          const amp = Math.sqrt(s.th * s.th + (s.om * s.om) * v.L / G);
          s.om *= 1 + (0.95 - amp) * 0.8 * dt;
          s.th += s.om * dt;
          s.px = v.x + Math.sin(s.th) * v.L; s.py = 70 + Math.cos(s.th) * v.L;
        } else {
          s.vy += G * dt; s.px += s.vx * dt; s.py += s.vy * dt;
          for (let j = s.vine + 1; j <= s.vine + 2 && j < vines.length; j++) {
            const v = vines[j];
            if (Math.abs(s.px - v.x) < 40 && s.py > 90 && s.py < 70 + v.L + 50) {   // 抓取範圍放寬，碰到藤蔓下端也抓得住
              s.vine = j; s.fly = false;
              const dx = s.px - v.x, dy = s.py - 70;
              s.th = Math.atan2(dx, dy);
              s.om = (s.vx * Math.cos(s.th) - s.vy * Math.sin(s.th)) / v.L;
              s.score = j; s.msg = 0.8; Audio2.sfx('pop');
              break;
            }
          }
          if (s.py > H - 40) {
            s.lives--; Audio2.sfx('splash');
            if (s.lives <= 0) return finish({ score: s.score, text: `盪過了 ${s.score} 條藤蔓！` });
            s.fly = false; s.th = -0.9; s.om = 0;
          }
        }
        s.cam += ((s.px - 120) - s.cam) * Math.min(1, dt * 4);
        s.msg = Math.max(0, s.msg - dt);
        hud.textContent = `藤蔓 ${s.score}　愛心 ${'♥'.repeat(s.lives)}`;
      },
      render() {
        const S = SEASONS[ctx.season];
        g.fillStyle = S.sky[1]; g.fillRect(0, 0, W, H);
        g.fillStyle = shade(S.tree[1], -30);
        for (let i = -1; i < 6; i++) { const x = i * 90 - (s.cam * 0.3) % 90; g.beginPath(); g.arc(x, 20, 70, 0, 7); g.fill(); }
        g.fillStyle = S.ground; g.fillRect(0, H - 40, W, 40);
        g.fillStyle = S.tree[0]; for (let i = -1; i < 10; i++) { const x = i * 50 - (s.cam % 50); g.beginPath(); g.arc(x, H - 40, 22, Math.PI, 0); g.fill(); }
        g.save(); g.translate(-s.cam, 0);
        vines.forEach((v, j) => {
          if (v.x - s.cam < -50 || v.x - s.cam > W + 50) return;
          g.strokeStyle = '#4d8b33'; g.lineWidth = 6; g.lineCap = 'round';
          g.beginPath(); g.moveTo(v.x, 40);
          if (j === s.vine && !s.fly) { g.lineTo(s.px, s.py); } else { g.lineTo(v.x, 70 + v.L); }
          g.stroke();
          g.fillStyle = '#6cbf5a'; g.beginPath(); g.arc(v.x, 40, 12, 0, 7); g.fill();
        });
        const m = monkeyImg(ctx, s.fly ? 'surprise' : 'happy', 'up');
        draw(m, s.px, s.py + 30, 80, 94);
        g.restore();
        if (s.msg > 0) { g.fillStyle = '#ff5d84'; g.font = 'bold 28px sans-serif'; g.textAlign = 'center'; g.fillText('抓到了！', W / 2, 140); }
      },
    };
  }

  // ---------- 學游泳 ----------
  function swimGame(ctx) {
    const skill = ctx.swimSkill || 0;
    const s = { x: 0, v: 0, last: null, time: 10, splash: 0, arm: 0, apples: [], ate: 0, eat: 0, pops: [], next: 260 };
    hint.textContent = nameText('左右交替點螢幕兩邊（或按 ← →）讓猴丸子划水！游到漂來的蘋果就能吃掉，還會游更快喔。');
    const spawnApple = () => { s.apples.push({ wx: s.next, ph: Math.random() * 6 }); s.next += 150 + Math.random() * 170; };
    for (let i = 0; i < 3; i++) spawnApple();
    const stroke = (side) => {
      if (s.last === side) { s.splash = 0.4; s.v *= 0.6; Audio2.sfx('splash'); }
      else { s.v += 38 * (1 + skill * 0.08); s.arm = side === 'L' ? -1 : 1; Audio2.sfx('bubble'); }
      s.last = side;
    };
    cv.onpointerdown = (e) => stroke(toLocal(e).x < W / 2 ? 'L' : 'R');
    window.onkeydown = (e) => { if (e.key === 'ArrowLeft') stroke('L'); if (e.key === 'ArrowRight') stroke('R'); };
    return {
      update(dt) {
        s.time -= dt;
        if (s.time <= 0) { const m = Math.round(s.x / 40); return finish({ score: m, apples: s.ate, text: s.ate ? `游了 ${m} 公尺，還吃到 ${s.ate} 顆蘋果！` : `游了 ${m} 公尺！` }); }
        s.v *= Math.pow(0.35, dt); s.x += s.v * dt; s.splash = Math.max(0, s.splash - dt); s.arm *= Math.pow(0.02, dt); s.eat = Math.max(0, s.eat - dt);
        for (const a of s.apples) { a.wx -= 25 * dt; a.ph += dt * 3; }
        for (const a of s.apples) if (!a.got && a.wx - s.x < 24) { a.got = 1; s.ate++; s.eat = 0.7; s.v += 70; s.pops.push({ x: 150, y: 220, t: 1 }); Audio2.sfx('yum'); }
        s.apples = s.apples.filter(a => !a.got && a.wx - s.x > -60);
        while (s.next - s.x < 700) spawnApple();
        for (const p of s.pops) { p.t -= dt; p.y -= 40 * dt; } s.pops = s.pops.filter(p => p.t > 0);
        hud.textContent = `${Math.round(s.x / 40)} 公尺　🍎 ${s.ate}　剩下 ${Math.ceil(s.time)} 秒`;
      },
      render() {
        g.fillStyle = '#bfe9ff'; g.fillRect(0, 0, W, H);
        g.fillStyle = '#5fbf6a'; g.fillRect(0, 0, W, 150);
        g.fillStyle = '#4fb2e8'; g.fillRect(0, 260, W, H - 260);
        g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 3;
        for (let i = 0; i < 8; i++) { const off = (-s.x * 1.2 + i * 60) % (W + 60); const x = off < -60 ? off + W + 60 : off; g.beginPath(); g.moveTo(x, 300 + i * 30); g.quadraticCurveTo(x + 15, 290 + i * 30, x + 30, 300 + i * 30); g.stroke(); }
        for (let i = 0; i < 12; i++) { const mark = i * 100 - s.x % 100 + 0; g.fillStyle = '#fff'; g.font = '12px sans-serif'; g.fillText((Math.floor(s.x / 100) + i) * 2.5 + 'm', mark, 255); }
        for (const a of s.apples) { const ax = 150 + (a.wx - s.x); if (ax < W + 30) { g.save(); g.translate(ax, 286 + Math.sin(a.ph) * 5); g.rotate(Math.sin(a.ph * 0.7) * 0.25); draw(foodImg('apple'), 0, 0, 38, 38); g.restore(); } }
        const sw = swimImg(ctx);
        if (sw.complete && sw.naturalWidth > 10 && !(s.eat > 0)) {
          // 有飛撲圖（幼猴/小猴）：當成游泳姿勢，翻向右邊、身體泡在水裡
          g.save(); g.translate(150, 300 + Math.sin(performance.now() / 180) * 3); g.rotate(0.05 + s.arm * 0.08); g.scale(-1, 1);
          draw(sw, 0, -40, 190, 223);
        } else {
          g.save(); g.translate(150, 270); g.rotate(-0.15 + s.arm * 0.15);
          draw(monkeyImg(ctx, s.eat > 0 ? 'eatapple' : s.splash > 0 ? 'surprise' : 'happy', s.arm ? 'up' : 'idle'), 0, -20, 110, 130);
        }
        g.restore();
        g.fillStyle = 'rgba(79,178,232,.85)'; g.fillRect(0, 290, W, 20);
        if (s.splash > 0) { g.fillStyle = '#fff'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(130 + Math.random() * 50, 270 + Math.random() * 20, 5, 0, 7); g.fill(); } }
        for (const p of s.pops) { g.globalAlpha = Math.min(1, p.t * 2); g.fillStyle = '#e8463a'; g.font = 'bold 22px sans-serif'; g.textAlign = 'center'; g.fillText('好吃！+1', p.x, p.y); g.textAlign = 'start'; g.globalAlpha = 1; }
        g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(W / 2 - 1, 320, 2, H - 320);
        g.fillStyle = 'rgba(255,255,255,.8)'; g.font = 'bold 20px sans-serif'; g.textAlign = 'center';
        g.fillText('左', W / 4, H - 40); g.fillText('右', W * 3 / 4, H - 40); g.textAlign = 'start';
      },
    };
  }


  // ---------- 學跳水（夏季，學會游泳後） ----------
  function diveGame(ctx) {
    const sk = ctx.diveSkill || 0;
    const lvl = sk >= 4 ? 2 : sk >= 2 ? 1 : 0;
    const PH = [110, 190, 270][lvl], LV = ['矮跳台', '中跳台', '高跳台'][lvl];
    const WATER = 470, PX = 96;
    const s = { n: 0, total: 0, phase: 'ready', t: 0, brave: 0, hold: false, scared: !(ctx.diveSeen || []).includes(lvl),
      x: PX, y: 0, vx: 0, vy: 0, rot: 0, spin: 0, power: 0, msg: '', msgT: 0, drops: [], pop: 0, face: 'happy' };
    s.y = WATER - PH;
    hint.textContent = nameText(`${LV}：按一下起跳（力量條越滿跳越高），在空中按住讓猴丸子翻滾，放開就伸直。頭朝下入水，水花最小最漂亮！`);
    const reset = () => { s.phase = s.scared ? 'scared' : 'bounce'; s.t = 0; s.x = PX; s.y = WATER - PH; s.rot = 0; s.spin = 0; s.vx = s.vy = 0; s.brave = 0; s.hold = false; s.face = s.scared ? 'scared' : 'happy'; };
    reset();
    cv.onpointerdown = () => {
      s.hold = true;
      if (s.phase === 'bounce') {
        const p = s.power;
        s.phase = 'air'; s.vy = -(200 + 260 * p); s.vx = 70 + 40 * p; s.jumpP = p; s.face = 'laugh';
        Audio2.sfx('pop');
      }
    };
    cv.onpointerup = () => { s.hold = false; };
    window.onkeydown = (e) => { if (e.key === ' ') cv.onpointerdown(); };
    window.onkeyup = (e) => { if (e.key === ' ') cv.onpointerup(); };
    function enter() {
      const TAU = Math.PI * 2;
      const r = ((s.rot % TAU) + TAU) % TAU;
      const dHead = Math.abs(r - Math.PI), dFeet = Math.min(r, TAU - r);
      const flips = Math.floor((s.rot + 0.6) / TAU);
      let pts, kind;
      if (dHead < 0.55) { pts = 3; kind = '漂亮入水！水花好小～'; s.face = 'laugh'; Audio2.sfx('sparkle'); }
      else if (dFeet < 0.55) { pts = 2; kind = '冰棒式跳水！撲通～'; s.face = 'happy'; Audio2.sfx('bubble'); }
      else { pts = 1; kind = '啪！肚子拍到水了，好痛痛～'; s.face = 'surprise'; Audio2.sfx('splash'); }
      const bonus = Math.min(2, flips) + (s.jumpP > 0.85 ? 1 : 0);
      s.total += pts + bonus;
      s.msg = kind + (flips > 0 ? `　翻了 ${flips} 圈！` : ''); s.msgT = 2;
      const big = pts === 3 ? 6 : pts === 2 ? 14 : 28;
      for (let i = 0; i < big; i++) s.drops.push({ x: s.x + (Math.random() - 0.5) * 30, y: WATER, vx: (Math.random() - 0.5) * 160, vy: -(120 + Math.random() * (pts === 1 ? 320 : 200)), life: 1 });
      s.phase = 'under'; s.t = 0; s.n++;
    }
    return {
      update(dt) {
        s.t += dt; s.msgT -= dt;
        s.drops.forEach((d) => { d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 600 * dt; d.life -= dt; });
        s.drops = s.drops.filter((d) => d.life > 0 && d.y < WATER + 10);
        if (s.phase === 'scared') {
          if (s.hold) { s.brave += dt / 1.3; if (s.brave >= 1) { s.scared = false; s.phase = 'bounce'; s.t = 0; s.face = 'happy'; s.msg = '我、我敢跳了！'; s.msgT = 1.5; Audio2.sfx('level'); } }
          else s.brave = Math.max(0, s.brave - dt * 0.5);
        } else if (s.phase === 'bounce') {
          s.power = (Math.sin(s.t * 3.2 - Math.PI / 2) + 1) / 2;
        } else if (s.phase === 'air') {
          s.vy += 620 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
          s.spin = s.hold ? Math.min(11, s.spin + 40 * dt) : s.spin * Math.pow(0.02, dt);
          s.rot += s.spin * dt + (s.hold ? 0 : 0.9 * dt);
          if (s.y >= WATER - 10) enter();
        } else if (s.phase === 'under') {
          if (s.t > 1.9) { if (s.n >= 3) return finish({ score: s.total, text: `跳了 3 次，得到 ${s.total} 顆星！` }); reset(); }
        }
        hud.textContent = `${LV}　第 ${Math.min(s.n + 1, 3)}/3 跳　星星 ${s.total}`;
      },
      render() {
        const gr = g.createLinearGradient(0, 0, 0, WATER); gr.addColorStop(0, '#8fd3ff'); gr.addColorStop(1, '#e8f8ff');
        g.fillStyle = gr; g.fillRect(0, 0, W, WATER);
        g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(300, 70, 30, 0, 7); g.fill();
        g.fillStyle = '#7cc46a'; g.beginPath(); g.ellipse(250, WATER, 160, 60, 0, Math.PI, 0); g.fill();
        // 跳台
        const top = WATER - PH;
        g.fillStyle = '#9a6a3e'; g.fillRect(20, top + 8, 16, PH); g.fillRect(60, top + 8, 16, PH);
        g.fillStyle = '#b98455'; for (let y = top + 30; y < WATER; y += 28) g.fillRect(20, y, 56, 6);
        const bend = s.phase === 'bounce' ? Math.sin(s.t * 3.2) * 4 : 0;
        g.fillStyle = '#ff8a5b'; g.beginPath(); g.moveTo(10, top); g.lineTo(PX + 22, top + bend); g.lineTo(PX + 22, top + 9 + bend); g.lineTo(10, top + 9); g.fill();
        // 水
        g.fillStyle = '#4fb2e8'; g.fillRect(0, WATER, W, H - WATER);
        g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 3;
        for (let i = 0; i < 7; i++) { const x = (i * 60 + s.t * 20) % (W + 40) - 20; g.beginPath(); g.moveTo(x, WATER + 20 + (i % 3) * 30); g.quadraticCurveTo(x + 15, WATER + 12 + (i % 3) * 30, x + 30, WATER + 20 + (i % 3) * 30); g.stroke(); }
        // 猴丸子
        if (s.phase !== 'under' || s.t > 0.9) {
          const my = s.phase === 'under' ? WATER - 10 - Math.min(1, (s.t - 0.9) * 3) * 20 : s.y - 48 + (s.phase === 'bounce' ? bend : 0);
          const mx = s.phase === 'scared' ? s.x + Math.sin(s.t * 40) * 2 : s.x;
          g.save(); g.translate(mx, my);
          if (s.phase === 'air') g.rotate(s.rot);
          if (s.phase === 'under') { g.beginPath(); g.rect(-60, -80, 120, 80 + 10); g.clip(); }
          const pose = s.phase === 'air' ? (s.hold ? 'hug' : 'up') : s.phase === 'under' ? 'wave' : 'idle';
          draw(monkeyImg(ctx, s.face, pose), 0, 0, 84, 98);
          g.restore();
        }
        g.fillStyle = 'rgba(255,255,255,.9)'; s.drops.forEach((d) => { g.beginPath(); g.arc(d.x, d.y, 5, 0, 7); g.fill(); });
        // 力量條／勇氣條
        if (s.phase === 'bounce' || s.phase === 'scared') {
          const v = s.phase === 'bounce' ? s.power : s.brave;
          g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(W - 50, 150, 26, 220);
          g.fillStyle = s.phase === 'bounce' ? (v > 0.85 ? '#ff5d84' : '#ffb347') : '#9b7bff'; g.fillRect(W - 46, 366 - 212 * v, 18, 212 * v);
          g.fillStyle = '#4a2f22'; g.font = 'bold 14px sans-serif'; g.textAlign = 'center'; g.fillText(s.phase === 'bounce' ? '力量' : '勇氣', W - 37, 392); g.textAlign = 'start';
        }
        if (s.phase === 'scared') {
          g.fillStyle = 'rgba(255,255,255,.95)'; g.fillRect(10, 40, W - 20, 64); g.fillStyle = '#4a2f22'; g.font = 'bold 16px sans-serif'; g.textAlign = 'center';
          g.fillText('好、好高喔……我不敢跳……', W / 2, 66); g.fillStyle = '#7a5cff'; g.fillText('長按螢幕給牠勇氣！', W / 2, 92); g.textAlign = 'start';
        } else if (s.msgT > 0) { g.fillStyle = 'rgba(255,255,255,.95)'; g.fillRect(10, 40, W - 20, 44); g.fillStyle = '#4a2f22'; g.font = 'bold 15px sans-serif'; g.textAlign = 'center'; g.fillText(s.msg, W / 2, 68); g.textAlign = 'start'; }
      },
    };
  }

  // ---------- 躲貓貓（春季限定） ----------
  function hideGame(ctx) {
    const spots = [
      { x: 70, y: 250, kind: 'tree' }, { x: 290, y: 240, kind: 'tree' }, { x: 180, y: 330, kind: 'rock' },
      { x: 60, y: 440, kind: 'bush' }, { x: 180, y: 470, kind: 'bush' }, { x: 300, y: 430, kind: 'bush' },
    ];
    const s = { round: 1, found: 0, tries: 0, at: 0, t: 0, peek: 0, shake: -1, shakeT: 0, show: 0, msg: '', msgT: 0, time: 45 };
    const pick = () => { s.at = Math.floor(Math.random() * spots.length); s.t = 0; s.tries = 0; s.show = 0; };
    pick();
    hint.textContent = nameText('猴丸子躲起來了！點樹叢、樹、石頭找找看。仔細看，牠有時會偷偷探出頭喔。');
    cv.onpointerdown = (e) => {
      if (s.show > 0) return;
      const p = toLocal(e);
      let best = -1, bd = 1e9;
      spots.forEach((sp, i) => { const d = Math.hypot(p.x - sp.x, p.y - sp.y); if (d < bd) { bd = d; best = i; } });
      if (bd > 70) return;
      s.tries++;
      if (best === s.at) { s.found++; s.show = 1.6; s.msg = '被你找到了！嘻嘻～'; s.msgT = 1.6; Audio2.sfx('giggle'); }
      else { s.shake = best; s.shakeT = 0.5; s.msg = ['不是這裡喔～', '嘻嘻，再找找！', '好像聽到笑聲……'][s.tries % 3]; s.msgT = 1.2; Audio2.sfx('pop'); if (s.tries >= 3) s.peek = 1.5; }
    };
    const drawSpot = (sp, i) => {
      const k = s.shake === i && s.shakeT > 0 ? Math.sin(s.shakeT * 40) * 4 : 0;
      g.save(); g.translate(sp.x + k, sp.y);
      if (sp.kind === 'tree') { g.fillStyle = '#7a5230'; g.fillRect(-10, 0, 20, 70); g.fillStyle = '#ffb6cd'; for (const [dx, dy, r] of [[0, -30, 48], [-34, 0, 34], [34, 0, 34]]) { g.beginPath(); g.arc(dx, dy, r, 0, 7); g.fill(); } }
      else if (sp.kind === 'rock') { g.fillStyle = '#a88a6c'; g.beginPath(); g.ellipse(0, 10, 62, 44, 0, 0, 7); g.fill(); g.fillStyle = '#c9ad8c'; g.beginPath(); g.ellipse(-12, 0, 36, 22, 0, 0, 7); g.fill(); }
      else { g.fillStyle = '#5aa845'; for (const [dx, dy, r] of [[0, -6, 38], [-30, 8, 28], [30, 8, 28]]) { g.beginPath(); g.arc(dx, dy, r, 0, 7); g.fill(); } g.fillStyle = '#ffc2d4'; for (const [dx, dy] of [[-14, -16], [16, -4], [-2, 14]]) { g.beginPath(); g.arc(dx, dy, 5, 0, 7); g.fill(); } }
      g.restore();
    };
    return {
      update(dt) {
        s.time -= dt; s.t += dt; s.shakeT -= dt; s.msgT -= dt; s.peek = Math.max(0, s.peek - dt);
        if (s.time <= 0) return finish({ score: s.found, text: `找到了 ${s.found} 次！` });
        if (s.t > 4 && Math.random() < dt * 0.35) s.peek = 1.1;
        if (s.show > 0) { s.show -= dt; if (s.show <= 0) { s.round++; if (s.round > 5) return finish({ score: s.found, text: `5 次全部找到了！` }); pick(); } }
        hud.textContent = `第 ${Math.min(s.round, 5)}/5 次　找到 ${s.found}　剩下 ${Math.ceil(s.time)} 秒`;
      },
      render() {
        const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#9fd6ff'); gr.addColorStop(1, '#ffe5ee');
        g.fillStyle = gr; g.fillRect(0, 0, W, H);
        g.fillStyle = '#9bd37f'; g.fillRect(0, 300, W, H - 300);
        const sp = spots[s.at];
        // 探頭或被找到時畫出猴丸子
        if (s.show > 0) draw(monkeyImg(ctx, 'laugh', 'up'), sp.x, sp.y - 40, 100, 118);
        else if (s.peek > 0) { g.save(); g.beginPath(); g.rect(0, 0, W, sp.y - 6); g.clip(); draw(monkeyImg(ctx, 'happy', 'idle'), sp.x + 26, sp.y + 30 - Math.sin(Math.min(1, s.peek) * Math.PI) * 40, 80, 94); g.restore(); }
        spots.forEach((p, i) => { if (!(s.show > 0 && i === s.at)) drawSpot(p, i); });
        if (s.msgT > 0) { g.fillStyle = '#fff'; g.beginPath(); g.roundRect ? g.roundRect(W / 2 - 110, 40, 220, 40, 20) : g.rect(W / 2 - 110, 40, 220, 40); g.fill(); g.fillStyle = '#4a2f22'; g.font = 'bold 18px sans-serif'; g.textAlign = 'center'; g.fillText(s.msg, W / 2, 67); g.textAlign = 'start'; }
      },
    };
  }

  // ---------- 堆雪人（冬季限定） ----------
  function snowGame(ctx) {
    const targets = [70, 52, 36]; // 三顆雪球的理想半徑
    const s = { stage: 0, r: 14, x: W / 2, y: 430, drag: false, last: null, placed: [], score: 0, time: 45, msg: '', msgT: 0, done: 0 };
    hint.textContent = nameText('拖著雪球在雪地上滾，滾到虛線圈的大小就放手，疊出一個雪人！');
    cv.onpointerdown = (e) => { const p = toLocal(e); if (Math.hypot(p.x - s.x, p.y - s.y) < s.r + 40) { s.drag = true; s.last = p; } };
    cv.onpointermove = (e) => {
      if (!s.drag) return;
      const p = toLocal(e);
      const d = Math.hypot(p.x - s.last.x, p.y - s.last.y);
      s.x = Math.max(s.r, Math.min(W - s.r, p.x)); s.y = Math.max(260, Math.min(H - 20 - s.r / 2, p.y));
      s.r = Math.min(110, s.r + d * 0.045); s.last = p;
      if (d > 4 && Math.random() < 0.2) Audio2.sfx('tick');
    };
    cv.onpointerup = () => {
      if (!s.drag) return; s.drag = false;
      const t = targets[s.stage], diff = Math.abs(s.r - t) / t;
      const pts = diff < 0.12 ? 3 : diff < 0.3 ? 2 : 1;
      if (s.r < t * 0.5) { s.msg = '還太小了，再滾大一點！'; s.msgT = 1.4; return; }
      s.score += pts; s.placed.push(Math.min(s.r, t * 1.35));
      s.msg = pts === 3 ? '剛剛好！' : pts === 2 ? '還不錯～' : '有點歪歪的，哈哈！'; s.msgT = 1.4;
      Audio2.sfx(pts === 3 ? 'sparkle' : 'pop');
      s.stage++; s.r = 14; s.x = W / 2 + (Math.random() - 0.5) * 120; s.y = 460;
      if (s.stage >= 3) { s.done = 2.5; s.msg = nameText('雪人完成了！紅蘿蔔給雪人當鼻子就好，猴丸子才不要吃～'); s.msgT = 2.5; Audio2.sfx('level'); }
    };
    return {
      update(dt) {
        s.msgT -= dt;
        if (s.done > 0) { s.done -= dt; if (s.done <= 0) return finish({ score: s.score, text: `雪人完成！得到 ${s.score} 顆星` }); return; }
        s.time -= dt; if (s.time <= 0) return finish({ score: s.score, text: `堆了 ${s.placed.length} 顆雪球！` });
        hud.textContent = `雪球 ${s.stage + 1}/3　星星 ${s.score}　剩下 ${Math.ceil(s.time)} 秒`;
      },
      render() {
        const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#a9c2e2'); gr.addColorStop(1, '#eef4fb');
        g.fillStyle = gr; g.fillRect(0, 0, W, H);
        g.fillStyle = '#fff'; g.fillRect(0, 250, W, H - 250);
        // 已經疊好的雪人
        let by = 240, sx = 80;
        s.placed.forEach((r, i) => { const rr = r * 0.6; g.fillStyle = '#fff'; g.strokeStyle = '#c9d6e8'; g.lineWidth = 3; g.beginPath(); g.arc(sx, by - rr, rr, 0, 7); g.fill(); g.stroke(); if (i === 2) { g.fillStyle = '#333'; g.beginPath(); g.arc(sx - 7, by - rr - 4, 3, 0, 7); g.arc(sx + 7, by - rr - 4, 3, 0, 7); g.fill(); g.fillStyle = '#ff8a2a'; g.beginPath(); g.moveTo(sx, by - rr + 2); g.lineTo(sx + 18, by - rr + 5); g.lineTo(sx, by - rr + 8); g.fill(); } by -= rr * 1.7; });
        if (s.stage < 3) {
          const t = targets[s.stage];
          g.setLineDash([8, 6]); g.strokeStyle = '#7fa6d8'; g.lineWidth = 3; g.beginPath(); g.arc(s.x, s.y, t, 0, 7); g.stroke(); g.setLineDash([]);
          g.fillStyle = '#fff'; g.strokeStyle = '#b8c8de'; g.lineWidth = 3; g.beginPath(); g.arc(s.x, s.y, s.r, 0, 7); g.fill(); g.stroke();
          g.fillStyle = '#e6eef8'; g.beginPath(); g.arc(s.x + s.r * 0.25, s.y + s.r * 0.3, s.r * 0.5, 0, 7); g.fill();
        }
        draw(monkeyImg(ctx, s.done > 0 ? 'laugh' : 'happy', 'up'), W - 70, 190, 90, 106);
        if (s.msgT > 0) { g.fillStyle = 'rgba(255,255,255,.95)'; g.fillRect(10, 40, W - 20, 44); g.fillStyle = '#4a2f22'; g.font = 'bold 15px sans-serif'; g.textAlign = 'center'; g.fillText(s.msg, W / 2, 68); g.textAlign = 'start'; }
      },
    };
  }

  // ---------- 泡溫泉（冬季） ----------
  function onsenGame(ctx) {
    // 溫泉池位置（畫面 360×600 座標）；之後有 bg_onsen 圖時依圖調整
    const P = { x: 181, y: 412, rx: 125, ry: 45, water: 405 };
    const OUT = { x: 80, y: 350 }, IN = { x: 165, y: 397 };
    const bg = img('bg_onsen', () => assetImage('bg_onsen', () => '<svg xmlns="http://www.w3.org/2000/svg" width="2" height="2"/>'));
    const s = { t: 40, inW: false, x: OUT.x, y: OUT.y, jump: 0, from: null, to: null, time: 20, comfy: 0, yuzu: [], gotY: 0, msg: '', msgT: 0, snow: [], steam: [], nextY: 1.5, ripple: 0 };
    for (let i = 0; i < 40; i++) s.snow.push({ x: Math.random() * W, y: Math.random() * H, v: 20 + Math.random() * 30, r: 1.5 + Math.random() * 2.5 });
    hint.textContent = nameText('點猴丸子讓牠跳進溫泉或爬上岸。溫度保持在綠色「好舒服」區最久分數最高；泡太久會頭暈，要上岸吹吹風。點漂來的柚子送給牠！');
    const say = (m) => { s.msg = m; s.msgT = 1.6; };
    const hopTo = (inW) => { s.inW = inW; s.from = { x: s.x, y: s.y }; s.to = inW ? IN : OUT; s.jump = 0.001; Audio2.sfx(inW ? 'splash' : 'pop'); if (inW) s.ripple = 1; };
    cv.onpointerdown = (e) => {
      const p = toLocal(e);
      for (const y of s.yuzu) if (!y.got && Math.hypot(p.x - y.x, p.y - y.y) < 28) { y.got = 1; s.gotY++; Audio2.sfx('sparkle'); say(s.inW ? '柚子香香的～好舒服！' : '柚子！等等我也要泡～'); return; }
      if (s.jump) return;
      if (Math.abs(p.x - s.x) < 60 && p.y > s.y - 120 && p.y < s.y + 40) hopTo(!s.inW);
      else if (!s.inW && Math.hypot((p.x - P.x) / P.rx, (p.y - P.y) / P.ry) < 1.2) hopTo(true);
      else if (s.inW && p.y < P.y - P.ry - 10) hopTo(false);
    };
    const zone = () => s.t < 45 ? 'cold' : s.t > 85 ? 'hot' : 'ok';
    return {
      update(dt) {
        s.time -= dt;
        if (s.time <= 0) { const sc = Math.round(s.comfy) + s.gotY * 2; return finish({ score: sc, text: sc >= 16 ? `泡得暖呼呼！舒服分數 ${sc}` : `泡了溫泉！舒服分數 ${sc}` }); }
        if (s.jump) { s.jump = Math.min(1, s.jump + dt * 2.2); const k = s.jump; s.x = s.from.x + (s.to.x - s.from.x) * k; s.y = s.from.y + (s.to.y - s.from.y) * k - Math.sin(k * Math.PI) * 70; if (k >= 1) s.jump = 0; }
        const before = zone();
        s.t = Math.max(0, Math.min(110, s.t + (s.inW && !s.jump ? 9 : -13) * dt));
        const z = zone();
        if (z === 'ok' && s.inW) s.comfy += dt;
        if (z !== before) { if (z === 'hot') { say('好燙……頭暈暈的～（點牠上岸）'); Audio2.sfx('puff'); } else if (z === 'cold') say(s.inW ? '' : '好冷好冷！想泡回去～'); else if (s.inW) { say('啊～好舒服～'); Audio2.sfx('heart'); } }
        s.msgT -= dt; s.ripple = Math.max(0, s.ripple - dt);
        for (const f of s.snow) { f.y += f.v * dt; f.x += Math.sin(f.y / 30) * 0.3; if (f.y > H) { f.y = -5; f.x = Math.random() * W; } }
        if (Math.random() < dt * 8) s.steam.push({ x: P.x + (Math.random() - 0.5) * P.rx * 1.6, y: P.water, a: 0.35, r: 10 + Math.random() * 10 });
        for (const st of s.steam) { st.y -= 22 * dt; st.r += 10 * dt; st.a -= 0.3 * dt; } s.steam = s.steam.filter(x => x.a > 0);
        s.nextY -= dt; if (s.nextY <= 0) { s.nextY = 3 + Math.random() * 2; s.yuzu.push({ x: P.x + P.rx * 0.9, y: P.water + 14, vx: -(18 + Math.random() * 10), ph: 0 }); }
        for (const y of s.yuzu) { y.x += y.vx * dt; y.ph += dt * 3; y.y = P.water + 14 + Math.sin(y.ph) * 3; }
        s.yuzu = s.yuzu.filter(y => !y.got && y.x > P.x - P.rx * 0.9);
        hud.textContent = `舒服 ${Math.round(s.comfy)} 秒　🍊 ${s.gotY}　剩下 ${Math.ceil(s.time)} 秒`;
      },
      render() {
        const photo = bg.complete && bg.naturalWidth > 10;
        if (photo) { const k = Math.max(W / bg.naturalWidth, H / bg.naturalHeight); const w = bg.naturalWidth * k, h = bg.naturalHeight * k; g.drawImage(bg, (W - w) / 2, (H - h) / 2, w, h); }
        else {
          const sky = g.createLinearGradient(0, 0, 0, 300); sky.addColorStop(0, '#9fb6d6'); sky.addColorStop(1, '#dfe8f3'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
          g.fillStyle = '#7e93ad'; g.beginPath(); g.moveTo(0, 230); g.lineTo(90, 140); g.lineTo(170, 210); g.lineTo(270, 120); g.lineTo(W, 200); g.lineTo(W, 300); g.lineTo(0, 300); g.fill();
          g.fillStyle = '#f2f6fb'; g.beginPath(); g.moveTo(70, 160); g.lineTo(90, 140); g.lineTo(110, 160); g.fill(); g.beginPath(); g.moveTo(250, 140); g.lineTo(270, 120); g.lineTo(292, 140); g.fill();
          for (const [tx, ty, ts] of [[30, 290, 1], [330, 280, 1.1], [300, 300, 0.8]]) { g.fillStyle = '#3f6b55'; g.beginPath(); g.moveTo(tx, ty - 90 * ts); g.lineTo(tx - 30 * ts, ty); g.lineTo(tx + 30 * ts, ty); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(tx, ty - 90 * ts); g.lineTo(tx - 12 * ts, ty - 55 * ts); g.lineTo(tx + 12 * ts, ty - 55 * ts); g.fill(); }
          g.fillStyle = '#f7faff'; g.fillRect(0, 290, W, H - 290);
          // 岩石池
          g.fillStyle = '#8a8f99'; g.beginPath(); g.ellipse(P.x, P.y + 6, P.rx + 18, P.ry + 16, 0, 0, 7); g.fill();
          for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; g.fillStyle = i % 2 ? '#9aa0aa' : '#7c818b'; g.beginPath(); g.ellipse(P.x + Math.cos(a) * (P.rx + 12), P.y + 6 + Math.sin(a) * (P.ry + 10), 22, 13, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(P.x + Math.cos(a) * (P.rx + 12), P.y + Math.sin(a) * (P.ry + 10) - 2, 16, 5, 0, 0, 7); g.fill(); }
          const wg = g.createRadialGradient(P.x, P.y, 10, P.x, P.y, P.rx); wg.addColorStop(0, '#8fd6d0'); wg.addColorStop(1, '#5fb3b8'); g.fillStyle = wg; g.beginPath(); g.ellipse(P.x, P.y, P.rx, P.ry, 0, 0, 7); g.fill();
          // 岸邊石頭（猴丸子上岸處）
          g.fillStyle = '#8a8f99'; g.beginPath(); g.ellipse(OUT.x, OUT.y + 8, 52, 16, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(OUT.x, OUT.y + 2, 44, 7, 0, 0, 7); g.fill();
          // 小木桶
          g.fillStyle = '#c58a4e'; g.fillRect(300, 300, 34, 30); g.fillStyle = '#8a5a2e'; g.fillRect(300, 306, 34, 3); g.fillRect(300, 322, 34, 3);
        }
        if (s.ripple > 0) { g.strokeStyle = `rgba(255,255,255,${s.ripple})`; g.lineWidth = 3; g.beginPath(); g.ellipse(IN.x, P.water + 4, 40 + (1 - s.ripple) * 60, 10 + (1 - s.ripple) * 12, 0, 0, 7); g.stroke(); }
        // 猴丸子
        const z = zone();
        const ex = s.jump ? 'surprise' : z === 'hot' ? 'sick' : z === 'cold' ? 'scared' : s.inW ? 'love' : 'happy';
        const mw = 118, mh = 138;
        g.save();
        if (s.inW && !s.jump) { g.beginPath(); g.rect(0, 0, W, P.water + 8); g.clip(); }
        const shake = z === 'cold' && !s.jump ? Math.sin(performance.now() / 30) * 2 : 0;
        draw(monkeyImg(ctx, ex, 'idle'), s.x + shake, s.y - mh / 2 + (s.inW && !s.jump ? 52 : 0), mw, mh);
        if (z === 'hot') { g.fillStyle = 'rgba(255,80,60,.18)'; g.beginPath(); g.arc(s.x, s.y - mh / 2 + 52, 42, 0, 7); g.fill(); }
        g.restore();
        // 頭上毛巾（泡得舒服時）
        if (s.inW && !s.jump && z !== 'cold') { const hy = s.y - mh + 52 + 33; g.fillStyle = '#fff'; g.strokeStyle = '#d9e2ec'; g.lineWidth = 2; g.beginPath(); g.roundRect ? g.roundRect(s.x - 22, hy - 10, 44, 14, 6) : g.rect(s.x - 22, hy - 10, 44, 14); g.fill(); g.stroke(); g.fillStyle = '#9fd0ff'; g.fillRect(s.x - 20, hy - 5, 40, 2); }
        if (s.inW && !s.jump) { g.fillStyle = 'rgba(143,214,208,.55)'; g.beginPath(); g.ellipse(IN.x, P.water + 10, 46, 8, 0, 0, 7); g.fill(); }
        // 柚子
        for (const y of s.yuzu) { g.fillStyle = '#ffcf33'; g.beginPath(); g.arc(y.x, y.y, 12, 0, 7); g.fill(); g.fillStyle = '#5c9a3a'; g.beginPath(); g.ellipse(y.x + 3, y.y - 12, 5, 3, 0.5, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(y.x - 4, y.y - 4, 3, 0, 7); g.fill(); }
        // 熱氣、雪
        for (const st of s.steam) { g.fillStyle = `rgba(255,255,255,${st.a})`; g.beginPath(); g.arc(st.x, st.y, st.r, 0, 7); g.fill(); }
        g.fillStyle = '#fff'; for (const f of s.snow) { g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.fill(); }
        if (z === 'hot' && s.inW) { g.fillStyle = '#ff6b4a'; g.font = 'bold 20px sans-serif'; g.fillText('♨', s.x + 30, s.y - 40 + Math.sin(performance.now() / 200) * 4); }
        if (z === 'cold' && !s.inW) { g.fillStyle = '#7fb0e8'; g.font = 'bold 18px sans-serif'; g.fillText('ㄎㄎㄎ', s.x + 30, s.y - 100); }
        // 溫度條
        const bx = 20, by = 70, bw = W - 40;
        g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(bx - 6, by - 22, bw + 12, 42);
        g.fillStyle = '#9cc8f0'; g.fillRect(bx, by, bw * 0.45 / 1.1, 12);
        g.fillStyle = '#7ccf6a'; g.fillRect(bx + bw * 0.45 / 1.1, by, bw * 0.40 / 1.1, 12);
        g.fillStyle = '#ff8a6a'; g.fillRect(bx + bw * 0.85 / 1.1, by, bw * 0.25 / 1.1, 12);
        const mx = bx + bw * s.t / 110; g.fillStyle = '#4a2f22'; g.beginPath(); g.moveTo(mx, by - 2); g.lineTo(mx - 7, by - 12); g.lineTo(mx + 7, by - 12); g.fill();
        g.font = 'bold 12px sans-serif'; g.fillStyle = '#4a2f22'; g.textAlign = 'center';
        g.fillText('冷', bx + bw * 0.2, by - 6 + 30); g.fillText('好舒服', bx + bw * 0.59, by - 6 + 30); g.fillText('太燙', bx + bw * 0.88, by - 6 + 30); g.textAlign = 'start';
        if (s.msgT > 0 && s.msg) { g.fillStyle = 'rgba(255,255,255,.95)'; g.fillRect(20, 130, W - 40, 40); g.fillStyle = '#4a2f22'; g.font = 'bold 16px sans-serif'; g.textAlign = 'center'; g.fillText(nameText(s.msg), W / 2, 156); g.textAlign = 'start'; }
      },
    };
  }

  const LIST = {
    vine: { name: '盪藤蔓', make: vineGame, season: -1 },
    hide: { name: '躲貓貓', make: hideGame, season: 0 },
    swim: { name: '學游泳', make: swimGame, season: 1 },
    dive: { name: '學跳水', make: diveGame, season: 1 },
    catch: { name: '接柿子', make: catchGame, season: 2 },
    snow: { name: '堆雪人', make: snowGame, season: 3 },
    onsen: { name: '泡溫泉', make: onsenGame, season: 3 },
  };

  return {
    LIST,
    start(id, container, ctx, onEnd) {
      setup(container);
      game = LIST[id].make(ctx); game.last = 0; endCb = onEnd; running = true;
      raf = requestAnimationFrame(loop);
    },
    stop() { if (running) finish(null); },
  };
})();
