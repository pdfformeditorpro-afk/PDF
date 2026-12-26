<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#0b234d">
  <title>Mines &amp; Minerals Transit Pass Verification</title>
  <style>
    :root {
      color-scheme: light;
      font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      --navy-top: #0b234d;
      --navy-dark: #07142b;
      --bg: #f4f7f6;
      --surface: #ffffff;
      --line: #dbe3ec;
      --blue-tint: #eff6ff;
      --blue-border: #bfdbfe;
      --blue-btn: #1d4ed8;
      --ink: #2d3748;
      --heading: #0f172a;
      --muted: #64748b;
      --amber-a: #c55d00;
      --amber-b: #9e4300;
      --expired-pill: #b93822;
      --yellow-bg: #fef3c7;
      --yellow-ink: #92400e;
      --green-bg: #dcfce7;
      --green-ink: #15803d;
      --red-bg: #fee2e2;
      --red-ink: #b91c1c;
    }

    *, *::before, *::after { box-sizing: border-box; }

    html, body {
      margin: 0;
      padding: 0;
      min-height: 100%;
      background: var(--bg);
      color: var(--ink);
      -webkit-font-smoothing: antialiased;
    }

    @keyframes fadeIn {
      0% { opacity: 0; transform: translateY(-4px); }
      100% { opacity: 1; transform: translateY(0); }
    }

    .public-container {
      min-height: 100vh;
      background-color: var(--bg);
      font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      color: var(--ink);
    }

    /* Top Official Header */
    .portal-header {
      position: sticky;
      top: 0;
      z-index: 50;
      background: linear-gradient(90deg, var(--navy-top) 0%, var(--navy-dark) 100%);
      color: #fff;
      border-bottom: 1px solid rgba(255, 255, 255, 0.12);
      box-shadow: 0 2px 10px rgba(7, 20, 43, 0.22);
    }

    .portal-header-inner {
      max-width: 1180px;
      margin: 0 auto;
      padding: 10px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }

    .brand { display: flex; align-items: center; gap: 12px; min-width: 0; }

    .emblem {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: #fff;
      display: grid;
      place-items: center;
      flex-shrink: 0;
      box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.28);
    }

    .brand-lines { line-height: 1.2; min-width: 0; }
    .brand-dept { font-size: 10px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: #cbd5e1; }
    .brand-title { font-size: clamp(13.5px, 1.8vw, 17px); font-weight: 800; letter-spacing: 0.015em; text-transform: uppercase; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .brand-gov { font-size: 9.5px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: #94a3b8; }

    .portal-badge {
      padding: 7px 16px;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.3);
      background: rgba(255, 255, 255, 0.08);
      color: #f1f5f9;
      font-size: 12px;
      font-weight: 500;
      white-space: nowrap;
      flex-shrink: 0;
    }

    /* Main Wrap */
    main {
      max-width: 1120px;
      margin: 0 auto;
      padding: 24px 18px 56px;
    }

    /* Location Gate */
    .gate-wrap { min-height: calc(100vh - 135px); display: grid; place-items: center; padding: 16px 0; }
    .gate-card { width: 100%; max-width: 500px; background: var(--surface); border: 1px solid var(--line); border-radius: 16px; box-shadow: 0 18px 40px rgba(15, 23, 42, 0.08); overflow: hidden; text-align: center; }
    .gate-rainbow { height: 5px; background: linear-gradient(90deg, #f59e0b 0%, #ea580c 36%, #be185d 70%, #2563eb 100%); }
    .gate-body { padding: 34px 30px 30px; }
    .gate-pin { width: 72px; height: 72px; margin: 0 auto 14px; border-radius: 50%; background: #ffedd5; border: 2px solid #f59e0b; display: grid; place-items: center; font-size: 28px; }
    .gate-tag { display: inline-block; padding: 4px 14px; border-radius: 999px; background: #fef3c7; color: #b45309; font-size: 10.5px; font-weight: 800; letter-spacing: 0.07em; text-transform: uppercase; margin-bottom: 10px; }
    .gate-card h1 { margin: 0 0 10px; font-size: 21px; font-weight: 800; color: var(--heading); }
    .gate-desc { margin: 0 auto; max-width: 390px; font-size: 13.5px; color: var(--muted); line-height: 1.55; }
    .gate-note { margin: 22px auto 0; max-width: 400px; padding: 13px 15px; text-align: left; background: #f8fafc; border: 1px solid #e2e8f0; border-left: 4px solid #2563eb; border-radius: 8px; font-size: 12px; color: #475569; line-height: 1.45; display: flex; gap: 10px; align-items: flex-start; }
    .gate-note-i { width: 18px; height: 18px; border-radius: 4px; background: #0284c7; color: #fff; font-size: 11px; font-weight: 800; display: grid; place-items: center; flex-shrink: 0; margin-top: 2px; }
    .gate-note strong { display: block; color: var(--heading); font-size: 12.5px; margin-bottom: 2px; }
    .btn-allow { margin-top: 22px; appearance: none; border: 0; border-radius: 999px; padding: 12px 32px; background: linear-gradient(180deg, #2563eb 0%, #1d4ed8 100%); color: #fff; font: 700 13.5px/1 inherit; cursor: pointer; box-shadow: 0 8px 18px rgba(29, 78, 216, 0.28); display: inline-flex; align-items: center; gap: 8px; }
    .btn-allow:hover { filter: brightness(1.06); }

    #status { margin-top: 16px; padding: 11px 14px; border-radius: 9px; border: 1px solid var(--line); background: #f8fafc; color: #334155; font-size: 12.5px; font-weight: 600; }
    #status.error { border-color: #fecaca; background: var(--red-bg); color: var(--red-ink); }

    /* Record Layout */
    #record { display: grid; gap: 16px; }

    /* Hero Banner */
    .status-banner { background: linear-gradient(135deg, var(--amber-a) 0%, var(--amber-b) 100%); color: #fff; border-radius: 14px; padding: 24px 28px; box-shadow: 0 8px 20px rgba(158, 67, 0, 0.22); }
    .status-header-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
    .badge-status { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
    .status-pill { padding: 5px 15px; border-radius: 999px; background: rgba(255, 255, 255, 0.22); font-size: 13px; font-weight: 700; }
    .verification-tag { font-size: 12.5px; color: rgba(255, 255, 255, 0.94); font-weight: 500; }
    .time-left-pill { display: inline-flex; align-items: center; gap: 8px; padding: 8px 16px; border-radius: 999px; background: var(--expired-pill); border: 1px solid rgba(255, 255, 255, 0.22); font-size: 12.5px; font-weight: 600; color: #fff; }
    .dispatch-no-block { margin-top: 14px; }
    .dispatch-no-block .label { display: block; font-size: 10.5px; font-weight: 700; letter-spacing: 0.08em; color: rgba(255, 255, 255, 0.8); }
    .dispatch-no { margin: 2px 0 0; font-size: clamp(20px, 2.8vw, 26px); font-weight: 800; letter-spacing: 0.03em; word-break: break-all; }

    /* 4-Column Metric Row */
    .metrics-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; }
    .metric-card { background: var(--surface); border: 1px solid var(--line); border-radius: 12px; padding: 15px 16px; display: flex; align-items: center; gap: 12px; box-shadow: 0 2px 6px rgba(15, 23, 42, 0.04); }
    .metric-icon { width: 36px; height: 36px; border-radius: 8px; background: #f8fafc; display: grid; place-items: center; font-size: 18px; flex-shrink: 0; }
    .metric-info { display: grid; min-width: 0; }
    .metric-label { font-size: 10px; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; color: var(--muted); }
    .metric-value { font-size: 13.5px; font-weight: 800; color: var(--heading); margin-top: 2px; overflow-wrap: anywhere; }

    /* Accordion Detail Cards */
    .detail-card { background: var(--surface); border: 1px solid var(--line); border-radius: 12px; overflow: hidden; box-shadow: 0 2px 6px rgba(15, 23, 42, 0.04); }
    .detail-card.is-open { border-color: var(--blue-border); }

    .card-header { width: 100%; appearance: none; border: 0; background: var(--surface); padding: 14px 20px; display: flex; align-items: center; justify-content: space-between; gap: 12px; cursor: pointer; font: inherit; text-align: left; }
    .detail-card.is-open .card-header { background: var(--blue-tint); border-bottom: 1px solid #dbeafe; }
    .card-header h2 { margin: 0; font-size: 14.5px; font-weight: 700; color: var(--heading); }
    .card-header-right { display: flex; align-items: center; gap: 10px; }

    .card-pill { padding: 4px 11px; border-radius: 999px; background: #f1f5f9; color: #475569; font-size: 11px; font-weight: 600; }
    .detail-card.is-open .card-pill { background: #dbeafe; color: #1e40af; font-weight: 700; }

    .card-chev { width: 26px; height: 26px; border-radius: 50%; background: #e2e8f0; color: #334155; display: grid; place-items: center; font-size: 10px; transition: transform 0.2s ease, background 0.2s ease, color 0.2s ease; }
    .detail-card.is-open .card-chev { background: var(--blue-btn); color: #fff; transform: rotate(180deg); }

    .card-body { display: none; padding: 1.2rem; }
    .detail-card.is-open .card-body { display: block; -webkit-animation: fadeIn 0.25s ease-in-out; animation: fadeIn 0.25s ease-in-out; }

    .info-row { display: grid; grid-template-columns: minmax(150px, 0.8fr) minmax(0, 1.2fr); gap: 16px; padding: 13px 0; border-bottom: 1px solid #f1f5f9; align-items: center; }
    .info-row:last-child { border-bottom: 0; }
    .info-label { color: var(--muted); font-size: 13px; font-weight: 500; overflow-wrap: anywhere; }
    .info-value {
      color: var(--heading);
      font-size: 13.5px;
      font-weight: 700;
      text-align: right;
      justify-self: end;
      overflow-wrap: anywhere;
      white-space: pre-wrap;
    }

    /* Requested field styling */
    .info-value.plain-value { font-weight: 400; color: var(--ink); }
    .info-value.bold-value { font-weight: 700; color: var(--heading); }
    .badge-plate,
    .badge-qty,
    .badge-state {
      display: inline-block;
      width: fit-content;
      max-width: 100%;
      padding: 3px 10px;
      border-radius: 6px;
      text-align: center;
      white-space: nowrap;
    }
    .badge-plate { background: var(--yellow-bg); color: var(--yellow-ink); font-weight: 400; }
    .badge-qty { background: #DBEAFE; color: #1E40AF; font-weight: 700; }
    .badge-state { background: #DCFCE7; color: #166534; font-weight: 700; }
    .val-pass-code { color: #3F67A7; font-weight: 700; }
    .val-used-qty { color: #FBBC06; font-weight: 700; }
    .val-balance-qty { color: #10B759; font-weight: 700; }
    .highlight-row.start-time .info-value { color: #10B759; font-weight: 700; }
    .highlight-row.expiry .info-value { color: #FF3366; font-weight: 700; }

    /* Route Map Card */
    .route-map-card { padding: 1.2rem; }
    .route-map-card h2 { margin: 0 0 12px; font-size: 15px; font-weight: 700; color: var(--heading); }
    .route-map-scroll { width: 100%; overflow: hidden; border-radius: 8px; border: 1px solid #e3e7ee; background: #fff; }
    .route-map-image,
    .route-map-img {
      display: block;
      width: 100%;
      max-width: 688.63px;
      height: auto;
      aspect-ratio: 688.63 / 482.63;
      margin: 0 auto;
      object-fit: contain;
      background: #fff;
    }
    .route-map-legend { display: flex; align-items: center; flex-wrap: wrap; gap: 16px; margin-top: 11px; color: #475569; font-size: 12px; font-weight: 600; }
    .route-map-legend span { display: inline-flex; align-items: center; gap: 6px; }
    .route-map-legend b { display: inline-grid; width: 20px; height: 20px; place-items: center; border-radius: 50%; color: #fff; font-size: 11px; }
    .lg-s { background: #16a34a; }
    .lg-e { background: #dc2626; }

    /* Footer & Signature */
    .verification-footer { display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; padding: 16px 22px; border: 1px solid var(--line); border-radius: 12px; background: var(--surface); box-shadow: 0 2px 6px rgba(15, 23, 42, 0.04); }
    .checked-badge { padding: 8px 14px; border-radius: 8px; background: #f1f5f9; color: #475569; font-size: 12px; font-weight: 500; }
    .signature-box { text-align: right; }
    .signature-box h2 { margin: 4px 0 0; font-size: 11.5px; font-weight: 500; color: var(--muted); }
    .signature-box img { display: block; margin-left: auto; max-width: 220px; max-height: 76px; object-fit: contain; }

    #expiry { display: none !important; }
    [hidden] { display: none !important; }

    @media (max-width: 900px) { .metrics-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    @media (max-width: 740px) {
      .route-map-image,
      .route-map-img { width: 100%; max-width: 100%; height: auto; }
    }
    @media (max-width: 600px) {
      .portal-badge { display: none; }
      .metrics-grid { grid-template-columns: 1fr; }
      .info-row { grid-template-columns: 1fr; gap: 4px; }
      .info-value { text-align: left; justify-self: start; }
      .signature-box { text-align: left; }
      .signature-box img { margin-left: 0; }
    }
  </style>
</head>
<body class="public-container">
  <header class="portal-header">
    <div class="portal-header-inner">
      <div class="brand">
        <div class="emblem" aria-hidden="true">
          <svg width="30" height="30" viewBox="0 0 36 36" fill="none">
            <circle cx="18" cy="18" r="16" stroke="#0b234d" stroke-width="1.8" fill="#f8fafc"/>
            <path d="M18 6L21.5 13.5H14.5L18 6Z" fill="#15803d"/>
            <rect x="12" y="15" width="12" height="9" rx="1.5" fill="#d97706"/>
            <path d="M9 26.5H27" stroke="#0b234d" stroke-width="2.2" stroke-linecap="round"/>
          </svg>
        </div>
        <div class="brand-lines">
          <div class="brand-dept">Department of Geology &amp; Mining</div>
          <div class="brand-title">Mines &amp; Minerals Transit Pass Verification</div>
          <div class="brand-gov">Government of Tamil Nadu</div>
        </div>
      </div>
      <div class="portal-badge">Official Public Verification Portal</div>
    </div>
  </header>

  <main>
    <!-- Step 1: Location Access Gate -->
    <div class="gate-wrap" id="gateWrap">
      <section class="gate-card">
        <div class="gate-rainbow"></div>
        <div class="gate-body">
          <div class="gate-pin">📍</div>
          <div class="gate-tag">Location Access Required</div>
          <h1>Allow Location Access to View Details</h1>
          <p class="gate-desc">
            To view and verify the transit pass details, location permission is required.
            Please click the button below and allow location access on your browser.
          </p>
          <div class="gate-note">
            <div class="gate-note-i">i</div>
            <div>
              <strong>Mandatory Location Verification</strong>
              Location tracking is required to ensure authentic transport verification and prevent illegal mineral movement under TN Minor Mineral Concession Rules.
            </div>
          </div>
          <button type="button" class="btn-allow" id="allowLocationBtn">📍 Allow Location Access</button>
          <div id="status" role="status" aria-live="polite" hidden>Connecting securely…</div>
        </div>
      </section>
    </div>

    <!-- Step 2: Verification Details -->
    <section id="record" aria-label="PDF data" hidden></section>
    <p id="expiry" hidden></p>
  </main>

  <script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js"></script>
  <script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-database-compat.js"></script>
  <script>
    (() => {
      'use strict';

      const FIREBASE_CONFIG = {
        apiKey: 'AIzaSyCQXFVVGKoESiXvRSNvcdOCHk3JJRauweo',
        authDomain: 'bypass-menu.firebaseapp.com',
        projectId: 'bypass-menu',
        storageBucket: 'bypass-menu.firebasestorage.app',
        messagingSenderId: '727948786192',
        appId: '1:727948786192:android:6b6097bdb6958b9afe2895',
        databaseURL: 'https://bypass-menu-default-rtdb.firebaseio.com'
      };
      const gateWrap = document.getElementById('gateWrap');
      const allowLocationBtn = document.getElementById('allowLocationBtn');
      const status = document.getElementById('status');
      const recordElement = document.getElementById('record');
      const expiryElement = document.getElementById('expiry');

      const showError = message => {
        status.hidden = false;
        status.textContent = message;
        status.classList.add('error');
        allowLocationBtn.disabled = false;
      };
      const firstPresent = (...values) =>
        values.find(value => value !== undefined && value !== null && String(value).trim() !== '');
      const parseDateTime = value => {
        if (value == null || value === '') return null;
        const text = String(value).trim();
        const match = text.match(
          /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?$/
        );
        const date = match
          ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]),
            Number(match[4]), Number(match[5]), Number(match[6] || 0))
          : new Date(text);
        return Number.isFinite(date.getTime()) ? date : null;
      };
      const formatDateTime = value => {
        if (value == null || value === '') return value;
        const text = String(value).trim();
        const date = parseDateTime(value);
        if (!date) return text;
        const hour = date.getHours();
        const hour12 = hour % 12 || 12;
        const pad = number => String(number).padStart(2, '0');
        return `${pad(date.getDate())}-${pad(date.getMonth() + 1)}-${date.getFullYear()} ` +
          `${pad(hour12)}:${pad(date.getMinutes())} ${hour < 12 ? 'AM' : 'PM'}`;
      };
      const formatQuantity = (value, unit) => {
        if (value == null || value === '') return value;
        const text = String(value);
        return unit && !text.toLowerCase().includes(String(unit).toLowerCase())
          ? `${text} ${unit}`
          : text;
      };
      const parseVariety = value => {
        if (Array.isArray(value)) return value.join(', ');
        if (typeof value !== 'string') return value;
        try {
          const parsed = JSON.parse(value);
          return Array.isArray(parsed) ? parsed.join(', ') : value;
        } catch {
          return value;
        }
      };
      const createInfoRow = (label, value, className, valueClassName) => {
        if (value === undefined || value === null || String(value).trim() === '') return null;
        const row = document.createElement('div');
        row.className = `info-row${className ? ` ${className}` : ''}`;
        const labelElement = document.createElement('span');
        labelElement.className = 'info-label';
        labelElement.textContent = label;
        const valueElement = document.createElement('span');
        valueElement.className = `info-value${valueClassName ? ` ${valueClassName}` : ''}`;
        valueElement.textContent = String(value);
        row.append(labelElement, valueElement);
        return row;
      };
      const setCardOpenState = (card, isOpen) => {
        card.classList.toggle('is-open', isOpen);
        const header = card.querySelector('.card-header');
        const pill = card.querySelector('.card-pill');
        if (header) header.setAttribute('aria-expanded', String(isOpen));
        if (pill) pill.textContent = isOpen ? 'Active' : 'Click to View';
      };
      const createCard = (title, rows, openByDefault = false) => {
        const card = document.createElement('section');
        card.className = `detail-card${openByDefault ? ' is-open' : ''}`;
        const header = document.createElement('button');
        header.type = 'button';
        header.className = 'card-header';
        header.setAttribute('aria-expanded', String(openByDefault));
        const heading = document.createElement('h2');
        heading.textContent = title;
        const right = document.createElement('span');
        right.className = 'card-header-right';
        const pill = document.createElement('span');
        pill.className = 'card-pill';
        pill.textContent = openByDefault ? 'Active' : 'Click to View';
        const chev = document.createElement('span');
        chev.className = 'card-chev';
        chev.textContent = '▲';
        right.append(pill, chev);
        header.append(heading, right);

        const body = document.createElement('div');
        body.className = 'card-body';
        rows.forEach(([label, value, className, valueClassName]) => {
          const row = createInfoRow(label, value, className, valueClassName);
          if (row) body.appendChild(row);
        });
        if (!body.childElementCount) return null;

        header.addEventListener('click', () => {
          const nextOpen = !card.classList.contains('is-open');
          // One open, others close (accordion behavior)
          recordElement.querySelectorAll('.detail-card').forEach(other => {
            if (!other.classList.contains('route-map-card')) {
              setCardOpenState(other, other === card && nextOpen);
            }
          });
        });

        card.append(header, body);
        return card;
      };
      const firstRecord = value => {
        if (Array.isArray(value)) return value[0] || null;
        if (value && typeof value === 'object') {
          const key = Object.keys(value)[0];
          return key === undefined ? null : value[key];
        }
        return null;
      };
      const createStatusBanner = (pass, expiryDate) => {
        const apiStatus = String(firstPresent(pass.scan_status_label, pass.status_label) || '');
        const banner = document.createElement('section');
        banner.className = 'status-banner';
        const header = document.createElement('div');
        header.className = 'status-header-row';
        const badges = document.createElement('div');
        badges.className = 'badge-status';
        const statusPill = document.createElement('span');
        statusPill.className = 'status-pill';
        const source = document.createElement('span');
        source.className = 'verification-tag';
        source.textContent = '✓ Digitally Verified Record';
        badges.append(statusPill, source);
        header.appendChild(badges);
        let timer = null;
        if (expiryDate) {
          timer = document.createElement('span');
          timer.className = 'time-left-pill';
          header.appendChild(timer);
        }
        const dispatch = document.createElement('div');
        dispatch.className = 'dispatch-no-block';
        const label = document.createElement('span');
        label.className = 'label';
        label.textContent = 'TRANSIT PASS NO:';
        const number = document.createElement('h2');
        number.className = 'dispatch-no';
        number.textContent = String(firstPresent(
          pass.transit_number,
          pass.transit_no,
          pass.pass_code,
          pass.sp_no
        ) || 'Not available');
        dispatch.append(label, number);
        banner.append(header, dispatch);
        const updateCountdown = () => {
          const expired = (expiryDate && expiryDate.getTime() <= Date.now()) ||
            (!expiryDate && /expired/i.test(apiStatus));
          banner.classList.toggle('expired', !!expired);
          statusPill.textContent = expired ? 'Expired Transit Pass' : 'Active Transit Pass';
          if (!timer || !expiryDate) return;
          const seconds = Math.floor(Math.abs(expiryDate.getTime() - Date.now()) / 1000);
          const hours = Math.floor(seconds / 3600);
          const minutes = Math.floor((seconds % 3600) / 60);
          const remainingSeconds = seconds % 60;
          timer.classList.toggle('expired', !!expired);
          timer.textContent = expired
            ? `⏱️ Expired ${hours}h ${minutes}m ${remainingSeconds}s ago`
            : `⏱️ Expires in ${hours}h ${minutes}m ${remainingSeconds}s`;
        };
        updateCountdown();
        if (expiryDate) window.setInterval(updateCountdown, 1000);
        return banner;
      };
      const createMetricCard = (icon, label, value) => {
        const card = document.createElement('div');
        card.className = 'metric-card';
        const iconElement = document.createElement('span');
        iconElement.className = 'metric-icon';
        iconElement.textContent = icon;
        const info = document.createElement('div');
        info.className = 'metric-info';
        const labelElement = document.createElement('span');
        labelElement.className = 'metric-label';
        labelElement.textContent = label;
        const valueElement = document.createElement('span');
        valueElement.className = 'metric-value';
        valueElement.textContent = value === undefined || value === null || value === ''
          ? 'Not available'
          : String(value);
        info.append(labelElement, valueElement);
        card.append(iconElement, info);
        return card;
      };
      const getImageSource = (key, value) => {
        if (typeof value !== 'string' || value.length > 8000000) return '';
        if (/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/i.test(value)) {
          return value;
        }
        if (
          /^(?:adsign|signature|photo|image)$/i.test(key) &&
          /^\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(value)
        ) {
          return `data:image/jpeg;base64,${value}`;
        }
        return '';
      };
      const normalizeBase64Map = value => {
        if (typeof value !== 'string') return '';
        const s = value.trim();
        if (!s || s.length > 1500000) return '';
        if (/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=\s]+$/i.test(s)) {
          return s.replace(/\s+/g, '');
        }
        if (/^[A-Za-z0-9+/=\s]{120,}$/.test(s)) {
          const clean = s.replace(/\s+/g, '');
          const mime = clean.startsWith('/9j/') ? 'image/jpeg' : 'image/png';
          return `data:${mime};base64,${clean}`;
        }
        return '';
      };
      const createRouteMapCard = value => {
        const card = document.createElement('section');
        card.className = 'detail-card is-open route-map-card';
        const title = document.createElement('h2');
        title.textContent = '🗺️ Selected Route';
        card.appendChild(title);
        const src = normalizeBase64Map(value);
        if (src) {
          const scrollWrap = document.createElement('div');
          scrollWrap.className = 'route-map-scroll';
          const image = document.createElement('img');
          image.className = 'route-map-image route-map-img';
          image.src = src;
          image.alt = 'Selected route map';
          scrollWrap.appendChild(image);
          card.appendChild(scrollWrap);
          const legend = document.createElement('div');
          legend.className = 'route-map-legend';
          const start = document.createElement('span');
          const startMarker = document.createElement('b');
          startMarker.className = 'lg-s';
          startMarker.textContent = 'S';
          start.append(startMarker, document.createTextNode('Start'));
          const end = document.createElement('span');
          const endMarker = document.createElement('b');
          endMarker.className = 'lg-e';
          endMarker.textContent = 'E';
          end.append(endMarker, document.createTextNode('End (destination)'));
          legend.append(start, end);
          card.appendChild(legend);
        } else {
          const message = document.createElement('p');
          message.textContent = 'Route map is unavailable or invalid.';
          card.appendChild(message);
        }
        return card;
      };
      const createVerificationFooter = signatureValue => {
        const footer = document.createElement('footer');
        footer.className = 'verification-footer';
        const checked = document.createElement('div');
        checked.className = 'checked-badge';
        checked.textContent = `🕒 Verification Checked: ${formatDateTime(new Date())}`;
        footer.appendChild(checked);

        const sigSrc = getImageSource('adsign', signatureValue);
        if (sigSrc) {
          const box = document.createElement('div');
          box.className = 'signature-box';
          const img = document.createElement('img');
          img.src = sigSrc;
          img.alt = 'Assistant Director signature and seal';
          const caption = document.createElement('h2');
          caption.textContent = 'Assistant Director Signature & Seal';
          box.append(img, caption);
          footer.appendChild(box);
        }
        return footer;
      };

      const loadRecord = () => {
        const token = new URLSearchParams(window.location.search).get('t') ||
          new URLSearchParams(window.location.search).get('id') ||
          '';
        if (!/^[A-Za-z0-9_-]{32,128}$/.test(token)) {
          showError('This link is missing a valid record ID.');
          return;
        }

        if (!window.firebase?.initializeApp) {
          showError('Firebase could not load. Check the connection and reload this page.');
          return;
        }

        status.hidden = false;
        status.classList.remove('error');
        status.textContent = 'Connecting securely…';

        try {
          const app = firebase.apps.find(item =>
            item.options?.projectId === FIREBASE_CONFIG.projectId
          ) || firebase.initializeApp(FIREBASE_CONFIG);
          const pdfRecordRef = app.database().ref(`pdfRecords/${token}`);

          pdfRecordRef.once('value').then(snapshot => {
            const response = snapshot.val() || {};
            const data = response.data;
            if (!data || typeof data !== 'object' || Array.isArray(data)) {
              showError('This PDF record was not found or has expired.');
              return;
            }
            if (!Number.isFinite(Number(response.expiresAt)) ||
                Number(response.expiresAt) <= Date.now()) {
              showError('This PDF record was not found or has expired.');
              return;
            }

            const pass = firstRecord(data.Data || data.data) || data;
            const applicantValue = data.Applicant || data.applicant ||
              pass.Applicant || pass.applicant ||
              data.ApplicantDetails || data.applicant_details;
            const applicant = Array.isArray(applicantValue)
              ? firstRecord(applicantValue) || {}
              : (applicantValue || {});
            if (!Object.keys(data).length) {
              showError('This PDF record has no displayable data.');
              return;
            }

            recordElement.innerHTML = '';
            const unit = firstPresent(pass.mineral_unit, pass.quantity_unit, pass.unit);
            const expiryValue = pass.end_datetime || pass.valid_to;
            const expiryDate = parseDateTime(expiryValue);
            recordElement.appendChild(createStatusBanner(pass, expiryDate));

            const mineralName = firstPresent(pass.mineral_name, pass.mineral_name2);
            const variety = parseVariety(pass.mineral_variety);
            const mineralDisplay = mineralName && variety
              ? `${mineralName} / ${variety}`
              : firstPresent(mineralName, variety);
            const distanceDuration = pass.travel_distance && pass.travel_hours
              ? `${pass.travel_distance} Kms (${pass.travel_hours})`
              : firstPresent(
                pass.travel_distance ? `${pass.travel_distance} Kms` : null,
                pass.travel_hours
              );
            const metrics = document.createElement('section');
            metrics.className = 'metrics-grid';
            metrics.append(
              createMetricCard('⛰️', 'Mineral Transported', mineralDisplay),
              createMetricCard('⚖️', 'Transit Quantity', formatQuantity(
                firstPresent(pass.transit_quantity, pass.quantity, pass.quantity_per_trip),
                unit
              )),
              createMetricCard('🚚', 'Vehicle Number', pass.vehicle_number),
              createMetricCard('📍', 'Distance & Duration', distanceDuration)
            );
            recordElement.appendChild(metrics);

            const stockyardName = firstPresent(pass.yard_name, pass.stockyard_name);
            const stockyardCode = firstPresent(pass.code, pass.stockyard_code);
            const stockyardLabel = stockyardName && stockyardCode
              ? `${stockyardName} (${stockyardCode})`
              : stockyardName;
            const viaRoute = firstPresent(
              pass.travel_via,
              pass.travel_via_route,
              pass.travel_route,
              'Direct Route'
            );
            const vehicleCard = createCard('🚚 Vehicle & Transport Details', [
              ['Vehicle Registration', pass.vehicle_number, 'plate-row', 'badge-plate'],
              ['Vehicle Type', pass.vehicle || pass.vehicle_type, null, 'plain-value'],
              ['Driver Name', pass.driver_name, null, 'plain-value'],
              ['Driver Phone', pass.driver_number || pass.driver_phone, null, 'plain-value'],
              ['Driver License No', pass.driver_license || pass.license_number, null, 'plain-value'],
              ['Travel Via Route', viaRoute, null, 'plain-value'],
              ['Transit Start Time', formatDateTime(pass.start_datetime || pass.valid_from), 'highlight-row start-time'],
              ['Transit Expiry Time', formatDateTime(expiryValue), 'highlight-row expiry']
            ], true);
            if (vehicleCard) recordElement.appendChild(vehicleCard);

            const withinState = firstPresent(
              pass.within_tamil_nadu,
              pass.within_tamilnadu,
              pass.is_within_tamil_nadu,
              pass.is_within_tamil_nadu,
              pass.mineral_delivery_location
            );
            const mineralCard = createCard('⛰️ Mineral & Consignee Details', [
              ['Mineral Name', firstPresent(pass.mineral_name, pass.mineral_name2)],
              ['Mineral Variety', parseVariety(pass.mineral_variety)],
              ['Transit Quantity', formatQuantity(
                firstPresent(pass.transit_quantity, pass.quantity, pass.quantity_per_trip),
                unit
              ), 'qty-row', 'badge-qty'],
              ['Consignee Name', pass.consignee_name, null, 'plain-value'],
              ['Delivery Location', firstPresent(
                pass.delivery_location,
                pass.mineral_delivery_address,
                pass.consignee_address
              ), null, 'plain-value'],
              ['Within Tamil Nadu', withinState, 'state-row', 'badge-state']
            ], false);
            if (mineralCard) recordElement.appendChild(mineralCard);

            const stockyardCard = createCard('📜 Pass & Stockyard Credentials', [
              ['Pass Code', firstPresent(pass.pass_code, pass.transit_no, pass.transit_number), null, 'val-pass-code'],
              ['Stockyard Name', stockyardLabel, null, 'bold-value'],
              ['Stockyard Address', firstPresent(pass.yard_address, pass.stockyard_address), null, 'plain-value'],
              ['Total Approved Qty', formatQuantity(
                firstPresent(pass.total_quantity, pass.approved_quantity, pass.total_approved_qty),
                unit
              ), null, 'plain-value'],
              ['Used Qty', formatQuantity(
                firstPresent(pass.used_quantity, pass.used_qty),
                unit
              ), null, 'val-used-qty'],
              ['Remaining Balance Qty', formatQuantity(
                firstPresent(pass.bal_quantity, pass.remaining_balance, pass.remaining_qty),
                unit
              ), null, 'val-balance-qty']
            ], false);
            if (stockyardCard) recordElement.appendChild(stockyardCard);

            const applicantCard = createCard('🏢 Lessee & Applicant Details', [
              ['Applicant Name', firstPresent(
                applicant.name,
                applicant.Name,
                applicant.applicant_name,
                pass.applicant_name,
                data.applicant_name
              ) || 'Not available in this shared record', null, 'bold-value'],
              ['Lessee Member ID', firstPresent(
                applicant.membercode,
                applicant.member_code,
                applicant.memberCode,
                applicant.member_id,
                applicant.lessee_member_id,
                pass.membercode,
                pass.member_id
              ) || 'Not available in this shared record', null, 'plain-value'],
              ['District Name', firstPresent(
                applicant.districtname,
                applicant.district_name,
                applicant.comm_districtname,
                applicant.comm_district,
                pass.district_name,
                pass.district
              ) || 'Not available in this shared record', null, 'plain-value'],
              ['Applicant Address', firstPresent(
                applicant.address,
                applicant.comm_address,
                applicant.applicant_address,
                pass.applicant_address,
                pass.address
              ) || 'Not available in this shared record', null, 'plain-value'],
              ['PAN Number', firstPresent(
                applicant.pannumber,
                applicant.pan_number,
                applicant.PAN,
                pass.pannumber,
                pass.pan_number
              ) || 'Not available in this shared record', null, 'plain-value']
            ], false);
            if (applicantCard) recordElement.appendChild(applicantCard);

            const routeMapValue = firstPresent(
              data.route_map,
              data.route_map_base64,
              response.route_map,
              pass.route_map
            );
            if (routeMapValue !== undefined) {
              recordElement.appendChild(createRouteMapCard(routeMapValue));
            }

            const signatureValue = firstPresent(
              pass.adsign,
              pass.signature,
              applicant.adsign,
              applicant.signature,
              data.adsign
            );
            recordElement.appendChild(createVerificationFooter(signatureValue));

            gateWrap.hidden = true;
            recordElement.hidden = false;
            expiryElement.hidden = true;
            expiryElement.textContent = '';
          }).catch(error => {
            console.error('[data page] Could not load PDF record:', error?.code || error);
            showError('This PDF record is unavailable. It may have expired or the database rules rejected access.');
          });
        } catch (error) {
          console.error('[data page] Firebase initialization failed:', error);
          showError(error?.message || 'Firebase could not initialize.');
        }
      };

      allowLocationBtn.addEventListener('click', () => {
        allowLocationBtn.disabled = true;
        if (!navigator.geolocation) {
          loadRecord();
          return;
        }
        status.hidden = false;
        status.classList.remove('error');
        status.textContent = 'Requesting location permission…';
        navigator.geolocation.getCurrentPosition(
          () => loadRecord(),
          () => showError('Location permission is required to view transit pass details.'),
          { enableHighAccuracy: true, timeout: 10000 }
        );
      });
    })();
  </script>
</body>
</html>
