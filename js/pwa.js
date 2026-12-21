// PWA：安裝到主畫面、離線快取更新、存檔碼匯出／匯入、持久保存。
// 在 Claude 網頁（iframe）裡只會啟用存檔碼，其餘自動略過。
(function () {
  'use strict';
  const KEY = 'hmz-save-v1';
  const inFrame = window.top !== window;
  const $ = (s) => document.querySelector(s);
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

  function note(text, btnText, onBtn) {
    let n = $('#pwaNote');
    if (!n) {
      n = document.createElement('div'); n.id = 'pwaNote';
      n.style.cssText = 'position:fixed;z-index:9999;left:50%;bottom:calc(16px + env(safe-area-inset-bottom));transform:translateX(-50%);background:#fff8ef;color:#4a2f22;border-radius:18px;padding:10px 14px;box-shadow:0 4px 18px rgba(0,0,0,.2);font-weight:700;display:flex;gap:10px;align-items:center;max-width:92vw';
      document.body.appendChild(n);
    }
    n.innerHTML = '';
    const t = document.createElement('span'); t.textContent = text; n.appendChild(t);
    if (btnText) { const b = document.createElement('button'); b.className = 'btn'; b.textContent = btnText; b.onclick = onBtn; n.appendChild(b); }
    const x = document.createElement('button'); x.className = 'btn sec'; x.textContent = '×'; x.onclick = () => n.remove(); n.appendChild(x);
    if (!btnText) setTimeout(() => n.isConnected && n.remove(), 3500);
  }

  // ---------- 存檔碼 ----------
  const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
  const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  async function pipe(u8, Stream) { return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new Stream('gzip'))).arrayBuffer()); }
  async function encode(json) {
    const raw = new TextEncoder().encode(json);
    if (window.CompressionStream) { try { return 'HMZ1:' + b64(await pipe(raw, CompressionStream)); } catch (e) {} }
    return 'HMZ0:' + b64(raw);
  }
  async function decode(code) {
    code = String(code).replace(/\s+/g, '');
    const m = /^HMZ([01]):(.+)$/.exec(code);
    if (!m) throw new Error('格式不對');
    let u8 = unb64(m[2]);
    if (m[1] === '1') { if (!window.DecompressionStream) throw new Error('這個瀏覽器太舊，無法讀取'); u8 = await pipe(u8, DecompressionStream); }
    const json = new TextDecoder().decode(u8);
    const d = JSON.parse(json);
    if (!d || typeof d !== 'object' || !('ageMs' in d)) throw new Error('不是這個遊戲的存檔');
    return json;
  }
  async function exportCode() {
    try { window.hmzSave && window.hmzSave(); } catch (e) {}
    const json = localStorage.getItem(KEY);
    if (!json) { note('還沒有存檔喔'); return; }
    const code = await encode(json);
    const box = $('#saveCode'); box.value = code; box.hidden = false; box.select();
    let copied = false;
    try { await navigator.clipboard.writeText(code); copied = true; } catch (e) {}
    note(copied ? '存檔碼已複製，貼到記事本或傳給自己保存' : '請全選下面的存檔碼並複製保存');
  }
  function downloadFile() {
    try { window.hmzSave && window.hmzSave(); } catch (e) {}
    const json = localStorage.getItem(KEY);
    if (!json) { note('還沒有存檔喔'); return; }
    encode(json).then((code) => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([code], { type: 'text/plain' }));
      const d = new Date(); a.download = `有你的地方-存檔-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}.txt`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    });
  }
  async function importCode(code) {
    let json;
    try { json = await decode(code); } catch (e) { note('讀不到存檔碼：' + e.message); return; }
    if (!confirm('匯入後會取代這台裝置目前的存檔，確定嗎？')) return;
    window.hmzNoSave = true;
    const d = JSON.parse(json); d.last = d.savedAt || Date.now();
    localStorage.setItem(KEY, JSON.stringify(d));
    location.reload();
  }

  function buildUI() {
    const row = $('#installRow');
    if (!row || $('#saveRow')) return;
    const box = document.createElement('div'); box.id = 'saveRow';
    box.innerHTML =
      '<h3>備份與搬家</h3>' +
      '<p class="note">存檔只存在這台裝置的瀏覽器裡。想備份、或從電腦搬到手機，就把存檔碼存起來，在另一台裝置「匯入」。</p>' +
      '<div class="setrow" style="flex-wrap:wrap;gap:8px"><button class="btn" id="btnExport">複製存檔碼</button><button class="btn sec" id="btnDl">下載存檔檔案</button></div>' +
      '<textarea id="saveCode" hidden readonly rows="3" style="width:100%;font-size:12px;word-break:break-all"></textarea>' +
      '<div class="setrow" style="flex-wrap:wrap;gap:8px"><button class="btn sec" id="btnImport">貼上存檔碼匯入</button><button class="btn sec" id="btnImportFile">從檔案匯入</button><input type="file" id="importFile" accept=".txt,text/plain" hidden></div>' +
      '<p class="note" id="persistNote"></p>';
    row.parentNode.insertBefore(box, row.nextSibling);
    $('#btnExport').onclick = exportCode;
    $('#btnDl').onclick = downloadFile;
    $('#btnImport').onclick = () => { const c = prompt('貼上存檔碼（HMZ 開頭）'); if (c) importCode(c); };
    $('#btnImportFile').onclick = () => $('#importFile').click();
    $('#importFile').onchange = (e) => { const f = e.target.files[0]; if (f) f.text().then(importCode); e.target.value = ''; };
    // 原本說明裡的「同步到雲端」只適用 Claude 版
    const oldNote = row.nextSibling && row.parentNode.querySelector('#saveRow + p.note');
    if (oldNote && !inFrame) oldNote.textContent = '安裝到主畫面後，可以像 App 一樣全螢幕開啟，也能離線玩。';
  }

  // ---------- 安裝 ----------
  let deferred = null;
  function showInstall(label, onClick) {
    const row = $('#installRow'); if (!row) return;
    row.hidden = false;
    row.firstChild.textContent = label + ' ';
    $('#btnInstall').onclick = onClick;
    const sb = $('#startInstall');
    if (sb) { sb.hidden = false; sb.onclick = (e) => { e.stopPropagation(); onClick(); }; }
  }
  function iosHelp() { note('在 Safari 按下方「分享」按鈕 ⎙，再選「加入主畫面」'); }
  function setupInstall() {
    if (inFrame || standalone) return;
    // 開始畫面的小按鈕
    const card = $('#start .card2');
    if (card && !$('#startInstall')) {
      const b = document.createElement('button'); b.id = 'startInstall'; b.className = 'btn sec'; b.hidden = true;
      b.textContent = '＋ 安裝到主畫面'; b.style.cssText = 'margin-top:10px;font-size:14px';
      b.addEventListener('pointerdown', (e) => e.stopPropagation());
      card.appendChild(b);
    }
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault(); deferred = e;
      showInstall('安裝成 App', async () => {
        if (!deferred) return;
        deferred.prompt();
        const r = await deferred.userChoice.catch(() => null);
        deferred = null;
        if (r && r.outcome === 'accepted') { $('#installRow').hidden = true; const sb = $('#startInstall'); if (sb) sb.hidden = true; }
      });
    });
    window.addEventListener('appinstalled', () => { note('安裝好了！之後從主畫面圖示開啟'); });
    if (isIOS) showInstall('加入主畫面', iosHelp);
  }

  // ---------- 持久保存 ----------
  async function setupPersist() {
    const pn = $('#persistNote');
    if (!navigator.storage || !navigator.storage.persist) return;
    try {
      let ok = await navigator.storage.persisted();
      if (!ok) ok = await navigator.storage.persist();
      if (pn) pn.textContent = ok ? '✓ 瀏覽器已同意長期保存這個遊戲的資料。' : '提醒：瀏覽器沒有承諾長期保存，建議偶爾備份存檔碼，或安裝到主畫面。';
    } catch (e) {}
  }

  // ---------- 離線快取與更新 ----------
  function setupSW() {
    if (inFrame || !('serviceWorker' in navigator)) return;
    if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') return;
    let reloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (reloading) return; reloading = true; try { window.hmzSave && window.hmzSave(); } catch (e) {} location.reload(); });
    navigator.serviceWorker.register('sw.js').then((reg) => {
      const offer = (w) => note('有新版本！', '更新', () => w.postMessage('skipWaiting'));
      if (reg.waiting && navigator.serviceWorker.controller) offer(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const w = reg.installing;
        w && w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) offer(w); });
      });
      // 背景把圖片全部存起來，之後離線也能玩
      navigator.serviceWorker.ready.then((r) => setTimeout(() => r.active && r.active.postMessage('warm'), 4000));
      // 開著很久時，每小時檢查一次新版本
      setInterval(() => reg.update().catch(() => {}), 3600 * 1000);
    }).catch(() => {});
  }

  function init() { buildUI(); setupInstall(); setupPersist(); setupSW(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
