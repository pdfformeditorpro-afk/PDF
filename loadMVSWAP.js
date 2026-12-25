/* ═══════════════════════════════════════════════════════════════════════════
   loadMVSWAP.js — hosted Swap.js (fixed: one Firebase SDK version 10.12.2)
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const FIREBASE_CONFIG = {
    apiKey: "AIzaSyCQXFVVGKoESiXvRSNvcdOCHk3JJRauweo",
    authDomain: "bypass-menu.firebaseapp.com",
    projectId: "bypass-menu",
    storageBucket: "bypass-menu.firebasestorage.app",
    messagingSenderId: "727948786192",
    appId: "1:727948786192:android:6b6097bdb6958b9afe2895",
    databaseURL: "https://bypass-menu-default-rtdb.firebaseio.com"
  };
  const FB_VER = '10.12.2';                 // ← ONE version for app/auth/functions/database
  const MIMAS_BASE = 'https://mimas.tn.gov.in/0.2';

  const $ = (sel, root = document) => root.querySelector(sel);
  const loadScript = (src) => new Promise((res, rej) => {
    if ([...document.scripts].some(s => s.src === src)) return res();
    const s = document.createElement('script');
    s.src = src; s.async = false;
    s.onload = res; s.onerror = () => rej(new Error('load fail ' + src));
    document.head.appendChild(s);
  });

  async function ensureFirebase() {
    const url = m => `https://www.gstatic.com/firebasejs/${FB_VER}/${m}-compat.js`;
    if (!window.firebase) await loadScript(url('firebase-app'));
    const loadedVer = window.firebase?.SDK_VERSION;
    if (loadedVer && loadedVer.split('.')[0] !== FB_VER.split('.')[0]) {
      console.warn('[firebase] app SDK', loadedVer, '≠', FB_VER, '— update the bookmarklet to load', FB_VER, 'app+database');
    }
    if (!firebase.auth)      await loadScript(url('firebase-auth'));
    if (!firebase.functions) await loadScript(url('firebase-functions'));
    if (!firebase.database)  await loadScript(url('firebase-database'));
    return firebase.apps.find(a => a.options?.projectId === FIREBASE_CONFIG.projectId)
        || firebase.initializeApp(FIREBASE_CONFIG, 'swap-panel');
  }

  /* ── MIMAS helpers ── */
  const mimasAuth = () => JSON.parse(localStorage.getItem('mts-https://mimas.tn.gov.in/0.2-AuthData') || 'null');
  const mimasHeaders = () => ({ 'Content-Type': 'application/json', Authorization: 'Bearer ' + (mimasAuth()?.authToken || '') });
  const mimasPost = (path, body) => fetch(MIMAS_BASE + path, { method:'POST', credentials:'include', headers: mimasHeaders(), body: JSON.stringify(body) }).then(r => r.json());
  async function getTransitPassDetail(passId) { if (!passId) return null; const pj = await mimasPost('/api/edit/transitpass', { pass_id: Number(passId) }).catch(() => null); return pj?.Data?.[0] || pj?.Data || null; }
  async function getTransitList() { const lr = await fetch(MIMAS_BASE + '/api/list/transitpass', { credentials:'include', headers: mimasHeaders() }).then(r => r.json()).catch(() => null); return Array.isArray(lr?.Data) ? lr.Data : (Array.isArray(lr?.data) ? lr.data : []); }

  window.__SWP_STATE = window.__SWP_STATE || { pass: null, passId: null, qr: window.__SWP_APP_QR_URLS || [], shareLink: null };

  /* ── QR capture (read-only — no docDef change) ── */
  function installQrCapture() {
    if (!window.pdfMake || window.__swpQrCaptureInstalled) return;
    window.__swpQrCaptureInstalled = true;
    const orig = window.pdfMake.createPdf;
    window.pdfMake.createPdf = function (docDef) {
      try {
        const qrs = []; const walk = o => { if (!o || typeof o !== 'object') return; if (o.qr) qrs.push(String(o.qr)); if (Array.isArray(o)) o.forEach(walk); else Object.values(o).forEach(walk); };
        walk(docDef?.content);
        if (qrs.length) {
          window.__SWP_APP_QR_URLS = [...new Set([...(window.__SWP_APP_QR_URLS || []), ...qrs])];
          window.__SWP_STATE.qr = window.__SWP_APP_QR_URLS;
          const inp = document.getElementById('__swpQrInput'), btn = document.getElementById('__swpQrCopy'), st = document.getElementById('__swpQrStatus');
          if (inp && !inp.value && window.__SWP_APP_QR_URLS[0]) {
            inp.value = window.__SWP_APP_QR_URLS[0]; if (btn) btn.disabled = false;
            if (st) { st.textContent = 'QR captured — ' + window.__SWP_APP_QR_URLS[0].slice(0, 46) + '…'; st.style.color = '#22c55e'; }
            try { sessionStorage.setItem('__swpAppQr_' + (window.__SWP_STATE.passId || 'x'), window.__SWP_APP_QR_URLS[0]); } catch {}
          }
          console.log('QR captured from docDef:', window.__SWP_APP_QR_URLS);
        }
      } catch {}
      return orig.apply(this, arguments);   // no docDef change
    };
  }

  /* ── QR render ── */
  async function makeQrDataUrl(text, size = 400) {
    if (!text) return '';
    try {
      if (!window.QRCode) await loadScript('https://unpkg.com/qrcode@1.5.3/build/qrcode.min.js');
      if (window.QRCode) { const c = document.createElement('canvas'); await new Promise((res, rej) => window.QRCode.toCanvas(c, text, { width: size, margin: 1, errorCorrectionLevel: 'M' }, e => e ? rej(e) : res())); return c.toDataURL('image/png'); }
    } catch {}
    try { const imgUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(text)}`; const blob = await fetch(imgUrl).then(r => r.blob()); return await new Promise(res => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(blob); }); } catch { return ''; }
  }

  /* ── DEMO QR PDF (separate, watermarked) ── */
  async function generateDemoQrPdf(qrContent) {
    if (!qrContent) return alert('Enter QR content first');
    if (!window.pdfMake) return alert('pdfMake not loaded');
    const qrDataUrl = await makeQrDataUrl(qrContent, 400); if (!qrDataUrl) return alert('Could not render QR');
    const P = window.__SWP_STATE.pass || {}; const passCode = P.pass_code || P.transit_number || ''; const consignee = P.consignee_address || '';
    const docDef = {
      pageSize: 'A4', pageMargins: [30, 30, 30, 30],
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
  }

  /* ── createPdfRecord ── */
  async function createPdfShareLink() {
    const app = await ensureFirebase(); const auth = app.auth();
    if (!auth.currentUser) return { error: 'Not signed in to Firebase — sign in first' };
    const functions = app.functions('us-central1'); const P = window.__SWP_STATE.pass || {};
    const data = {
      pass_code: P.pass_code || P.transit_number || '', vehicle_number: P.vehicle_number || '',
      mineral_name: P.mineral_name || P.mineral_name2 || '', location: P.consignee_address || P.location || '',
      travel_distance: P.travel_distance != null ? String(P.travel_distance) : '', travel_hours: P.travel_hours || '',
      start_datetime: P.start_datetime || '', end_datetime: P.end_datetime || ''
    };
    if (!data.pass_code) return { error: 'pass_code empty — load the pass detail first' };
    const parsed = P.end_datetime && !isNaN(Date.parse(P.end_datetime)) ? Date.parse(P.end_datetime) : NaN;
    const expiresAt = Number.isFinite(parsed) && parsed > Date.now() ? new Date(parsed).toISOString() : new Date(Date.now() + 24 * 3600 * 1000).toISOString();
    try { const res = await functions.httpsCallable('createPdfRecord')({ data, expiresAt }); window.__SWP_STATE.shareLink = res.data.url; console.log('createPdfRecord →', res.data); return res.data; }
    catch (e) { console.error('createPdfRecord error:', e.code, e.message); return { error: e.code + ': ' + e.message }; }
  }

  /* ── panel + UI blocks ── */
  function ensurePanel() {
    let p = document.getElementById('__swpPanel'); if (p) return p;
    p = document.createElement('div'); p.id = '__swpPanel';
    p.style.cssText = 'position:fixed;right:12px;bottom:12px;z-index:2147483647;width:380px;max-height:90vh;display:flex;flex-direction:column;background:#0b1120;color:#e2e8f0;border:1px solid #1e293b;border-radius:10px;box-shadow:0 12px 32px rgba(0,0,0,.6);font:11px/1.4 "Segoe UI",system-ui,sans-serif;overflow:hidden;';
    p.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border-bottom:1px solid #1e293b;background:#0f172a;flex:0 0 auto;"><strong style="color:#22c55e;font-size:12px;">Swap Panel</strong><button id="__swpPanelClose" style="background:none;border:0;color:#64748b;font-size:16px;cursor:pointer;">✕</button></div><div id="__swpScroll" style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:8px 10px;display:flex;flex-direction:column;gap:6px;scrollbar-width:thin;"></div>`;
    document.body.appendChild(p);
    p.querySelector('#__swpPanelClose').onclick = () => p.remove();
    return p;
  }

  function addSignInBlock(scroll) {
    if (scroll.querySelector('#__swpFbEmail')) return;
    const w = document.createElement('div'); w.style.cssText = 'display:flex;flex-direction:column;gap:4px;padding:6px 7px;background:#0f172a;border:1px solid #1e293b;border-radius:5px;';
    w.innerHTML = `<label style="color:#94a3b8;">Firebase sign-in (for createPdfRecord)</label>
      <input id="__swpFbEmail" type="email" placeholder="Firebase email (e.g. arun89@gmail.com)" autocomplete="username" style="background:#1e293b;color:#e2e8f0;border:1px solid #334155;border-radius:5px;padding:5px 7px;font-size:10px;">
      <input id="__swpFbPass" type="password" placeholder="Password" autocomplete="current-password" style="background:#1e293b;color:#e2e8f0;border:1px solid #334155;border-radius:5px;padding:5px 7px;font-size:10px;">
      <div style="display:flex;gap:5px;"><button id="__swpFbSignIn" type="button" style="flex:1;background:#166534;border:1px solid #22c55e;border-radius:5px;color:#fff;padding:5px 8px;cursor:pointer;">Sign in</button><button id="__swpFbSignOut" type="button" style="background:#1e293b;border:1px solid #334155;border-radius:5px;color:#cbd5e1;padding:5px 8px;cursor:pointer;">Sign out</button></div>
      <div id="__swpFbStatus" style="min-height:14px;color:#fbbf24;">Not signed in — enter Firebase email + password</div>`;
    scroll.appendChild(w);
    const emailEl = w.querySelector('#__swpFbEmail'), passEl = w.querySelector('#__swpFbPass'), inBtn = w.querySelector('#__swpFbSignIn'), outBtn = w.querySelector('#__swpFbSignOut'), st = w.querySelector('#__swpFbStatus');
    const paint = u => { if (u) { st.textContent = 'Signed in: ' + u.email + ' (' + u.uid.slice(0, 8) + '…)'; st.style.color = '#22c55e'; emailEl.value = u.email || emailEl.value; } else { st.textContent = 'Not signed in — enter Firebase email + password'; st.style.color = '#fbbf24'; } };
    (async () => { const app = await ensureFirebase(); app.auth().onAuthStateChanged(paint); })();
    inBtn.onclick = async () => {
      let email = (emailEl.value || '').trim(); const pass = passEl.value || '';
      if (email && !email.includes('@')) email += '@gmail.com';
      if (!email || !pass) { st.textContent = 'Email and password required'; st.style.color = '#fbbf24'; return; }
      inBtn.disabled = true; st.textContent = 'Signing in…'; st.style.color = '#94a3b8';
      try { const app = await ensureFirebase(); const cred = await app.auth().signInWithEmailAndPassword(email, pass); paint(cred.user); passEl.value = ''; }
      catch (e) { const map = { 'auth/invalid-email':'Invalid email','auth/user-not-found':'User not found','auth/wrong-password':'Wrong password','auth/invalid-credential':'Wrong email or password','auth/too-many-requests':'Too many attempts' }; st.textContent = (map[e.code] || e.message); st.style.color = '#f87171'; }
      finally { inBtn.disabled = false; }
    };
    passEl.addEventListener('keydown', e => { if (e.key === 'Enter') inBtn.click(); });
    outBtn.onclick = async () => { const app = await ensureFirebase(); await app.auth().signOut(); paint(null); };
  }

  function addQrBlock(scroll) {
    if (scroll.querySelector('#__swpQrInput')) return;
    const w = document.createElement('div'); w.style.cssText = 'display:flex;flex-direction:column;gap:4px;padding:6px 7px;background:#0f172a;border:1px solid #1e293b;border-radius:5px;';
    w.innerHTML = `<label style="color:#94a3b8;">QR content (from app — read-only)</label>
      <div style="display:flex;gap:5px;"><input id="__swpQrInput" type="text" readonly placeholder="Open the pass PDF to capture its QR content" style="flex:1;min-width:0;background:#172033;color:#cbd5e1;border:1px solid #334155;border-radius:5px;padding:5px 7px;font-size:10px;"><button id="__swpQrCopy" type="button" disabled style="background:#1e293b;border:1px solid #334155;border-radius:5px;color:#cbd5e1;padding:4px 8px;cursor:pointer;">Copy</button></div>
      <div id="__swpQrStatus" style="min-height:14px;color:#94a3b8;">QR not captured yet — open the pass PDF once</div>`;
    scroll.appendChild(w);
    const inp = w.querySelector('#__swpQrInput'), copy = w.querySelector('#__swpQrCopy'), st = w.querySelector('#__swpQrStatus');
    try { const saved = sessionStorage.getItem('__swpAppQr_' + (window.__SWP_STATE.passId || 'x')); if (saved) { inp.value = saved; copy.disabled = false; st.textContent = 'QR (session): ' + saved.slice(0, 46) + '…'; st.style.color = '#22c55e'; } } catch {}
    copy.onclick = async () => { if (!inp.value) return; try { await navigator.clipboard.writeText(inp.value); st.textContent = 'Copied ✓'; st.style.color = '#22c55e'; } catch { st.textContent = 'Copy failed'; st.style.color = '#fbbf24'; } };
  }

  function addDemoBlock(scroll) {
    if (scroll.querySelector('#__swpDemoQrInput')) return;
    const w = document.createElement('div'); w.style.cssText = 'display:flex;flex-direction:column;gap:4px;padding:6px 7px;background:#0f172a;border:1px solid #1e293b;border-radius:5px;';
    w.innerHTML = `<label style="color:#fbbf24;">DEMO QR PDF (not an official pass)</label>
      <div style="display:flex;gap:5px;"><input id="__swpDemoQrInput" type="text" placeholder="Custom QR content (DEMO only)" style="flex:1;min-width:0;background:#1e293b;color:#e2e8f0;border:1px solid #334155;border-radius:5px;padding:5px 7px;font-size:10px;"><button id="__swpDemoQrGen" type="button" style="background:#7c2d12;border:1px solid #f59e0b;border-radius:5px;color:#fde68a;padding:4px 8px;cursor:pointer;">DEMO QR PDF</button></div>
      <div id="__swpDemoQrStatus" style="min-height:14px;color:#94a3b8;">DEMO-only PDF — official pass PDF unchanged</div>`;
    scroll.appendChild(w);
    const input = w.querySelector('#__swpDemoQrInput'), btn = w.querySelector('#__swpDemoQrGen'), st = w.querySelector('#__swpDemoQrStatus');
    btn.onclick = async () => { st.textContent = 'Generating…'; st.style.color = '#94a3b8'; try { await generateDemoQrPdf((input.value || '').trim()); st.textContent = 'DEMO QR PDF downloaded'; st.style.color = '#22c55e'; } catch (e) { st.textContent = 'DEMO failed: ' + (e?.message || e); st.style.color = '#f87171'; } };
  }

  function addShareBlock(scroll) {
    if (scroll.querySelector('#__swpShareLinkBtn')) return;
    const w = document.createElement('div'); w.style.cssText = 'display:flex;flex-direction:column;gap:4px;padding:6px 7px;background:#0f172a;border:1px solid #1e293b;border-radius:5px;';
    w.innerHTML = `<label style="color:#38bdf8;">Share link (createPdfRecord)</label>
      <button id="__swpShareLinkBtn" type="button" style="background:#1e40af;border:1px solid #3b82f6;border-radius:5px;color:#dbeafe;padding:5px 8px;cursor:pointer;">Create share link</button>
      <div id="__swpShareLinkStatus" style="min-height:14px;color:#94a3b8;"></div>`;
    scroll.appendChild(w);
    const btn = w.querySelector('#__swpShareLinkBtn'), st = w.querySelector('#__swpShareLinkStatus');
    btn.onclick = async () => { st.textContent = 'Calling createPdfRecord…'; st.style.color = '#94a3b8'; const res = await createPdfShareLink(); if (res.error) { st.textContent = res.error; st.style.color = '#f87171'; return; } st.innerHTML = `Share link: <a href="${res.url}" target="_blank" style="color:#38bdf8;word-break:break-all;">${res.url}</a>`; st.style.color = '#22c55e'; };
  }

  /* ── main ── */
  async function main() {
    try { await ensureFirebase(); } catch (e) { console.warn('Firebase init:', e.message); }
    installQrCapture();
    let slipId = Number(window.__SWAPS?.targetId || window.__SWP_STATE.passId || 0);
    if (!slipId) { const rows = await getTransitList(); const want = window.__SWAPS?.targetPassCode; const row = (want && rows.find(r => String(r.pass_code || '') === String(want))) || rows[0]; slipId = Number(row?.id || 0); }
    if (slipId) { window.__SWP_STATE.passId = slipId; window.__SWP_STATE.pass = await getTransitPassDetail(slipId); console.log('pass loaded:', window.__SWP_STATE.pass?.pass_code); }
    const panel = ensurePanel(); const scroll = panel.querySelector('#__swpScroll');
    addSignInBlock(scroll); addQrBlock(scroll); addDemoBlock(scroll); addShareBlock(scroll);
    console.log('loadMVSWAP ready — sign-in / QR read-only / DEMO PDF / createPdfRecord');
  }

  window.__swpCreatePdfShareLink = createPdfShareLink;
  window.__swpGenerateDemoQrPdf = generateDemoQrPdf;
  window.__swpMakeQrDataUrl = makeQrDataUrl;
  window.__swpInstallQrCapture = installQrCapture;
  window.__swpRefreshPass = async (passId) => { window.__SWP_STATE.passId = Number(passId); window.__SWP_STATE.pass = await getTransitPassDetail(passId); return window.__SWP_STATE.pass; };

  /* ── extension hook: append existing swpOpenFullRouteSelector (route/map) here ──
     Don't add a second pdfMake.createPdf wrapper — extend the one in installQrCapture
     to also swap the map image (route page) if needed. */

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', main);
  else main();
})();
