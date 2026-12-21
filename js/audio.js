// 猴丸子養成：音樂與音效（WebAudio 即時合成；可用 assets/sfx/<名稱>.mp3 替換）
// 背景音樂：assets/music_spring|summer|autumn|winter.mp3（wu 提供），讀不到時退回即時合成。
'use strict';

const Audio2 = (() => {
  let ctx = null, master = null, musicGain = null, sfxGain = null;
  let musicOn = true, sfxOn = true, curSeason = -1, timer = null, step = 0;

  // 每季：音階（MIDI）、速度、音色
  const THEMES = [
    { scale: [72, 74, 76, 79, 81, 84, 86], bass: [48, 53, 55, 52], bpm: 92, wave: 'triangle' },  // 春：明亮
    { scale: [74, 76, 78, 81, 83, 86, 88], bass: [50, 55, 57, 54], bpm: 108, wave: 'square' },   // 夏：輕快
    { scale: [69, 72, 74, 76, 79, 81, 84], bass: [45, 50, 52, 48], bpm: 84, wave: 'triangle' },  // 秋：溫暖
    { scale: [76, 79, 81, 83, 86, 88, 91], bass: [52, 57, 55, 50], bpm: 72, wave: 'sine' },      // 冬：音樂盒
    { scale: [72, 74, 76, 79, 81, 84], bass: [48, 45, 53, 55], bpm: 76, wave: 'sine' },          // 劇情
  ];
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

  // iPhone 靜音鍵會把網頁音效一起關掉：改成「媒體播放」模式，並播一段無聲音檔讓聲音能出來
  let silent = null;
  function iosUnmute() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    if (silent) { if (silent.paused) silent.play().catch(() => {}); return; }
    try {
      silent = new Audio('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=');
      silent.loop = true; silent.setAttribute('playsinline', ''); silent.volume = 0.01;
      silent.play().catch(() => {});
    } catch (e) {}
  }
  function ensure() {
    iosUnmute();
    if (ctx) { if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return true; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = muted ? 0 : 0.8; master.connect(ctx.destination);
      musicGain = ctx.createGain(); musicGain.gain.value = musicOn ? 0.16 * vol / 0.7 : 0; musicGain.connect(master);
      sfxGain = ctx.createGain(); sfxGain.gain.value = sfxLevel(); sfxGain.connect(master);
      SFX_FILES.forEach(loadFile);
      return true;
    } catch (e) { return false; }
  }

  function tone(freq, t, dur, type, gain, dest, slide) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.05);
  }

  // 生成式旋律：每拍一個音，帶簡單樂句記憶，聽起來不會太亂
  let phrase = [];
  function tick(theme) {
    if (!ctx || !musicOn) return;
    const T = THEMES[theme], beat = 60 / T.bpm, t = ctx.currentTime + 0.05;
    if (step % 16 === 0) {
      phrase = [];
      let idx = 2;
      for (let i = 0; i < 8; i++) { idx = Math.max(0, Math.min(T.scale.length - 1, idx + [-2, -1, 0, 1, 1, 2][Math.floor(Math.random() * 6)])); phrase.push(Math.random() < 0.2 ? null : T.scale[idx]); }
    }
    const n = phrase[step % 8];
    if (n) tone(mtof(n), t, beat * 1.6, T.wave === 'square' ? 'triangle' : T.wave, T.wave === 'square' ? 0.18 : 0.25, musicGain);
    if (step % 4 === 0) {
      const b = T.bass[(step / 4) % T.bass.length | 0];
      tone(mtof(b), t, beat * 3.8, 'sine', 0.3, musicGain);
      tone(mtof(b + 7), t + beat * 0.02, beat * 3.6, 'sine', 0.12, musicGain);
    }
    if (theme === 3 && step % 2 === 1 && Math.random() < 0.5) tone(mtof(T.scale[6] + 12), t, 0.4, 'sine', 0.06, musicGain); // 冬天鈴鐺
    step++;
  }

  // ===== 四季背景音樂（mp3）：依季節自動切換，換季時淡出舊曲、淡入新曲 =====
  const NAMES = ['music_spring', 'music_summer', 'music_autumn', 'music_winter'];
  const TRIM = [0.9, 0.85, 1, 1.4];            // 各曲音量平衡（冬天那首比較小聲）
  const FADE = 2.5;                            // 淡入淡出秒數
  let vol = 0.7, fileBus = null, playing = -1, lastSeason = 0;
  const tracks = {};                           // theme → { a, g, failed }
  function bus() {
    if (!fileBus && ctx) { fileBus = ctx.createGain(); fileBus.gain.value = musicOn ? vol : 0; fileBus.connect(master); }
    return fileBus;
  }
  function track(theme) {
    if (tracks[theme]) return tracks[theme];
    const a = new Audio('assets/' + NAMES[theme] + '.mp3');
    a.loop = true; a.preload = 'auto'; a.setAttribute('playsinline', '');
    const t = { a, g: null, failed: false };
    a.onerror = () => { t.failed = true; if (playing === theme) { playing = -1; synth(theme); } };
    if (ctx) {
      try { const src = ctx.createMediaElementSource(a); t.g = ctx.createGain(); t.g.gain.value = 0; src.connect(t.g); t.g.connect(bus()); }
      catch (e) { t.g = null; }
    }
    if (!t.g) a.volume = 0;
    tracks[theme] = t;
    return t;
  }
  // 沒有 WebAudio 時，用 audio.volume 慢慢調
  function stepVol(a, to, sec, then) {
    clearInterval(a._fade);
    const from = a.volume, n = Math.max(1, Math.round(sec * 20)); let k = 0;
    a._fade = setInterval(() => { k++; a.volume = Math.max(0, Math.min(1, from + (to - from) * k / n)); if (k >= n) { clearInterval(a._fade); then && then(); } }, 50);
  }
  function fadeTo(t, theme, to, sec, then) {
    clearTimeout(t.stopT);
    if (t.g) {
      const now = ctx.currentTime, g = t.g.gain;
      g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(to, now + sec);
      if (then) t.stopT = setTimeout(then, sec * 1000 + 50);
    } else stepVol(t.a, to * (musicOn ? vol : 0), sec, then);
  }
  const level = (theme) => Math.min(1, TRIM[theme]);
  function stopSynth() { if (timer) clearInterval(timer); timer = null; }
  function synth(theme) {
    stopSynth(); step = 0;
    const beat = 60 / THEMES[theme].bpm;
    timer = setInterval(() => tick(theme), beat * 1000);
  }

  function music(theme) {
    if (theme === 4) theme = lastSeason;       // 劇情時沿用當季音樂
    else lastSeason = theme;
    curSeason = theme;
    if (!ensure()) return;
    const t = track(theme);
    if (t.failed) { if (playing >= 0) fadeOut(playing); playing = -1; synth(theme); return; }
    stopSynth();
    if (playing === theme) { if (musicOn && !document.hidden && t.a.paused) t.a.play().catch(() => {}); return; }
    if (playing >= 0) fadeOut(playing);
    playing = theme;
    try { t.a.currentTime = 0; } catch (e) {}
    if (musicOn && !document.hidden) t.a.play().catch(() => {});
    fadeTo(t, theme, level(theme), FADE);
  }
  function fadeOut(theme) {
    const o = tracks[theme]; if (!o) return;
    fadeTo(o, theme, 0, FADE, () => { if (playing !== theme) o.a.pause(); });
  }
  function applyVol() {
    if (fileBus) { const now = ctx.currentTime; fileBus.gain.cancelScheduledValues(now); fileBus.gain.setTargetAtTime(musicOn ? vol : 0, now, 0.08); }
    if (musicGain) musicGain.gain.value = musicOn ? 0.16 * vol / 0.7 : 0;
    Object.keys(tracks).forEach((k) => { const t = tracks[k]; if (!t.g && +k === playing) { clearInterval(t.a._fade); t.a.volume = musicOn ? vol * level(+k) : 0; } });
    const t = tracks[playing];
    if (t) { if (musicOn && !document.hidden) t.a.play().catch(() => {}); else if (!musicOn) t.a.pause(); }
  }
  // 切到別的分頁或手機鎖屏時暫停音樂，回來再繼續
  document.addEventListener('visibilitychange', () => {
    const t = tracks[playing]; if (!t) return;
    if (document.hidden) t.a.pause(); else if (musicOn) { ensure(); t.a.play().catch(() => {}); }
  });

  // ===================== 音效 =====================
  // 每個音效都是即時合成的暫代音。想換成自己的音檔：把檔案放到 assets/sfx/<名稱>.mp3，
  // 並把名稱加進 SFX_FILES，遊戲就會改播那個檔案（讀不到時自動退回合成音）。
  const SFX_FILES = [];
  const files = {};                            // name → AudioBuffer | 'loading' | 'missing'
  function loadFile(name) {
    if (files[name]) return;
    files[name] = 'loading';
    fetch('assets/sfx/' + name + '.mp3').then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); })
      .then((ab) => new Promise((ok, no) => ctx.decodeAudioData(ab, ok, no)))
      .then((b) => { files[name] = b; }).catch(() => { files[name] = 'missing'; });
  }
  function playBuf(b, opt = {}) {
    const s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = b; s.loop = !!opt.loop; g.gain.value = opt.gain ?? 1;
    if (opt.rate) s.playbackRate.value = opt.rate;
    s.connect(g); g.connect(opt.dest || sfxGain); s.start();
    return { s, g };
  }

  // 猴丸子的聲音會跟著長大變低：幼猴高、成猴低（main.js 用 setVoice 告訴這裡現在幾歲）
  let vp = 1.3;
  const VOICE_PITCH = { baby: 1.35, child: 1.2, teen: 1.05, adult: 0.92 };

  let noiseB = null;
  function noiseBuf() {
    if (noiseB) return noiseB;
    noiseB = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseB.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return noiseB;
  }
  // 濾波噪音：水聲、搓泡泡、咬蘋果、雷聲都靠它
  function noise(t, dur, o = {}) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf(); s.loop = true;
    f.type = o.type || 'bandpass'; f.Q.value = o.q ?? 1;
    f.frequency.setValueAtTime(o.f || 1000, t);
    if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + dur);
    const a = o.attack ?? 0.005, peak = o.gain ?? 0.3;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(o.dest || sfxGain);
    s.start(t, Math.random()); s.stop(t + dur + 0.05);
  }
  // 小猴子的叫聲：帶顫音的「咕～」，音高照著 pts 走（[時間比例, 頻率]）
  function voice(t, dur, pts, o = {}) {
    const k = o.pitch ?? vp, gain = (o.gain ?? 0.32) * 0.7;
    const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), lfo = ctx.createOscillator(), lg = ctx.createGain();
    const f = ctx.createBiquadFilter(), g = ctx.createGain(), mix2 = ctx.createGain();
    o1.type = 'sawtooth'; o2.type = 'sine'; mix2.gain.value = 1.6;
    lfo.frequency.value = o.vib || 6.5; lg.gain.value = (o.vibAmt ?? 0.025) * pts[0][1] * k;
    lfo.connect(lg); lg.connect(o1.frequency); lg.connect(o2.frequency);
    pts.forEach(([p, fr], idx) => {
      const tt = t + p * dur, v = fr * k;
      [o1, o2].forEach((o) => { if (idx === 0) o.frequency.setValueAtTime(v, tt); else o.frequency.exponentialRampToValueAtTime(v, tt); });
    });
    f.type = 'lowpass'; f.Q.value = 5; f.frequency.value = (o.bright || 2.6) * pts[0][1] * k;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + Math.min(0.04, dur * 0.2));
    g.gain.setValueAtTime(gain, t + dur * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o1.connect(f); o2.connect(mix2); mix2.connect(f); f.connect(g); g.connect(o.dest || sfxGain);
    [o1, o2, lfo].forEach((o) => { o.start(t); o.stop(t + dur + 0.05); });
  }
  function bell(f, t, dur, gain) {
    [[1, 1], [2.76, 0.35], [5.4, 0.15]].forEach(([m, a]) => tone(f * m, t, dur / m ** 0.3, 'sine', gain * a, sfxGain));
  }

  const SFX = {
    // ---- 介面 ----
    click: (t) => { tone(880, t, 0.07, 'sine', 0.35, sfxGain, 620); noise(t, 0.03, { f: 3000, q: 2, gain: 0.3 }); },
    pop: (t) => tone(660, t, 0.12, 'sine', 0.45, sfxGain, 990),
    tick: (t) => tone(1200, t, 0.04, 'square', 0.1, sfxGain),
    sparkle: (t) => { [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, t + i * 0.07, 0.3, 'sine', 0.22, sfxGain)); },
    heart: (t) => { tone(392, t, 0.12, 'sine', 0.4, sfxGain); tone(523, t + 0.1, 0.3, 'sine', 0.4, sfxGain); },
    level: (t) => { [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.12, 0.35, 'triangle', 0.32, sfxGain)); },
    grow: (t) => { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, t + i * 0.1, 0.5, 'triangle', 0.28, sfxGain)); [2093, 2637].forEach((f, i) => tone(f, t + 0.7 + i * 0.12, 0.8, 'sine', 0.12, sfxGain)); voice(t + 0.9, 0.5, [[0, 520], [0.5, 900], [1, 760]]); },
    friend: (t) => { bell(784, t, 1.2, 0.25); bell(1047, t + 0.18, 1.4, 0.25); voice(t + 0.45, 0.35, [[0, 600], [0.5, 950], [1, 800]], { gain: 0.25 }); voice(t + 0.8, 0.35, [[0, 700], [0.5, 1050], [1, 880]], { gain: 0.2, pitch: 1.1 }); },
    gift: (t) => { for (let i = 0; i < 4; i++) noise(t + i * 0.06, 0.08, { f: 4000, q: 0.8, gain: 0.55 }); },
    // ---- 吃東西 ----
    eat: (t) => { for (let i = 0; i < 4; i++) noise(t + i * 0.16, 0.07, { f: 900 + Math.random() * 400, q: 1.5, gain: 1.1 }); },
    crunch: (t) => {
      noise(t, 0.09, { type: 'highpass', f: 2200, gain: 1.0 }); noise(t + 0.01, 0.12, { f: 1400, q: 3, gain: 0.9 });
      for (let i = 1; i < 5; i++) noise(t + i * 0.17, 0.06, { type: 'highpass', f: 1800 + Math.random() * 800, gain: 0.7 });
    },
    apple: (t) => { voice(t, 0.22, [[0, 620], [1, 980]]); voice(t + 0.24, 0.32, [[0, 700], [0.4, 1100], [1, 900]]); SFX.sparkle(t + 0.4); },
    yum: (t) => { voice(t, 0.45, [[0, 330], [0.6, 460], [1, 420]], { gain: 0.22, bright: 1.6 }); tone(784, t + 0.35, 0.25, 'triangle', 0.25, sfxGain); },
    yuck: (t) => { voice(t, 0.32, [[0, 560], [1, 380]], { vib: 12, vibAmt: 0.05 }); voice(t + 0.38, 0.5, [[0, 520], [0.3, 560], [1, 300]], { vib: 12, vibAmt: 0.05 }); },
    no: (t) => { tone(400, t, 0.18, 'sawtooth', 0.2, sfxGain, 250); tone(300, t + 0.18, 0.22, 'sawtooth', 0.2, sfxGain, 180); },
    gulp: (t) => { tone(260, t, 0.1, 'sine', 0.45, sfxGain, 140); noise(t + 0.05, 0.06, { f: 600, q: 4, gain: 0.15 }); },
    burp: (t) => { voice(t, 0.28, [[0, 180], [1, 130]], { gain: 0.3, vib: 30, vibAmt: 0.08, bright: 1.5 }); },
    // ---- 洗澡 ----
    bubble: (t) => tone(500 + Math.random() * 500, t, 0.08, 'sine', 0.22, sfxGain, 1400),
    scrub: (t) => noise(t, 0.14, { f: 2500 + Math.random() * 1500, f2: 1800, q: 1.2, gain: 0.45, attack: 0.03 }),
    splash: (t) => { noise(t, 0.6, { type: 'lowpass', f: 4000, f2: 400, gain: 0.8 }); for (let i = 0; i < 4; i++) tone(400 + Math.random() * 600, t + 0.1 + i * 0.07, 0.08, 'sine', 0.15, sfxGain, 1200); },
    shower: (t) => { noise(t, 1.9, { f: 5000, q: 0.5, gain: 0.6, attack: 0.25 }); noise(t, 1.9, { f: 900, q: 0.7, gain: 0.3, attack: 0.3 }); },
    // ---- 猴丸子的叫聲 ----
    giggle: (t) => { for (let i = 0; i < 5; i++) voice(t + i * 0.09, 0.08, [[0, i % 2 ? 900 : 720], [1, i % 2 ? 820 : 660]], { gain: 0.25 }); },
    coo: (t) => { voice(t, 0.45, [[0, 430], [0.45, 720], [1, 540]], { vib: 5 }); voice(t + 0.55, 0.6, [[0, 460], [0.5, 780], [1, 600]], { vib: 5 }); },
    whimper: (t) => { for (let i = 0; i < 3; i++) voice(t + i * 0.32, 0.26, [[0, 640 - i * 40], [1, 470 - i * 40]], { vib: 14, vibAmt: 0.06, gain: 0.22 }); },
    sneeze: (t) => { voice(t, 0.35, [[0, 320], [1, 620]], { gain: 0.18 }); noise(t, 0.35, { f: 1500, q: 0.6, gain: 0.08, attack: 0.3 }); noise(t + 0.45, 0.16, { type: 'highpass', f: 2500, gain: 0.5 }); voice(t + 0.45, 0.12, [[0, 700], [1, 420]], { gain: 0.25 }); },
    yawn: (t) => { voice(t, 1.1, [[0, 300], [0.35, 520], [1, 220]], { vib: 4, gain: 0.22, bright: 1.6 }); noise(t, 1.1, { f: 900, q: 0.5, gain: 0.05, attack: 0.3 }); },
    puff: (t) => { voice(t, 0.3, [[0, 300], [1, 220]], { gain: 0.15, bright: 1.4 }); tone(200, t, 0.3, 'sine', 0.35, sfxGain, 120); },
    // ---- 天氣與驚嚇 ----
    thunder: (t) => {
      noise(t, 0.25, { type: 'highpass', f: 1500, gain: 0.5 });
      const len = 3, b = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate), d = b.getChannelData(0);
      let v = 0, a = 0;
      for (let i = 0; i < d.length; i++) { v = v * 0.985 + (Math.random() * 2 - 1) * 0.015; if (i % 2000 === 0) a = 0.5 + Math.random() * 0.8; d[i] = v * 7 * a * Math.pow(1 - i / d.length, 1.5); }
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 400;
      s.buffer = b; s.connect(f); f.connect(sfxGain); s.start(t + 0.05);
    },
    caw: (t) => {
      [0, 0.38, 0.8].forEach((d, i) => {
        const tt = t + d, o = ctx.createOscillator(), am = ctx.createOscillator(), ag = ctx.createGain(), f = ctx.createBiquadFilter(), g = ctx.createGain();
        o.type = 'sawtooth'; o.frequency.setValueAtTime(560 - i * 20, tt); o.frequency.exponentialRampToValueAtTime(380, tt + 0.28);
        am.frequency.value = 70; ag.gain.value = 0.5; am.connect(ag); ag.connect(g.gain);
        f.type = 'bandpass'; f.frequency.value = 1300; f.Q.value = 2.5;
        g.gain.setValueAtTime(0.0001, tt); g.gain.exponentialRampToValueAtTime(0.9, tt + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, tt + 0.3);
        o.connect(f); f.connect(g); g.connect(sfxGain); [o, am].forEach((x) => { x.start(tt); x.stop(tt + 0.35); });
        noise(tt, 0.25, { f: 2200, q: 2, gain: 0.08 });
      });
    },
    whoosh: (t) => noise(t, 0.4, { f: 400, f2: 2500, q: 1.5, gain: 1.0, attack: 0.15 }),
    // ---- 劇情 ----
    fireworks: (t) => {
      tone(700, t, 0.7, 'sine', 0.08, sfxGain, 2200);
      noise(t + 0.75, 1.2, { type: 'lowpass', f: 600, f2: 120, gain: 1.4 });
      for (let i = 0; i < 14; i++) noise(t + 0.95 + Math.random() * 0.9, 0.03, { type: 'highpass', f: 3000, gain: 0.4 + Math.random() * 0.3 });
    },
    bells: (t) => { [1319, 1047, 1175, 784, 0, 784, 1175, 1319, 1047].forEach((f, i) => f && bell(f, t + i * 0.32, 2.2, 0.16)); },
    cheer: (t) => {
      noise(t, 2.2, { f: 1100, q: 0.6, gain: 0.25, attack: 0.4 });
      for (let i = 0; i < 12; i++) voice(t + Math.random() * 1.6, 0.25, [[0, 500 + Math.random() * 400], [1, 800 + Math.random() * 500]], { gain: 0.1, pitch: 0.8 + Math.random() * 0.6 });
      for (let i = 0; i < 16; i++) noise(t + 0.2 + Math.random() * 1.6, 0.03, { f: 2000, q: 1, gain: 0.18 });
    },
    lullaby: (t) => { const N = [72, 76, 79, 76, 74, 72, 74, 76, 72, 0, 67, 72, 74, 76, 74, 72]; N.forEach((n, i) => { if (n) tone(mtof(n), t + i * 0.42, 0.8, 'sine', 0.2, sfxGain); }); },
  };

  function sfx(name) {
    if (!sfxOn || !ensure()) return;
    const b = files[name];
    if (b && b !== 'loading' && b !== 'missing') { playBuf(b); return; }
    if (!SFX[name]) return;
    try { SFX[name](ctx.currentTime + 0.01); } catch (e) {}
  }

  // 劇情裡角色說話時的小叫聲：每個角色音高不同
  const TALK = { hmz: 0, isshin: 1.25, daishi: 0.95, momo: 1.3, kuri: 1.5, yama: 0.6, boss: 0.7, toge: 0.95, ban: 1.05, mao: 1.15, baby: 1.6 };
  function talk(id) {
    if (!sfxOn || !ensure()) return;
    const fname = 'talk_' + id, b = files[fname];
    if (b && b !== 'loading' && b !== 'missing') { playBuf(b); return; }
    const k = id === 'hmz' ? vp : (TALK[id] || 1);
    const t = ctx.currentTime + 0.01, up = Math.random() < 0.5;
    try { voice(t, 0.16, [[0, up ? 520 : 640], [1, up ? 680 : 520]], { pitch: k, gain: 0.16 }); } catch (e) {}
  }

  // ===== 雨聲（一直下的環境音）=====
  const rainSrc = new Set();
  let rainNode = null, rainMuf = false;
  function rainApply() {
    const want = rainSrc.size > 0 && sfxOn;
    if (want && !rainNode && ensure()) {
      const g = ctx.createGain(), f = ctx.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = rainMuf ? 900 : 6000; g.gain.value = 0.0001; f.connect(g); g.connect(sfxGain);
      let s;
      const fb = files.rain;
      if (fb && fb !== 'loading' && fb !== 'missing') s = playBuf(fb, { loop: true, dest: f }).s;
      else {
        s = ctx.createBufferSource(); s.buffer = noiseBuf(); s.loop = true;
        const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900;
        const lp = ctx.createBiquadFilter(); lp.type = 'bandpass'; lp.frequency.value = 2500; lp.Q.value = 0.4;
        s.connect(hp); hp.connect(lp); lp.connect(f); s.start();
      }
      g.gain.linearRampToValueAtTime(0.22, ctx.currentTime + 1.5);
      const drops = setInterval(() => { if (!rainMuf && Math.random() < 0.6) tone(1500 + Math.random() * 2000, ctx.currentTime, 0.03, 'sine', 0.05, f, 900); }, 120);
      rainNode = { s, g, f, drops };
    } else if (!want && rainNode) {
      const n = rainNode; rainNode = null; clearInterval(n.drops);
      n.g.gain.cancelScheduledValues(ctx.currentTime); n.g.gain.setValueAtTime(n.g.gain.value, ctx.currentTime);
      n.g.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 1.2);
      setTimeout(() => { try { n.s.stop(); } catch (e) {} }, 1400);
    }
    if (rainNode) rainNode.f.frequency.setTargetAtTime(rainMuf ? 900 : 6000, ctx.currentTime, 0.2);
  }

  let muted = false;
  function applyMaster() { if (master) master.gain.setTargetAtTime(muted ? 0 : 0.8, ctx.currentTime, 0.05); }
  function sfxLevel() { return sfxOn ? 0.5 * Math.min(1.4, vol / 0.7) : 0; }
  function applySfx() { if (sfxGain) sfxGain.gain.setTargetAtTime(sfxLevel(), ctx.currentTime, 0.05); }

  return {
    unlock: ensure,
    music, sfx, talk,
    rain(on, key = 'main') { if (on) rainSrc.add(key); else rainSrc.delete(key); rainApply(); },
    rainMuffle(on) { rainMuf = !!on; rainApply(); },
    setVoice(stage) { vp = VOICE_PITCH[stage] || 1.2; },
    setMusic(on) { musicOn = on; applyVol(); },
    setVolume(v) { vol = Math.max(0, Math.min(1, v)); applyVol(); applySfx(); },
    setMute(on) { muted = !!on; applyMaster(); },
    get volume() { return vol; },
    setSfx(on) { sfxOn = on; applySfx(); rainApply(); },
    get state() { return ctx ? ctx.state : 'none'; },
    get musicOn() { return musicOn; }, get sfxOn() { return sfxOn; },
    reset() { curSeason = -1; },
    get playing() { return playing; },
    get names() { return Object.keys(SFX); },
    get files() { return Object.fromEntries(Object.entries(files).map(([k, v]) => [k, typeof v === 'string' ? v : 'ok'])); },
    get debug() { return Object.keys(tracks).map((k) => ({ k: +k, paused: tracks[k].a.paused, t: +tracks[k].a.currentTime.toFixed(1), g: tracks[k].g ? +tracks[k].g.gain.value.toFixed(2) : tracks[k].a.volume, bus: fileBus ? +fileBus.gain.value.toFixed(2) : null })); },
  };
})();
