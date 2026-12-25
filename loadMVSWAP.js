/* ═══════════════════════════════════════════════════════════════════
   loadMVSWAP.js — hosted Swap.js
   - Firebase init (full config) for auth + functions + RTDB
   - Swap panel (minimal here) + existing features hook
   - Pass detail fetch (MIMAS)
   - Read-only QR block (captures docDef.qr → show → copy)
   - DEMO QR PDF generator (watermarked, separate — NOT the official pass)
   - createPdfRecord → Firebase callable → share link
   - Route/map features (your existing swpOpenFullRouteSelector body)
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* ── 0) Firebase config (full — auth + functions + RTDB) ── */
  const FIREBASE_CONFIG = {
    apiKey: "AIzaSyCQXFVVGKoESiXvRSNvcdOCHk3JJRauweo",
    authDomain: "bypass-menu.firebaseapp.com",
    projectId: "bypass-menu",
    storageBucket: "bypass-menu.firebasestorage.app",
    messagingSenderId: "727948786192",
    appId: "1:727948786192:android:6b6097bdb6958b9afe2895",
    databaseURL: "https://bypass-menu-default-rtdb.firebaseio.com"
  };

  const loadScript = (src) => new Promise((res, rej) => {
    if ([...document.scripts].some(s => s.src === src)) return res();
    const s = document.createElement('script');
    s.src = src; s.async = false;
    s.onload = res; s.onerror = () => rej(new Error('load fail ' + src));
    document.head.appendChild(s);
  });

  async function ensureFirebase() {
    const VER = '10.12.2';
    if (!window.firebase) await loadScript(`https://www.gstatic.com/firebasejs/${VER}/firebase-app-compat.js`);
    if (!firebase.auth)       await loadScript(`https://www.gstatic.com/firebasejs/${VER}/firebase-auth-compat.js`);
    if (!firebase.functions)  await loadScript(`https://www.gstatic.com/firebasejs/${VER}/firebase-functions-compat.js`);
    if (!firebase.database)   await loadScript(`https://www.gstatic.com/firebasejs/${VER}/firebase-database-compat.js`);
    const app = firebase.apps.find(a => a.options?.projectId === FIREBASE_CONFIG.projectId)
             || firebase.initializeApp(FIREBASE_CONFIG, 'swap-panel');
    return app;
  }

  /* ── 1) MIMAS helpers (read-only) ── */
  const mimasAuth = () => JSON.parse(localStorage.getItem('mts-https://mimas.tn.gov.in/0.2-AuthData') || 'null');
  const mimasHeaders = () => {
    const a = mimasAuth();
    return { 'Content-Type': 'application/json', Authorization: 'Bearer ' + (a?.authToken || '') };
  };
  const MIMAS_BASE = 'https://mimas.tn.gov.in/0.2';
  const mimasPost = (path, body) =>
    fetch(MIMAS_BASE + path, { method: 'POST', credentials: 'include', headers: mimasHeaders(), body: JSON.stringify(body) })
      .then(r => r.json());

  async function getTransitPassDetail(passId) {
    if (!passId) return null;
    const pj = await mimasPost('/api/edit/transitpass', { pass_id: Number(passId) }).catch(() => null);
    return pj?.Data?.[0] || pj?.Data || null;
  }

  async function getTransitList() {
    const lr = await fetch(MIMAS_BASE + '/api/list/transitpass', { credentials: 'include', headers: mimasHeaders() }).then(r => r.json()).catch(() => null);
    return Array.isArray(lr?.Data) ? lr.Data : (Array.isArray(lr?.data) ? lr.data : []);
  }

  /* ── 2) state ── */
  window.__SWP_STATE = window.__SWP_STATE || {
    pass: null,
    passId: null,
    qr: window.__SWP_APP_QR_URLS || [],
    shareLink: null
  };

  /* ── 3) QR capture from pdfMake docDef (read-only — no docDef change) ── */
  function installQrCapture() {
    if (!window.pdfMake || window.__swpQrCaptureInstalled) return;
    window.__swpQrCaptureInstalled = true;
    const orig = window.pdfMake.createPdf;
    window.pdfMake.createPdf = function (docDef) {
      try {
        const qrs = [];
        const walk = o => {
          if (!o || typeof o !== 'object') return;
          if (o.qr) qrs.push(String(o.qr));
          if (Array.isArray(o)) o.forEach(walk);
          else Object.values(o).forEach(walk);
        };
        walk(docDef?.content);
        if (qrs.length) {
          window.__SWP_APP_QR_URLS = [...new Set([...(window.__SWP_APP_QR_URLS || []), ...qrs])];
          window.__SWP_STATE.qr = window.__SWP_APP_QR_URLS;
          // update the read-only QR UI if present
          const inp = document.getElementById('__swpQrInput');
          const btn = document.getElementById('__swpQrCopy');
          const st  = document.getElementById('__swpQrStatus');
          if (inp && !inp.value && window.__SWP_APP_QR_URLS[0]) {
            inp.value = window.__SWP_APP_QR_URLS[0];
            if (btn) btn.disabled = false;
            if (st) st.textContent = 'QR captured from app — ' + window.__SWP_APP_QR_URLS[0].slice(0, 46) + '…';
            try { sessionStorage.setItem('__swpAppQr_' + (window.__SWP_STATE.passId || 'x'), window.__SWP_APP_QR_URLS[0]); } catch {}
          }
          console.log('QR captured from docDef:', window.__SWP_APP_QR_URLS);
        }
      } catch {}
      return orig.apply(this, arguments);   // ← no change to the docDef (read-only capture)
    };
  }

  /* ── 4) QR helpers (render a QR image dataURL for demo) ── */
  async function makeQrDataUrl(text, size = 400) {
    if (!text) return '';
    // try qrcode lib
    try {
      if (!window.QRCode) await loadScript('https://unpkg.com/qrcode@1.5.3/build/qrcode.min.js');
      if (window.QRCode) {
        const c = document.createElement('canvas');
        await new Promise((res, rej) => window.QRCode.toCanvas(c, text, { width: size, margin: 1, errorCorrectionLevel: 'M' }, e => e ? rej(e) : res()));
        return c.toDataURL('image/png');
      }
    } catch {}
    // fallback: api.qrserver.com → blob → dataURL
    try {
      const imgUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(text)}`;
      const blob = await fetch(imgUrl).then(r => r.blob());
      return await new Promise(res => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(blob); });
    } catch { return ''; }
  }

  /* ── 5) DEMO QR PDF (separate, watermarked — NOT the official pass) ── */
  async function generateDemoQrPdf(qrContent) {
    if (!qrContent) return alert('Enter QR content first');
    if (!window.pdfMake) return alert('pdfMake not loaded');
    const qrDataUrl = await makeQrDataUrl(qrContent, 400);
    if (!qrDataUrl) return alert('Could not render QR');
    const P = window.__SWP_STATE.pass || {};
    const passCode = P.pass_code || P.transit_number || '';
    const consignee = P.consignee_address || '';
    const docDef = {
      pageSize: 'A4',
      pageMargins: [30, 30, 30, 30],
      watermark: { text: 'DEMO', color: '#f59e0b', opacity: 0.12, bold: true, fontSize: 90 },
      content: [
        { text: 'DEMO — NOT AN OFFICIAL TRANSIT PASS', fontSize: 22, bold: true, color: '#b91c1c', alignment: 'center' },
        { text: 'FOR TESTING ONLY — NO LEGAL VALIDITY', fontSize: 12, bold: true, color: '#b91c1c', alignment: 'center', margin: [0, 2, 0, 14] },
        { text: 'Pass: ' + passCode, fontSize: 12, bold: true, alignment: 'center' },
        { text: 'Consignee: ' + consignee, fontSize: 10, alignment: 'center', margin: [0, 2, 0, 12] },
        { image: qrDataUrl, width: 260, alignment: 'center' },
        { text: qrContent, fontSize: 8, alignment: 'center', color: '#555', margin: [0, 6, 0, 14] },
        { text: 'This is a demo document generated locally. It is NOT issued by the Department of Geology & Mining and has no legal validity. The official pass PDF and its verification QR are unchanged.', fontSize: 9, color: '#666', alignment: 'center' }
      ]
    };
    window.pdfMake.createPdf(docDef).download(`DEMO-QR-${passCode || 'pass'}.pdf`);
    console.log('DEMO PDF downloaded — official pass unchanged');
  }

  /* ── 6) createPdfRecord → share link (Firebase callable) ── */
  async function createPdfShareLink() {
    const app = await ensureFirebase();
    const auth = app.auth();
    if (!auth.currentUser) return { error: 'Not signed in to Firebase — sign in first' };
    const functions = app.functions('us-central1');
    const P = window.__SWP_STATE.pass || {};
    const data = {
      pass_code: P.pass_code || P.transit_number || '',
      vehicle_number: P.vehicle_number || '',
      mineral_name: P.mineral_name || P.mineral_name2 || '',
      location: P.consignee_address || P.location || '',
      travel_distance: P.travel_distance != null ? String(P.travel_distance) : '',
      travel_hours: P.travel_hours || '',
      start_datetime: P.start_datetime || '',
      end_datetime: P.end_datetime || ''
    };
    if (!data.pass_code) return { error: 'pass_code empty — load the pass detail first' };
    const endStr = P.end_datetime;
    const parsed = endStr && !isNaN(Date.parse(endStr)) ? Date.parse(endStr) : NaN;
    const expiresAt = Number.isFinite(parsed) && parsed > Date.now()
      ? new Date(parsed).toISOString()
      : new Date(Date.now() + 24 * 3600 * 1000).toISOString();
    try {
      const res = await functions.httpsCallable('createPdfRecord')({ data, expiresAt });
      window.__SWP_STATE.shareLink = res.data.url;
      console.log('createPdfRecord →', res.data);
      return res.data;
    } catch (e) {
      console.error('createPdfRecord error:', e.code, e.message);
      return { error: e.code + ': ' + e.message };
    }
  }

  /* ── 7) read-only QR UI + DEMO + createPdfRecord buttons ── */
  function renderQrUi(panel) {
    if (!panel || panel.querySelector('#__swpQrInput')) return;
    const wrap = document.createElement('div');
    wrap.style.cssText = 'display:flex;flex-direction:column;gap:4px;padding:6px 7px;background:#0f172a;border:1px solid #1e293b;border-radius:5px;';
    wrap.innerHTML = `
      <label for="__swpQrInput" style="color:#94a3b8;">QR content (from app — read-only)</label>
      <div style="display:flex;gap:5px;">
        <input id="__swpQrInput" type="text" readonly aria-readonly="true" placeholder="Open the pass PDF to capture its QR content"
          style="flex:1;min-width:0;background:#172033;color:#cbd5e1;border:1px solid #334155;border-radius:5px;padding:5px 7px;font-size:10px;">
        <button id="__swpQrCopy" type="button" disabled
          style="background:#1e293b;border:1px solid #334155;border-radius:5px;color:#cbd5e1;padding:4px 8px;cursor:pointer;">Copy</button>
      </div>
      <div id="__swpQrStatus" style="min-height:14px;color:#94a3b8;">QR not captured yet — open the pass PDF once</div>
      <div style="display:flex;gap:5px;">
        <input id="__swpDemoQrInput" type="text" placeholder="Custom QR content (DEMO only)"
          style="flex:1;min-width:0;background:#1e293b;color:#e2e8f0;border:1px solid #334155;border-radius:5px;padding:5px 7px;font-size:10px;">
        <button id="__swpDemoQrGen" type="button"
          style="background:#7c2d12;border:1px solid #f59e0b;border-radius:5px;color:#fde68a;padding:4px 8px;cursor:pointer;">DEMO QR PDF</button>
      </div>
      <div id="__swpDemoQrStatus" style="min-height:14px;color:#94a3b8;">DEMO-only PDF with your QR — official pass unchanged</div>
      <button id="__swpShareLinkBtn" type="button"
        style="background:#1e40af;border:1px solid #3b82f6;border-radius:5px;color:#dbeafe;padding:5px 8px;cursor:pointer;">Create share link (createPdfRecord)</button>
      <div id="__swpShareLinkStatus" style="min-height:14px;color:#94a3b8;"></div>
    `;
    panel.querySelector('#__frScroll')?.appendChild(wrap) || panel.appendChild(wrap);

    // wire
    const qrInput = wrap.querySelector('#__swpQrInput');
    const qrCopy  = wrap.querySelector('#__swpQrCopy');
    const qrStat  = wrap.querySelector('#__swpQrStatus');
    const demoIn  = wrap.querySelector('#__swpDemoQrInput');
    const demoBtn = wrap.querySelector('#__swpDemoQrGen');
    const demoStat= wrap.querySelector('#__swpDemoQrStatus');
    const shareBtn= wrap.querySelector('#__swpShareLinkBtn');
    const shareStat=wrap.querySelector('#__swpShareLinkStatus');

    // restore sessionStorage
    try {
      const saved = sessionStorage.getItem('__swpAppQr_' + (window.__SWP_STATE.passId || 'x'));
      if (saved) { qrInput.value = saved; qrCopy.disabled = false; qrStat.textContent = 'QR (session): ' + saved.slice(0, 46) + '…'; }
    } catch {}

    qrCopy.onclick = async () => {
      if (!qrInput.value) return;
      try { await navigator.clipboard.writeText(qrInput.value); qrStat.textContent = 'Copied ✓'; qrStat.style.color = '#22c55e'; }
      catch { qrStat.textContent = 'Copy failed — select & copy manually'; qrStat.style.color = '#fbbf24'; }
    };
    demoBtn.onclick = async () => {
      demoStat.textContent = 'Generating DEMO PDF…'; demoStat.style.color = '#94a3b8';
      try { await generateDemoQrPdf((demoIn.value || '').trim()); demoStat.textContent = 'DEMO QR PDF downloaded'; demoStat.style.color = '#22c55e'; }
      catch (e) { demoStat.textContent = 'DEMO failed: ' + (e?.message || e); demoStat.style.color = '#f87171'; }
    };
    shareBtn.onclick = async () => {
      shareStat.textContent = 'Calling createPdfRecord…'; shareStat.style.color = '#94a3b8';
      const res = await createPdfShareLink();
      if (res.error) { shareStat.textContent = res.error; shareStat.style.color = '#f87171'; return; }
      shareStat.innerHTML = `Share link: <a href="${res.url}" target="_blank" style="color:#38bdf8">${res.url}</a>`;
      shareStat.style.color = '#22c55e';
    };
  }

  /* ── 8) minimal panel (if the big Swap panel isn't already there) ── */
  function ensureMiniPanel() {
    if (document.getElementById('__swpFullRouteUI')) return document.getElementById('__swpFullRouteUI');
    let p = document.getElementById('__swpQrPanel');
    if (p) return p;
    p = document.createElement('div');
    p.id = '__swpQrPanel';
    p.style.cssText = 'position:fixed;right:12px;bottom:12px;z-index:2147483647;width:360px;max-height:90vh;display:flex;flex-direction:column;background:#0b1120;color:#e2e8f0;border:1px solid #1e293b;border-radius:10px;box-shadow:0 12px 32px rgba(0,0,0,.6);font:11px/1.4 "Segoe UI",system-ui,sans-serif;overflow-y:auto;';
    p.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border-bottom:1px solid #1e293b;background:#0f172a;position:sticky;top:0;">
        <strong style="color:#22c55e;font-size:12px;">Swap Panel (QR / DEMO / Share)</strong>
        <button id="__swpQrPanelClose" style="background:none;border:0;color:#64748b;font-size:16px;cursor:pointer;">✕</button>
      </div>
      <div id="__frScroll" style="padding:8px 10px;display:flex;flex-direction:column;gap:6px;"></div>`;
    document.body.appendChild(p);
    p.querySelector('#__swpQrPanelClose').onclick = () => p.remove();
    return p;
  }

  /* ── 9) bootstrap ── */
  async function main() {
    // Firebase (auth + functions) — sign-in state may already exist
    try { await ensureFirebase(); } catch (e) { console.warn('Firebase init:', e.message); }

    // capture QR from any pass PDF generated (read-only)
    installQrCapture();

    // load the pass detail if we know a slip id (from the existing Swap state if any)
    let slipId = Number(window.__SWAPS?.targetId || 0);
    if (!slipId) {
      const rows = await getTransitList();
      const want = window.__SWAPS?.targetPassCode;
      const row = (want && rows.find(r => String(r.pass_code || '') === String(want))) || rows[0];
      slipId = Number(row?.id || 0);
    }
    if (slipId) {
      window.__SWP_STATE.passId = slipId;
      window.__SWP_STATE.pass = await getTransitPassDetail(slipId);
      console.log('pass loaded:', window.__SWP_STATE.pass?.pass_code);
    }

    // panel + QR UI
    const panel = ensureMiniPanel();
    renderQrUi(panel);

    console.log('loadMVSWAP loaded — QR read-only / DEMO PDF / createPdfRecord wired');
  }

  // expose for the bookmarklet / other console use
  window.__swpCreatePdfShareLink = createPdfShareLink;
  window.__swpGenerateDemoQrPdf = generateDemoQrPdf;
  window.__swpMakeQrDataUrl = makeQrDataUrl;
  window.__swpInstallQrCapture = installQrCapture;
  window.__swpRefreshPass = async (passId) => {
    window.__SWP_STATE.passId = Number(passId);
    window.__SWP_STATE.pass = await getTransitPassDetail(passId);
    return window.__SWP_STATE.pass;
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', main);
  else main();
})();
