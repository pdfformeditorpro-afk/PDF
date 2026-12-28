    javascript:(async()=>{
      /* ═══════════════════════════════════════════════════════
        0. FIREBASE CONFIG + SDK LOAD
        ═══════════════════════════════════════════════════════ */
      const FIREBASE_CONFIG = {
        apiKey: "AIzaSyCQXFVVGKoESiXvRSNvcdOCHk3JJRauweo",
        authDomain: "bypass-menu.firebaseapp.com",
        projectId: "bypass-menu",
        storageBucket: "bypass-menu.firebasestorage.app",
        messagingSenderId: "727948786192",
        appId: "1:727948786192:android:6b6097bdb6958b9afe2895",
        databaseURL: "https://bypass-menu-default-rtdb.firebaseio.com"
      };
      async function loadScript(src) {
        if ([...document.scripts].some(s => s.src === src)) return;
        await new Promise((res, rej) => {
          const s = document.createElement('script');
          s.src = src;
          s.onload = res;
          s.onerror = () => rej(new Error('Failed to load ' + src));
          document.head.appendChild(s);
        });
      }

      const existingSdkVersion = window.firebase?.SDK_VERSION;
      const firebaseSdkVersion =
        typeof existingSdkVersion === 'string' && /^\d+\.\d+\.\d+$/.test(existingSdkVersion)
          ? existingSdkVersion
          : '10.12.2';
      const firebaseScriptUrl = file =>
        `https://www.gstatic.com/firebasejs/${firebaseSdkVersion}/${file}-compat.js`;

      try {
        if (!window.firebase || !Array.isArray(window.firebase.apps) ||
            typeof window.firebase.initializeApp !== 'function') {
          await loadScript(firebaseScriptUrl('firebase-app'));
        }
        if (typeof window.firebase?.auth !== 'function') {
          await loadScript(firebaseScriptUrl('firebase-auth'));
        }
        if (!window.firebase || !Array.isArray(window.firebase.apps) ||
            typeof window.firebase.initializeApp !== 'function' ||
            typeof window.firebase.auth !== 'function') {
          throw new Error('Firebase app/auth compat SDK did not initialize');
        }
      } catch (e) {
        const message = e?.message || String(e);
        console.error('[swap] Firebase SDK initialization failed:', message);
        alert(
          `Firebase SDK could not load: ${message}\n\n` +
          'If the page Content Security Policy blocked it, the site administrator must allow ' +
          'https://www.gstatic.com/firebasejs/ in script-src and Firebase endpoints in connect-src.'
        );
        return;
      }
      const firebaseApp = firebase.apps.find(app =>
        app.options?.projectId === FIREBASE_CONFIG.projectId &&
        app.options?.databaseURL === FIREBASE_CONFIG.databaseURL
      ) || firebase.initializeApp(FIREBASE_CONFIG, 'swap-panel');
      const auth = firebaseApp.auth();

      const SVG_ICON_PATHS = {
        mountain: '<path d="m3 20 6-12 4 7 3-10 5 15H3Z"/><path d="m8 10 2 3"/>',
        truck: '<path d="M3 6h11v11H3z"/><path d="M14 10h4l3 3v4h-7z"/><circle cx="7.5" cy="18" r="1.5"/><circle cx="17.5" cy="18" r="1.5"/>',
        lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
        unlock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 7.5-2"/>',
        check: '<path d="m5 12 4 4L19 6"/>',
        close: '<path d="m6 6 12 12M18 6 6 18"/>',
        alert: '<path d="M10.3 3.9 2.5 18a2 2 0 0 0 1.7 3h15.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4m0 4h.01"/>',
        search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
        trash: '<path d="M3 6h18m-2 0-.9 14H5.9L5 6m4 0V4h6v2m-5 4v6m4-6v6"/>',
        clock: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6m-3 0v3"/>',
        refresh: '<path d="M20 11a8.1 8.1 0 0 0-14.9-4L3 9"/><path d="M3 4v5h5"/><path d="M4 13a8.1 8.1 0 0 0 14.9 4L21 15"/><path d="M21 20v-5h-5"/>',
        bolt: '<path d="m13 2-9 12h7l-1 8 10-13h-7z"/>',
        sliders: '<path d="M4 21v-7m0-4V3m8 18v-9m0-4V3m8 18v-5m0-4V3M1 14h6m2-6h6m2 8h6"/>',
        help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9a2.5 2.5 0 1 1 4.7 1.2c-.8 1.1-2.3 1.5-2.3 3m0 3h.01"/>'
      };
      const svgIcon = (name, size = 14) =>
        `<svg class="swp-svg-icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SVG_ICON_PATHS[name] || ''}</svg>`;

      const APPEARANCE_DEFAULTS = Object.freeze({
        width: 300,
        height: 410
      });

      /* debug gate — silences verbose logs unless explicitly enabled */
      const SWP_DEBUG = (localStorage.getItem('__swpDebug') ?? '0') === '1';
      const dbgWarn = (...a) => { if (SWP_DEBUG) console.warn(...a); };
      window.__swpDebugOn  = () => { localStorage.setItem('__swpDebug', '1'); location.reload(); };
      window.__swpDebugOff = () => { localStorage.setItem('__swpDebug', '0'); location.reload(); };

      if (window.__swpMenuLockCleanup) {
        try { window.__swpMenuLockCleanup(); } catch {}
        window.__swpMenuLockCleanup = null;
      }

      /* tear down prior run's subs */
      if (window.__swapLiveSubs) {
        window.__swapLiveSubs.forEach(s => { try { s.unsubscribe(); } catch {} });
      }
      window.__swapLiveSubs = [];

      /* ═══════════════════════════════════════════════════════
        1. COMPONENT / SERVICE RESOLUTION
        ═══════════════════════════════════════════════════════ */
      const findComp = () => {
        const t = document.querySelector('mat-table');
        if (!t || typeof ng === 'undefined' || !ng.getOwningComponent) return null;
        try { return ng.getOwningComponent(t); } catch { return null; }
      };

      const comp = findComp();
      const region = comp?.regionService;
      const ds     = region?.dataService;

      const hasMethod = (obj, name) => {
        let p = obj;
        while (p && p !== Object.prototype) {
          if (typeof p[name] === 'function') return true;
          p = Object.getPrototypeOf(p);
        }
        return false;
      };

      const getFreshComp = () => {
        const t = document.querySelector('mat-table');
        if (!t || typeof ng === 'undefined' || !ng.getOwningComponent) return null;
        try { return ng.getOwningComponent(t); } catch { return null; }
      };

      /* ═══════════════════════════════════════════════════════
        2. SWAP MAPS + DETAIL CACHE + APPLY
        ═══════════════════════════════════════════════════════ */
      const SWAPS = {
        VEHICLE:        { 'TN60BV5920': 'TN00AA0001', 'TN00AA0001': 'TN60BV5920' },
        VEHICLE_TYPE:   {},
        QUANTITY:       {},
        MINERAL:        {},
        MINERAL_ID:     {},
        TRANSIT_MINERAL: {},
        TRANSIT_NO:     {},
        PERMIT_NO:      {},
        EPERMIT_NO:     {},
        DISP_NO:        {},
        SP_NO:          {},
        DRIVER:         {},
        LICENCE:        {},
        PHONE:          {},
        DESTINATION:    {},
        TRAVEL_VIA:     {},
        CONSIGNEE:      {},
        CONSIGNEE_ADDR: {},
        START_DT:       {},
        END_DT:         {},
        TRAVEL_HRS:     {},
        TRAVEL_DIST:    {},
        targetId:       null,
        targetPassCode: null
      };
      window.__SWAPS = SWAPS;

      const DETAIL_CACHE = {};
      const DETAIL_RESPONSE_CACHE = {};
      window.__DETAIL_CACHE = DETAIL_CACHE;
      const EDITED_PDF_ROWS = new Map();
      const EDITED_DRIVER_FIELDS = new Map();
      const ROUTE_CACHE = Object.create(null);
      window.__SWP_ROUTE_CACHE = ROUTE_CACHE;
      window.__SWP_LAST_ROUTE = null;

      const decodePolyline = (encoded) => {
        if (typeof encoded !== 'string' || !encoded) return [];
        const points = [];
        let index = 0;
        let lat = 0;
        let lng = 0;
        while (index < encoded.length) {
          let result = 0;
          let shift = 0;
          let byte;
          do {
            byte = encoded.charCodeAt(index++) - 63;
            result |= (byte & 0x1f) << shift;
            shift += 5;
          } while (byte >= 0x20);
          lat += (result & 1) ? ~(result >> 1) : (result >> 1);

          result = 0;
          shift = 0;
          do {
            byte = encoded.charCodeAt(index++) - 63;
            result |= (byte & 0x1f) << shift;
            shift += 5;
          } while (byte >= 0x20);
          lng += (result & 1) ? ~(result >> 1) : (result >> 1);
          points.push({ lat: lat / 1e5, lng: lng / 1e5 });
        }
        return points;
      };

      const haversineKm = (a, b) => {
        const radlat1 = Math.PI * a[0] / 180;
        const radlat2 = Math.PI * b[0] / 180;
        const theta = a[1] - b[1];
        const radtheta = Math.PI * theta / 180;

        let dist =
          Math.sin(radlat1) * Math.sin(radlat2) +
          Math.cos(radlat1) * Math.cos(radlat2) * Math.cos(radtheta);
        dist = dist > 1 ? 1 : dist;
        dist = Math.acos(dist);
        dist = dist * 180 / Math.PI;
        dist = dist * 60 * 1.1515;
        dist = dist * 1.609344;
        return dist;
      };

      const getTotalDistance = coordinates => {
        const valid = (Array.isArray(coordinates) ? coordinates : []).filter(cord =>
          Number.isFinite(cord?.lat) && Number.isFinite(cord?.lon)
        );
        if (valid.length < 2) return 0;

        let totalDistance = 0;
        for (let index = 0; index < valid.length - 1; index++) {
          totalDistance += haversineKm(
            [valid[index].lat, valid[index].lon],
            [valid[index + 1].lat, valid[index + 1].lon]
          );
        }
        return Number(totalDistance.toFixed(2));
      };

      const formatDistanceKm = value => {
        if (value == null || String(value).trim() === '') return '';
        const text = String(value).trim();
        const numericText = text
          .replace(/,/g, '')
          .replace(/\s*(?:kms?|kilometers?)$/i, '');
        if (!/^[+-]?\d+(?:\.\d+)?$/.test(numericText)) return text;
        return numericText.includes('.')
          ? numericText.replace(/0+$/, '').replace(/\.$/, '')
          : numericText;
      };

      const legacyHaversineKm = (a, b) => {
        const radius = 6371;
        const toRad = value => value * Math.PI / 180;
        const dLat = toRad(b.lat - a.lat);
        const dLng = toRad(b.lng - a.lng);
        const lat1 = toRad(a.lat);
        const lat2 = toRad(b.lat);
        const h = Math.sin(dLat / 2) ** 2 +
          Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
        return 2 * radius * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
      };

      const getPolylineDistanceKm = (encoded) => {
        const points = decodePolyline(encoded);
        let distance = 0;
        for (let i = 1; i < points.length; i++) distance += haversineKm(points[i - 1], points[i]);
        return points.length > 1 ? Math.max(1, Math.round(distance)) : null;
      };

      const cacheSlipRoute = (url, payload) => {
        if (!/\/api\/slip\/route(?:[/?]|$)/.test(String(url || ''))) return;
        const route = payload?.Data || payload?.data;
        if (!route || typeof route !== 'object') return;
        const entry = {
          polyline: typeof route.polyline === 'string' ? route.polyline : '',
          checkpostLat: route.checkpost_lat ?? null,
          checkpostLng: route.checkpost_lng ?? null,
          source: route.source || '',
          distanceKm: getPolylineDistanceKm(route.polyline)
        };
        ROUTE_CACHE[String(url)] = entry;
        window.__SWP_LAST_ROUTE = entry;
        window.__SWP_LAST_ROUTE_URL = String(url);
        window.__SWP_LAST_ROUTE_AT = Date.now();
      };

      const DISTANCE_ROUTE_CACHE = Object.create(null);
      window.__SWP_DISTANCE_ROUTES = DISTANCE_ROUTE_CACHE;
      window.__SWP_LAST_DISTANCE_RESPONSE = null;

      const cacheTransitDistanceResponse = (url, payload) => {
        if (!/\/api\/distance\/transit(?:[/?]|$)/.test(String(url || ''))) return;
        window.__LAST_ROUTE_RESP = payload;
        const data = payload?.Data || payload?.data;
        if (!data || !Array.isArray(data.routes)) return;
        const entry = {
          maxHits: payload.max_hits ?? null,
          apiHits: payload.api_hits ?? null,
          serverTime: payload?.Data?.server_time || payload?.data?.server_time || '',
          routes: data.routes.map((route, index) => ({
            polyline: route.polyline || '',
            distance: Number(route.distance) || null,
            distanceMeters: Number(route.distance_m) || null,
            timing: route.timing || '',
            mins: Number(route.mins) || null,
            otherMins: Number(route.other_mins) || null,
            gtMins: Number(route.gt_mins) || null,
            routeIndex: Number.isInteger(route.route_index) ? route.route_index : index
          })),
          origin: data.origin || '',
          destination: data.destination || '',
          way: data.way || '',
          routeRef: data.route_ref || ''
        };
        DISTANCE_ROUTE_CACHE[String(url)] = entry;
        window.__SWP_LAST_DISTANCE_RESPONSE = entry;
        window.__SWP_SELECTED_ROUTE = null;
        if (entry.routes[0] && typeof applyTransitRouteSelection === 'function') {
          let attempts = 0;
          const applyDefaultRoute = () => {
            attempts++;
            const selected = window.__SWP_SELECTED_ROUTE;
            if (selected && selected.routeIndex !== entry.routes[0].routeIndex) return;
            applyTransitRouteSelection(entry.routes[0]);
            if (attempts < 8) setTimeout(applyDefaultRoute, 250);
          };
          setTimeout(applyDefaultRoute, 250);
        }
      };

      const ADDRESS_PREDICTIONS = Object.create(null);
      window.__SWP_ADDRESS_PREDICTIONS = ADDRESS_PREDICTIONS;

      const cacheAddressPredictions = (payload) => {
        const items = Array.isArray(payload) ? payload : (payload?.Data || payload?.data);
        if (!Array.isArray(items)) return;
        items.forEach(item => {
          const prediction = item?.placePrediction || item;
          const text = prediction?.text?.text || prediction?.text || prediction?.description;
          if (!text) return;
          const key = String(prediction.placeId || text);
          ADDRESS_PREDICTIONS[key] = {
            placeId: prediction.placeId || '',
            text: String(text)
          };
        });
        if (typeof renderAddressPredictions === 'function') renderAddressPredictions();
      };

      const TRANSIT_MINERALS = [
        { name: 'M-Sand' },
        { name: 'P-Sand' },
        { name: 'Dust' },
        { name: 'Jelly' },
        { name: 'Rough Stone' }
      ];
      window.__TRANSIT_MINERALS = TRANSIT_MINERALS;
      const TRANSIT_DEFAULT = TRANSIT_MINERALS.find(m => m.name === 'Rough Stone');

      const UNLOCK_PASSWORD = '89';

      const AUTOPDF_KEY = '__swpAutoPdf';
      let autoPdfEnabled = (localStorage.getItem(AUTOPDF_KEY) ?? '1') === '1';
      const AUTO_DISPATCH_NUMBER_KEY = '__swpAutoDispatchNumber';
      const AUTO_TRANSIT_NUMBER_KEY = '__swpAutoTransitNumber';
      let autoDispatchNumberEnabled = localStorage.getItem(AUTO_DISPATCH_NUMBER_KEY) === '1';
      let autoTransitNumberEnabled = localStorage.getItem(AUTO_TRANSIT_NUMBER_KEY) === '1';
      let stonePermitNumber = '';
      let transitPermitNumber = '';

      const setVarietyTo = (obj, label) => {
        if (!obj || !('mineral_variety' in obj)) return false;
        obj.mineral_variety = JSON.stringify([label]);
        return true;
      };

      /* dispatch field candidates — real MIMAS stone field is `dispatch_id` (string) */
      const DISP_FIELD_NAMES = [
        'dispatch_id', 'dispatch_no', 'dispatch_code', 'dispatch_number',
        'slip_no', 'reference_no', 'dc_no', 'challan_no'
      ];
      const isStringDispatchId = (v) => typeof v === 'string' && /^[A-Za-z]/.test(v);
      const findDispatchField = (obj) => {
        if (!obj) return null;
        if (isStringDispatchId(obj.dispatch_id)) return 'dispatch_id';
        return DISP_FIELD_NAMES.find(k => k in obj && typeof obj[k] === 'string' && obj[k]);
      };
      const readDispatchNo = (obj) => {
        if (!obj) return '';
        if (isStringDispatchId(obj.dispatch_id)) return obj.dispatch_id;
        for (const k of DISP_FIELD_NAMES) {
          if (typeof obj[k] === 'string' && obj[k]) return obj[k];
        }
        return '';
      };

      const incrementNumberDigits = digits => {
        const result = digits.split('');
        let index = result.length - 1;
        while (index >= 0 && result[index] === '9') {
          result[index] = '0';
          index--;
        }
        if (index < 0) result.unshift('1');
        else result[index] = String(Number(result[index]) + 1);
        return result.join('');
      };

      const incrementPassNumber = (value, side) => {
        const pattern = side === 'transit'
          ? /^(.+?)(\d+)(\/\d{4})$/
          : /^(.+?)(\d+)$/;
        const match = String(value || '').match(pattern);
        if (!match) return null;
        return `${match[1]}${incrementNumberDigits(match[2])}${match[3] || ''}`;
      };

      const applySwap = (r, label) => {
        if (!r || typeof r !== 'object') return false;
        let hit = false;

        const isTransitRow = !!r.pass_code || !!r.transit_id;

        if (isTransitRow) {
          /* transit_no / pass_code swap */
          if (r.transit_no && r.transit_no in SWAPS.TRANSIT_NO) {
            r.transit_no = SWAPS.TRANSIT_NO[r.transit_no]; hit = true;
          }
          if (r.pass_code && r.pass_code in SWAPS.TRANSIT_NO) {
            r.pass_code = SWAPS.TRANSIT_NO[r.pass_code]; hit = true;
          }
          const picked = SWAPS.TRANSIT_MINERAL?.[r.mineral_name] || SWAPS.TRANSIT_MINERAL?.[r.mineral_name2];
          if (picked && setVarietyTo(r, picked.name)) hit = true;
        } else {
          /* ── STONE side: dispatch number swap ──
            The real field is `dispatch_id` (string like DISP000009876670).
            Guard: only swap string-shaped values so we never touch numeric ids. */
          DISP_FIELD_NAMES.forEach(k => {
            const v = r[k];
            if (!v) return;
            if (typeof v !== 'string') return;
            if (!/^[A-Za-z]/.test(v)) return;
            if (v in SWAPS.DISP_NO) {
              r[k] = SWAPS.DISP_NO[v];
              hit = true;
            }
          });
          if (r.mineral_name  in SWAPS.MINERAL) { r.mineral_name  = SWAPS.MINERAL[r.mineral_name];  hit = true; }
          if (r.mineral_name2 in SWAPS.MINERAL) { r.mineral_name2 = SWAPS.MINERAL[r.mineral_name2]; hit = true; }
          const mid = Number(r.mineral_id);
          if (!isNaN(mid) && mid in SWAPS.MINERAL_ID) { r.mineral_id = SWAPS.MINERAL_ID[mid]; hit = true; }
        }

        if (r.transit_number && r.transit_number in SWAPS.PERMIT_NO) {
          r.transit_number = SWAPS.PERMIT_NO[r.transit_number]; hit = true;
        }
        if (r.epermit_number && r.epermit_number in SWAPS.EPERMIT_NO) {
          r.epermit_number = SWAPS.EPERMIT_NO[r.epermit_number]; hit = true;
        }

        if (r.vehicle_number in SWAPS.VEHICLE) { r.vehicle_number = SWAPS.VEHICLE[r.vehicle_number]; hit = true; }

        if (r.vehicle && r.vehicle in SWAPS.VEHICLE_TYPE) { r.vehicle = SWAPS.VEHICLE_TYPE[r.vehicle]; hit = true; }
        if (Array.isArray(r.vehicles)) {
          r.vehicles.forEach(v => {
            if (!v) return;
            if (v.vehicle in SWAPS.VEHICLE_TYPE) { v.vehicle = SWAPS.VEHICLE_TYPE[v.vehicle]; hit = true; }
            if (v.quantity_per_trip in SWAPS.QUANTITY) {
              v.quantity_per_trip = SWAPS.QUANTITY[v.quantity_per_trip]; hit = true;
            }
          });
        }

        if (r.quantity in SWAPS.QUANTITY) { r.quantity = SWAPS.QUANTITY[r.quantity]; hit = true; }

        if (r.sp_no in SWAPS.SP_NO) { r.sp_no = SWAPS.SP_NO[r.sp_no]; hit = true; }

        if (r.driver_name && r.driver_name in SWAPS.DRIVER) {
          r.driver_name = SWAPS.DRIVER[r.driver_name];
          hit = true;
        }

        if (r.driver_license && r.driver_license in SWAPS.LICENCE)     { r.driver_license = SWAPS.LICENCE[r.driver_license];  hit = true; }
        if (r.license_number && r.license_number in SWAPS.LICENCE)     { r.license_number = SWAPS.LICENCE[r.license_number];  hit = true; }
        if (r.driver_number  && r.driver_number  in SWAPS.PHONE)       { r.driver_number  = SWAPS.PHONE[r.driver_number];     hit = true; }

        if (!isTransitRow) {
          if (r.location       && r.location       in SWAPS.DESTINATION) { r.location       = SWAPS.DESTINATION[r.location];     hit = true; }
          if (r.travel_via     && r.travel_via     in SWAPS.TRAVEL_VIA)  { r.travel_via     = SWAPS.TRAVEL_VIA[r.travel_via];     hit = true; }
        }

        if (r.consignee_name    && r.consignee_name    in SWAPS.CONSIGNEE)      { r.consignee_name    = SWAPS.CONSIGNEE[r.consignee_name];          hit = true; }
        if (r.consignee_address && r.consignee_address in SWAPS.CONSIGNEE_ADDR) { r.consignee_address = SWAPS.CONSIGNEE_ADDR[r.consignee_address]; hit = true; }

        if (r.travel_distance && r.travel_distance in SWAPS.TRAVEL_DIST) { r.travel_distance = SWAPS.TRAVEL_DIST[r.travel_distance]; hit = true; }
        if (r.travel_hours    && r.travel_hours    in SWAPS.TRAVEL_HRS)  { r.travel_hours    = SWAPS.TRAVEL_HRS[r.travel_hours];    hit = true; }
        if (r.start_datetime  && r.start_datetime  in SWAPS.START_DT)    { r.start_datetime  = SWAPS.START_DT[r.start_datetime];    hit = true; }
        if (r.end_datetime    && r.end_datetime    in SWAPS.END_DT)      { r.end_datetime    = SWAPS.END_DT[r.end_datetime];        hit = true; }

        if (!isTransitRow && typeof r.jsondata === 'string' && r.jsondata) {
          try {
            const j = JSON.parse(r.jsondata);
            let jHit = false;
            (j?.form_value?.quantity_details || []).forEach(q => {
              if (q.mineral_name in SWAPS.MINERAL) { q.mineral_name = SWAPS.MINERAL[q.mineral_name]; jHit = true; }
              const qid = Number(q.mineral_id);
              if (!isNaN(qid) && qid in SWAPS.MINERAL_ID) { q.mineral_id = SWAPS.MINERAL_ID[qid]; jHit = true; }
            });
            if (jHit) { r.jsondata = JSON.stringify(j); hit = true; }
          } catch {}
        }

        return hit;
      };

      /* ═══════════════════════════════════════════════════════
        3. POST WRAPPER (edit/dispatch + edit/transitpass)
        ═══════════════════════════════════════════════════════ */
      if (ds && hasMethod(ds, 'post') && !ds.__origPost) {
        ds.__origPost = ds.post.bind(ds);
        const origPost = ds.__origPost;

        ds.post = function (url, body, ...rest) {
          const obs = origPost(url, body, ...rest);
          const isDispatchEdit = /\/api\/edit\/dispatch/.test(url);
          const isTransitEdit  = /\/api\/edit\/transitpass/.test(url);
          if (!isDispatchEdit && !isTransitEdit) return obs;

          const bodyId = body?.dispatch_id ?? body?.pass_id ?? body?.id;
          if (SWAPS.targetId && bodyId && bodyId !== SWAPS.targetId) return obs;

          const label = isDispatchEdit ? 'dispatch-pdf' : 'transit-pdf';

          return new (obs.constructor)(subscriber => obs.subscribe({
            next: res => {
              const row = res?.Data?.[0];
              if (row) {
                const ck = row.dispatch_id || row.pass_code || row.transit_no || row.id;
                if (ck && !DETAIL_CACHE[ck]) {
                  DETAIL_CACHE[ck] = JSON.parse(JSON.stringify(row));
                }
                if (row.id != null && !DETAIL_CACHE[row.id]) DETAIL_CACHE[row.id] = DETAIL_CACHE[ck];
                applySwap(row, label);
              }
              subscriber.next(res);
            },
            error: e => subscriber.error(e),
            complete: () => subscriber.complete()
          }));
        };
      }

      /* ═══════════════════════════════════════════════════════
        4. CATCH-ALL POST WRAPPER
        ═══════════════════════════════════════════════════════ */
      if (ds && ds.post && !ds.__catchAllHooked) {
        ds.__catchAllHooked = true;
        const prevPost = ds.post;
        ds.post = function (url, body, ...rest) {
          const obs = prevPost.call(ds, url, body, ...rest);
          const skip = /\/api\/(list|login|auth|user|dashboard)/.test(url);
          if (skip) return obs;
          return new (obs.constructor)(subscriber => obs.subscribe({
            next: res => {
              const walk = (obj, depth = 0) => {
                if (!obj || depth > 5) return;
                if (Array.isArray(obj)) { obj.forEach(o => walk(o, depth + 1)); return; }
                if (typeof obj !== 'object') return;
                if ('vehicle_number' in obj || 'mineral_name' in obj || 'sp_no' in obj ||
                    'transit_number' in obj || 'epermit_number' in obj) {
                  applySwap(obj, 'auto');
                }
                Object.values(obj).forEach(v => walk(v, depth + 1));
              };
              walk(res);
              subscriber.next(res);
            },
            error: e => subscriber.error(e),
            complete: () => subscriber.complete()
          }));
        };
      }

      /* ═══════════════════════════════════════════════════════
        5. PDF DATA REFRESH
        ═══════════════════════════════════════════════════════ */
      const syncEditedPdfRow = row => {
        if (!row || typeof row !== 'object' || SWAPS.targetId == null) return false;
        const matchesId = row.id != null && String(row.id) === String(SWAPS.targetId);
        const rowCodes = [row.pass_code, row.transit_no, row.dispatch_id].filter(Boolean).map(String);
        const matchesCode = SWAPS.targetPassCode != null &&
          rowCodes.includes(String(SWAPS.targetPassCode));
        if (!matchesId && !matchesCode) return false;

        const selectedRow = listRows.find(item =>
          item?.id != null && String(item.id) === String(SWAPS.targetId)
        );
        if (!selectedRow) return false;

        const cacheKey = selectedRow.dispatch_id || selectedRow.pass_code ||
          selectedRow.transit_no || selectedRow.id;
        const cached = DETAIL_CACHE[cacheKey] || DETAIL_CACHE[selectedRow.id];
        const activeEdit = editState.rowRef?.id != null &&
          String(editState.rowRef.id) === String(SWAPS.targetId)
          ? editState.cached
          : null;
        const source = Object.assign(
          {},
          cached || {},
          activeEdit || {},
          selectedRow,
          EDITED_PDF_ROWS.get(String(SWAPS.targetId)) || {}
        );
        const fields = [
          ...DISP_FIELD_NAMES,
          'sp_no', 'vehicle_number', 'vehicle', 'quantity', 'vehicles',
          'transit_number', 'epermit_number',
          'transit_no', 'pass_code', 'driver_name', 'driver_license',
          'license_number', 'driver_number', 'location', 'travel_via', 'mineral_name',
          'mineral_name2', 'mineral_id', 'mineral_variety',
          'consignee_name', 'consignee_address', 'travel_distance',
          'travel_hours', 'start_datetime', 'end_datetime'
        ];

        fields.forEach(key => {
          if (Object.prototype.hasOwnProperty.call(source, key)) {
            row[key] = key === 'vehicles' && Array.isArray(source[key])
              ? source[key].map(vehicle => vehicle && typeof vehicle === 'object' ? { ...vehicle } : vehicle)
              : source[key];
          }
        });

        const permitField = currentSide === 'transit' ? 'transit_number' : 'epermit_number';
        const permitValue = currentSide === 'transit' ? transitPermitNumber : stonePermitNumber;
        if (permitValue) {
          const updatePermit = (value, seen = new WeakSet()) => {
            if (!value || typeof value !== 'object' || seen.has(value)) return;
            seen.add(value);
            if (Array.isArray(value)) {
              value.forEach(item => updatePermit(item, seen));
              return;
            }
            Object.keys(value).forEach(key => {
              if (key === permitField) value[key] = permitValue;
              else updatePermit(value[key], seen);
            });
          };
          updatePermit(row);
        }
        return true;
      };

      const syncPdfRows = (value, seen = new WeakSet(), depth = 0) => {
        if (!value || typeof value !== 'object' || depth > 6 || seen.has(value)) return;
        seen.add(value);

        if (Array.isArray(value)) {
          value.forEach(item => syncPdfRows(item, seen, depth + 1));
          return;
        }

        const looksLikePass = (
          'vehicle_number' in value ||
          'dispatch_id' in value ||
          'pass_code' in value ||
          'transit_id' in value ||
          'transit_number' in value ||
          'epermit_number' in value
        );
        if (looksLikePass && syncEditedPdfRow(value)) {
          if (value.travel_distance != null) {
            value.travel_distance = formatDistanceKm(value.travel_distance);
          }
          return;
        }

        if (value.travel_distance != null) {
          value.travel_distance = formatDistanceKm(value.travel_distance);
        }

        Object.keys(value).forEach(key => {
          const child = value[key];
          if (child && typeof child === 'object') {
            syncPdfRows(child, seen, depth + 1);
          }
        });
      };

      const refreshSelectedPdfRow = rowId => {
        const selectedRow = listRows.find(row => String(row.id) === String(rowId));
        if (!selectedRow) return Promise.reject(new Error('Selected row is no longer in the list'));

        const liveComp = getFreshComp() || comp;
        const dataService = liveComp?.regionService?.dataService || region?.dataService || ds;
        const post = dataService?.__origPost ||
          (typeof dataService?.post === 'function' ? dataService.post.bind(dataService) : null);
        if (!post) return Promise.reject(new Error('Original detail API is unavailable'));

        const isTransit = currentSide === 'transit';
        const endpoint = isTransit ? '/api/edit/transitpass' : '/api/edit/dispatch';
        const requestBody = isTransit
          ? { pass_id: Number(rowId) }
          : { dispatch_id: Number(rowId) };

        return new Promise((resolve, reject) => {
          let request;
          try {
            request = post(endpoint, requestBody);
          } catch (error) {
            reject(error);
            return;
          }
          if (!request || typeof request.subscribe !== 'function') {
            reject(new Error('Detail API did not return an observable response'));
            return;
          }

          let settled = false;
          const fail = error => {
            if (settled) return;
            settled = true;
            reject(error);
          };

          try {
            request.subscribe({
              next: response => {
                if (settled) return;
                try {
                  const fresh = response?.Data?.[0];
                  if (!fresh) {
                    fail(new Error('Detail API returned no selected record'));
                    return;
                  }

                  const oldKeys = [fresh.dispatch_id, fresh.pass_code, fresh.transit_no].filter(Boolean);
                  Object.assign(fresh, EDITED_DRIVER_FIELDS.get(String(rowId)) || {});
                  applySwap(fresh, 'pdf-refresh');
                  const newKeys = [fresh.dispatch_id, fresh.pass_code, fresh.transit_no].filter(Boolean);

                  Object.assign(selectedRow, fresh);
                  [...new Set([...oldKeys, ...newKeys, fresh.id].filter(value => value != null))]
                    .forEach(key => { DETAIL_CACHE[key] = fresh; });

                  const editedSnapshot = Object.assign({}, fresh);
                  if (Array.isArray(fresh.vehicles)) {
                    editedSnapshot.vehicles = fresh.vehicles.map(vehicle =>
                      vehicle && typeof vehicle === 'object' ? { ...vehicle } : vehicle
                    );
                  }
                  EDITED_PDF_ROWS.set(String(rowId), editedSnapshot);

                  if (String(editState.rowRef?.id) === String(rowId)) {
                    editState.cached = fresh;
                  }

                  if (liveComp?.dispatchPdfService) {
                    const edited = EDITED_PDF_ROWS.get(String(rowId)) || {};
                    liveComp.dispatchPdfService.dispatchObj = Object.assign(
                      {},
                      fresh,
                      edited
                    );
                  }

                  syncPdfRows(liveComp?.dataSource?.data);
                  settled = true;
                  resolve(fresh);
                } catch (error) {
                  fail(error);
                }
              },
              error: fail,
              complete: () => fail(new Error('Detail API completed without a selected record'))
            });
          } catch (error) {
            fail(error);
          }
        });
      };

      const pdfHookedMethods = new WeakMap();
      const PDF_ORIGINAL_METHOD = '__swpOriginalPdfMethod';
      const recentPdfHistoryWrites = new Map();
      let pdfHookDepth = 0;
      let activePassPdfContext = null;
      const passRowsMatchSelectedPass = passRows => {
        if (SWAPS.targetId == null) return false;
        const selectedCode = String(SWAPS.targetPassCode || '');
        return passRows.some(row =>
          (row.id != null && String(row.id) === String(SWAPS.targetId)) ||
          (selectedCode && [row.pass_code, row.transit_no, row.dispatch_id]
            .some(code => code != null && String(code) === selectedCode))
        );
      };
      const getQueuedPdfQrForPassRows = passRows => {
        const queuedQr = window.__SWP_NEXT_PDF_QR;
        if (
          !queuedQr ||
          String(queuedQr.passId) !== String(SWAPS.targetId) ||
          queuedQr.side !== currentSide ||
          !passRowsMatchSelectedPass(passRows)
        ) return null;

        return queuedQr;
      };
      const replaceQueuedPdfQrInArgs = (args, queuedQr) => {
        if (!queuedQr) return false;

        let replaced = false;
        const seen = new WeakSet();
        const walk = value => {
          if (!value || typeof value !== 'object' || seen.has(value)) return;
          seen.add(value);
          if (Array.isArray(value)) {
            value.forEach(walk);
            return;
          }
          if (
            typeof value.qr === 'string' &&
            value.qr !== queuedQr.content
          ) {
            const originalQr = value.qr;
            value.qr = queuedQr.content;
            if (!replaced) {
              try {
                sessionStorage.setItem(
                  `__swpAppQr_${currentSide}_${SWAPS.targetId}`,
                  originalQr
                );
              } catch (error) {
                console.warn('[swap] Could not persist original pass QR:', error);
              }
            }
            replaced = true;
          }
          Object.keys(value).forEach(key => walk(value[key]));
        };
        walk(args);
        if (!replaced) return false;

        return true;
      };
      const installPdfHooks = service => {
        if (!service || typeof service !== 'object') return;

        if (Object.prototype.hasOwnProperty.call(service, '__origTransitPDF') &&
            typeof service.__origTransitPDF === 'function') {
          service.generateTransitPDF = service.__origTransitPDF;
          delete service.__origTransitPDF;
        }

        let hooked = pdfHookedMethods.get(service);
        if (!hooked) {
          hooked = new Set();
          pdfHookedMethods.set(service, hooked);
        }

        const methodNames = new Set();
        for (let proto = service; proto && proto !== Object.prototype; proto = Object.getPrototypeOf(proto)) {
          Object.getOwnPropertyNames(proto).forEach(name => {
            if (/pdf/i.test(name) && typeof service[name] === 'function') methodNames.add(name);
          });
        }
        ['dispatchQrPages', 'transitQrPages'].forEach(name => {
          if (typeof service[name] === 'function') methodNames.add(name);
        });

        methodNames.forEach(name => {
          if (hooked.has(name)) return;
          const current = service[name];
          const original = current[PDF_ORIGINAL_METHOD] || current;
          const wrapped = function (...args) {
            const outerPdfCall = pdfHookDepth === 0;
            pdfHookDepth++;
            const previousPassPdfContext = activePassPdfContext;
            const restorePassPdfContext = () => {
              const completedContext = activePassPdfContext;
              if (
                outerPdfCall &&
                completedContext?.queuedQr &&
                window.__SWP_NEXT_PDF_QR === completedContext.queuedQr
              ) {
                window.__SWP_NEXT_PDF_QR = null;
              }
              activePassPdfContext = previousPassPdfContext;
              pdfHookDepth--;
            };
            let result;
            try {
              swpInstallPdfRoutePatch();
              const pdfInput = [args, this?.dispatchObj];
              const passRows = collectPdfPassRows(pdfInput);
              const queuedQr = getQueuedPdfQrForPassRows(passRows);
              if (passRowsMatchSelectedPass(passRows)) {
                activePassPdfContext = {
                  passId: String(SWAPS.targetId),
                  side: currentSide,
                  queuedQr: queuedQr || null,
                  serviceName: this?.constructor?.name || ''
                };
              }
              syncPdfRows(pdfInput, new WeakSet(), 0, passRows.length === 1);
              replaceQueuedPdfQrInArgs(pdfInput, queuedQr);
              if (outerPdfCall) savePdfHistory(args, name).catch(reportPdfHistoryError);
              const publicUrlMethod = name === 'dispatchQrPages'
                ? 'getPublicDispatchUrl'
                : name === 'transitQrPages'
                  ? 'getPublicTransitUrl'
                  : '';
              const canOverrideQrPageUrl = queuedQr &&
                publicUrlMethod &&
                typeof this?.[publicUrlMethod] === 'function';
              const hadOwnPublicUrlMethod = canOverrideQrPageUrl &&
                Object.prototype.hasOwnProperty.call(this, publicUrlMethod);
              const originalPublicUrlMethod = canOverrideQrPageUrl
                ? this[publicUrlMethod]
                : null;
              if (canOverrideQrPageUrl) {
                this[publicUrlMethod] = () => queuedQr.content;
              }
              try {
                result = original.apply(this, args);
              } finally {
                if (canOverrideQrPageUrl) {
                  if (hadOwnPublicUrlMethod) {
                    this[publicUrlMethod] = originalPublicUrlMethod;
                  } else {
                    delete this[publicUrlMethod];
                  }
                }
              }
            } catch (error) {
              restorePassPdfContext();
              throw error;
            }
            if (result && typeof result.then === 'function') {
              return Promise.resolve(result).finally(restorePassPdfContext);
            }
            restorePassPdfContext();
            return result;
          };
          Object.defineProperty(wrapped, PDF_ORIGINAL_METHOD, { value: original });
          service[name] = wrapped;
          hooked.add(name);
        });
      };

      installPdfHooks(comp?.dispatchPdfService);

      /* ═══════════════════════════════════════════════════════
        5b. XHR HOOKS
        ═══════════════════════════════════════════════════════ */
      if (!window.__editXhrHooked) {
        window.__editXhrHooked = true;
        const _xhrOpen = XMLHttpRequest.prototype.open;
        const _xhrSend = XMLHttpRequest.prototype.send;

        XMLHttpRequest.prototype.open = function (method, url) {
          this.__editUrl = String(url);
          return _xhrOpen.apply(this, arguments);
        };

        XMLHttpRequest.prototype.send = function (body) {
          const url = this.__editUrl || '';
          const isEdit   = /\/api\/edit\/(dispatch|transitpass)/.test(url);

          if (!isEdit) return _xhrSend.apply(this, arguments);

          if (isEdit) {
            this.addEventListener('loadend', () => {
              if (this.status < 200 || this.status >= 300) return;
              try {
                const res = JSON.parse(this.responseText);
                const row = res?.Data?.[0];
                if (!row) return;
                const ck = row.dispatch_id || row.pass_code || row.transit_no || row.id;
                if (ck && !DETAIL_CACHE[ck]) {
                  DETAIL_CACHE[ck] = JSON.parse(JSON.stringify(row));
                  if (row.id != null && !DETAIL_CACHE[row.id]) DETAIL_CACHE[row.id] = DETAIL_CACHE[ck];
                }
              } catch (e) {
                console.warn('[XHR-CACHE] parse failed:', e.message);
              }
            }, { once: true });
          }
          return _xhrSend.apply(this, arguments);
        };

      }

      /* ═══════════════════════════════════════════════════════
        6. API TIMING TRACKER
        ═══════════════════════════════════════════════════════ */
      const API_LOG = [];
      const API_MAX = 50;
      const API_RESPONSE_MAX_BYTES = 16 * 1024;
      const SLOW_MS = 500;
      let apiOnlySlow = false;
      let apiEntrySequence = 0;
      const expandedApiEntries = new Set();
      window.__API_LOG = API_LOG;

      const pushApi = (entry) => {
        const record = { ...entry, id: ++apiEntrySequence, at: Date.now() };
        API_LOG.unshift(record);
        if (API_LOG.length > API_MAX) API_LOG.length = API_MAX;
        expandedApiEntries.forEach(id => {
          if (!API_LOG.some(item => item.id === id)) expandedApiEntries.delete(id);
        });
        renderApiLog();
        return record;
      };

      const makeApiResponse = (body, contentType, truncated = false) => {
        let text = typeof body === 'string' ? body : JSON.stringify(body ?? null, null, 2);
        if (text.length > API_RESPONSE_MAX_BYTES) {
          text = text.slice(0, API_RESPONSE_MAX_BYTES);
          truncated = true;
        }
        if (/json/i.test(contentType) && !truncated) {
          try { text = JSON.stringify(JSON.parse(text), null, 2); } catch {}
        }
        if (text.length > API_RESPONSE_MAX_BYTES) {
          text = text.slice(0, API_RESPONSE_MAX_BYTES);
          truncated = true;
        }
        return {
          contentType,
          body: text || '(empty response body)',
          truncated,
          available: true
        };
      };

      const captureFetchResponse = async response => {
        const contentType = response.headers.get('content-type') || '';
        if (!/(?:json|text|xml|javascript)/i.test(contentType)) {
          return { contentType, body: 'Response body not captured (non-text content type).', truncated: false, available: false };
        }
        const clone = response.clone();
        if (!clone.body || typeof clone.body.getReader !== 'function') {
          return makeApiResponse(await clone.text(), contentType);
        }

        const reader = clone.body.getReader();
        const decoder = new TextDecoder();
        let byteCount = 0;
        let text = '';
        let truncated = false;
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) {
              text += decoder.decode();
              break;
            }
            const available = API_RESPONSE_MAX_BYTES - byteCount;
            if (value.byteLength > available) {
              text += decoder.decode(value.subarray(0, Math.max(0, available)), { stream: true });
              truncated = true;
              await reader.cancel();
              break;
            }
            text += decoder.decode(value, { stream: true });
            byteCount += value.byteLength;
          }
        } finally {
          reader.releaseLock();
        }
        return makeApiResponse(text, contentType, truncated);
      };

      const captureXhrResponse = xhr => {
        const contentType = xhr.getResponseHeader('content-type') || '';
        if (!/(?:json|text|xml|javascript)/i.test(contentType)) {
          return { contentType, body: 'Response body not captured (non-text content type).', truncated: false, available: false };
        }
        try {
          const body = xhr.responseType === 'json'
            ? xhr.response
            : (xhr.responseType === '' || xhr.responseType === 'text' ? xhr.responseText : null);
          if (body === null && xhr.responseType !== 'json') {
            return { contentType, body: `Response body not captured (responseType: ${xhr.responseType}).`, truncated: false, available: false };
          }
          return makeApiResponse(body, contentType);
        } catch (error) {
          return {
            contentType,
            body: `Unable to read response: ${error?.message || error}`,
            truncated: false,
            available: false
          };
        }
      };

      if (!window.__origFetch) window.__origFetch = window.fetch.bind(window);
      if (!window.__fetchHooked) {
        window.__fetchHooked = true;
        window.fetch = function (input, init) {
          const url = typeof input === 'string' ? input : input?.url || '';
          const method = (init?.method || (typeof input !== 'string' && input?.method) || 'GET').toUpperCase();
          const captureBearer = headers => {
            if (!headers) return;
            if (typeof headers.forEach === 'function') {
              headers.forEach((value, name) => {
                if (/^authorization$/i.test(String(name)) && /^Bearer\s+/i.test(String(value))) {
                  window.__SWP_BEARER = String(value);
                  window.__SWP_BEARER_AT = Date.now();
                }
              });
            } else if (typeof headers === 'object') {
              Object.entries(headers).forEach(([name, value]) => {
                if (/^authorization$/i.test(String(name)) && /^Bearer\s+/i.test(String(value))) {
                  window.__SWP_BEARER = String(value);
                  window.__SWP_BEARER_AT = Date.now();
                }
              });
            }
          };
          captureBearer(input?.headers);
          captureBearer(init?.headers);
          if (method === 'HEAD' && /\/dist\/?\?/.test(url)) {
            return window.__origFetch.apply(this, arguments);
          }
          const t0 = performance.now();
          return window.__origFetch.apply(this, arguments).then(
            res => {
              if (/\/api\/slip\/route(?:[/?]|$)/.test(String(url))) {
                res.clone().json().then(payload => cacheSlipRoute(url, payload)).catch(() => {});
              }
              if (/\/api\/distance\/transit(?:[/?]|$)/.test(String(url))) {
                res.clone().json().then(payload => {
                  window.__LAST_ROUTE_RESP = payload;
                  cacheTransitDistanceResponse(url, payload);
                }).catch(() => {});
              }
              if (/\/api\/autosearch\/address(?:[/?]|$)/.test(String(url))) {
                res.clone().json().then(payload => cacheAddressPredictions(payload)).catch(() => {});
              }
              const entry = pushApi({
                url, method, ms: Math.round(performance.now() - t0),
                ok: res.ok, status: res.status, response: null
              });
              captureFetchResponse(res).then(
                response => { entry.response = response; renderApiLog(); },
                error => {
                  entry.response = {
                    contentType: '',
                    body: `Unable to read response: ${error?.message || error}`,
                    truncated: false,
                    available: false
                  };
                  renderApiLog();
                }
              );
              return res;
            },
            err => {
              pushApi({
                url, method, ms: Math.round(performance.now() - t0),
                ok: false, status: 'ERR',
                response: {
                  contentType: '',
                  body: `No response received: ${err?.message || err}`,
                  truncated: false,
                  available: false
                }
              });
              throw err;
            }
          );
        };
      }
      if (!window.__xhrHooked) {
        window.__xhrHooked = true;
        const origOpen = XMLHttpRequest.prototype.open;
        const origSend = XMLHttpRequest.prototype.send;
        const origSetRequestHeader = XMLHttpRequest.prototype.setRequestHeader;
        XMLHttpRequest.prototype.setRequestHeader = function (name, value) {
          if (/^authorization$/i.test(String(name)) && /^Bearer\s+/i.test(String(value))) {
            window.__SWP_BEARER = String(value);
            window.__SWP_BEARER_AT = Date.now();
          }
          return origSetRequestHeader.apply(this, arguments);
        };
        XMLHttpRequest.prototype.open = function (method, url) {
          this.__api = { method: (method || 'GET').toUpperCase(), url: String(url) };
          return origOpen.apply(this, arguments);
        };
        XMLHttpRequest.prototype.send = function () {
          const meta = this.__api;
          if (meta) {
            if (meta.method === 'HEAD' && /\/dist\/?\?/.test(meta.url)) {
              return origSend.apply(this, arguments);
            }
            const t0 = performance.now();
            this.addEventListener('loadend', () => {
              if (/\/api\/slip\/route(?:[/?]|$)/.test(String(meta.url)) && this.responseText) {
                try { cacheSlipRoute(meta.url, JSON.parse(this.responseText)); } catch {}
              }
              if (/\/api\/distance\/transit(?:[/?]|$)/.test(String(meta.url)) && this.responseText) {
                try {
                  const payload = JSON.parse(this.responseText);
                  window.__LAST_ROUTE_RESP = payload;
                  cacheTransitDistanceResponse(meta.url, payload);
                } catch {}
              }
              if (/\/api\/autosearch\/address(?:[/?]|$)/.test(String(meta.url)) && this.responseText) {
                try { cacheAddressPredictions(JSON.parse(this.responseText)); } catch {}
              }
              pushApi({
                url: meta.url, method: meta.method,
                ms: Math.round(performance.now() - t0),
                ok: this.status >= 200 && this.status < 300,
                status: this.status,
                response: captureXhrResponse(this)
              });
            }, { once: true });
          }
          return origSend.apply(this, arguments);
        };
      }

      /* ═══════════════════════════════════════════════════════
        7. STYLES
        ═══════════════════════════════════════════════════════ */
      const old = document.getElementById('__swapPanel');
      if (old) old.remove();
      const oldHint = document.getElementById('__swpHint');
      if (oldHint) oldHint.remove();
      const oldLogin = document.getElementById('__swpLogin');
      if (oldLogin) oldLogin.remove();

      const style = document.getElementById('__swapStyles') || document.createElement('style');
      style.id = '__swapStyles';
      style.textContent = `
          #__swapPanel {
            position: fixed; right: 12px; bottom: 12px; z-index: 999999;
            width: 300px; height: 410px;
            background: linear-gradient(145deg, #0b1120, #0f172a);
            color: #e2e8f0; font: 11px/1.4 'Segoe UI', system-ui, sans-serif;
            border: 1px solid #1e293b; border-radius: 10px;
            box-shadow: 0 12px 24px rgba(0,0,0,.6), 0 0 0 1px rgba(34,197,94,.15);
            display: flex; flex-direction: column;
            transition: opacity .18s, transform .18s, height .18s;
            user-select: none;
            overflow: hidden;
          }
          #__swapPanel.swp-hidden { opacity: 0; transform: scale(.95) translateY(10px); pointer-events: none; }
          #__swapPanel.swp-auth { height: auto; min-height: 0; }
          #__swapPanel:hover { box-shadow: 0 12px 32px rgba(0,0,0,.7), 0 0 0 1px rgba(34,197,94,.3); }
          #__swapPanel .swp-header {
            display: flex; justify-content: space-between; align-items: center;
            padding: 6px 8px; border-bottom: 1px solid #1e293b;
            cursor: grab; flex-shrink: 0;
          }
          #__swapPanel .swp-header:active { cursor: grabbing; }
          #__swapPanel .swp-title {
            font-weight: 700; font-size: 11px; letter-spacing: .3px;
            background: linear-gradient(90deg, #22c55e, #4ade80);
            -webkit-background-clip: text; -webkit-text-fill-color: transparent;
            display: flex; align-items: center; gap: 5px;
            pointer-events: none;
          }
          #__swapPanel .swp-title::before {
            content: ''; width: 6px; height: 6px; border-radius: 50%;
            background: #22c55e; box-shadow: 0 0 6px #22c55e;
            animation: swpPulse 2s infinite;
          }
          @keyframes swpPulse { 0%,100% { opacity:1; transform:scale(1);} 50% { opacity:.5; transform:scale(.85);} }
          #__swapPanel .swp-hbtns { display: flex; gap: 4px; align-items: center; }
          #__swapPanel .swp-iconbtn {
            background: none; border: 0; color: #64748b; font-size: 15px;
            line-height: 1; cursor: pointer; padding: 1px 4px; border-radius: 4px;
            transition: all .15s; font-weight: 700;
          }
          #__swapPanel .swp-iconbtn:hover { color: #f87171; background: #1e293b; }
          #__swapPanel .swp-svg-icon { display: inline-block; flex: 0 0 auto; vertical-align: -0.18em; }
          #__swapPanel .swp-label-icons { display: inline-flex; gap: 3px; margin-left: 4px; vertical-align: -2px; }
          #__swapPanel .swp-label-lock { color: #64748b; }
          #__swapPanel .swp-label-auto { color: #fbbf24; }

          #__swapPanel .swp-autopdf-pill {
            display: inline-flex; align-items: center; gap: 4px;
            padding: 2px 6px 2px 5px; border-radius: 999px;
            background: #1e293b; border: 1px solid #334155;
            cursor: pointer; font-size: 8.5px; font-weight: 700;
            color: #64748b; transition: all .15s; user-select: none;
          }
          #__swapPanel .swp-autopdf-pill:hover { background: #273449; }
          #__swapPanel .swp-autopdf-pill .dot {
            width: 6px; height: 6px; border-radius: 50%;
            background: #475569; transition: all .15s;
          }
          #__swapPanel .swp-autopdf-pill.on { color: #bbf7d0; border-color: #22c55e; }
          #__swapPanel .swp-autopdf-pill.on .dot { background: #22c55e; box-shadow: 0 0 6px #22c55e; }

          #__swapPanel .swp-body {
            padding: 6px 8px 8px; flex: 1;
            display: flex; flex-direction: column;
            overflow: hidden; min-height: 0;
          }
          #__swapPanel.swp-auth .swp-body { flex: 0 0 auto; overflow: visible; }
          #__swapPanel .swp-tabs {
            display: flex; gap: 2px; margin-bottom: 6px;
            border-bottom: 1px solid #1e293b; padding-bottom: 4px;
            flex-shrink: 0;
          }
          #__swapPanel .swp-tab {
            flex: 1; background: none; border: 0; color: #64748b;
            padding: 4px 5px; cursor: pointer; font-size: 10px; font-weight: 600;
            border-radius: 4px; transition: all .15s;
          }
          #__swapPanel .swp-tab:hover { color: #e2e8f0; background: #1e293b; }
          #__swapPanel .swp-tab.swp-active { color: #22c55e; background: #14532d; }
          #__swapPanel .swp-tabpane { display: none; position: relative; flex: 1; min-height: 0; flex-direction: column; }
          #__swapPanel .swp-tabpane.swp-active { display: flex; }
          #__swapPanel.swp-auth .swp-tabpane.swp-active { flex: 0 0 auto; }
          #__swapPanel .swp-global-lock {
            position: absolute; inset: 0; z-index: 5; display: flex;
            align-items: center; justify-content: center; gap: 7px; padding: 18px;
            background: rgba(2, 6, 23, .94); color: #fca5a5;
            border: 1px solid #7f1d1d; border-radius: 6px;
            text-align: center; font-size: 12px; font-weight: 700;
          }
          #__swapPanel .swp-global-lock[hidden] { display: none; }

          #__swapPanel .swp-page { display: none; flex: 1; min-height: 0; flex-direction: column; }
          #__swapPanel .swp-page.swp-current { display: flex; }

          #__swapPanel .swp-toolbar { display: flex; gap: 3px; margin-bottom: 5px; align-items: center; flex-wrap: wrap; flex-shrink: 0; }
          #__swapPanel .swp-loadrow { display: flex; gap: 3px; margin-bottom: 5px; flex-shrink: 0; }
          #__swapPanel .swp-loadrow .swp-btn { flex: 1; justify-content: center; padding: 5px 3px; }

          #__swapPanel .swp-caprow {
            display: grid; grid-template-columns: 1fr 30px;
            gap: 4px; margin-bottom: 6px; flex-shrink: 0;
          }
          #__swapPanel .swp-caprow .swp-btn { justify-content: center; padding: 5px 4px; min-width: 0; }

          #__swapPanel .swp-btn {
            background: #1e293b; color: #e2e8f0; border: 1px solid #334155;
            border-radius: 5px; padding: 4px 7px; cursor: pointer;
            font-size: 10px; font-weight: 600; transition: all .15s;
            display: inline-flex; align-items: center; gap: 3px;
            white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
          }
          #__swapPanel .swp-btn:hover { background: #273449; border-color: #475569; }
          #__swapPanel .swp-btn:active { transform: scale(.97); }
          #__swapPanel .swp-btn:disabled { opacity: .35; cursor: not-allowed; transform: none; }
          #__swapPanel .swp-btn:disabled:hover { background: #1e293b; border-color: #334155; }
          #__swapPanel .swp-btn.swp-primary {
            background: linear-gradient(135deg, #166534, #15803d);
            border-color: #22c55e; color: #fff;
          }
          #__swapPanel .swp-btn.swp-primary:hover {
            background: linear-gradient(135deg, #15803d, #16a34a);
            box-shadow: 0 0 8px rgba(34,197,94,.4);
          }
          #__swapPanel .swp-btn.swp-transit {
            background: linear-gradient(135deg, #78350f, #92400e);
            border-color: #fbbf24; color: #fef3c7;
          }
          #__swapPanel .swp-btn.swp-transit:hover {
            background: linear-gradient(135deg, #92400e, #b45309);
            box-shadow: 0 0 8px rgba(251,191,36,.4);
          }
          #__swapPanel .swp-btn.swp-stone {
            background: linear-gradient(135deg, #166534, #15803d);
            border-color: #22c55e; color: #fff;
          }
          #__swapPanel .swp-btn.swp-stone:hover {
            background: linear-gradient(135deg, #15803d, #16a34a);
            box-shadow: 0 0 8px rgba(34,197,94,.4);
          }
          #__swapPanel .swp-btn.swp-danger { background: #450a0a; border-color: #991b1b; color: #fca5a5; }
          #__swapPanel .swp-btn.swp-danger:hover { background: #7f1d1d; }
          #__swapPanel .swp-btn.swp-unlock { background: #312e81; border-color: #6366f1; color: #c7d2fe; }
          #__swapPanel .swp-btn.swp-unlock:hover { background: #3730a3; }
          #__swapPanel .swp-btn.swp-back {
            background: #1e293b; border-color: #475569; color: #94a3b8;
            padding: 4px 8px; font-size: 11px;
          }
          #__swapPanel .swp-btn.swp-back:hover { background: #334155; color: #e2e8f0; }
          #__swapPanel .swp-btn.swp-cap {
            background: linear-gradient(135deg, #0ea5e9, #2563eb);
            border-color: #0ea5e9; color: #fff;
          }
          #__swapPanel .swp-btn.swp-cap:hover {
            background: linear-gradient(135deg, #0284c7, #1d4ed8);
            box-shadow: 0 0 8px rgba(14,165,233,.4);
          }
          #__swapPanel .swp-btn.swp-cap-mini {
            width: 30px; min-width: 30px; min-height: 26px;
            box-sizing: border-box; padding: 0 !important;
            position: relative; display: grid; place-items: center;
            justify-self: stretch; align-self: stretch;
            line-height: 0; font-size: 12px !important;
          }
          #__swapPanel .swp-btn.swp-cap-mini .swp-svg-icon {
            position: absolute; inset: 0; margin: auto;
            width: 14px !important; height: 14px !important;
            min-width: 14px; min-height: 14px; max-width: none; max-height: none;
            display: block; vertical-align: 0; overflow: visible; transform: none;
          }
          #__swapPanel .swp-input {
            flex: 1; background: #1e293b; color: #e2e8f0;
            border: 1px solid #334155; border-radius: 5px;
            padding: 4px 6px; font-size: 10px; outline: none; width: 100%;
          }
          #__swapPanel .swp-input:focus { border-color: #22c55e; box-shadow: 0 0 0 2px rgba(34,197,94,.2); }
          #__swapPanel .swp-input::placeholder { color: #475569; }
          #__swapPanel select.swp-input { cursor: pointer; }

          #__swapPanel .swp-list {
            flex: 1; min-height: 0; overflow-y: auto;
            border: 1px solid #1e293b; border-radius: 5px;
            margin-bottom: 5px; background: #0a0f1a;
          }
          #__swapPanel .swp-list::-webkit-scrollbar { width: 4px; }
          #__swapPanel .swp-list::-webkit-scrollbar-thumb { background: #334155; border-radius: 2px; }
          #__swapPanel .swp-row {
            padding: 5px 6px; border-bottom: 1px solid #1e293b;
            cursor: pointer; transition: background .12s;
            display: flex; flex-direction: column; gap: 1px;
          }
          #__swapPanel .swp-row:last-child { border-bottom: 0; }
          #__swapPanel .swp-row:hover { background: #1e293b; }
          #__swapPanel .swp-row.swp-selected { background: #14532d; border-left: 3px solid #22c55e; padding-left: 4px; }
          #__swapPanel .swp-row-id { color: #e2e8f0; font-weight: 600; font-size: 10px; }
          #__swapPanel .swp-row-sub { color: #64748b; font-size: 9px; }
          #__swapPanel .swp-empty { padding: 10px; color: #475569; text-align: center; font-size: 10px; }

          #__swapPanel .swp-backbar {
            display: flex; gap: 5px; align-items: center; margin-bottom: 6px;
            padding-bottom: 5px; border-bottom: 1px solid #1e293b;
            flex-shrink: 0;
          }
          #__swapPanel .swp-backbar .swp-selected-code {
            font-size: 10px; font-weight: 700; color: #22c55e;
            overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1;
          }
          #__swapPanel .swp-fields { flex: 1; min-height: 0; overflow-y: auto; padding-right: 2px; }
          #__swapPanel.swp-auth .swp-fields { flex: 0 0 auto; overflow: visible; }
          #__swapPanel .swp-fields::-webkit-scrollbar { width: 4px; }
          #__swapPanel .swp-fields::-webkit-scrollbar-thumb { background: #334155; border-radius: 2px; }
          #__swapPanel .swp-field { margin-bottom: 6px; }
          #__swapPanel .swp-field label {
            display: block; color: #94a3b8; font-size: 9px;
            margin-bottom: 2px; font-weight: 600;
          }
          #__swapPanel .swp-field input, #__swapPanel .swp-field select {
            width: 100%; background: #1e293b; color: #e2e8f0;
            border: 1px solid #334155; border-radius: 5px;
            padding: 5px 7px; font-size: 11px; outline: none;
            transition: border-color .15s, box-shadow .15s, background .15s;
          }
          #__swapPanel .swp-field input:focus, #__swapPanel .swp-field select:focus {
            border-color: #22c55e; box-shadow: 0 0 0 2px rgba(34,197,94,.2);
          }
          #__swapPanel .swp-field input:disabled, #__swapPanel .swp-field select:disabled {
            background: #0f172a; color: #94a3b8;
            border-color: #1e293b; cursor: not-allowed;
          }
          #__swapPanel .swp-field input.swp-autofilled { border-color: #fbbf24; background: #1c1608; }
          #__swapPanel .swp-field .swp-hint { font-size: 8px; color: #64748b; margin-top: 2px; font-style: italic; }
          #__swapPanel [data-pane="history"] .swp-history-delete { display: none !important; }
          #__swapPanel #__swpPdfShareWrap { display: none !important; }
          #__swapPanel .swp-actions {
            display: flex; gap: 4px; margin-top: 4px;
            padding-top: 6px; border-top: 1px solid #1e293b; flex-shrink: 0;
          }
          #__swapPanel .swp-actions .swp-btn { flex: 1; justify-content: center; padding: 6px 4px; }
          #__swapPanel .swp-status {
            margin-top: 5px; color: #64748b; font-size: 9px;
            min-height: 12px; word-break: break-word; flex-shrink: 0;
            display: flex; align-items: flex-start; gap: 4px;
          }
          #__swapPanel .swp-status > span { min-width: 0; }
          #__swapPanel .swp-status.swp-ok { color: #22c55e; }
          #__swapPanel .swp-status.swp-err { color: #f87171; }
          #__swapPanel .swp-status.swp-warn { color: #fbbf24; }
          #__swapPanel .swp-side {
            font-size: 9px; font-weight: 700; padding: 2px 5px; border-radius: 4px;
            background: #1e293b; color: #94a3b8; white-space: nowrap; margin-left: auto;
          }

          #__swapPanel .swp-toggle-row {
            display: flex; align-items: center; gap: 6px;
            padding: 5px 7px; border-radius: 5px;
            background: rgba(255,255,255,.03);
            cursor: pointer; transition: .15s; margin-bottom: 6px; flex-shrink: 0;
          }
          #__swapPanel .swp-toggle-row:hover { background: rgba(255,255,255,.06); }
          #__swapPanel .swp-switch {
            position: relative; width: 26px; height: 14px; flex: none;
            border-radius: 999px; background: #333a4d; transition: .2s;
          }
          #__swapPanel .swp-switch::after {
            content: ""; position: absolute; top: 1.5px; left: 1.5px;
            width: 11px; height: 11px; border-radius: 50%;
            background: #fff; transition: .2s; box-shadow: 0 1px 2px rgba(0,0,0,.4);
          }
          #__swpOmit:checked + .swp-switch { background: linear-gradient(90deg,#6366f1,#a855f7); }
          #__swpOmit:checked + .swp-switch::after { left: 13.5px; }
          #__swpAutoDispatchNumber:checked + .swp-switch,
          #__swpAutoTransitNumber:checked + .swp-switch { background: linear-gradient(90deg,#6366f1,#a855f7); }
          #__swpAutoDispatchNumber:checked + .swp-switch::after,
          #__swpAutoTransitNumber:checked + .swp-switch::after { left: 13.5px; }
          #__swapPanel .swp-toggle-row span { font-size: 10px; color: #c3c9d8; line-height: 1; }
          #__swapPanel .swp-log {
            flex: 1; min-height: 24px; max-height: 90px;
            overflow-y: auto; background: rgba(0,0,0,.45);
            border: 1px solid #1e293b; border-radius: 5px;
            padding: 4px 6px; margin-top: 5px;
            font: 9.5px/1.35 ui-monospace, Menlo, Consolas, monospace;
            color: #86efac; white-space: pre-wrap; word-break: break-word;
          }
          #__swapPanel .swp-log::-webkit-scrollbar { width: 4px; }
          #__swapPanel .swp-log::-webkit-scrollbar-thumb { background: #334155; border-radius: 2px; }
          #__swapPanel .swp-log:empty { display: none; }

          #__swapPanel .swp-api-list {
            flex: 1; min-height: 0; overflow-y: auto;
            border: 1px solid #1e293b; border-radius: 5px; background: #0a0f1a;
          }
          #__swapPanel .swp-api-list::-webkit-scrollbar { width: 4px; }
          #__swapPanel .swp-api-list::-webkit-scrollbar-thumb { background: #334155; border-radius: 2px; }
          #__swapPanel .swp-api-row {
            padding: 4px 6px; border-bottom: 1px solid #1e293b;
            display: flex; flex-direction: column; gap: 1px; font-size: 9px;
          }
          #__swapPanel .swp-api-row:last-child { border-bottom: 0; }
          #__swapPanel .swp-api-row.swp-slow { background: rgba(251,191,36,.06); }
          #__swapPanel .swp-api-row.swp-very-slow { background: rgba(248,113,113,.08); }
          #__swapPanel .swp-api-row.swp-err { background: rgba(248,113,113,.15); }
          #__swapPanel .swp-api-row[data-known="stone"]   { border-left: 2px solid #22c55e; }
          #__swapPanel .swp-api-row[data-known="transit"] { border-left: 2px solid #fbbf24; }
          #__swapPanel .swp-api-head { display: flex; justify-content: space-between; gap: 5px; align-items: center; }
          #__swapPanel .swp-api-method {
            color: #94a3b8; font-weight: 700; font-size: 8px;
            padding: 1px 3px; background: #1e293b; border-radius: 2px;
          }
          #__swapPanel .swp-api-url {
            color: #e2e8f0; font-family: 'Consolas', monospace; font-size: 9px;
            white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
            flex: 1; min-width: 0;
          }
          #__swapPanel .swp-api-ms { font-weight: 700; font-size: 9px; white-space: nowrap; }
          #__swapPanel .swp-api-ms.swp-ok { color: #22c55e; }
          #__swapPanel .swp-api-ms.swp-warn { color: #fbbf24; }
          #__swapPanel .swp-api-ms.swp-err { color: #f87171; }
          #__swapPanel .swp-api-meta { color: #64748b; font-size: 8px; }
          #__swapPanel .swp-api-response { margin-top: 3px; color: #94a3b8; font-size: 8px; }
          #__swapPanel .swp-api-response summary { cursor: pointer; user-select: none; }
          #__swapPanel .swp-api-response-type { margin-top: 3px; color: #64748b; word-break: break-all; }
          #__swapPanel .swp-api-response-actions { display: flex; justify-content: flex-end; margin-top: 3px; }
          #__swapPanel .swp-api-copy { padding: 2px 6px; font-size: 8px; }
          #__swapPanel .swp-api-response-body {
            max-height: 180px; overflow: auto; margin: 3px 0 0; padding: 5px;
            border: 1px solid #1e293b; border-radius: 4px; background: rgba(0,0,0,.28);
            color: #cbd5e1; font: 8px/1.35 'Consolas', monospace;
            white-space: pre-wrap; overflow-wrap: anywhere; user-select: text;
          }
          #__swapPanel .swp-settings-scroll { flex: 1; min-height: 0; overflow-y: auto; padding: 0 2px 2px 0; }
          #__swapPanel .swp-settings-scroll::-webkit-scrollbar { width: 4px; }
          #__swapPanel .swp-settings-scroll::-webkit-scrollbar-thumb { background: #334155; border-radius: 2px; }
          #__swapPanel .swp-settings-intro { color: #64748b; font-size: 9px; margin: 0 0 6px; }
          #__swapPanel .swp-settings-section {
            border: 1px solid #1e293b; border-radius: 6px;
            background: rgba(15,23,42,.55); padding: 6px; margin-bottom: 6px;
          }
          #__swapPanel .swp-settings-title {
            color: #94a3b8; font-size: 9px; font-weight: 700;
            margin: 0 0 5px; text-transform: uppercase; letter-spacing: .35px;
          }
          #__swapPanel .swp-settings-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; }
          #__swapPanel .swp-setting-control { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
          #__swapPanel .swp-setting-control label { color: #94a3b8; font-size: 8px; font-weight: 600; }
          #__swapPanel .swp-setting-control input,
          #__swapPanel .swp-setting-control select {
            box-sizing: border-box; width: 100%; min-width: 0;
            background: #1e293b; color: #e2e8f0; border: 1px solid #334155;
            border-radius: 4px; padding: 3px 5px; font: 10px 'Segoe UI', system-ui, sans-serif;
          }
          #__swapPanel .swp-setting-actions { display: flex; gap: 4px; flex-shrink: 0; margin-top: 5px; }
          #__swapPanel .swp-setting-actions .swp-btn { flex: 1; justify-content: center; padding: 5px 3px; }
          #__swapPanel .swp-settings-status { min-height: 13px; }
          #__swpHint {
            position: fixed; right: 12px; bottom: 12px; z-index: 999998;
            width: 12px; height: 12px; border-radius: 50%;
            background: radial-gradient(circle, #22c55e 40%, #14532d 100%);
            box-shadow: 0 0 8px rgba(34,197,94,.6), 0 0 0 2px rgba(34,197,94,.2);
            cursor: pointer; transition: transform .15s, box-shadow .2s;
            animation: swpHintPulse 2.4s infinite;
          }
          #__swpHint:hover {
            transform: scale(1.4);
            box-shadow: 0 0 14px rgba(34,197,94,.9), 0 0 0 3px rgba(34,197,94,.4);
          }
          @keyframes swpHintPulse { 0%,100% { opacity:.6;} 50% { opacity:1;} }
          #__swpGpsDialog {
            width: 360px; max-width: calc(100vw - 32px); padding: 0;
            border: 1px solid #334155; border-radius: 10px;
            background: #0f172a; color: #e2e8f0;
            box-shadow: 0 18px 50px rgba(0,0,0,.55);
            font: 12px/1.45 'Segoe UI', system-ui, sans-serif;
          }
          #__swpGpsDialog::backdrop { background: rgba(2,6,23,.68); }
          #__swpGpsDialog .swp-gps-dialog-content {
            display: flex; align-items: flex-start; gap: 12px; padding: 17px 18px 14px;
          }
          #__swpGpsDialog .swp-gps-dialog-icon {
            display: flex; align-items: center; justify-content: center;
            width: 34px; height: 34px; flex: 0 0 34px;
            border: 1px solid #854d0e; border-radius: 50%;
            background: #1c1608; color: #fbbf24;
          }
          #__swpGpsDialog[data-state="ok"] .swp-gps-dialog-icon {
            border-color: #166534; background: #052e16; color: #4ade80;
          }
          #__swpGpsDialog[data-state="err"] .swp-gps-dialog-icon {
            border-color: #991b1b; background: #1c0b0b; color: #f87171;
          }
          #__swpGpsDialog .swp-gps-dialog-copy { min-width: 0; }
          #__swpGpsDialog .swp-gps-dialog-copy h2 {
            margin: 0 0 5px; font-size: 13px; font-weight: 700; color: #f8fafc;
          }
          #__swpGpsDialog .swp-gps-dialog-copy p {
            margin: 0; color: #cbd5e1; white-space: pre-line; word-break: break-word;
          }
          #__swpGpsDialog .swp-gps-dialog-actions {
            display: flex; justify-content: flex-end; padding: 10px 14px;
            border-top: 1px solid #1e293b;
          }
          #__swpGpsDialog .swp-gps-dialog-actions button {
            min-width: 64px; padding: 5px 12px; border: 1px solid #166534;
            border-radius: 5px; background: #14532d; color: #dcfce7;
            font: 600 11px 'Segoe UI', system-ui, sans-serif; cursor: pointer;
          }
          #__swpGpsDialog .swp-gps-dialog-actions button:hover { background: #166534; }
          #__swpDestMap {
            padding: 3px 7px; margin-top: 4px; border: 1px solid #1d4ed8;
            border-radius: 5px; background: #172554; color: #bfdbfe;
            font: 600 9px 'Segoe UI', system-ui, sans-serif; cursor: pointer;
          }
          #__swpDestMap:hover,
          #__swpConsAddrMap:hover { background: #1e40af; }
          #__swpConsAddrMap {
            padding: 3px 7px; margin-top: 4px; border: 1px solid #1d4ed8;
            border-radius: 5px; background: #172554; color: #bfdbfe;
            font: 600 9px 'Segoe UI', system-ui, sans-serif; cursor: pointer;
          }
          #__swpRouteDialog {
            width: 620px; max-width: calc(100vw - 32px); padding: 0;
            border: 1px solid #334155; border-radius: 10px;
            background: #0f172a; color: #e2e8f0;
            box-shadow: 0 18px 50px rgba(0,0,0,.55);
            font: 12px/1.45 'Segoe UI', system-ui, sans-serif;
          }
          #__swpRouteDialog::backdrop { background: rgba(2,6,23,.72); }
          #__swpRouteDialogHeader {
            display: flex; align-items: center; justify-content: space-between;
            padding: 10px 12px; border-bottom: 1px solid #1e293b;
          }
          #__swpRouteDialogHeader h2 { margin: 0; font-size: 13px; }
          #__swpRouteCanvas { display: block; width: 100%; height: 420px; background: #e2e8f0; }
          #__swpRouteDialogActions {
            display: flex; justify-content: flex-end; gap: 8px; padding: 9px 12px;
            border-top: 1px solid #1e293b;
          }
          #__swpRouteDialogActions button {
            padding: 5px 12px; border: 1px solid #334155; border-radius: 5px;
            background: #1e293b; color: #e2e8f0; font: 600 11px 'Segoe UI', system-ui, sans-serif;
            cursor: pointer;
          }
      `;
      if (!style.parentNode) document.head.appendChild(style);

      /* ═══════════════════════════════════════════════════════
        8. PANEL MARKUP
        ═══════════════════════════════════════════════════════ */
      const panel = document.createElement('div');
      panel.id = '__swapPanel';
      panel.classList.add('swp-hidden');
      panel.innerHTML = `
        <div class="swp-header">
          <div class="swp-title" id="__swpTitle">Swap Panel</div>
          <div class="swp-hbtns">
            <button class="swp-autopdf-pill" id="__swpAutoPdf" title="Toggle auto-PDF 2s after Apply">
              <span class="dot"></span><span>PDF</span>
            </button>
            <button class="swp-iconbtn" id="__swpClose" title="Hide" aria-label="Hide panel">${svgIcon('close', 13)}</button>
          </div>
        </div>
        <div class="swp-body">

          <div id="__swpAuthWrap" style="display:none;flex-direction:column;flex:1;min-height:0">
            <div class="swp-tabpane swp-active" data-authpane="login">
              <div class="swp-fields">
                <div class="swp-field">
                  <label>Email or username</label>
                  <input id="__swpLEmail" placeholder="arun89 — @gmail.com auto-added"
                        autocomplete="username" autocapitalize="none" spellcheck="false" />
                </div>
                <div class="swp-field">
                  <label>Password</label>
                  <input id="__swpLPass" type="password" placeholder="••••••••"
                        autocomplete="current-password" />
                </div>
              </div>
              <div class="swp-actions">
                <button class="swp-btn swp-primary" id="__swpLGo">Sign in</button>
              </div>
              <div class="swp-status" id="__swpLMsg"></div>
            </div>
          </div>

          <div id="__swpMainWrap" style="display:none;flex-direction:column;flex:1;min-height:0">
            <div class="swp-tabs">
              <button class="swp-tab swp-active" data-tab="swap">Swap</button>
              <button class="swp-tab" data-tab="mimas">LOGIN</button>
              <button class="swp-tab" data-tab="api">API <span id="__swpApiCount" style="color:#22c55e">0</span></button>
              <button class="swp-tab" data-tab="history">History</button>
              <button class="swp-tab" data-tab="settings">${svgIcon('sliders', 11)} Settings</button>
            </div>
            <div class="swp-tabpane swp-active" data-pane="swap">
              <div class="swp-global-lock" data-lock-notice="swap" role="status" hidden></div>
              <div class="swp-page swp-current" id="__swpPageList">
                <div class="swp-loadrow">
                  <button class="swp-btn swp-stone"   id="__swpLoadStone"   title="Load Stone Pass list">${svgIcon('mountain', 13)} Stone</button>
                  <button class="swp-btn swp-transit" id="__swpLoadTransit" title="Load Transit Pass list">${svgIcon('truck', 14)} Transit</button>
                  <button class="swp-btn swp-unlock"  id="__swpUnlock"      title="Enter password to unlock" aria-label="Unlock to switch sides" style="display:none">${svgIcon('unlock', 14)}</button>
                </div>
                <div class="swp-toolbar">
                  <input class="swp-input" id="__swpSearch" placeholder="Filter pass / vehicle / mineral / driver" />
                  <span class="swp-side" id="__swpSideBadge"></span>
                </div>
                <div class="swp-list" id="__swpList">
                  <div class="swp-empty">Choose Stone or Transit above to load rows</div>
                </div>
                <div class="swp-status" id="__swpStatusList"></div>
              </div>

              <div class="swp-page" id="__swpPageEdit">
                <div class="swp-backbar">
                  <button class="swp-btn swp-back" id="__swpBack">← Back</button>
                  <span class="swp-selected-code" id="__swpSel">—</span>
                </div>
                <div class="swp-fields">
                  <div class="swp-field" id="__swpTnWrap" style="display:none">
                    <label id="__swpTnLbl">Transit Number</label>
                    <input id="__swpTn" placeholder="e.g. THN000000081478/2026" />
                  </div>

                  <div class="swp-field" id="__swpDispWrap">
                    <label id="__swpDispLbl">Dispatch Number</label>
                    <input id="__swpDisp" placeholder="e.g. DISP000009876670" />
                  </div>

                  <div class="swp-field">
                    <label id="__swpSpLbl">Security Paper Number</label>
                    <input id="__swpSp" placeholder="e.g. TSPS06008536" />
                  </div>
                  <div class="swp-field">
                    <label id="__swpVehLbl">Vehicle number</label>
                    <input id="__swpVeh" placeholder="e.g. TN00AA0001" />
                  </div>
                  <div class="swp-field">
                    <label id="__swpVTypeLbl">Vehicle type</label>
                    <input id="__swpVType" placeholder="e.g. Taurus 25" />
                  </div>
                  <div class="swp-field">
                    <label for="__swpApprovedQty">Total Approved Qty (MT)</label>
                    <input id="__swpApprovedQty" inputmode="decimal" placeholder="e.g. 250.000" />
                  </div>
                  <div class="swp-field">
                    <label id="__swpQtyLbl">Quantity per trip / Used Qty (MT)</label>
                    <input id="__swpQty" inputmode="decimal" placeholder="e.g. 15" />
                  </div>
                  <div class="swp-field">
                    <label for="__swpRemainingQty">Remaining Balance Qty (MT)</label>
                    <input id="__swpRemainingQty" type="text" readonly aria-readonly="true" />
                    <div class="swp-hint">Calculated as approved quantity minus quantity per trip.</div>
                  </div>

                  <div class="swp-field" id="__swpTransitMinWrap" style="display:none">
                    <label>Mineral variety (transit)</label>
                    <select id="__swpTransitMin" class="swp-input">
                      <option value="M-Sand">M-Sand</option>
                      <option value="P-Sand">P-Sand</option>
                      <option value="Dust">Dust</option>
                      <option value="Jelly">Jelly</option>
                      <option value="Rough Stone" selected>Rough Stone</option>
                    </select>
                    <div class="swp-hint">Only mineral_variety is written. mineral_id / name / name2 / unit untouched.</div>
                  </div>

                  <div class="swp-field" id="__swpMinWrap">
                    <label id="__swpMinLbl">Mineral name</label>
                    <input id="__swpMin" placeholder="e.g. Gravel" />
                  </div>
                  <div class="swp-field" id="__swpMidWrap">
                    <label id="__swpMidLbl">Mineral id</label>
                    <input id="__swpMid" placeholder="e.g. 3133" type="number" />
                  </div>

                  <div class="swp-field">
                    <label id="__swpDrvLbl">Driver name</label>
                    <div style="display:flex;gap:5px;min-width:0">
                      <input id="__swpDrv" list="__swpDriverOptions" placeholder="Select or enter driver name" autocomplete="off" />
                      <button class="swp-btn" id="__swpDriverDetails" type="button" style="flex:0 0 auto">Get details</button>
                    </div>
                    <datalist id="__swpDriverOptions"></datalist>
                    <div class="swp-hint" id="__swpDriverStatus" role="status"></div>
                    <div id="__swpDriverPicker" style="display:none;margin-top:5px;padding:6px;border:1px solid #334155;border-radius:5px;background:#0f172a">
                      <div style="display:flex;gap:5px;align-items:center">
                        <input class="swp-input" id="__swpDriverSearch" type="search" placeholder="Search name, licence, or mobile" />
                        <button class="swp-btn" id="__swpDriverClose" type="button" style="flex:0 0 auto">Close</button>
                      </div>
                      <div class="swp-hint" id="__swpDriverResultsStatus" role="status"></div>
                      <div id="__swpDriverResults" style="display:flex;flex-direction:column;gap:4px;max-height:180px;overflow:auto;margin-top:4px"></div>
                    </div>
                  </div>
                  <div class="swp-field">
                    <label id="__swpLicLbl">Licence number</label>
                    <input id="__swpLic" placeholder="e.g. TN0120180001234" />
                  </div>
                  <div class="swp-field">
                    <label id="__swpPhnLbl">Phone number</label>
                    <input id="__swpPhn" placeholder="e.g. 9876543210" type="tel" />
                  </div>
                  <div class="swp-field">
                    <label id="__swpDestLbl">Destination address</label>
                    <input id="__swpDest" list="__swpAddressPredictions" placeholder="e.g. KALLUPATTI" autocomplete="off" />
                    <button type="button" id="__swpDestMap">Get &amp; Map</button>
                  </div>
                  <div class="swp-field">
                    <label id="__swpConsLbl">Delivered To (name)</label>
                    <input id="__swpCons" placeholder="e.g. MKM" />
                  </div>
                  <div class="swp-field">
                    <label id="__swpConsAddrLbl">Delivered To (address)</label>
                    <input id="__swpConsAddr" list="__swpAddressPredictions" placeholder="e.g. BODI" autocomplete="off" />
                    <button type="button" id="__swpConsAddrMap">Get &amp; Map</button>
                  </div>
                  <div class="swp-field" id="__swpViaWrap" style="display:none">
                    <label id="__swpViaLbl">Via</label>
                    <input id="__swpVia" placeholder="e.g. Kovil" />
                  </div>

                  <div class="swp-field">
                    <label id="__swpDistLbl" class="swp-auto">Distance (km) — tab out to compute</label>
                    <input id="__swpDist" placeholder="e.g. 151" type="number" min="1" />
                    <div class="swp-hint">Press Tab / Enter / click away → hours + start/end auto-fill</div>
                  </div>
                  <div class="swp-field">
                    <label id="__swpHrsLbl" class="swp-auto">Travel hours</label>
                    <input id="__swpHrs" placeholder="e.g. 5 hrs" />
                    <div class="swp-hint">Start changes move end by the current duration; editing end recalculates hours.</div>
                  </div>
                  <div class="swp-field">
                    <label id="__swpStartLbl" class="swp-auto">Start date-time</label>
                    <input id="__swpStart" placeholder="YYYY-MM-DD HH:mm:ss" />
                    <select id="__swpStartOffset" class="swp-input" aria-label="Start time offset">
                      <option value="">Start time offset…</option>
                      <option value="30">Current time +30 minutes</option>
                      <option value="40">Current time +40 minutes</option>
                      <option value="50">Current time +50 minutes</option>
                      <option value="custom">Custom minutes…</option>
                    </select>
                    <input id="__swpStartCustom" type="number" min="0" max="50" step="1"
                      placeholder="Custom minutes after now" style="display:none" />
                    <div class="swp-hint">Offset limit: 50 minutes. Start changes move end using the current duration; editing end recalculates hours.</div>
                  </div>
                  <div class="swp-field">
                    <label id="__swpEndLbl">End date-time</label>
                    <input id="__swpEnd" placeholder="YYYY-MM-DD HH:mm:ss" />
                  </div>
                </div>
                <div class="swp-actions">
                  <button class="swp-btn swp-primary" id="__swpApply">${svgIcon('check', 13)} Apply</button>
                  <button class="swp-btn swp-danger" id="__swpClear">${svgIcon('close', 13)} Clear</button>
                </div>
                <div class="swp-status" id="__swpStatus"></div>
                <div class="swp-field" id="__swpPdfShareWrap" style="display:none">
                  <label for="__swpPdfShareUrl">PDF data page URL</label>
                  <div style="display:flex;gap:6px;min-width:0">
                    <input class="swp-input" id="__swpPdfShareUrl" readonly aria-readonly="true" />
                    <button class="swp-btn" id="__swpPdfShareCopy" type="button">Copy</button>
                  </div>
                  <div class="swp-hint" id="__swpPdfShareStatus" role="status"></div>
                </div>
              </div>
            </div>

            <div class="swp-tabpane" data-pane="mimas">
              <div class="swp-global-lock" data-lock-notice="mimas" role="status" hidden></div>
              <div class="swp-fields">
                <div class="swp-field">
                  <label>Username</label>
                  <input id="__swpMUser" placeholder="your MIMAS ID" autocomplete="off" autocapitalize="none" spellcheck="false" />
                </div>
                <div class="swp-field">
                  <label>Password</label>
                  <input id="__swpMPass" type="password" placeholder="••••••••" autocomplete="off" autocapitalize="none" spellcheck="false" />
                </div>
                <label class="swp-toggle-row">
                  <input id="__swpOmit" type="checkbox" checked hidden>
                  <div class="swp-switch"></div>
                  <span>No-auth logout (omit cookies)</span>
                </label>
                <div class="swp-caprow">
                  <button class="swp-btn swp-cap" id="__swpCaptcha">Fill CAPTCHA</button>
                  <button class="swp-btn swp-danger swp-cap-mini" id="__swpCaptchaRefresh" title="Reload CAPTCHA" aria-label="Reload CAPTCHA">${svgIcon('refresh', 14)}</button>
                </div>
              </div>
              <div class="swp-actions">
                <button class="swp-btn swp-primary" id="__swpMimasRun">Logout → Login</button>
                <button class="swp-btn swp-danger" id="__swpSignout">Sign out</button>
              </div>
              <pre class="swp-log" id="__swpMLog"></pre>
            </div>

            <div class="swp-tabpane" data-pane="api">
              <div class="swp-toolbar" style="flex-shrink:0">
                <button class="swp-btn" id="__swpApiClear">${svgIcon('trash', 13)} Clear</button>
                <button class="swp-btn" id="__swpApiToggleSlow">${svgIcon('clock', 13)} Only slow</button>
              </div>
              <div class="swp-toolbar" style="flex-shrink:0">
                <button class="swp-btn" id="__swpApiJson">JSON</button>
                <button class="swp-btn" id="__swpApiHtml">HTML</button>
                <button class="swp-btn" id="__swpApiExcel">Excel</button>
                <button class="swp-btn" id="__swpApiPdf">PDF</button>
                <span class="swp-status" id="__swpApiStatus" role="status"></span>
              </div>
              <div class="swp-api-list" id="__swpApiList">
                <div class="swp-empty">No API calls captured yet</div>
              </div>
            </div>

            <div class="swp-tabpane" data-pane="history">
              <div class="swp-global-lock" data-lock-notice="history" role="status" hidden></div>
              <div class="swp-toolbar" style="flex-shrink:0">
                <input class="swp-input" id="__swpPdfHistorySearch" placeholder="Search history" />
                <button class="swp-btn" id="__swpPdfHistoryRefresh">${svgIcon('refresh', 13)} Refresh</button>
              </div>
              <div class="swp-hint">Saved to your Firebase account</div>
              <div class="swp-status" id="__swpPdfHistoryStatus" role="status"></div>
              <div class="swp-api-list" id="__swpPdfHistoryList">
                <div class="swp-empty">No PDF data saved yet</div>
              </div>
            </div>

            <div class="swp-tabpane" data-pane="settings">
              <div class="swp-settings-scroll">
                <p class="swp-settings-intro">Panel size is saved to your Firebase account. The built-in design and colors stay unchanged.</p>
                <section class="swp-settings-section">
                  <h3 class="swp-settings-title">Panel size</h3>
                  <div class="swp-settings-grid">
                    <div class="swp-setting-control">
                      <label for="__swpAppearanceWidth">Width (260–700 px)</label>
                      <input id="__swpAppearanceWidth" type="number" min="260" max="700" step="1" />
                    </div>
                    <div class="swp-setting-control">
                      <label for="__swpAppearanceHeight">Height (300–900 px)</label>
                      <input id="__swpAppearanceHeight" type="number" min="300" max="900" step="1" />
                    </div>
                  </div>
                </section>
                <section class="swp-settings-section">
                  <h3 class="swp-settings-title">Automatic numbering</h3>
                  <label class="swp-toggle-row">
                    <input id="__swpAutoDispatchNumber" type="checkbox" hidden />
                    <div class="swp-switch"></div>
                    <span>Dispatch auto-calculate</span>
                  </label>
                  <label class="swp-toggle-row">
                    <input id="__swpAutoTransitNumber" type="checkbox" hidden />
                    <div class="swp-switch"></div>
                    <span>Transit auto-calculate</span>
                  </label>
                  <p class="swp-settings-intro">When enabled, opening a row fills its next number. Transit increments the digits before /year.</p>
                </section>
                <section class="swp-settings-section">
                  <h3 class="swp-settings-title">Permit numbers</h3>
                  <div class="swp-settings-grid">
                    <div class="swp-setting-control">
                      <label for="__swpTransitPermitNumber">Transit Permit Number</label>
                      <input id="__swpTransitPermitNumber" type="text" autocomplete="off"
                        placeholder="e.g. THNSY260002206" />
                    </div>
                    <div class="swp-setting-control">
                      <label for="__swpStonePermitNumber">Stone epermit_number</label>
                      <input id="__swpStonePermitNumber" type="text" autocomplete="off"
                        placeholder="e.g. THN260004022" />
                    </div>
                  </div>
                  <p class="swp-settings-intro">Saved numbers are used for their side when you click Apply on a selected row.</p>
                  <div class="swp-setting-actions">
                    <button class="swp-btn swp-primary" id="__swpPermitNumbersSave">${svgIcon('check', 12)} Save permit numbers</button>
                  </div>
                  <div class="swp-status swp-settings-status" id="__swpPermitNumbersStatus" role="status"></div>
                </section>
              </div>
              <div class="swp-setting-actions">
                <button class="swp-btn swp-primary" id="__swpAppearanceSave">${svgIcon('check', 12)} Save</button>
                <button class="swp-btn swp-back" id="__swpAppearanceReset">${svgIcon('refresh', 12)} Reset</button>
                <button class="swp-btn swp-danger" id="__swpAppearanceRemove">${svgIcon('trash', 12)} Remove</button>
              </div>
              <div class="swp-status swp-settings-status" id="__swpAppearanceStatus" role="status"></div>
            </div>

          </div>

        </div>
      `;
      document.body.appendChild(panel);
      if (window.innerWidth < 344) {
        panel.style.width = 'calc(100vw - 24px)';
      }
      if (window.innerHeight < 444) {
        panel.style.height = 'calc(100vh - 24px)';
      }

      const $ = id => panel.querySelector('#' + id);
      const normalizeQuantityText = value =>
        String(value ?? '').trim().replace(/,/g, '').replace(/\s*MT$/i, '').trim();
      const parseQuantityInput = value => {
        const text = normalizeQuantityText(value);
        if (!text) return null;
        const number = Number(text);
        return Number.isFinite(number) && number >= 0 ? number : null;
      };
      const formatQuantityInput = value =>
        (Math.round((value + Number.EPSILON) * 1000) / 1000)
          .toFixed(3)
          .replace(/\.?0+$/, '');
      const getShareQuantityOverride = () => {
        const approvedRaw = $('__swpApprovedQty').value.trim();
        if (!approvedRaw) return null;
        const approved = parseQuantityInput(approvedRaw);
        if (approved === null) {
          return { error: 'Total Approved Qty must be a non-negative number' };
        }
        const usedRaw = $('__swpQty').value.trim();
        const used = parseQuantityInput(usedRaw);
        if (used === null) {
          return { error: 'Enter Quantity per trip to calculate Used and Remaining Qty' };
        }
        return {
          total: normalizeQuantityText(approvedRaw),
          used: formatQuantityInput(used),
          remaining: formatQuantityInput(approved - used)
        };
      };
      const updateShareQuantitySummary = () => {
        const summary = getShareQuantityOverride();
        $('__swpRemainingQty').value = summary && !summary.error ? summary.remaining : '';
      };
      let approvedQtyInputEdited = false;
      $('__swpApprovedQty').addEventListener('input', () => {
        approvedQtyInputEdited = true;
        updateShareQuantitySummary();
      });
      $('__swpQty').addEventListener('input', updateShareQuantitySummary);
      updateShareQuantitySummary();
      const addressDatalist = document.createElement('datalist');
      addressDatalist.id = '__swpAddressPredictions';
      panel.appendChild(addressDatalist);

      const renderAddressPredictions = () => {
        addressDatalist.innerHTML = Object.values(ADDRESS_PREDICTIONS)
          .map(item => `<option value="${item.text.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}">${item.placeId ? item.placeId : ''}</option>`)
          .join('');
      };

      const fetchAddressPredictions = async (query) => {
        const text = String(query || '').trim();
        if (text.length < 2) return;
        try {
          const headers = {
            Accept: 'application/json, text/plain, */*',
            'Content-Type': 'application/json'
          };
          const jwtPattern = /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/;
          const getTokenExpiry = token => {
            try {
              const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
              const decoded = JSON.parse(atob(payload + '='.repeat((4 - payload.length % 4) % 4)));
              return Number(decoded.exp) || 0;
            } catch {
              return 0;
            }
          };
          const candidates = [];
          if (window.__SWP_BEARER) {
            const token = window.__SWP_BEARER.replace(/^Bearer\s+/i, '').trim();
            if (jwtPattern.test(token)) candidates.push({ token, exp: getTokenExpiry(token) });
          }
          [localStorage, sessionStorage].forEach(storage => {
            try {
              for (let i = 0; i < storage.length; i++) {
                const key = storage.key(i);
                if (!key) continue;
                const raw = storage.getItem(key);
                if (!raw) continue;
                const matches = raw.match(/[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g) || [];
                matches.forEach(token => {
                  if (jwtPattern.test(token)) candidates.push({ token, exp: getTokenExpiry(token) });
                });
              }
            } catch {}
          });
          const nowSeconds = Math.floor(Date.now() / 1000);
          const captured = candidates.find(item =>
            window.__SWP_BEARER &&
            item.token === window.__SWP_BEARER.replace(/^Bearer\s+/i, '').trim()
          );
          const live = (captured && (captured.exp === 0 || captured.exp > nowSeconds))
            ? captured
            : candidates
            .filter(item => item.exp === 0 || item.exp > nowSeconds)
            .sort((a, b) => b.exp - a.exp)[0];
          if (live) headers.Authorization = `Bearer ${live.token}`;
          const response = await window.__origFetch(
            '/0.2/api/autosearch/address',
            {
              method: 'POST',
              headers,
              credentials: 'same-origin',
              body: JSON.stringify({ input: text })
            }
          );
          if (!response.ok) return;
          cacheAddressPredictions(await response.json());
          renderAddressPredictions();
        } catch {}
      };

      ['__swpDest', '__swpConsAddr'].forEach(id => {
        const input = $(id);
        if (!input) return;
        let timer = null;
        input.addEventListener('input', () => {
          clearTimeout(timer);
          timer = setTimeout(() => fetchAddressPredictions(input.value), 350);
        });
        input.addEventListener('keydown', event => {
          if (event.key !== 'Enter') return;
          event.preventDefault();
          event.stopPropagation();
          if (id === '__swpDest' && currentSide === 'stone') {
            const address = input.value.trim();
            if (!address) return;
            syncOriginalAddressField(address, 'location');
            window.__SWP_PENDING_DESTINATION = address;
            window.__SWP_LAST_ROUTE = null;
            window.__SWP_SELECTED_ROUTE_POLYLINE = '';
            setStatus('Destination entered — Apply to update the slip, then generate PDF', 'ok');
            $('__swpDest').value = address;
            (window.__swpOpenFullRouteSelector || window.__swpOpenRouteSelector)?.('stone');
            return;
          }
          if (id === '__swpConsAddr' && currentSide === 'transit') {
            const address = input.value.trim();
            if (!address) return;
            syncOriginalAddressField(address, 'consignee_address');
            syncConsigneeAddressToLiveForm();
            window.__SWP_PENDING_DESTINATION = address;
            window.__SWP_LAST_ROUTE = null;
            window.__SWP_SELECTED_ROUTE_POLYLINE = '';
            setStatus('Delivered To entered — searching and updating route', 'ok');
            $('__swpConsAddr').value = address;
            (window.__swpOpenFullRouteSelector || window.__swpOpenRouteSelector)?.('transit');
            return;
          }
          setStatus('Address entered — use View route to preview', 'ok');
        });
      });
      $('__swpDestMap')?.addEventListener('click', () => {
        const liveSide = currentSide === 'transit' ? 'transit' : 'stone';
        if (liveSide !== 'stone') {
          setStatus('Map routing is available on Dispatch side only', 'warn');
          return;
        }
        const opener = window.__swpOpenFullRouteSelector || window.__swpOpenRouteSelector;
        if (typeof opener === 'function') opener('stone');
        else setStatus('Route selector is still loading — reload Swap.js', 'err');
      });
      $('__swpConsAddrMap')?.addEventListener('click', () => {
        const liveSide = currentSide === 'stone' ? 'stone' : 'transit';
        if (liveSide !== 'transit') {
          setStatus('Delivered To route is only used on Transit side', 'warn');
          return;
        }
        const opener = window.__swpOpenFullRouteSelector || window.__swpOpenRouteSelector;
        if (typeof opener === 'function') opener('transit');
        else setStatus('Route selector is still loading — reload Swap.js', 'err');
      });

      const syncOriginalAddressField = (address, fieldName = 'consignee_address') => {
        if (!address) return;
        const liveAddress = document.querySelector(
          `input[formcontrolname="${fieldName}"], textarea[formcontrolname="${fieldName}"], ` +
          `input[formcontrolname="consignee_address"], input[formcontrolname="location"]`
        );
        if (!liveAddress) return;
        const setter = Object.getOwnPropertyDescriptor(
          liveAddress.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype,
          'value'
        )?.set;
        if (setter) setter.call(liveAddress, address);
        else liveAddress.value = address;
        liveAddress.dispatchEvent(new Event('input', { bubbles: true }));
        liveAddress.dispatchEvent(new Event('change', { bubbles: true }));

        if (typeof ng !== 'undefined' && ng.getOwningComponent) {
          try {
            const owner = ng.getOwningComponent(liveAddress);
            let node = owner;
            for (let depth = 0; depth < 8 && node; depth++) {
              const forms = [
                node.applytransitslipform,
                node.form,
                node.dispatchForm,
                node.editForm,
                node.formGroup
              ];
              for (const form of forms) {
                if (!form || typeof form.get !== 'function') continue;
                const control = form.get(fieldName) || form.get('consignee_address') || form.get('location');
                if (!control) continue;
                const prediction = Object.values(ADDRESS_PREDICTIONS)
                  .find(item => item.text === address);
                const controlValue = prediction
                  ? {
                      placeId: prediction.placeId,
                      placePrediction: {
                        placeId: prediction.placeId,
                        text: { text: address }
                      },
                      text: { text: address }
                    }
                  : address;
                control.setValue(controlValue, { emitEvent: true });
                control.markAsDirty?.();
                control.markAsTouched?.();
                control.updateValueAndValidity?.({ emitEvent: true });
                return;
              }
              node = Object.getPrototypeOf(node);
            }
          } catch (error) {
            dbgWarn('[address] live form sync failed:', error?.message || error);
          }
        }
      };

      const syncConsigneeAddressToLiveForm = () => {
        const addressInput = $('__swpConsAddr');
        if (!addressInput?.value.trim()) return;
        syncOriginalAddressField(addressInput.value.trim());
      };
      $('__swpConsAddr')?.addEventListener('change', () => {
        syncConsigneeAddressToLiveForm();
        if (currentSide === 'transit') {
          window.__SWP_PENDING_DESTINATION = $('__swpConsAddr').value.trim();
          triggerTransitDistance();
        }
      });
      $('__swpConsAddr')?.addEventListener('blur', syncConsigneeAddressToLiveForm);

      $('__swpDest')?.addEventListener('change', () => {
        if (currentSide !== 'stone') return;
        const address = $('__swpDest').value.trim();
        if (!address) return;
        syncOriginalAddressField(address, 'location');
        window.__SWP_PENDING_DESTINATION = address;
      });

      const syncMimasAddressToPanel = () => {
        const originalAddress = document.querySelector(
          'input[formcontrolname="consignee_address"], textarea[formcontrolname="consignee_address"]'
        );
        const panelAddress = $('__swpConsAddr');
        if (!originalAddress || !panelAddress) return;
        const value = String(originalAddress.value || '').trim();
        if (value && panelAddress.value !== value) panelAddress.value = value;
      };

      const updateDistanceButtonState = () => {
        const liveAddress = document.querySelector('input[formcontrolname="consignee_address"]');
        const getDistanceButton = [...document.querySelectorAll('button[mattooltip="Get Distance"]')]
          .find(button => button.offsetParent !== null);
        if (!getDistanceButton) return;

        if (liveAddress?.value?.trim()) {
          getDistanceButton.disabled = false;
          getDistanceButton.removeAttribute('disabled');
        }
      };

      const triggerTransitDistance = () => {
        const request = () => {
          updateDistanceButtonState();
          const getDistanceButton = [...document.querySelectorAll('button[mattooltip="Get Distance"]')]
            .find(button => button.offsetParent !== null);
          if (!getDistanceButton || getDistanceButton.disabled) return;
          getDistanceButton.click();
          setStatus('Consignee address selected — Get Distance requested', 'ok');
        };
        setTimeout(request, 300);
        setTimeout(request, 900);
        setTimeout(request, 1800);
      };

      ['input', 'change', 'blur'].forEach(type => {
        document.addEventListener(type, event => {
          if (event.target?.getAttribute?.('formcontrolname') === 'consignee_address') {
            setTimeout(syncMimasAddressToPanel, 0);
            setTimeout(updateDistanceButtonState, 50);
          }
        }, true);
      });

      const applyTransitRouteSelection = (route) => {
        if (!route) return;
        window.__SWP_SELECTED_ROUTE = route;
        window.__SWP_SELECTED_ROUTE_POLYLINE = route.polyline || '';
        const distanceInput = $('__swpDist');
        const hoursInput = $('__swpHrs');
        if (!distanceInput || !hoursInput) return;

        if (route.distance != null) {
          distanceInput.value = String(route.distance);
          setFieldAuto(distanceInput, true);
        }
        const isGT = editState.cached?.mineral_type == 1;
        const minutes = isGT
          ? (route.gtMins ?? route.mins)
          : (route.otherMins ?? route.mins);
        if (minutes != null && minutes > 0) {
          editState.lastComputedMinutes = minutes;
          editState.routeDurationMinutes = minutes;
          editState.routeDurationSource = 'route';
          hoursInput.value = formatMinutes(minutes);
          setFieldAuto(hoursInput, true);
          setStartToNow();
          pushStartToLiveForm();
          recalcEndFromStartAndMinutes();
          setStatus(`route ${route.routeIndex + 1} selected · ${formatDistanceKm(route.distance)} km · ${formatMinutes(minutes)}`, 'ok');
        } else if (route.mins != null && route.mins > 0) {
          editState.lastComputedMinutes = route.mins;
          editState.routeDurationMinutes = route.mins;
          editState.routeDurationSource = 'route';
          hoursInput.value = formatMinutes(route.mins);
          setFieldAuto(hoursInput, true);
          setStartToNow();
          recalcEndFromStartAndMinutes();
          setStatus(`route ${route.routeIndex + 1} selected · ${formatDistanceKm(route.distance)} km · ${formatMinutes(route.mins)}`, 'ok');
        }

        if (editState.liveDistCtrl) {
          try {
            editState.liveDistCtrl.setValue(route.distance, { emitEvent: true });
            editState.liveDistCtrl.markAsDirty?.();
            editState.liveDistCtrl.markAsTouched?.();
          } catch {}
        }
        if (editState.liveHrsCtrl) {
          try {
            editState.liveHrsCtrl.setValue(hoursInput.value, { emitEvent: true });
            editState.liveHrsCtrl.markAsDirty?.();
            editState.liveHrsCtrl.markAsTouched?.();
          } catch {}
        }
        if (editState.liveStartCtrl) {
          try {
            editState.liveStartCtrl.setValue($('__swpStart').value, { emitEvent: true });
            editState.liveStartCtrl.markAsDirty?.();
            editState.liveStartCtrl.markAsTouched?.();
          } catch {}
        }
        if (editState.liveEndCtrl) {
          try {
            editState.liveEndCtrl.setValue($('__swpEnd').value, { emitEvent: true });
            editState.liveEndCtrl.markAsDirty?.();
            editState.liveEndCtrl.markAsTouched?.();
          } catch {}
        }
      };

      window.__SWP_APPLY_TRANSIT_ROUTE = (index) => {
        const routes = window.__SWP_LAST_DISTANCE_RESPONSE?.routes || [];
        const route = Number.isInteger(index)
          ? routes.find(item => item.routeIndex === index) || routes[index]
          : routes[0];
        if (!route) return false;
        applyTransitRouteSelection(route);
        return true;
      };

      const wireTransitRouteDialog = () => {
        const radios = [...document.querySelectorAll('app-routechoosepopup mat-radio-button')];
        radios.forEach((radio, index) => {
          if (radio.__swpRouteWired) return;
          radio.__swpRouteWired = true;
          const selectRoute = () => {
            const response = window.__SWP_LAST_DISTANCE_RESPONSE;
            const route = response?.routes?.[index];
            if (route) applyTransitRouteSelection(route);
          };
          radio.addEventListener('click', () => setTimeout(selectRoute, 0));
          const input = radio.querySelector('input[type="radio"]');
          if (input) input.addEventListener('change', selectRoute);
        });

        const finalizeButtons = [...document.querySelectorAll('app-routechoosepopup button')];
        finalizeButtons.forEach(button => {
          if (button.__swpFinalizeWired) return;
          if (!/finalize/i.test(button.textContent || '') && !button.classList.contains('btnsubmit')) return;
          button.__swpFinalizeWired = true;
          button.addEventListener('click', () => {
            const radiosNow = [...document.querySelectorAll('app-routechoosepopup mat-radio-button')];
            let index = radiosNow.findIndex(radio => {
              const input = radio.querySelector('input[type="radio"]');
              return !!input?.checked;
            });
            if (index < 0) index = radiosNow.findIndex(radio => radio.classList.contains('mat-radio-checked'));
            if (index < 0) index = 0;
            const route = window.__SWP_LAST_DISTANCE_RESPONSE?.routes?.[index];
            if (route) applyTransitRouteSelection(route);
            setTimeout(() => {
              if (window.__SWP_SELECTED_ROUTE) applyTransitRouteSelection(window.__SWP_SELECTED_ROUTE);
            }, 0);
          });
        });

        const warning = document.querySelector('.swal2-popup.swal2-icon-warning');
        if (warning) {
          setStatus('Review the consignee address, then confirm the address warning', 'warn');
        }

        const routeDialog = document.querySelector('app-routechoosepopup');
        if (routeDialog) setStatus('Choose a route and click Finalize', 'ok');
      };

      if (!window.__swpRouteDialogObserver) {
        window.__swpRouteDialogObserver = new MutationObserver(wireTransitRouteDialog);
        window.__swpRouteDialogObserver.observe(document.body, { childList: true, subtree: true });
      }
      wireTransitRouteDialog();

      if (!window.__swpAddressMutationObserver) {
        window.__swpAddressMutationObserver = new MutationObserver(() => {
          syncMimasAddressToPanel();
          updateDistanceButtonState();
          wireTransitRouteDialog();
        });
        window.__swpAddressMutationObserver.observe(document.body, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['value', 'disabled', 'class']
        });
      }

      const updateLabelIcons = label => {
        if (!label) return;
        const icons = [];
        if (label.classList.contains('swp-locked')) icons.push(`<span class="swp-label-lock">${svgIcon('lock', 10)}</span>`);
        if (label.classList.contains('swp-auto')) icons.push(`<span class="swp-label-auto">${svgIcon('bolt', 10)}</span>`);
        let container = label.querySelector('.swp-label-icons');
        if (!icons.length) {
          container?.remove();
          return;
        }
        if (!container) {
          container = document.createElement('span');
          container.className = 'swp-label-icons';
          label.appendChild(container);
        }
        container.innerHTML = icons.join('');
      };
      panel.querySelectorAll('.swp-field label').forEach(updateLabelIcons);

      const hint = document.createElement('div');
      hint.id = '__swpHint';
      hint.title = 'Ctrl + Shift + Click anywhere to toggle Swap Panel';
      document.body.appendChild(hint);

      /* ═══════════════════════════════════════════════════════
        8b. AUTO-PDF TOGGLE
        ═══════════════════════════════════════════════════════ */
      const autoPdfBtn = $('__swpAutoPdf');
      const paintAutoPdf = () => {
        autoPdfBtn.classList.toggle('on', autoPdfEnabled);
        autoPdfBtn.title = autoPdfEnabled
          ? 'Auto-PDF ON — will click PDF 2 s after Apply (click to disable)'
          : 'Auto-PDF OFF — link QR still triggers a pass PDF download after Apply';
      };
      autoPdfBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        autoPdfEnabled = !autoPdfEnabled;
        localStorage.setItem(AUTOPDF_KEY, autoPdfEnabled ? '1' : '0');
        paintAutoPdf();
      });
      paintAutoPdf();

      /* ═══════════════════════════════════════════════════════
        9. AUTH ↔ MAIN
        ═══════════════════════════════════════════════════════ */
      let isAuthed = false;

      const loginMsg = (t, ok) => {
        const m = $('__swpLMsg');
        if (!m) return;
        m.textContent = t || '';
        m.className = 'swp-status' + (ok ? ' swp-ok' : ' swp-err');
      };

      const resetLoginForm = () => {
        const btn = $('__swpLGo');
        if (btn) { btn.disabled = false; btn.textContent = 'Sign in'; }
        const passEl = $('__swpLPass');
        if (passEl) passEl.value = '';
        loginMsg('');
      };

      const showAuthUI = () => {
        $('__swpAuthWrap').style.display = 'flex';
        $('__swpMainWrap').style.display = 'none';
        $('__swpTitle').textContent = 'BYPASS MENU LOGIN';
        panel.classList.add('swp-auth');
        resetLoginForm();
      };

      const showMainUI = () => {
        $('__swpAuthWrap').style.display = 'none';
        $('__swpMainWrap').style.display = 'flex';
        $('__swpTitle').textContent = 'Swap Panel';
        panel.classList.remove('swp-auth');
      };

      async function doFirebaseLogin() {
        const emailEl = $('__swpLEmail');
        const passEl  = $('__swpLPass');
        if (!emailEl || !passEl) return;
        let email = emailEl.value.trim();
        const pass = passEl.value;
        if (email && !email.includes('@')) email += '@gmail.com';
        if (!email || !pass) { loginMsg('Email and password required'); return; }
        const btn = $('__swpLGo');
        btn.disabled = true;
        btn.textContent = 'Signing in…';
        loginMsg('');
        try {
          await auth.signInWithEmailAndPassword(email, pass);
          loginMsg('Login success', true);
        } catch (e) {
          const map = {
            'auth/invalid-email': 'Invalid email',
            'auth/user-not-found': 'User not found',
            'auth/wrong-password': 'Wrong password',
            'auth/invalid-credential': 'Wrong email or password',
            'auth/too-many-requests': 'Too many attempts, try later',
            'auth/operation-not-allowed': 'Email/Password sign-in is disabled in Firebase',
            'auth/unauthorized-domain': 'This domain is not authorized in Firebase'
          };
          loginMsg(map[e.code] || e.message);
          btn.disabled = false;
          btn.textContent = 'Sign in';
        }
      }

      $('__swpLGo').onclick = doFirebaseLogin;
      $('__swpLPass').addEventListener('keydown', e => {
        if (e.key === 'Enter') doFirebaseLogin();
      });

      /* ═══════════════════════════════════════════════════════
        10. SHOW / HIDE + UNIFIED TOGGLE
        ═══════════════════════════════════════════════════════ */
      const hidePanel = () => {
        panel.classList.add('swp-hidden');
        recordSwapActivity('panel_hidden');
      };
      const togglePanel = () => {
        panel.classList.toggle('swp-hidden');
        if (panel.classList.contains('swp-hidden')) {
          recordSwapActivity('panel_hidden');
        } else {
          recordSwapActivity('panel_shown');
        }
      };

      $('__swpClose').onclick = (e) => { e.stopPropagation(); hidePanel(); };

      document.addEventListener('click', (e) => {
        if (!e.ctrlKey || !e.shiftKey) return;
        if (panel.contains(e.target) && !panel.classList.contains('swp-hidden')) return;
        e.preventDefault();
        e.stopPropagation();
        togglePanel();
      }, true);

      hint.addEventListener('click', (e) => {
        if (e.ctrlKey && e.shiftKey) {
          e.preventDefault();
          togglePanel();
        }
      });

      /* ═══════════════════════════════════════════════════════
      11. DRAG (Mouse + Touch Support)
      ═══════════════════════════════════════════════════════ */
    (function makeDraggable() {
      let isDragging = false, startX, startY, startLeft, startTop;

      const isInteractive = (target) =>
        target.closest('button, input, select, .swp-list, .swp-row, .swp-api-list, .swp-field input, .swp-field select');

      const beginDrag = (clientX, clientY) => {
        isDragging = true;
        startX = clientX; startY = clientY;
        const rect = panel.getBoundingClientRect();
        startLeft = rect.left; startTop = rect.top;
        panel.style.right = 'auto'; panel.style.bottom = 'auto';
        panel.style.left = startLeft + 'px'; panel.style.top = startTop + 'px';
        panel.style.transition = 'none';
        document.body.style.cursor = 'grabbing';
        document.body.style.userSelect = 'none';
      };

      const moveDrag = (clientX, clientY) => {
        if (!isDragging) return;
        panel.style.left = (startLeft + clientX - startX) + 'px';
        panel.style.top  = (startTop  + clientY - startY) + 'px';
      };

      const endDrag = () => {
        if (!isDragging) return;
        isDragging = false;
        panel.style.transition = '';
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
      };

      /* ── Mouse events (PC) ── */
      panel.addEventListener('mousedown', (e) => {
        if (e.button !== 0) return;
        if (isInteractive(e.target)) return;
        beginDrag(e.clientX, e.clientY);
        e.preventDefault();
      });

      document.addEventListener('mousemove', (e) => {
        moveDrag(e.clientX, e.clientY);
      });

      document.addEventListener('mouseup', endDrag);

      /* ── Touch events (Mobile) ── */
      panel.addEventListener('touchstart', (e) => {
        if (isInteractive(e.target)) return;
        const t = e.touches[0];
        beginDrag(t.clientX, t.clientY);
      }, { passive: true });

      document.addEventListener('touchmove', (e) => {
        if (!isDragging) return;
        const t = e.touches[0];
        moveDrag(t.clientX, t.clientY);
        e.preventDefault(); // prevent page scroll while dragging
      }, { passive: false });

      document.addEventListener('touchend', endDrag);
      document.addEventListener('touchcancel', endDrag);
    })();

      /* ═══════════════════════════════════════════════════════
        12. MAIN TABS
        ═══════════════════════════════════════════════════════ */
      panel.querySelectorAll('.swp-tab[data-tab]').forEach(tab => {
        tab.onclick = () => {
          panel.querySelectorAll('.swp-tab[data-tab]').forEach(t => t.classList.remove('swp-active'));
          panel.querySelectorAll('.swp-tabpane[data-pane]').forEach(p => p.classList.remove('swp-active'));
          tab.classList.add('swp-active');
          const pane = panel.querySelector(`.swp-tabpane[data-pane="${tab.dataset.tab}"]`);
          if (pane) pane.classList.add('swp-active');
          if (tab.dataset.tab === 'history') renderPdfHistory();
          recordSwapActivity(`opened_tab_${tab.dataset.tab}`);
        };
      });

      /* ═══════════════════════════════════════════════════════
        13. PAGE SWAP
        ═══════════════════════════════════════════════════════ */
      const showPage = (page) => {
        $('__swpPageList').classList.toggle('swp-current', page === 'list');
        $('__swpPageEdit').classList.toggle('swp-current', page === 'edit');
        recordSwapActivity(`opened_swap_${page}`);
      };
      $('__swpBack').onclick = () => showPage('list');

      /* ═══════════════════════════════════════════════════════
        14. AUTO TIME HELPERS
        ═══════════════════════════════════════════════════════ */
      const pad2 = n => String(n).padStart(2, '0');

      const parseStore = (s) => {
        if (!s) return null;
        const text = String(s).trim();
        const iso = text.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?/);
        if (iso) {
          return new Date(+iso[1], +iso[2] - 1, +iso[3], +iso[4], +iso[5], +(iso[6] || 0));
        }
        const passTime = text.match(
          /^(\d{2})-(\d{2})-(\d{4})[ T](\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)$/i
        );
        if (!passTime) return null;
        let hour = Number(passTime[4]) % 12;
        if (passTime[7].toUpperCase() === 'PM') hour += 12;
        return new Date(
          Number(passTime[3]),
          Number(passTime[2]) - 1,
          Number(passTime[1]),
          hour,
          Number(passTime[5]),
          Number(passTime[6] || 0)
        );
      };
      const fmtStore = (d) => {
        if (!(d instanceof Date) || isNaN(d)) return '';
        return `${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
      };

      const formatMinutes = (totalMinutes) => {
        const m = Math.max(0, Math.round(totalMinutes));
        const h = Math.floor(m / 60);
        const mm = m % 60;
        if (h && mm) return `${h} hrs ${mm} mins`;
        if (h) return `${h} hrs`;
        return `${mm} mins`;
      };

      const parseHoursToMinutes = (s) => {
        if (!s) return 0;
        let total = 0;
        const hr  = String(s).match(/(\d+(?:\.\d+)?)\s*hrs?/i);
        const min = String(s).match(/(\d+)\s*mins?/i);
        if (hr)  total += parseFloat(hr[1]) * 60;
        if (min) total += parseInt(min[1], 10);
        if (!hr && !min) {
          const n = parseFloat(s);
          if (!isNaN(n)) total = n * 60;
        }
        return Math.round(total);
      };

      /* ── GPS CHECK — silent background lookup ── */
      const GPS_CACHE = Object.create(null);

      const checkVehicleGps = async (rawPlate) => {
        const plate = String(rawPlate || '').toUpperCase().trim();
        if (!plate || plate.length < 5) return null;
        if (!/^[A-Z]{2}[0-9A-Z]/.test(plate)) return null;
        if (GPS_CACHE[plate]) return GPS_CACHE[plate];

        const liveComp   = getFreshComp() || comp;
        const liveRegion = liveComp?.regionService || region;
        if (!liveRegion?.getVehicleList) {
          dbgWarn('[GPS] getVehicleList not available');
          return null;
        }

        try {
          const res = await new Promise((resolve, reject) =>
            liveRegion.getVehicleList(plate).subscribe({ next: resolve, error: reject })
          );

          const rows = Array.isArray(res?.Data) ? res.Data
                    : Array.isArray(res?.Data?.items) ? res.Data.items
                    : Array.isArray(res?.Data?.records) ? res.Data.records
                    : [];
          const row = rows.find(r =>
            String(r.vehicle_register_number || '').toUpperCase().trim() === plate
          );

          if (!row) {
            GPS_CACHE[plate] = { found: false, plate };
            return GPS_CACHE[plate];
          }

          const result = {
            found:        true,
            plate:        row.vehicle_register_number || plate,
            installed:    Number(row.isinstalled) === 1,
            installed_on: row.installed_on || '',
            owner:        row.owner_name || '',
            contact:      row.owner_contact || '',
            raw:          row,
          };
          GPS_CACHE[plate] = result;
          return result;
        } catch (e) {
          dbgWarn('[GPS] lookup failed for', plate, e?.message || e);
          return null;
        }
      };

      document.getElementById('__swpGpsDialog')?.remove();
      const gpsDialog = document.createElement('dialog');
      gpsDialog.id = '__swpGpsDialog';
      gpsDialog.innerHTML = `
        <div class="swp-gps-dialog-content">
          <div class="swp-gps-dialog-icon" id="__swpGpsDialogIcon">${svgIcon('alert', 20)}</div>
          <div class="swp-gps-dialog-copy">
            <h2>GPS Alert</h2>
            <p id="__swpGpsDialogMessage"></p>
          </div>
        </div>
        <div class="swp-gps-dialog-actions">
          <button type="button" id="__swpGpsDialogClose" autofocus>OK</button>
        </div>
      `;
      document.body.appendChild(gpsDialog);
      const gpsDialogMessage = gpsDialog.querySelector('#__swpGpsDialogMessage');
      const gpsDialogIcon = gpsDialog.querySelector('#__swpGpsDialogIcon');
      gpsDialog.setAttribute('aria-labelledby', '__swpGpsDialogTitle');
      gpsDialog.setAttribute('aria-describedby', '__swpGpsDialogMessage');
      gpsDialog.querySelector('.swp-gps-dialog-copy h2').id = '__swpGpsDialogTitle';
      gpsDialog.querySelector('#__swpGpsDialogClose').addEventListener('click', () => gpsDialog.close());

      const swpDecodePolyline = (str) => {
        if (!str || typeof str !== 'string') return [];
        let index = 0;
        let lat = 0;
        let lng = 0;
        const out = [];
        while (index < str.length) {
          let b;
          let shift = 0;
          let result = 0;
          do {
            b = str.charCodeAt(index++) - 63;
            result |= (b & 0x1f) << shift;
            shift += 5;
          } while (b >= 0x20 && index < str.length);
          lat += (result & 1) ? ~(result >> 1) : (result >> 1);

          shift = 0;
          result = 0;
          do {
            b = str.charCodeAt(index++) - 63;
            result |= (b & 0x1f) << shift;
            shift += 5;
          } while (b >= 0x20 && index < str.length);
          lng += (result & 1) ? ~(result >> 1) : (result >> 1);
          out.push([lat / 1e5, lng / 1e5]);
        }
        return out;
      };

      const swpEnsureLeaflet = async () => {
        if (window.L) return true;
        const urls = [
          'https://mimas.tn.gov.in/dist/assets/leaflet/leaflet.js',
          'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
        ];
        for (const src of urls) {
          try {
            await new Promise((resolve, reject) => {
              const script = document.createElement('script');
              script.src = src;
              script.onload = resolve;
              script.onerror = () => reject(new Error(`Failed to load ${src}`));
              document.head.appendChild(script);
            });
            if (window.L) return true;
          } catch {}
        }
        return false;
      };

      const swpGetPolyline = () => {
        if (window.__SWP_FORCE_LAST_ROUTE && window.__SWP_LAST_ROUTE?.polyline) {
          return String(window.__SWP_LAST_ROUTE.polyline);
        }
        try {
          const input = document.querySelector(
            'input[formcontrolname="consignee_address"], textarea[formcontrolname="consignee_address"]'
          );
          const comp = input ? window.ng?.getOwningComponent?.(input) : null;
          if (comp?.selectedRoutePolyline) return String(comp.selectedRoutePolyline);
        } catch {}

        const response =
          window.__SWP_LAST_DIST ||
          window.__LAST_DIST ||
          window.__LAST_ROUTE_RESP;
        const routes = response?.Data?.routes || response?.routes;
        if (Array.isArray(routes) && routes.length) {
          const route = routes[window.__SWP_ROUTE_INDEX ?? 0] || routes[0];
          const polyline =
            route?.polyline ||
            route?.overview_polyline ||
            route?.encoded_polyline ||
            route?.points;
          if (polyline) return String(polyline);
        }
        if (window.__SWP_LAST_ROUTE?.polyline) {
          return String(window.__SWP_LAST_ROUTE.polyline);
        }
        return '';
      };

      const swpSetRouteMsg = (text, color = '#94a3b8') => {
        const msg = document.getElementById('__swpRouteMsg');
        if (msg) {
          msg.textContent = text || '';
          msg.style.color = color;
        }
      };

      const swpOpenRouteMap = async () => {
        if (window.__SWP_MAP_OPENING) return false;
        window.__SWP_MAP_OPENING = true;
        try {
        let dialog = document.getElementById('__swpRouteDialog');
        if (!dialog) {
          dialog = document.createElement('dialog');
          dialog.id = '__swpRouteDialog';
          dialog.style.cssText =
            'padding:0;border:1px solid #334155;border-radius:10px;' +
            'background:#0f172a;color:#e2e8f0;width:min(760px,92vw);max-width:92vw;';
          dialog.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 14px;border-bottom:1px solid #1e293b;">
              <strong style="font-size:13px;color:#f8fafc;">Route Preview</strong>
              <button type="button" id="__swpRouteClose" style="background:#1e293b;color:#e2e8f0;border:1px solid #334155;border-radius:6px;padding:4px 10px;cursor:pointer;font:600 11px 'Segoe UI',system-ui,sans-serif;">Close</button>
            </div>
            <div style="padding:10px;">
              <div id="__swpRouteCanvas" style="width:100%;height:420px;border-radius:6px;overflow:hidden;background:#0a0f1a;"></div>
              <div id="__swpRouteMsg" style="margin-top:8px;font:11px 'Segoe UI',system-ui,sans-serif;color:#94a3b8;min-height:16px;"></div>
            </div>`;
          document.body.appendChild(dialog);
          dialog.querySelector('#__swpRouteClose')
            ?.addEventListener('click', () => dialog.close());
        }

        if (!dialog.open) dialog.showModal();
        await new Promise(resolve => requestAnimationFrame(resolve));

        const polyline = swpGetPolyline();
        if (!polyline) {
          swpSetRouteMsg(
            'No route available on this slip yet — run Get Distance first.',
            '#fbbf24'
          );
          return false;
        }

        const points = swpDecodePolyline(polyline);
        if (points.length < 2) {
          swpSetRouteMsg(
            `Route polyline could not be decoded (${polyline.length} chars).`,
            '#f87171'
          );
          return false;
        }
        const renderedPoints = points.length > 3000
          ? points.filter((_, index) =>
              index === 0 ||
              index === points.length - 1 ||
              index % Math.ceil(points.length / 3000) === 0
            )
          : points;

        if (!(await swpEnsureLeaflet())) {
          swpSetRouteMsg('Leaflet could not be loaded.', '#f87171');
          return false;
        }

        let canvas = dialog.querySelector('#__swpRouteCanvas');
        if (!canvas) {
          canvas = document.createElement('div');
          canvas.id = '__swpRouteCanvas';
          canvas.style.cssText =
            'width:100%;height:420px;border-radius:6px;overflow:hidden;background:#0a0f1a;';
          dialog.appendChild(canvas);
        } else if (canvas.tagName !== 'DIV') {
          const replacement = document.createElement('div');
          replacement.id = '__swpRouteCanvas';
          replacement.style.cssText =
            'width:100%;height:420px;border-radius:6px;overflow:hidden;background:#0a0f1a;';
          canvas.replaceWith(replacement);
          canvas = replacement;
        }

        if (window.__SWP_TRANSIT_MAP) {
          try { window.__SWP_TRANSIT_MAP.remove(); } catch {}
          window.__SWP_TRANSIT_MAP = null;
        }

        const map = window.L.map(canvas).setView(renderedPoints[0], 11);
        window.L.tileLayer(
          'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
          { attribution: '&copy; OpenStreetMap contributors', maxZoom: 19 }
        ).addTo(map);

        const line = window.L.polyline(renderedPoints, {
          color: '#2563eb',
          weight: 5,
          opacity: 0.9
        }).addTo(map);
        window.L.marker(renderedPoints[0]).addTo(map).bindPopup('Start');
        window.L.marker(renderedPoints[renderedPoints.length - 1]).addTo(map).bindPopup('End');
        map.fitBounds(line.getBounds(), { padding: [20, 20] });
        window.__SWP_TRANSIT_MAP = map;

        setTimeout(() => {
          try { map.invalidateSize(); } catch {}
        }, 80);
        setTimeout(() => {
          try { map.invalidateSize(); } catch {}
        }, 300);

        swpSetRouteMsg(
          `Route drawn — ${renderedPoints.length} points, ` +
          `start ${renderedPoints[0][0].toFixed(4)},${renderedPoints[0][1].toFixed(4)} → ` +
          `end ${renderedPoints[renderedPoints.length - 1][0].toFixed(4)},${renderedPoints[renderedPoints.length - 1][1].toFixed(4)}`,
          '#4ade80'
        );
        setStatus(`Route preview ready — ${renderedPoints.length} points`, 'ok');
        return true;
        } catch (error) {
          swpSetRouteMsg(`Route preview failed: ${error?.message || error}`, '#f87171');
          return false;
        } finally {
          window.__SWP_MAP_OPENING = false;
        }
      };

      window.__swpOpenRouteMap = swpOpenRouteMap;
      window.__swpDecodePolyline = swpDecodePolyline;

      const swpGetRouteAuthHeaders = () => {
        const headers = { 'Content-Type': 'application/json', Accept: 'application/json' };
        const bearer = window.__SWP_BEARER ||
          (() => {
            try {
              const data = JSON.parse(localStorage.getItem(
                'mts-https://mimas.tn.gov.in/0.2-AuthData'
              ));
              return data?.authToken ? `Bearer ${data.authToken}` : '';
            } catch { return ''; }
          })();
        if (bearer) headers.Authorization = /^Bearer\s/i.test(bearer) ? bearer : `Bearer ${bearer}`;
        return headers;
      };

      const swpOpenRouteOverlay = async (points, origin, destination, distance, duration) => {
        if (!window.L) {
          await swpEnsureLeaflet();
        }
        if (!window.L) {
          setStatus('Leaflet could not be loaded', 'err');
          return false;
        }

        document.getElementById('__routeMapOverlay')?.remove();
        const overlay = document.createElement('div');
        overlay.id = '__routeMapOverlay';
        overlay.style.cssText =
          'position:fixed;inset:0;z-index:2147483647;background:#fff;' +
          'display:flex;flex-direction:column';
        const escapeHtml = value => String(value ?? '').replace(/[&<>"]/g, char =>
          ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[char])
        );
        overlay.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 12px;border-bottom:1px solid #ddd;font:12px 'Segoe UI',Arial,sans-serif;gap:12px;flex-wrap:wrap;">
            <div style="display:flex;gap:16px;flex-wrap:wrap;">
              <span><b>From:</b> ${escapeHtml(origin)}</span>
              <span><b>To:</b> ${escapeHtml(destination)}</span>
              <span><b>Distance:</b> ${escapeHtml(String(distance ?? '—'))}</span>
              <span><b>Duration:</b> ${escapeHtml(String(duration ?? '—'))}</span>
            </div>
            <div style="display:flex;gap:8px;">
              <button type="button" id="__routePrint" style="padding:5px 10px;border:1px solid #334155;border-radius:6px;background:#1e293b;color:#fff;cursor:pointer;">Print</button>
              <button type="button" id="__routeClose" style="padding:5px 10px;border:1px solid #334155;border-radius:6px;background:#e2e8f0;color:#111;cursor:pointer;">Close</button>
            </div>
          </div>
          <div id="__routeMapCanvas" style="flex:1;min-height:0;"></div>`;
        document.body.appendChild(overlay);

        const canvas = overlay.querySelector('#__routeMapCanvas');
        const map = window.L.map(canvas).setView(points[0], 11);
        window.L.tileLayer(
          'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
          { attribution: '&copy; OpenStreetMap' }
        ).addTo(map);
        const line = window.L.polyline(points, { color: '#2563eb', weight: 5 }).addTo(map);
        window.L.marker(points[0]).addTo(map).bindPopup(`Start — ${origin}`);
        window.L.marker(points[points.length - 1]).addTo(map).bindPopup(`End — ${destination}`);
        map.fitBounds(line.getBounds(), { padding: [20, 20] });
        setTimeout(() => { try { map.invalidateSize(); } catch {} }, 150);

        overlay.querySelector('#__routeClose').addEventListener('click', () => {
          try { map.remove(); } catch {}
          overlay.remove();
        });
        overlay.querySelector('#__routePrint').addEventListener('click', () => {
          window.print();
        });
        window.__SWP_DIRECT_MAP = map;
        return true;
      };

      const swpOpenSlipRouteOverlay = async () => {
        const polyline = window.__SWP_LAST_ROUTE?.polyline || '';
        if (!polyline) return false;
        const points = swpDecodePolyline(polyline);
        if (points.length < 2) return false;
        const destination =
          window.__SWP_PENDING_DESTINATION ||
          document.querySelector('input[formcontrolname="location"]')?.value ||
          $('__swpDest')?.value ||
          'Destination';
        const selectedRow =
          listRows.find(row => String(getRowId(row)) === String(SWAPS.targetId)) ||
          editState.rowRef ||
          {};
        const cached =
          DETAIL_CACHE[selectedRow.dispatch_id] ||
          DETAIL_CACHE[selectedRow.id] ||
          editState.cached ||
          {};
        const origin =
          cached.stockyard_name ||
          cached.origin ||
          cached.stockyard ||
          `Stockyard ${cached.stockyard_id || cached.origin_stockyard_id || ''}`.trim();
        const distance =
          window.__SWP_LAST_ROUTE?.distanceKm ||
          cached.travel_distance ||
          '—';
        return swpOpenRouteOverlay(points, origin, destination, distance, '—');
      };
      window.__swpOpenSlipRouteOverlay = swpOpenSlipRouteOverlay;

      const swpDirectRouteApi = async () => {
        if (currentSide !== 'stone' && currentSide !== 'transit') {
          setStatus('Map routing is available on Dispatch or Transit side', 'warn');
          return false;
        }
        if (window.__SWP_DIRECT_ROUTE_LOADING) return false;
        window.__SWP_DIRECT_ROUTE_LOADING = true;
        try {
          window.__SWP_LAST_ROUTE = null;
          window.__SWP_LAST_ROUTE_AT = 0;
          window.__SWP_SELECTED_ROUTE = null;
          window.__SWP_SELECTED_ROUTE_POLYLINE = '';
          const addressInput = document.querySelector(
            currentSide === 'transit'
              ? 'input[formcontrolname="consignee_address"], textarea[formcontrolname="consignee_address"]'
              : 'input[formcontrolname="location"], textarea[formcontrolname="location"]'
          ) || (currentSide === 'transit' ? $('__swpConsAddr') : $('__swpDest'));
          const address = String(addressInput?.value || '').trim();
          if (!address) {
            setStatus('Enter a destination address first', 'warn');
            return false;
          }

          const liveComp = addressInput
            ? window.ng?.getOwningComponent?.(addressInput)
            : null;
          const forms = [
            liveComp?.applytransitslipform,
            liveComp?.applydispatchslipform,
            liveComp?.dispatchForm,
            liveComp?.form,
            liveComp?.editForm,
            liveComp?.formGroup
          ].filter(Boolean);

          let values = {};
          for (const form of forms) {
            if (typeof form.get !== 'function') continue;
            ['dispatch_id', 'transit_id', 'pass_id', 'stockyard_id', 'origin_stockyard_id', 'permit_id']
              .forEach(key => {
                if (values[key] !== undefined) return;
                const field = form.get(key);
                if (field) values[key] = field.value;
              });
          }

          const permitId = Number(
            values.permit_id ??
            values.transit_id ??
            values.pass_id ??
            SWAPS.targetId ??
            editState.rowRef?.id ??
            editState.cached?.id ??
            0
          );
          const stockyardId = Number(
            values.origin_stockyard_id ??
            values.stockyard_id ??
            editState.cached?.stockyard_id ??
            editState.cached?.origin_stockyard_id ??
            editState.rowRef?.stockyard_id ??
            editState.rowRef?.origin_stockyard_id ??
            liveComp?.origin_stockyard_id ??
            liveComp?.stockyard_id ??
            0
          );
          if (!permitId || !stockyardId) {
            setStatus('Permit ID or origin stockyard ID is unavailable', 'err');
            return false;
          }

          const headers = swpGetRouteAuthHeaders();
          const directFetch = window.__origFetch || window.fetch.bind(window);
          const base = 'https://mimas.tn.gov.in/0.2';

          setStatus('Checking route hits...', 'warn');
          const hitsResponse = await directFetch(`${base}/api/route/hits`, {
            method: 'POST',
            credentials: 'include',
            headers,
            body: JSON.stringify({
              slip_type: currentSide === 'transit' ? 2 : 1,
              permit_id: permitId
            })
          });
          const hits = await hitsResponse.json();
          const apiHits = Number(hits?.api_hits ?? 0);
          const maxHits = Number(hits?.max_hits ?? 3);
          if (apiHits >= maxHits) {
            setStatus(`No route hits left (${apiHits}/${maxHits})`, 'warn');
            return false;
          }

          setStatus('Searching destination...', 'warn');
          const searchResponse = await directFetch(`${base}/api/autosearch/address`, {
            method: 'POST',
            credentials: 'include',
            headers,
            body: JSON.stringify({ input: address })
          });
          const suggestions = await searchResponse.json();
          const items = Array.isArray(suggestions)
            ? suggestions
            : (Array.isArray(suggestions?.Data) ? suggestions.Data : []);
          if (!items.length) {
            setStatus('No address suggestions found', 'warn');
            return false;
          }

          const selected =
            items.find(item => {
              const text =
                item?.placePrediction?.text?.text ||
                item?.placePrediction?.text ||
                item?.text ||
                '';
              return String(text).toLowerCase() === address.toLowerCase();
            }) ||
            items[0];
          const placeId = selected?.placePrediction?.placeId || selected?.placeId || '';
          const toAddress =
            selected?.placePrediction?.text?.text ||
            selected?.placePrediction?.text ||
            selected?.text ||
            address;
          if (!placeId) {
            setStatus('Address suggestion has no placeId', 'err');
            return false;
          }

          setStatus('Calling distance API...', 'warn');
          const routeBody = {
            origin_stockyard_id: stockyardId,
            transit_id: permitId,
            stockyard_id: 0,
            place_id: placeId,
            to_address: toAddress
          };
          const routeResponse = await directFetch(`${base}/api/distance/transit`, {
            method: 'POST',
            credentials: 'include',
            headers,
            body: JSON.stringify(routeBody)
          });
          const payload = await routeResponse.json();
          if (!routeResponse.ok || payload?.isSuccess === false) {
            throw new Error(payload?.value || payload?.message || `HTTP ${routeResponse.status}`);
          }

          const data = payload?.Data || payload?.data;
          const routes = Array.isArray(data?.routes) ? data.routes : [];
          const route =
            routes[data?.route_index ?? 0] ||
            routes[0] ||
            {};
          const polyline =
            route?.polyline ||
            data?.polyline ||
            '';
          if (!polyline) {
            setStatus('Distance API returned no polyline', 'warn');
            return false;
          }

          const points = swpDecodePolyline(polyline);
          if (points.length < 2) {
            setStatus('Polyline decode failed', 'err');
            return false;
          }

          window.__SWP_LAST_ROUTE = {
            polyline,
            distanceKm: getPolylineDistanceKm(polyline),
            source: 'SELECTED'
          };
          if (liveComp && typeof liveComp === 'object') {
            liveComp.selectedRoutePolyline = polyline;
          }
          const distance =
            route?.distance ??
            data?.distance ??
            window.__SWP_LAST_ROUTE.distanceKm;
          const duration =
            route?.timing ??
            route?.mins ??
            data?.duration ??
            '—';
          const origin =
            data?.origin ||
            `Stockyard ${stockyardId}`;
          await swpOpenRouteOverlay(points, origin, toAddress, distance, duration);
          setStatus(`Route map ready — ${points.length} points`, 'ok');
          return true;
        } catch (error) {
          setStatus(`Distance API failed: ${error?.message || error}`, 'err');
          return false;
        } finally {
          window.__SWP_DIRECT_ROUTE_LOADING = false;
        }
      };

      window.__swpDirectRouteApi = swpDirectRouteApi;

      const swpOpenRouteSelector = async () => {
        document.getElementById('__swpRouteSelector')?.remove();
        const escapeHtml = value => String(value ?? '').replace(/[&<>"]/g, char =>
          ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[char])
        );
        const isTransit = currentSide === 'transit';
        const slipId = Number(SWAPS.targetId || editState.rowRef?.id || editState.cached?.id || 0);
        if (!slipId) {
          setStatus('Select a pass first', 'warn');
          return;
        }

        let pass = editState.cached || {};
        const selectedRow =
          listRows.find(row => String(getRowId(row)) === String(slipId)) ||
          editState.rowRef ||
          {};
        pass = Object.assign({}, selectedRow, pass);

        const storedPolyline =
          window.__SWP_LAST_ROUTE?.polyline ||
          window.__SWP_SELECTED_ROUTE_POLYLINE ||
          '';

        const decode = swpDecodePolyline;
        const storedPoints = decode(storedPolyline);
        const startAddress =
          pass.code ||
          pass.minecode ||
          pass.location ||
          pass.stockyard_name ||
          pass.stockyard_details ||
          '';
        const enteredEndAddress = isTransit
          ? $('__swpConsAddr')?.value.trim()
          : $('__swpDest')?.value.trim();
        const endAddress = enteredEndAddress ||
          (isTransit ? (pass.consignee_address || '') : (pass.location || ''));

        const panel = document.createElement('div');
        panel.id = '__swpRouteSelector';
        panel.style.cssText =
          'position:fixed;right:12px;bottom:12px;z-index:2147483647;width:440px;' +
          'max-height:90vh;overflow:auto;background:#0b1120;color:#e2e8f0;' +
          'border:1px solid #1e293b;border-radius:10px;box-shadow:0 12px 32px rgba(0,0,0,.6);' +
          'font:12px/1.4 "Segoe UI",system-ui,sans-serif;padding:10px;';
        panel.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <strong style="color:#22c55e;">Route Map · ${escapeHtml(pass.pass_code || pass.dispatch_id || '')}</strong>
            <button type="button" id="__rClose" style="border:0;background:none;color:#94a3b8;font-size:16px;cursor:pointer;">X</button>
          </div>
          <label style="color:#22c55e;">Start address</label>
          <input id="__rStartAddress" value="${escapeHtml(startAddress)}" style="width:100%;margin:4px 0 8px;background:#1e293b;color:#e2e8f0;border:1px solid #334155;border-radius:5px;padding:6px;">
          <label style="color:#f87171;">End address</label>
          <input id="__rEndAddress" value="${escapeHtml(endAddress)}" style="width:100%;margin:4px 0 8px;background:#1e293b;color:#e2e8f0;border:1px solid #334155;border-radius:5px;padding:6px;">
          <div style="display:flex;gap:6px;margin-bottom:8px;">
            <button type="button" id="__rFind" style="flex:1;padding:7px;background:#1d4ed8;border:1px solid #60a5fa;border-radius:5px;color:#fff;cursor:pointer;">Find route options</button>
            <button type="button" id="__rStored" style="padding:7px;background:#1e293b;border:1px solid #334155;border-radius:5px;color:#cbd5e1;cursor:pointer;">Stored</button>
          </div>
          <div id="__rOptions" style="display:flex;flex-direction:column;gap:5px;max-height:180px;overflow:auto;"></div>
          <div id="__rStatus" style="margin-top:8px;min-height:16px;color:#94a3b8;"></div>
          <div id="__rPreview" style="display:none;margin-top:8px;">
            <img id="__rPreviewImage" style="width:100%;border:1px solid #334155;border-radius:5px;background:#fff;">
          </div>
          <button type="button" id="__rApplyPdf" style="display:none;width:100%;margin-top:8px;padding:8px;background:#166534;border:1px solid #22c55e;border-radius:5px;color:#fff;cursor:pointer;">Use this map for PDF</button>
        `;
        document.body.appendChild(panel);

        const $ = id => panel.querySelector('#' + id);
        const status = (text, color = '#94a3b8') => {
          $('__rStatus').textContent = text;
          $('__rStatus').style.color = color;
        };
        $('__rClose').onclick = () => panel.remove();

        let activePoints = storedPoints;
        let activeDataUrl = '';
        let activeKm = null;
        let activeFrom = startAddress;
        let activeTo = endAddress;

        const geocode = async address => {
          const text = String(address || '').trim();
          if (!text) return null;
          try {
            const headers = swpGetRouteAuthHeaders();
            const directFetch = window.__origFetch || window.fetch.bind(window);
            const searchResponse = await directFetch('/0.2/api/autosearch/address', {
              method: 'POST',
              credentials: 'include',
              headers,
              body: JSON.stringify({ input: text })
            });
            const searchPayload = await searchResponse.json();
            const suggestions = Array.isArray(searchPayload)
              ? searchPayload
              : (Array.isArray(searchPayload?.Data) ? searchPayload.Data : []);
            if (suggestions.length) {
              const exact = suggestions.find(item => {
                const suggestionText =
                  item?.placePrediction?.text?.text ||
                  item?.placePrediction?.text ||
                  item?.text ||
                  '';
                return String(suggestionText).trim().toLowerCase() === text.toLowerCase();
              }) || suggestions[0];
              const lat = Number(
                exact?.placePrediction?.location?.lat ??
                exact?.location?.lat ??
                exact?.lat
              );
              const lng = Number(
                exact?.placePrediction?.location?.lng ??
                exact?.placePrediction?.location?.lon ??
                exact?.location?.lng ??
                exact?.location?.lon ??
                exact?.lng ??
                exact?.lon
              );
              if (
                Number.isFinite(lat) &&
                Number.isFinite(lng) &&
                lat >= -90 && lat <= 90 &&
                lng >= -180 && lng <= 180
              ) {
                return { lat, lng, provider: 'MIMAS' };
              }
            }
          } catch {}
          const parts = text
            .split(',')
            .map(part => part.trim())
            .filter(Boolean);
          const locality = parts.find(part =>
            /Bodinayakanur|Theni|Tamil Nadu/i.test(part)
          ) || parts[parts.length - 1] || '';
          const queries = [
            `${text}, Tamil Nadu, India`,
            `${text}, India`,
            `${parts.slice(-2).join(', ')}, India`,
            locality ? `${locality}, India` : '',
            text
          ];
          for (const query of queries) {
            try {
              const response = await fetch(
                `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=in&q=${encodeURIComponent(query)}`,
                { headers: { Accept: 'application/json' } }
              );
              const items = await response.json().catch(() => []);
              if (Array.isArray(items) && items.length) {
                return { lat: Number(items[0].lat), lng: Number(items[0].lon) };
              }
            } catch {}
          }
          return null;
        };

        const tileProject = (lat, lng, zoom) => {
          const tile = 256;
          const scale = tile * Math.pow(2, zoom);
          const sin = Math.min(Math.max(Math.sin(lat * Math.PI / 180), -0.9999), 0.9999);
          return [
            (lng + 180) / 360 * scale,
            (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * scale
          ];
        };

        const drawMap = async points => {
          if (!Array.isArray(points) || points.length < 2) return null;
          const width = 1200;
          const height = 1200;
          const tileSize = 256;
          let zoom = 18;
          for (; zoom >= 8; zoom--) {
            const projected = points.map(([lat, lng]) => tileProject(lat, lng, zoom));
            const xs = projected.map(point => point[0]);
            const ys = projected.map(point => point[1]);
            if (
              (Math.max(...xs) - Math.min(...xs)) * 1.3 <= width &&
              (Math.max(...ys) - Math.min(...ys)) * 1.3 <= height
            ) break;
          }
          const projected = points.map(([lat, lng]) => tileProject(lat, lng, zoom));
          const xs = projected.map(point => point[0]);
          const ys = projected.map(point => point[1]);
          const centerX = (Math.min(...xs) + Math.max(...xs)) / 2;
          const centerY = (Math.min(...ys) + Math.max(...ys)) / 2;
          const vx = centerX - width / 2;
          const vy = centerY - height / 2;

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#f2efe9';
          ctx.fillRect(0, 0, width, height);

          await Promise.all(
            (() => {
              const jobs = [];
              const xMin = Math.floor(vx / tileSize);
              const xMax = Math.floor((vx + width) / tileSize);
              const yMin = Math.floor(vy / tileSize);
              const yMax = Math.floor((vy + height) / tileSize);
              for (let x = xMin; x <= xMax; x++) {
                for (let y = yMin; y <= yMax; y++) {
                  jobs.push(new Promise(resolve => {
                    const image = new Image();
                    image.crossOrigin = 'anonymous';
                    image.onload = () => ctx.drawImage(
                      image,
                      Math.round(x * tileSize - vx),
                      Math.round(y * tileSize - vy),
                      tileSize,
                      tileSize
                    );
                    image.onerror = () => {};
                    image.onload ? image.addEventListener('load', resolve, { once: true }) : resolve();
                    image.onerror ? image.addEventListener('error', resolve, { once: true }) : resolve();
                    const hosts = ['mt0', 'mt1', 'mt2', 'mt3'];
                    image.src =
                      `https://${hosts[(x + y) & 3]}.google.com/vt/lyrs=m&x=${x}&y=${y}&z=${zoom}`;
                  }));
                }
              }
              return jobs;
            })()
          );

          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 12;
          ctx.beginPath();
          projected.forEach(([x, y], index) => {
            const px = x - vx;
            const py = y - vy;
            if (index) ctx.lineTo(px, py);
            else ctx.moveTo(px, py);
          });
          ctx.stroke();
          ctx.strokeStyle = '#1a73e8';
          ctx.lineWidth = 8;
          ctx.beginPath();
          projected.forEach(([x, y], index) => {
            const px = x - vx;
            const py = y - vy;
            if (index) ctx.lineTo(px, py);
            else ctx.moveTo(px, py);
          });
          ctx.stroke();

          const pin = (point, color, label) => {
            const px = point[0] - vx;
            const py = point[1] - vy;
            ctx.beginPath();
            ctx.arc(px, py, 20, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255,255,255,.95)';
            ctx.fill();
            ctx.beginPath();
            ctx.arc(px, py, 16, 0, Math.PI * 2);
            ctx.fillStyle = color;
            ctx.fill();
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 4;
            ctx.stroke();
            ctx.fillStyle = '#fff';
            ctx.font = '700 18px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(label, px, py);
          };
          pin(projected[0], '#1e8e3e', 'S');
          pin(projected[projected.length - 1], '#ea4335', 'E');

          let km = 0;
          for (let index = 1; index < points.length; index++) {
            const a = points[index - 1];
            const b = points[index];
            const radius = 6371;
            const lat1 = a[0] * Math.PI / 180;
            const lat2 = b[0] * Math.PI / 180;
            const dLat = (b[0] - a[0]) * Math.PI / 180;
            const dLng = (b[1] - a[1]) * Math.PI / 180;
            const h =
              Math.sin(dLat / 2) ** 2 +
              Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
            km += 2 * radius * Math.asin(Math.sqrt(h));
          }
          return { dataUrl: canvas.toDataURL('image/jpeg', 0.95), km };
        };

        const renderPoints = async (points, from, to) => {
          const result = await drawMap(points);
          if (!result) return;
          activePoints = points;
          activeDataUrl = result.dataUrl;
          activeKm = result.km;
          activeFrom = from;
          activeTo = to;
          $('__rPreviewImage').src = result.dataUrl;
          $('__rPreview').style.display = 'block';
          $('__rApplyPdf').style.display = 'block';
          status(`Route ready — ${formatDistanceKm(result.km.toFixed(2))} km`, '#22c55e');
        };

        const findRoutes = async () => {
          const startAddress = $('__rStartAddress').value.trim();
          const endAddress = $('__rEndAddress').value.trim();
          if (!startAddress || !endAddress) {
            status('Enter both addresses', '#fbbf24');
            return;
          }
          status('Geocoding addresses...');
          const start = await geocode(startAddress);
          const end = await geocode(endAddress);
          if (!start || !end) {
            status('Address geocoding failed', '#f87171');
            return;
          }
          const url =
            `https://router.project-osrm.org/route/v1/driving/` +
            `${start.lng},${start.lat};${end.lng},${end.lat}` +
            `?alternatives=true&overview=full&geometries=geojson`;
          const response = await fetch(url).then(res => res.json()).catch(() => null);
          const routes = Array.isArray(response?.routes) ? response.routes : [];
          if (!routes.length) {
            status('No OSRM route found', '#f87171');
            return;
          }
          $('__rOptions').innerHTML = routes.map((route, index) => {
            const km = formatDistanceKm((route.distance / 1000).toFixed(2));
            const minutes = Math.max(1, Math.round(route.duration / 60));
            return `
              <button type="button" data-route="${index}" style="text-align:left;padding:6px 8px;background:#1e293b;border:1px solid #334155;border-radius:5px;color:#e2e8f0;cursor:pointer;">
                Option ${index + 1} — ${km} km · ${minutes} min
              </button>`;
          }).join('');
          $('__rOptions').querySelectorAll('[data-route]').forEach(button => {
            button.onclick = async () => {
              const route = routes[Number(button.dataset.route)];
              const points = route.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
              await renderPoints(points, startAddress, endAddress);
            };
          });
          await renderPoints(
            routes[0].geometry.coordinates.map(([lng, lat]) => [lat, lng]),
            startAddress,
            endAddress
          );
        };

        $('__rFind').onclick = findRoutes;
        $('__rStored').onclick = async () => {
          if (!storedPoints.length) {
            status('No saved /api/slip/route data is available', '#f87171');
            return;
          }
          await renderPoints(storedPoints, startAddress, endAddress);
        };
        $('__rApplyPdf').onclick = () => {
          if (!window.pdfMake) {
            status('pdfMake not loaded', '#f87171');
            return;
          }
          window.__SWP_PDF_ROUTE_OVERRIDE = {
            dataUrl: activeDataUrl,
            fromAddress: activeFrom,
            toAddress: activeTo,
            km: activeKm,
            side: isTransit ? 'transit' : 'stone'
          };
          window.__SWP_SELECTED_PASS_CODE =
            pass.pass_code ||
            pass.dispatch_id ||
            pass.transit_no ||
            editState.rowRef?.pass_code ||
            editState.rowRef?.dispatch_id ||
            '';
          status('Applied — download the PDF to use this route map', '#22c55e');
        };

        if (storedPoints.length) {
          await renderPoints(storedPoints, startAddress, endAddress);
        } else {
          status('Ready — creating route from start/end addresses...', '#94a3b8');
          if (startAddress && endAddress) {
            setTimeout(findRoutes, 100);
          }
        }
      };
      window.__swpOpenRouteSelector = swpOpenRouteSelector;

      const swpOpenFullRouteSelector = async requestedSide => {
        const previousRouteUI = document.getElementById('__swpFullRouteUI');
        previousRouteUI?.__swpCleanup?.();
        previousRouteUI?.remove();
        const requestedRouteSide = requestedSide === 'transit' || requestedSide === 'stone'
          ? requestedSide
          : null;
        const detectedSide = requestedRouteSide
          ? null
          : (typeof autoDetectSide === 'function' ? autoDetectSide() : null);
        if (requestedRouteSide) currentSide = requestedRouteSide;
        else if (detectedSide) currentSide = detectedSide;
        const escapeHtml = value => String(value ?? '').replace(/[&<>"]/g, char =>
          ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[char])
        );
        const isTransit = currentSide === 'transit';
        const slipId = Number(SWAPS.targetId || editState.rowRef?.id || editState.cached?.id || 0);
        if (!slipId) {
          setStatus('Select a pass first', 'warn');
          return;
        }

        let pass = editState.cached || {};
        const selectedRow =
          listRows.find(row => String(getRowId(row)) === String(slipId)) ||
          editState.rowRef ||
          {};
        pass = Object.assign({}, selectedRow, pass);

        let storedPoints = [];
        let originalRouteError = '';
        let hasStoredRoute = false;
        const fetchWithRetry = async (url, init, tries = 3) => {
          let lastError = null;
          for (let attempt = 0; attempt < tries; attempt++) {
            try {
              const response = await (window.__origFetch || fetch.bind(window))(url, init);
              if (response.ok) return response;
              if (response.status >= 500 && attempt < tries - 1) {
                await new Promise(resolve => setTimeout(resolve, 300 * (attempt + 1)));
                continue;
              }
              return response;
            } catch (error) {
              lastError = error;
              if (attempt < tries - 1) {
                await new Promise(resolve => setTimeout(resolve, 300 * (attempt + 1)));
                continue;
              }
              throw error;
            }
          }
          if (lastError) throw lastError;
          return null;
        };
        const getFreshRouteHeaders = () => {
          const authData = JSON.parse(localStorage.getItem(
            'mts-https://mimas.tn.gov.in/0.2-AuthData'
          ) || 'null');
          const token = String(authData?.authToken || '').trim();
          if (!token) {
            throw new Error('Mimas auth token is missing from local storage');
          }
          return {
            'Content-Type': 'application/json',
            Authorization: /^Bearer\s/i.test(token) ? token : `Bearer ${token}`
          };
        };

        try {
          let routeRequestId = slipId;
          let routeSlipType = isTransit ? 2 : 1;
          if (isTransit) {
            const detailResponse = await fetchWithRetry('/0.2/api/edit/transitpass', {
              method: 'POST',
              credentials: 'include',
              headers: getFreshRouteHeaders(),
              body: JSON.stringify({ pass_id: slipId })
            });
            if (!detailResponse || !detailResponse.ok) {
              throw new Error(`Transit pass detail HTTP ${detailResponse?.status || 'no response'}`);
            }
            const detailPayload = await detailResponse.json();
            const passDetail = Array.isArray(detailPayload?.Data)
              ? detailPayload.Data[0]
              : (Array.isArray(detailPayload?.data) ? detailPayload.data[0] : null);
            const passRecordId = Number(passDetail?.id);
            if (!Number.isSafeInteger(passRecordId) || passRecordId <= 0) {
              throw new Error('Transit pass detail did not return a valid pass record id');
            }
            pass = Object.assign({}, pass, passDetail);
            routeRequestId = passRecordId;
            routeSlipType = 2;

            const expectedPassCode = SWAPS.targetPassCode;
            if (
              expectedPassCode &&
              passDetail?.pass_code &&
              String(passDetail.pass_code) !== String(expectedPassCode)
            ) {
              console.warn(
                '[route] pass_code mismatch — list:',
                expectedPassCode,
                'detail:',
                passDetail.pass_code
              );
            }
          }

          const routeId = Number(routeRequestId);
          if (!Number.isSafeInteger(routeId) || routeId <= 0) {
            throw new Error('Route request requires a positive numeric pass id');
          }
          const routeBody = {
            slip_type: routeSlipType,
            id: routeId
          };
          console.info('[route] POST /0.2/api/slip/route', routeBody);
          const routeResponse = await fetchWithRetry('/0.2/api/slip/route', {
            method: 'POST',
            credentials: 'include',
            headers: getFreshRouteHeaders(),
            body: JSON.stringify(routeBody)
          });
          if (!routeResponse) {
            throw new Error('No response from /api/slip/route');
          }

          if (routeResponse.status === 500) {
            const responseText = await routeResponse.text().catch(() => '');
            originalRouteError =
              `Server 500 on /api/slip/route (slip_type ${routeSlipType}, id ${routeRequestId}) — no saved route / server error`;
            console.warn('[route] 500:', responseText.slice(0, 300));
          } else if (!routeResponse.ok) {
            const responseText = await routeResponse.text();
            let responseDetail = responseText.trim();
            try {
              const errorPayload = JSON.parse(responseText);
              responseDetail =
                errorPayload?.message ||
                errorPayload?.value ||
                errorPayload?.error ||
                responseDetail;
            } catch {}
            responseDetail = String(responseDetail).replace(/\s+/g, ' ').slice(0, 200);
            throw new Error(
              `HTTP ${routeResponse.status}${responseDetail ? ` — ${responseDetail}` : ''}`
            );
          } else {
            const routePayload = await routeResponse.json();
            if (routePayload?.isSuccess === false) {
              originalRouteError =
                routePayload?.message ||
                routePayload?.value ||
                'API rejected the route request';
            } else {
              const routeData = routePayload?.Data || routePayload?.data;
              const polyline = typeof routeData?.polyline === 'string'
                ? routeData.polyline
                : '';
              if (polyline) {
                storedPoints = swpDecodePolyline(polyline);
                if (storedPoints.length >= 2) {
                  hasStoredRoute = true;
                } else {
                  originalRouteError = 'Saved route polyline could not be decoded';
                }
              } else {
                originalRouteError = 'API returned no saved route polyline';
              }
            }
          }
        } catch (error) {
          const slipType = isTransit ? 2 : 1;
          originalRouteError =
            `Could not load original /api/slip/route (slip_type ${slipType}): ` +
            `${error?.message || error}`;
          hasStoredRoute = false;
        }

        const originalStartPoint = storedPoints.length >= 2 ? storedPoints[0] : null;
        const startAddress = isTransit
          ? (
              pass.stockyard_address ||
              pass.stockyard_details ||
              pass.stockyard_name ||
              pass.location ||
              pass.code ||
              ''
            )
          : (
              pass.mine_address ||
              pass.mine_location ||
              pass.mineral_delivery_location ||
              pass.minecode ||
              pass.location ||
              ''
            );
        const enteredEnd = isTransit
          ? document.getElementById('__swpConsAddr')?.value.trim()
          : document.getElementById('__swpDest')?.value.trim();
        const storedEndAddress = String(isTransit
          ? pass.consignee_address || pass.delivery_location || ''
          : pass.location || pass.mineral_delivery_location || '');
        const endAddress = enteredEnd || storedEndAddress;

        const panel = document.createElement('div');
        panel.id = '__swpFullRouteUI';
        panel.style.cssText =
          'position:fixed;right:12px;bottom:12px;z-index:2147483647;width:min(340px,calc(100vw - 24px));height:min(460px,calc(100vh - 24px));max-height:calc(100vh - 24px);' +
          'display:flex;flex-direction:column;background:#0b1120;color:#e2e8f0;' +
          'border:1px solid #1e293b;border-radius:10px;box-shadow:0 12px 32px rgba(0,0,0,.6);' +
          'font:11px/1.35 "Segoe UI",system-ui,sans-serif;overflow-y:auto;overflow-x:hidden;scrollbar-width:thin;';
        panel.innerHTML = `
          <div id="__frDragHeader" style="position:sticky;top:0;z-index:2;display:flex;flex:0 0 auto;justify-content:space-between;align-items:center;padding:8px 10px;border-bottom:1px solid #1e293b;background:#0f172a;cursor:move;touch-action:none;">
            <strong style="font-size:12px;color:#22c55e;">Route Map · ${escapeHtml(pass.pass_code || pass.dispatch_id || '')}</strong>
            <div style="display:flex;gap:4px;">
              <button id="__frMinimize" type="button" title="Minimize" style="border:1px solid #334155;background:#1e293b;color:#cbd5e1;border-radius:4px;width:24px;height:22px;padding:0;cursor:pointer;">&#8722;</button>
              <button id="__frClose" type="button" title="Close" style="border:1px solid #334155;background:#1e293b;color:#cbd5e1;border-radius:4px;width:24px;height:22px;padding:0;cursor:pointer;">&#215;</button>
            </div>
          </div>
          <div id="__frScroll" style="flex:0 0 auto;min-height:0;overflow:visible;padding:7px 9px;display:flex;flex-direction:column;gap:4px;">
            <div style="display:flex;justify-content:flex-end;gap:6px;">
              <label>Max:
                <select id="__frMax" style="background:#1e293b;color:#fff;border:1px solid #334155;border-radius:4px;padding:2px;">
                  ${[2,3,4,5,6,7,8].map(n => `<option value="${n}" ${n === 5 ? 'selected' : ''}>${n}</option>`).join('')}
                </select>
              </label>
            </div>
            <label style="color:#22c55e;">Start (S) — original stockyard, locked</label>
            <div style="display:flex;gap:5px;align-items:center;">
              <input id="__frStart" value="${escapeHtml(startAddress || (originalStartPoint ? 'Original stockyard from saved route' : ''))}" placeholder="Original route start unavailable" readonly aria-readonly="true" style="flex:1;min-width:0;background:#172033;color:#cbd5e1;border:1px solid #334155;border-radius:5px;padding:5px 7px;font-size:11px;cursor:not-allowed;">
            </div>
            <label style="color:#f87171;">End (E) address — customizable</label>
            <div style="display:flex;gap:5px;align-items:center;">
              <input id="__frEnd" value="${escapeHtml(endAddress)}" style="flex:1;min-width:0;background:#1e293b;color:#fff;border:1px solid #334155;border-radius:5px;padding:5px 7px;font-size:11px;">
              <button id="__frGeoEnd" type="button" style="background:#1e40af;border:1px solid #3b82f6;border-radius:5px;color:#fff;padding:5px 7px;">Geo E</button>
            </div>
            <div id="__frEndSugg" style="display:none;position:fixed;z-index:2147483647;max-height:150px;overflow:auto;background:#0a0f1a;border:1px solid #334155;border-radius:5px;box-shadow:0 8px 18px rgba(0,0,0,.45);"></div>
            <details style="border:1px solid #1e293b;border-radius:5px;padding:4px 6px;">
              <summary style="cursor:pointer;color:#94a3b8;">Manual End (E) coordinates</summary>
              <div style="display:flex;gap:6px;margin-top:5px;">
                <input id="__frEndLat" placeholder="E lat" style="flex:1;min-width:0;background:#1e293b;color:#fff;border:1px solid #334155;border-radius:5px;padding:4px;font-size:10px;">
                <input id="__frEndLng" placeholder="E lng" style="flex:1;min-width:0;background:#1e293b;color:#fff;border:1px solid #334155;border-radius:5px;padding:4px;font-size:10px;">
              </div>
            </details>
            <div style="display:flex;gap:6px;">
              <button id="__frFind" type="button" style="flex:1;background:#1d4ed8;border:1px solid #60a5fa;border-radius:5px;color:#fff;padding:6px;cursor:pointer;">Find Route Options</button>
              <button id="__frStored" type="button" style="background:#1e293b;border:1px solid #334155;border-radius:5px;color:#cbd5e1;padding:6px 10px;cursor:pointer;">Stored</button>
              <button id="__frClear" type="button" style="background:#7f1d1d;border:1px solid #991b1b;border-radius:5px;color:#fecaca;padding:6px 8px;cursor:pointer;">Clear map</button>
            </div>
            <div id="__frOptions" style="display:none;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px;"></div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:3px 8px;background:#0f172a;border:1px solid #1e293b;border-radius:5px;padding:5px 7px;line-height:1.35;">
              <div>Distance: <b id="__frKm">—</b></div>
              <div>Duration: <b id="__frDuration">—</b></div>
              <div>Start: <b id="__frTimeStart">—</b></div>
              <div>End: <b id="__frTimeEnd">—</b></div>
            </div>
            <div style="display:flex;flex-direction:column;gap:4px;padding:6px 7px;background:#0f172a;border:1px solid #1e293b;border-radius:5px;">
              <label for="__swpQrInput" style="color:#94a3b8;">QR content (enter text to generate)</label>
              <div style="display:flex;gap:5px;">
                <input id="__swpQrInput" type="text" placeholder="Enter text or open the pass PDF" style="flex:1;min-width:0;background:#172033;color:#cbd5e1;border:1px solid #334155;border-radius:5px;padding:5px 7px;font-size:10px;">
                <button id="__swpQrCopy" type="button" disabled style="background:#1e293b;border:1px solid #334155;border-radius:5px;color:#cbd5e1;padding:4px 8px;cursor:pointer;">Copy</button>
              </div>
              <button id="__swpQrGenerate" type="button" style="background:#1e40af;border:1px solid #3b82f6;border-radius:5px;color:#fff;padding:5px 8px;cursor:pointer;">Generate QR preview</button>
              <canvas id="__swpQrPreview" title="QR code preview" width="160" height="160" hidden style="width:160px;height:160px;align-self:center;border:1px solid #334155;border-radius:5px;background:#fff;image-rendering:pixelated;"></canvas>
              <div id="__swpQrStatus" style="min-height:14px;color:#94a3b8;">QR not captured yet — open the pass PDF once</div>
            </div>
            <button id="__frApplyTime" type="button" style="display:none;background:#0e7490;border:1px solid #06b6d4;border-radius:5px;color:#cffafe;padding:6px;cursor:pointer;">Apply time → pass form</button>
            <div id="__frStatus" style="min-height:16px;color:#94a3b8;"></div>
          </div>
          <div style="flex:0 0 auto;padding:6px 8px;border-top:1px solid #1e293b;background:#0f172a;">
            <div id="__frPreview" style="display:none;margin-bottom:5px;">
              <img id="__frImg" style="display:block;width:100%;height:130px;object-fit:contain;border:1px solid #1e293b;border-radius:5px;background:#fff;">
            </div>
            <div style="display:flex;gap:5px;">
              <button id="__frPreviewBtn" type="button" style="flex:1;background:#1e293b;border:1px solid #334155;border-radius:5px;color:#cbd5e1;padding:6px;cursor:pointer;">Find / refresh</button>
              <button id="__frApply" type="button" style="display:none;flex:1;background:#166534;border:1px solid #22c55e;border-radius:5px;color:#fff;padding:6px;cursor:pointer;">Use map for PDF</button>
            </div>
          </div>`;
        document.body.appendChild(panel);

        const $ = id => panel.querySelector('#' + id) || document.getElementById(id);
        document.body.appendChild($('__frEndSugg'));
        const status = (text, color = '#94a3b8') => {
          $('__frStatus').textContent = text;
          $('__frStatus').style.color = color;
        };
        let activeQrPassId = String(slipId);
        let activeQrSide = currentSide;
        let qrStorageKey = `__swpAppQr_${activeQrSide}_${activeQrPassId}`;
        let qrPreviewVersion = 0;
        const extractQrMatrix = async blob => {
          if (typeof DecompressionStream !== 'function') {
            throw new Error('QR preview rendering is not supported in this browser');
          }
          const bytes = new Uint8Array(await blob.arrayBuffer());
          const pdfText = new TextDecoder('latin1').decode(bytes);
          const filterIndex = pdfText.indexOf('/Filter /FlateDecode');
          const streamMarker = filterIndex >= 0
            ? pdfText.indexOf('stream', filterIndex)
            : -1;
          if (streamMarker < 0) throw new Error('QR preview PDF stream was not found');
          let streamStart = streamMarker + 6;
          while (bytes[streamStart] === 10 || bytes[streamStart] === 13) streamStart++;
          const streamEndMarker = pdfText.indexOf('endstream', streamStart);
          if (streamEndMarker < 0) throw new Error('QR preview PDF stream is incomplete');
          let streamEnd = streamEndMarker;
          while (bytes[streamEnd - 1] === 10 || bytes[streamEnd - 1] === 13) streamEnd--;
          const commands = await new Response(
            new Blob([bytes.slice(streamStart, streamEnd)])
              .stream()
              .pipeThrough(new DecompressionStream('deflate'))
          ).text();
          const rectangles = [...commands.matchAll(
            /([-+]?[\d.]+)\s+([-+]?[\d.]+)\s+([\d.]+)\s+([\d.]+)\s+re\s+\/DeviceRGB cs\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+scn[\s\S]*?\bf\b/g
          )].map(match => ({
            x: Number(match[1]),
            y: Number(match[2]),
            width: Number(match[3]),
            height: Number(match[4]),
            red: Number(match[5]),
            green: Number(match[6]),
            blue: Number(match[7])
          }));
          const blackSquares = rectangles.filter(rectangle =>
            rectangle.red === 0 &&
            rectangle.green === 0 &&
            rectangle.blue === 0 &&
            Math.abs(rectangle.width - rectangle.height) < 0.01
          );
          const background = rectangles
            .filter(rectangle =>
              rectangle.red === 1 &&
              rectangle.green === 1 &&
              rectangle.blue === 1 &&
              Math.abs(rectangle.width - rectangle.height) < 0.01
            )
            .sort((a, b) => b.width - a.width)[0];
          if (!blackSquares.length || !background) {
            throw new Error('QR modules could not be read from the preview');
          }
          const moduleSize = Math.min(...blackSquares.map(rectangle => rectangle.width));
          const dimension = Math.round(background.width / moduleSize);
          if (!moduleSize || Math.abs(dimension * moduleSize - background.width) > 0.1) {
            throw new Error('QR preview module size is invalid');
          }
          const matrix = Array.from({ length: dimension }, () => Array(dimension).fill(false));
          blackSquares.forEach(rectangle => {
            const column = Math.round((rectangle.x - background.x) / moduleSize);
            const row = Math.round((rectangle.y - background.y) / moduleSize);
            if (row >= 0 && row < dimension && column >= 0 && column < dimension) {
              matrix[row][column] = true;
            }
          });
          return matrix;
        };
        const setQrApplyStatus = text => {
          $('__swpQrStatus').textContent = text;
        };
        window.__SWP_QR_APPLY_STATUS = setQrApplyStatus;
        const renderQrInfo = (value, source = 'captured') => {
          const qr = typeof value === 'string' ? value : '';
          $('__swpQrInput').value = qr;
          $('__swpQrCopy').disabled = !qr;
          $('__swpQrStatus').textContent = qr
            ? `${source === 'generated' ? 'QR preview generated' : 'QR captured from app'} — ${qr.slice(0, 40)}${qr.length > 40 ? '…' : ''}`
            : 'QR not captured yet — open the pass PDF once';
          const preview = $('__swpQrPreview');
          const previewVersion = ++qrPreviewVersion;
          preview.hidden = true;
          preview.getContext('2d')?.clearRect(0, 0, preview.width, preview.height);
          if (!qr) return;
          if (!window.pdfMake?.createPdf) {
            $('__swpQrStatus').textContent += ' (QR preview unavailable: PDF renderer not loaded)';
            return;
          }
          try {
            window.__SWP_RENDERING_QR_PREVIEW = true;
            const pdf = window.pdfMake.createPdf({
              pageSize: { width: 170, height: 170 },
              pageMargins: [5, 5, 5, 5],
              content: [{ qr, fit: 160, alignment: 'center' }]
            });
            pdf.getBlob(async blob => {
              try {
                const matrix = await extractQrMatrix(blob);
                if (!panel.isConnected || previewVersion !== qrPreviewVersion) return;
                const context = preview.getContext('2d');
                if (!context) throw new Error('QR preview canvas is unavailable');
                const quietZone = 4;
                const cellSize = preview.width / (matrix.length + quietZone * 2);
                context.fillStyle = '#fff';
                context.fillRect(0, 0, preview.width, preview.height);
                context.fillStyle = '#000';
                matrix.forEach((row, rowIndex) => {
                  row.forEach((isBlack, columnIndex) => {
                    if (!isBlack) return;
                    const left = Math.round((columnIndex + quietZone) * cellSize);
                    const top = Math.round((rowIndex + quietZone) * cellSize);
                    const right = Math.round((columnIndex + quietZone + 1) * cellSize);
                    const bottom = Math.round((rowIndex + quietZone + 1) * cellSize);
                    context.fillRect(left, top, right - left, bottom - top);
                  });
                });
                preview.hidden = false;
              } catch (error) {
                console.warn('[swap] Could not draw QR preview:', error);
                if (previewVersion === qrPreviewVersion) {
                  $('__swpQrStatus').textContent = 'QR captured, but its preview could not be rendered';
                }
              }
            });
          } catch (error) {
            console.warn('[swap] Could not render captured QR preview:', error);
            if (previewVersion === qrPreviewVersion) {
              $('__swpQrStatus').textContent = 'QR captured, but its preview could not be rendered';
            }
          } finally {
            window.__SWP_RENDERING_QR_PREVIEW = false;
          }
        };
        let savedQr = '';
        const readSavedQr = (includeLegacy = true) => {
          try {
            return sessionStorage.getItem(qrStorageKey) ||
              (includeLegacy ? sessionStorage.getItem(`__swpAppQr_${activeQrPassId}`) : '') ||
              '';
          } catch (error) {
            console.warn('[swap] Could not restore captured QR from session storage:', error);
            return '';
          }
        };
        savedQr = readSavedQr();
        renderQrInfo(savedQr);
        const refreshQrInfo = (value, passId = activeQrPassId, side = activeQrSide) => {
          if (
            String(SWAPS.targetId ?? slipId) !== String(passId) ||
            String(SWAPS.targetId ?? slipId) !== activeQrPassId ||
            side !== activeQrSide
          ) return;
          const queuedQr = window.__SWP_NEXT_PDF_QR;
          const lastReplacement = window.__SWP_LAST_PASS_QR_REPLACEMENT;
          if (
            queuedQr?.passId === activeQrPassId &&
            queuedQr?.side === activeQrSide &&
            queuedQr.content &&
            value !== queuedQr.content
          ) return;
          if (
            lastReplacement?.passId === activeQrPassId &&
            lastReplacement?.side === activeQrSide &&
            lastReplacement.content &&
            value !== lastReplacement.content
          ) {
            value = lastReplacement.content;
          }
          savedQr = readSavedQr();
          renderQrInfo(typeof value === 'string' && value ? value : savedQr);
        };
        window.__SWP_REFRESH_QR_INFO = refreshQrInfo;
        const refreshSelectedPassQr = (passId, side) => {
          const nextPassId = String(passId ?? '');
          const nextSide = side === 'transit' ? 'transit' : 'stone';
          if (nextPassId !== activeQrPassId || nextSide !== activeQrSide) {
            const queuedQr = window.__SWP_NEXT_PDF_QR;
            if (queuedQr?.passId === activeQrPassId && queuedQr?.side === activeQrSide) {
              window.__SWP_NEXT_PDF_QR = null;
            }
            activeQrPassId = nextPassId;
            activeQrSide = nextSide;
            qrStorageKey = `__swpAppQr_${activeQrSide}_${activeQrPassId}`;
            savedQr = readSavedQr(false);
            renderQrInfo(savedQr);
            if (!savedQr) {
              setQrApplyStatus('No QR captured for this pass on this side yet — generate its pass PDF once');
            }
          }
        };
        window.__SWP_REFRESH_SELECTED_PASS_QR = refreshSelectedPassQr;
        const showPassLinkQr = (url, passId, side) => {
          if (
            String(passId) !== activeQrPassId ||
            side !== activeQrSide ||
            String(SWAPS.targetId ?? '') !== activeQrPassId
          ) return;
          renderQrInfo(url, 'generated');
          setQrApplyStatus('Pass-details link QR is ready for this pass-side PDF download');
        };
        window.__SWP_SET_PASS_LINK_QR = showPassLinkQr;
        $('__swpQrCopy').onclick = async () => {
          const qr = $('__swpQrInput').value;
          if (!qr) return;
          try {
            await copyText(qr);
            $('__swpQrStatus').textContent = 'QR content copied';
          } catch (error) {
            console.warn('[swap] Could not copy captured QR content:', error);
            $('__swpQrStatus').textContent = 'Could not copy QR content';
          }
        };
        $('__swpQrGenerate').onclick = () => {
          const qr = $('__swpQrInput').value;
          if (!qr) {
            $('__swpQrStatus').textContent = 'Enter QR content before generating';
            $('__swpQrInput').focus();
            return;
          }
          renderQrInfo(qr, 'generated');
        };
        $('__frClose').onclick = () => {
          panel.__swpCleanup();
          panel.remove();
        };
        let routeMenuMinimized = false;
        $('__frMinimize').onclick = () => {
          routeMenuMinimized = !routeMenuMinimized;
          const scroll = $('__frScroll');
          const footer = panel.querySelector(':scope > div:last-child');
          if (routeMenuMinimized) {
            scroll.style.display = 'none';
            footer.style.display = 'none';
            panel.style.height = '39px';
            panel.style.width = 'min(340px,calc(100vw - 24px))';
            $('__frMinimize').innerHTML = '&#43;';
            $('__frMinimize').title = 'Restore';
            hideAddressSuggestions();
          } else {
            scroll.style.display = 'flex';
            footer.style.display = 'block';
            panel.style.height = 'min(460px,calc(100vh - 24px))';
            panel.style.width = 'min(340px,calc(100vw - 24px))';
            $('__frMinimize').innerHTML = '&#8722;';
            $('__frMinimize').title = 'Minimize';
          }
        };

        const dragHeader = $('__frDragHeader');
        let dragPointer = null;
        let dragOffsetX = 0;
        let dragOffsetY = 0;
        dragHeader.addEventListener('pointerdown', event => {
          if (event.target?.closest('button')) return;
          dragPointer = event.pointerId;
          const rect = panel.getBoundingClientRect();
          dragOffsetX = event.clientX - rect.left;
          dragOffsetY = event.clientY - rect.top;
          panel.style.right = 'auto';
          panel.style.bottom = 'auto';
          panel.style.left = `${rect.left}px`;
          panel.style.top = `${rect.top}px`;
          dragHeader.setPointerCapture?.(event.pointerId);
          event.preventDefault();
        });
        dragHeader.addEventListener('pointermove', event => {
          if (dragPointer !== event.pointerId) return;
          const left = Math.max(
            12,
            Math.min(window.innerWidth - panel.offsetWidth - 12, event.clientX - dragOffsetX)
          );
          const top = Math.max(
            12,
            Math.min(window.innerHeight - panel.offsetHeight - 12, event.clientY - dragOffsetY)
          );
          panel.style.left = `${left}px`;
          panel.style.top = `${top}px`;
        });
        dragHeader.addEventListener('pointerup', event => {
          if (dragPointer === event.pointerId) dragPointer = null;
          dragHeader.releasePointerCapture?.(event.pointerId);
        });

        if (
          storedPoints.length >= 2 &&
          endAddress.trim().toLowerCase() === storedEndAddress.trim().toLowerCase()
        ) {
          $('__frEndLat').value = storedPoints[storedPoints.length - 1][0];
          $('__frEndLng').value = storedPoints[storedPoints.length - 1][1];
        }
        $('__frEnd').addEventListener('input', () => {
          $('__frEndLat').value = '';
          $('__frEndLng').value = '';
        });
        $('__frEnd').addEventListener('keydown', event => {
          if (event.key !== 'Enter') return;
          event.preventDefault();
          setGeocodedEnd();
        });

        const pad2 = value => String(value).padStart(2, '0');
        const fmtStore = date =>
          `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())} ` +
          `${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(date.getSeconds())}`;
        const fmtMinutes = minutes => {
          const total = Math.max(0, Math.round(minutes));
          const hours = Math.floor(total / 60);
          const mins = total % 60;
          if (hours && mins) return `${hours} hrs ${mins} mins`;
          if (hours) return `${hours} hrs`;
          return `${mins} mins`;
        };
        let activePoints = storedPoints;
        let activeDataUrl = '';
        let activeKm = null;
        let activeFrom = startAddress;
        let activeTo = endAddress;
        let activeTime = null;
        let routeSearchVersion = 0;
        let mapRenderVersion = 0;
        const invalidateSelectedRoute = () => {
          routeSearchVersion++;
          mapRenderVersion++;
          activePoints = [];
          activeDataUrl = '';
          activeKm = null;
          activeTime = null;
          window.__SWP_PDF_ROUTE_OVERRIDE = null;
          $('__frOptions').replaceChildren();
          $('__frOptions').style.display = 'none';
          $('__frPreview').style.display = 'none';
          $('__frApply').style.display = 'none';
          $('__frApplyTime').style.display = 'none';
          $('__frKm').textContent = '—';
          $('__frDuration').textContent = '—';
          $('__frTimeStart').textContent = '—';
          $('__frTimeEnd').textContent = '—';
          status('Address or coordinates changed — find routes again', '#fbbf24');
        };
        $('__frEnd').addEventListener('input', invalidateSelectedRoute);

        const geocode = async address => {
          const text = String(address || '').trim();
          if (!text) return null;
          try {
            const response = await fetch('/0.2/api/autosearch/address', {
              method: 'POST',
              headers: swpGetRouteAuthHeaders(),
              credentials: 'include',
              body: JSON.stringify({ input: text })
            });
            const payload = await response.json().catch(() => []);
            const items = Array.isArray(payload)
              ? payload
              : (Array.isArray(payload?.Data) ? payload.Data : []);
            const exact = items.find(item => {
              const suggestion =
                item?.placePrediction?.text?.text ||
                item?.placePrediction?.text ||
                item?.text ||
                '';
              return String(suggestion).trim().toLowerCase() === text.toLowerCase();
            }) || items[0];
            if (exact) {
              const lat = Number(
                exact?.placePrediction?.location?.lat ??
                exact?.location?.lat ??
                exact?.lat
              );
              const lng = Number(
                exact?.placePrediction?.location?.lng ??
                exact?.placePrediction?.location?.lon ??
                exact?.location?.lng ??
                exact?.location?.lon ??
                exact?.lng ??
                exact?.lon
              );
              if (
                Number.isFinite(lat) &&
                Number.isFinite(lng) &&
                lat >= -90 && lat <= 90 &&
                lng >= -180 && lng <= 180
              ) {
                return { lat, lng, provider: 'MIMAS address search' };
              }
            }
          } catch {}
          const queries = [
            text,
            `${text}, Tamil Nadu, India`,
            `${text}, Bodinayakanur, Tamil Nadu, India`,
            `${text}, India`,
            text.replace(/,.*$/, '').trim()
          ];
          const uniqueQueries = [...new Set(queries.filter(Boolean))];
          for (const query of uniqueQueries) {
            try {
              const response = await fetch(
                `https://nominatim.openstreetmap.org/search?format=json&limit=3&countrycodes=in&q=${encodeURIComponent(query)}`,
                { headers: { Accept: 'application/json' } }
              );
              const items = await response.json().catch(() => []);
              if (!Array.isArray(items) || !items.length) continue;
              const exact = items.find(item =>
                /bodinayakanur|theni/i.test(String(item.display_name || ''))
              ) || items[0];
              const lat = Number(exact.lat);
              const lng = Number(exact.lon);
              if (Number.isFinite(lat) && Number.isFinite(lng)) {
                return { lat, lng, provider: 'Nominatim' };
              }
            } catch {}
          }
          return null;
        };

        const setGeocodedEnd = async () => {
          const address = $('__frEnd').value.trim();
          if (!address) return;
          invalidateSelectedRoute();
          status('Geocoding End...');
          const point = await geocode(address);
          if ($('__frEnd').value.trim() !== address) return;
          if (!point) {
            if (
              storedPoints.length >= 2 &&
              address.toLowerCase() === String(storedEndAddress).trim().toLowerCase()
            ) {
              $('__frEndLat').value = storedPoints[storedPoints.length - 1][0];
              $('__frEndLng').value = storedPoints[storedPoints.length - 1][1];
              status('Geo E used stored route end coordinates', '#fbbf24');
              setTimeout(findRoutes, 150);
              return;
            }
            const existingLat = parseFloat($('__frEndLat').value);
            const existingLng = parseFloat($('__frEndLng').value);
            if (Number.isFinite(existingLat) && Number.isFinite(existingLng)) {
              status('End kept existing manual coordinates', '#fbbf24');
              setTimeout(findRoutes, 150);
            } else {
              status('End address not found — enter coordinates manually', '#f87171');
            }
            return;
          }
          $('__frEndLat').value = point.lat;
          $('__frEndLng').value = point.lng;
          status(`End: ${point.lat}, ${point.lng} · ${point.provider || 'coordinates'}`, '#22c55e');
          setTimeout(findRoutes, 150);
        };
        $('__frGeoEnd').onclick = setGeocodedEnd;
        ['__frEndLat', '__frEndLng'].forEach(id => {
          $(id).addEventListener('change', () => {
            invalidateSelectedRoute();
            const endLat = parseFloat($('__frEndLat').value);
            const endLng = parseFloat($('__frEndLng').value);
            if (Number.isFinite(endLat) && Number.isFinite(endLng)) {
              status('Custom End coordinates ready — click Find Route Options', '#22c55e');
            }
          });
        });

        let endSuggestionRequest = 0;
        const hideAddressSuggestions = () => {
          $('__frEndSugg').style.display = 'none';
        };
        const positionAddressSuggestions = box => {
          const input = $('__frEnd');
          const rect = input.getBoundingClientRect();
          const maxHeight = 150;
          const width = Math.min(
            window.innerWidth - 16,
            Math.max(220, Math.round(rect.width))
          );
          const left = Math.max(8, Math.min(window.innerWidth - width - 8, rect.left));
          let top = rect.bottom + 3;
          if (top + maxHeight > window.innerHeight - 8) {
            top = Math.max(8, rect.top - maxHeight - 3);
          }
          box.style.left = `${left}px`;
          box.style.top = `${top}px`;
          box.style.width = `${width}px`;
        };
        const searchAddressSuggestions = async query => {
          const box = $('__frEndSugg');
          const text = String(query || '').trim();
          if (text.length < 3) {
            box.style.display = 'none';
            box.innerHTML = '';
            return;
          }
          const requestId = ++endSuggestionRequest;
          try {
            const headers = swpGetRouteAuthHeaders();
            const directFetch = window.__origFetch || window.fetch.bind(window);
            const response = await directFetch('/0.2/api/autosearch/address', {
              method: 'POST',
              headers,
              credentials: 'include',
              body: JSON.stringify({ input: text })
            });
            if (!panel.isConnected) return;
            if (!response.ok) {
              box.style.display = 'none';
              box.innerHTML = '';
              if (requestId === endSuggestionRequest && $('__frEnd').value.trim() === text) {
                status(`Address search failed (HTTP ${response.status})`, '#fbbf24');
              }
              return;
            }
            const payload = await response.json();
            if (!panel.isConnected) return;
            const items = Array.isArray(payload)
              ? payload
              : (Array.isArray(payload?.Data) ? payload.Data : []);
            if (requestId !== endSuggestionRequest || $('__frEnd').value.trim() !== text) {
              return;
            }
            const suggestions = items.map(item => ({
              item,
              text: String(
                item?.placePrediction?.text?.text ||
                item?.placePrediction?.text ||
                item?.text ||
                ''
              ).trim()
            })).filter(item => item.text);
            if (!suggestions.length) {
              box.style.display = 'none';
              box.innerHTML = '';
              status('No address matches found', '#fbbf24');
              return;
            }
            box.innerHTML = suggestions.slice(0, 8).map((suggestion, index) => {
              return `<div data-suggestion-index="${index}" style="padding:7px 8px;border-bottom:1px solid #1e293b;cursor:pointer;font-size:10px;line-height:1.35;color:#f8fafc;">${escapeHtml(suggestion.text)}</div>`;
            }).join('');
            positionAddressSuggestions(box);
            box.style.display = 'block';
            box.querySelectorAll('[data-suggestion-index]').forEach(element => {
              element.addEventListener('mouseenter', () => {
                element.style.background = '#1e293b';
              });
              element.addEventListener('mouseleave', () => {
                element.style.background = 'transparent';
              });
              element.onclick = async () => {
                const selected = suggestions[Number(element.dataset.suggestionIndex)];
                if (!selected) return;
                $('__frEnd').value = selected.text;
                box.style.display = 'none';
                invalidateSelectedRoute();
                cacheAddressPredictions({ Data: items });
                await setGeocodedEnd();
              };
            });
          } catch (error) {
            box.style.display = 'none';
            if (!panel.isConnected) return;
            if (requestId === endSuggestionRequest && $('__frEnd').value.trim() === text) {
              status(`Address search unavailable: ${error?.message || error}`, '#fbbf24');
            }
          }
        };

        let endSuggestionTimer = null;
        $('__frEnd').addEventListener('input', () => {
          $('__frEndSugg').style.display = 'none';
          clearTimeout(endSuggestionTimer);
          endSuggestionTimer = setTimeout(
            () => searchAddressSuggestions($('__frEnd').value),
            350
          );
        });
        $('__frEnd').addEventListener('blur', () => {
          setTimeout(() => {
            if (document.activeElement !== $('__frEnd')) hideAddressSuggestions();
          }, 150);
        });
        $('__frEnd').addEventListener('keydown', event => {
          if (event.key === 'Escape') {
            event.preventDefault();
            hideAddressSuggestions();
          }
        });
        const closeAddressSuggestionsOnOutsideClick = event => {
          const target = event.target;
          if (
            !panel.contains(target) &&
            !$('__frEndSugg').contains(target)
          ) {
            hideAddressSuggestions();
          } else if (
            panel.contains(target) &&
            !target?.closest?.('#__frEnd')
          ) {
            hideAddressSuggestions();
          }
        };
        document.addEventListener('pointerdown', closeAddressSuggestionsOnOutsideClick);
        const updateRouteMenuOnResize = () => {
          if (panel.style.left) {
            const rect = panel.getBoundingClientRect();
            panel.style.left = `${Math.max(
              12,
              Math.min(window.innerWidth - panel.offsetWidth - 12, rect.left)
            )}px`;
            panel.style.top = `${Math.max(
              12,
              Math.min(window.innerHeight - panel.offsetHeight - 12, rect.top)
            )}px`;
          }
          if ($('__frEndSugg').style.display === 'block') {
            positionAddressSuggestions($('__frEndSugg'));
          }
        };
        window.addEventListener('resize', updateRouteMenuOnResize);
        panel.__swpCleanup = () => {
          routeSearchVersion++;
          mapRenderVersion++;
          endSuggestionRequest++;
          clearTimeout(endSuggestionTimer);
          hideAddressSuggestions();
          document.removeEventListener('pointerdown', closeAddressSuggestionsOnOutsideClick);
          window.removeEventListener('resize', updateRouteMenuOnResize);
          if (window.__SWP_REFRESH_QR_INFO === refreshQrInfo) {
            window.__SWP_REFRESH_QR_INFO = null;
          }
          if (window.__SWP_QR_APPLY_STATUS === setQrApplyStatus) {
            window.__SWP_QR_APPLY_STATUS = null;
          }
          if (window.__SWP_REFRESH_SELECTED_PASS_QR === refreshSelectedPassQr) {
            window.__SWP_REFRESH_SELECTED_PASS_QR = null;
          }
          if (window.__SWP_SET_PASS_LINK_QR === showPassLinkQr) {
            window.__SWP_SET_PASS_LINK_QR = null;
          }
          $('__frEndSugg').remove();
        };
        panel.addEventListener('scroll', () => {
          if ($('__frEndSugg').style.display === 'block') {
            positionAddressSuggestions($('__frEndSugg'));
          }
        });

        const haversineKm = (a, b) => {
          if (a[0] === b[0] && a[1] === b[1]) return 0;
          const radlat1 = Math.PI * a[0] / 180;
          const radlat2 = Math.PI * b[0] / 180;
          const theta = a[1] - b[1];
          const radtheta = Math.PI * theta / 180;
          let dist =
            Math.sin(radlat1) * Math.sin(radlat2) +
            Math.cos(radlat1) * Math.cos(radlat2) * Math.cos(radtheta);
          dist = dist > 1 ? 1 : dist;
          dist = Math.acos(dist);
          dist = dist * 180 / Math.PI;
          dist = dist * 60 * 1.1515;
          dist = dist * 1.609344;
          return dist;
        };
        const calcKm = points => {
          const coordinates = (Array.isArray(points) ? points : [])
            .filter(point =>
              Array.isArray(point) &&
              Number.isFinite(point[0]) &&
              Number.isFinite(point[1])
            )
            .map(point => ({ lat: point[0], lon: point[1] }));
          if (coordinates.length < 2) return 0;

          let totalDistance = 0;
          for (let index = 0; index < coordinates.length - 1; index++) {
            totalDistance += haversineKm(
              [coordinates[index].lat, coordinates[index].lon],
              [coordinates[index + 1].lat, coordinates[index + 1].lon]
            );
          }
          return Number(totalDistance.toFixed(2));
        };
        const projectWorld = (lat, lng, zoom) => {
          const scale = 256 * Math.pow(2, zoom);
          const sin = Math.min(Math.max(Math.sin(lat * Math.PI / 180), -0.9999), 0.9999);
          return [
            (lng + 180) / 360 * scale,
            (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * scale
          ];
        };

        const drawMap = async points => {
          if (!Array.isArray(points) || points.length < 2) return null;
          points = points.filter(point =>
            Array.isArray(point) &&
            Number.isFinite(point[0]) &&
            Number.isFinite(point[1]) &&
            point[0] >= -90 && point[0] <= 90 &&
            point[1] >= -180 && point[1] <= 180
          );
          if (points.length < 2) return null;
          const width = 1200;
          const height = 1200;
          const getExtents = projected => {
            let minX = Infinity;
            let maxX = -Infinity;
            let minY = Infinity;
            let maxY = -Infinity;
            projected.forEach(([x, y]) => {
              minX = Math.min(minX, x);
              maxX = Math.max(maxX, x);
              minY = Math.min(minY, y);
              maxY = Math.max(maxY, y);
            });
            return { minX, maxX, minY, maxY };
          };
          let zoom = 18;
          for (; zoom >= 2; zoom--) {
            const projected = points.map(([lat, lng]) => projectWorld(lat, lng, zoom));
            const { minX, maxX, minY, maxY } = getExtents(projected);
            if (
              (maxX - minX) * 1.3 <= width &&
              (maxY - minY) * 1.3 <= height
            ) break;
          }
          const projected = points.map(([lat, lng]) => projectWorld(lat, lng, zoom));
          const { minX, maxX, minY, maxY } = getExtents(projected);
          const vx = (minX + maxX) / 2 - width / 2;
          const vy = (minY + maxY) / 2 - height / 2;
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#f2efe9';
          ctx.fillRect(0, 0, width, height);

          const jobs = [];
          for (let x = Math.floor(vx / 256); x <= Math.floor((vx + width) / 256); x++) {
            for (let y = Math.floor(vy / 256); y <= Math.floor((vy + height) / 256); y++) {
              jobs.push(new Promise(resolve => {
                const image = new Image();
                image.crossOrigin = 'anonymous';
                let settled = false;
                const finishTile = () => {
                  if (settled) return;
                  settled = true;
                  clearTimeout(tileTimeout);
                  resolve();
                };
                const tileTimeout = setTimeout(finishTile, 2000);
                image.onload = () => {
                  if (settled) return;
                  ctx.drawImage(image, x * 256 - vx, y * 256 - vy, 256, 256);
                  finishTile();
                };
                image.onerror = finishTile;
                const hosts = ['mt0', 'mt1', 'mt2', 'mt3'];
                image.src = `https://${hosts[(x + y) & 3]}.google.com/vt/lyrs=m&x=${x}&y=${y}&z=${zoom}`;
              }));
            }
          }
          await Promise.all(jobs);

          ctx.lineJoin = 'round';
          ctx.lineCap = 'round';
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 12;
          ctx.beginPath();
          projected.forEach(([x, y], index) => {
            const px = x - vx;
            const py = y - vy;
            if (index) ctx.lineTo(px, py);
            else ctx.moveTo(px, py);
          });
          ctx.stroke();
          ctx.strokeStyle = '#1a73e8';
          ctx.lineWidth = 8;
          ctx.beginPath();
          projected.forEach(([x, y], index) => {
            const px = x - vx;
            const py = y - vy;
            if (index) ctx.lineTo(px, py);
            else ctx.moveTo(px, py);
          });
          ctx.stroke();

          const pin = (point, color, label) => {
            const px = point[0] - vx;
            const py = point[1] - vy;
            ctx.beginPath();
            ctx.arc(px, py, 16, 0, Math.PI * 2);
            ctx.fillStyle = color;
            ctx.fill();
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 4;
            ctx.stroke();
            ctx.fillStyle = '#fff';
            ctx.font = '700 18px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(label, px, py);
          };
          pin(projected[0], '#1e8e3e', 'S');
          pin(projected[projected.length - 1], '#ea4335', 'E');
          return { dataUrl: canvas.toDataURL('image/jpeg', 0.95), km: calcKm(points) };
        };

        const updateTime = (km, seconds) => {
          const minutes = Number.isFinite(seconds) && seconds > 0
            ? Math.max(1, Math.round(seconds / 60))
            : Math.max(1, Math.round((km / 30) * 60));
          const selectedOffset = getSelectedStartOffsetMinutes();
          const start = new Date(Date.now() + (selectedOffset == null ? -60000 : selectedOffset * 60000));
          const end = new Date(start.getTime() + minutes * 60000);
          editState.lastComputedMinutes = minutes;
          editState.routeDurationMinutes = minutes;
          editState.routeDurationSource = 'route';
          activeTime = {
            km,
            minutes,
            hoursText: fmtMinutes(minutes),
            start: fmtStore(start),
            end: fmtStore(end)
          };
          const formattedKm = formatDistanceKm(km.toFixed(2));
          $('__frKm').textContent = `${formattedKm} km`;
          $('__frDuration').textContent = fmtMinutes(minutes);
          $('__frTimeStart').textContent = activeTime.start;
          $('__frTimeEnd').textContent = activeTime.end;
          $('__frApplyTime').style.display = 'block';
          const swapDist = document.getElementById('__swpDist');
          const swapHrs = document.getElementById('__swpHrs');
          const swapStart = document.getElementById('__swpStart');
          const swapEnd = document.getElementById('__swpEnd');
          if (swapDist) swapDist.value = formattedKm;
          if (swapHrs) swapHrs.value = fmtMinutes(minutes);
          if (swapStart) swapStart.value = activeTime.start;
          if (swapEnd) swapEnd.value = activeTime.end;
        };

        const applyTimeToForm = () => {
          if (!activeTime) {
            status('Select a route before applying time and distance', '#fbbf24');
            return;
          }
          const liveAddress = isTransit
            ? document.querySelector('input[formcontrolname="consignee_address"]')
            : document.querySelector('input[formcontrolname="location"]');
          const comp = liveAddress ? window.ng?.getOwningComponent?.(liveAddress) : null;
          const form = comp?.applytransitslipform || comp?.dispatchForm || comp?.form;
          if (!form?.get) {
            status('Pass form is unavailable — time and distance were not applied', '#f87171');
            return;
          }
          const startValue = $('__swpStart').value.trim() || activeTime.start;
          const endValue = $('__swpEnd').value.trim() || activeTime.end;
          const travelHoursValue = $('__swpHrs').value.trim() || activeTime.hoursText;
          let updatedControls = 0;
          [
            ['travel_distance', formatDistanceKm(activeTime.km.toFixed(2))],
            ['travel_hours', travelHoursValue],
            ['start_datetime', startValue],
            ['end_datetime', endValue],
            ['start_date', startValue.slice(0, 10)],
            ['end_date', endValue.slice(0, 10)]
          ].forEach(([name, value]) => {
            const control = form.get(name);
            if (!control) return;
            control.setValue(value, { emitEvent: true });
            control.markAsDirty?.();
            control.updateValueAndValidity?.({ emitEvent: true });
            updatedControls++;
          });

          const addressControl = isTransit
            ? (form.get('consignee_address') || form.get('delivery_location'))
            : (form.get('location') || form.get('destination'));
          if (addressControl) {
            const addressPrediction = ADDRESS_PREDICTIONS
              ? Object.values(ADDRESS_PREDICTIONS).find(item =>
                  item.text === activeTo
                )
              : null;
            const addressValue = addressPrediction
              ? {
                  placeId: addressPrediction.placeId,
                  placePrediction: {
                    placeId: addressPrediction.placeId,
                    text: { text: activeTo }
                  },
                  text: { text: activeTo }
                }
              : activeTo;
            addressControl.setValue(addressValue, { emitEvent: true });
            addressControl.markAsDirty?.();
            addressControl.updateValueAndValidity?.({ emitEvent: true });
          }
          if (!updatedControls && !addressControl) {
            status('No matching pass form fields were found', '#f87171');
            return;
          }
          status('Time and distance applied to pass form', '#22c55e');
          const swapDist = document.getElementById('__swpDist');
          const swapHrs = document.getElementById('__swpHrs');
          const swapStart = document.getElementById('__swpStart');
          const swapEnd = document.getElementById('__swpEnd');
          if (swapDist) swapDist.dispatchEvent(new Event('change', { bubbles: true }));
          if (swapHrs) swapHrs.dispatchEvent(new Event('input', { bubbles: true }));
          if (swapStart) swapStart.dispatchEvent(new Event('input', { bubbles: true }));
          if (swapEnd) swapEnd.dispatchEvent(new Event('input', { bubbles: true }));
        };
        $('__frApplyTime').onclick = applyTimeToForm;

        let lastRoutingError = '';
        const fetchOsrm = async (coordinates, alternatives) => {
          const points = coordinates.map(([lat, lng]) => `${lng},${lat}`).join(';');
          const url =
            `https://router.project-osrm.org/route/v1/driving/${points}` +
            `?alternatives=${alternatives ? 'true' : 'false'}&overview=full&geometries=geojson`;
          const endpoints = [
            url,
            `https://routing.openstreetmap.de/routed-car/route/v1/driving/${points}` +
              `?alternatives=${alternatives ? 'true' : 'false'}&overview=full&geometries=geojson`
          ];
          lastRoutingError = '';
          for (const endpoint of endpoints) {
            try {
              const response = await fetch(endpoint);
              if (!response.ok) {
                lastRoutingError = `Routing service returned HTTP ${response.status}`;
                continue;
              }
              const payload = await response.json();
              if (Array.isArray(payload?.routes) && payload.routes.length) {
                return payload.routes;
              }
              lastRoutingError = payload?.message || payload?.code || 'No road route returned';
            } catch (error) {
              lastRoutingError = error?.message || String(error);
            }
          }
          return [];
        };

        const isValidCoordinatePair = (lat, lng) =>
          Number.isFinite(lat) &&
          Number.isFinite(lng) &&
          lat >= -90 && lat <= 90 &&
          lng >= -180 && lng <= 180;

        const readPair = async () => {
          const endAddressValue = $('__frEnd').value.trim();
          if (
            !originalStartPoint ||
            !isValidCoordinatePair(originalStartPoint[0], originalStartPoint[1])
          ) {
            status(originalRouteError || 'Original /api/slip/route start point unavailable', '#f87171');
            return null;
          }
          const start = { lat: originalStartPoint[0], lng: originalStartPoint[1] };
          let end = null;
          let usedStoredEnd = false;

          const endLat = parseFloat($('__frEndLat').value);
          const endLng = parseFloat($('__frEndLng').value);

          if (isValidCoordinatePair(endLat, endLng)) {
            end = { lat: endLat, lng: endLng };
          } else {
            end = await geocode(endAddressValue);
            if ($('__frEnd').value.trim() !== endAddressValue) return null;
            if (end) {
              $('__frEndLat').value = end.lat;
              $('__frEndLng').value = end.lng;
            }
          }
          if (
            !end &&
            storedPoints.length >= 2 &&
            endAddressValue.toLowerCase() === storedEndAddress.trim().toLowerCase()
          ) {
            end = {
              lat: storedPoints[storedPoints.length - 1][0],
              lng: storedPoints[storedPoints.length - 1][1]
            };
            $('__frEndLat').value = end.lat;
            $('__frEndLng').value = end.lng;
            usedStoredEnd = true;
          }
          if (!end) {
            status('Provide a valid End address or coordinates', '#fbbf24');
            return null;
          }
          if (usedStoredEnd) {
            status('Original End coordinates reused from the saved route', '#fbbf24');
          }
          return {
            start: [start.lat, start.lng],
            end: [end.lat, end.lng],
            from: startAddress,
            to: $('__frEnd').value.trim()
          };
        };

        let options = [];
        const renderPoints = async (points, from, to, seconds, routeKm = null) => {
          const renderVersion = ++mapRenderVersion;
          let result;
          try {
            result = await drawMap(points);
          } catch (error) {
            if (renderVersion !== mapRenderVersion) return;
            status(`Route map render failed: ${error?.message || error}`, '#f87171');
            return;
          }
          if (renderVersion !== mapRenderVersion) return;
          if (!result) {
            status('Route map needs at least two valid points', '#f87171');
            return;
          }
          const distanceKm = Number.isFinite(routeKm) && routeKm > 0
            ? routeKm
            : result.km;
          activePoints = points;
          activeDataUrl = result.dataUrl;
          activeKm = distanceKm;
          activeFrom = from;
          activeTo = to;
          updateTime(distanceKm, seconds);
          if (isTransit) {
            const swapAddress = document.getElementById('__swpConsAddr');
            if (swapAddress) swapAddress.value = to;
          } else {
            const swapAddress = document.getElementById('__swpDest');
            if (swapAddress) swapAddress.value = to;
          }
          $('__frImg').src = result.dataUrl;
          $('__frPreview').style.display = 'block';
          $('__frApply').style.display = 'block';
          status(`Route ready — ${formatDistanceKm(distanceKm.toFixed(2))} km`, '#22c55e');
        };

        const findRoutes = async () => {
          invalidateSelectedRoute();
          const searchVersion = routeSearchVersion;
          status('Checking original stockyard and End...');
          const pair = await readPair();
          if (searchVersion !== routeSearchVersion) return;
          if (!pair) return;
          if (
            pair.start[0] === pair.end[0] &&
            pair.start[1] === pair.end[1]
          ) {
            status('Start and end resolve to the same coordinates', '#f87171');
            return;
          }
          status('Finding route options...');
          const cap = Math.max(1, Math.min(8, Number($('__frMax').value) || 5));
          options = [];
          const seen = new Set();
          const base = await fetchOsrm([pair.start, pair.end], true);
          if (searchVersion !== routeSearchVersion) return;
          base.slice(0, cap).forEach((route, index) => {
            const coordinates = route?.geometry?.coordinates;
            if (!Array.isArray(coordinates)) return;
            const points = coordinates
              .filter(point =>
                Array.isArray(point) &&
                Number.isFinite(Number(point[0])) &&
                Number.isFinite(Number(point[1])) &&
                Number(point[0]) >= -180 && Number(point[0]) <= 180 &&
                Number(point[1]) >= -90 && Number(point[1]) <= 90
              )
              .map(([lng, lat]) => [Number(lat), Number(lng)]);
            if (points.length < 2) return;
            const km = Number(route.distance) / 1000;
            if (!Number.isFinite(km) || km <= 0) return;
            const routeMid = points[Math.floor(points.length / 2)];
            const key = `${km.toFixed(2)}|${routeMid[0].toFixed(3)},${routeMid[1].toFixed(3)}`;
            if (seen.has(key)) return;
            seen.add(key);
            options.push({
              label: options.length === 0
                ? 'Option 1 (Fastest)'
                : `Option ${options.length + 1} (Alt)`,
              points,
              km,
              seconds: route.duration
            });
          });

          const span = Math.max(0.02, Math.hypot(pair.end[0] - pair.start[0], pair.end[1] - pair.start[1]) * 0.22);
          const anchor = options[0]?.points || [pair.start, pair.end];
          const mid = anchor[Math.floor(anchor.length / 2)];
          const dLat = pair.end[0] - pair.start[0];
          const dLng = pair.end[1] - pair.start[1];
          const norm = Math.hypot(-dLng, dLat) || 1;
          const offsets = [
            [-dLng / norm * span, dLat / norm * span],
            [dLng / norm * span, -dLat / norm * span]
          ];
          for (const offset of offsets) {
            if (searchVersion !== routeSearchVersion) return;
            if (options.length >= cap) break;
            const via = [mid[0] + offset[0], mid[1] + offset[1]];
            const detours = await fetchOsrm([pair.start, via, pair.end], false);
            if (searchVersion !== routeSearchVersion) return;
            if (!detours.length) continue;
            const route = detours[0];
            const coordinates = route?.geometry?.coordinates;
            if (!Array.isArray(coordinates)) continue;
            const points = coordinates
              .filter(point =>
                Array.isArray(point) &&
                Number.isFinite(Number(point[0])) &&
                Number.isFinite(Number(point[1])) &&
                Number(point[0]) >= -180 && Number(point[0]) <= 180 &&
                Number(point[1]) >= -90 && Number(point[1]) <= 90
              )
              .map(([lng, lat]) => [Number(lat), Number(lng)]);
            const km = Number(route.distance) / 1000;
            if (points.length < 2 || !Number.isFinite(km) || km <= 0) continue;
            const routeMid = points[Math.floor(points.length / 2)];
            const key = `${km.toFixed(2)}|${routeMid[0].toFixed(3)},${routeMid[1].toFixed(3)}`;
            if (seen.has(key)) continue;
            seen.add(key);
            options.push({
              label: `Option ${options.length + 1} (Detour)`,
              points,
              km,
              seconds: route.duration
            });
          }

          const directEstimate = options.length === 0;
          if (!options.length) {
            options.push({
              label: 'Straight-line estimate (no road route)',
              points: [pair.start, pair.end],
              km: calcKm([pair.start, pair.end]),
              seconds: null,
              isEstimate: true
            });
          }

          if (searchVersion !== routeSearchVersion) return;
          $('__frOptions').style.display = 'grid';
          $('__frOptions').innerHTML = options.slice(0, cap).map((option, index) =>
            `<button type="button" data-option="${index}" style="min-width:0;text-align:left;background:#1e293b;border:1px solid #334155;border-radius:5px;color:#e2e8f0;padding:5px 7px;font:10px/1.25 'Segoe UI',system-ui,sans-serif;white-space:normal;cursor:pointer;">
              ${option.label} — ${formatDistanceKm(option.km.toFixed(2))} km · ${Number.isFinite(option.seconds) ? Math.max(1, Math.round(option.seconds / 60)) + ' min' : '—'}
            </button>`
          ).join('');
          $('__frOptions').querySelectorAll('[data-option]').forEach(button => {
            button.onclick = async () => {
              const option = options[Number(button.dataset.option)];
              if (!option) return;
              window.__SWP_PDF_ROUTE_OVERRIDE = null;
              $('__frOptions').querySelectorAll('[data-option]').forEach(item => {
                item.style.borderColor = '#334155';
                item.style.background = '#1e293b';
              });
              button.style.borderColor = '#38bdf8';
              button.style.background = '#0f2942';
              await renderPoints(
                option.points,
                pair.from,
                pair.to,
                option.seconds,
                option.km
              );
              if (option.isEstimate) {
                status(`Road route unavailable${lastRoutingError ? `: ${lastRoutingError}` : ''} — showing straight-line estimate`, '#fbbf24');
              }
            };
          });
          const firstOption = $('__frOptions').querySelector('[data-option="0"]');
          if (firstOption) {
            firstOption.click();
            firstOption.scrollIntoView({ block: 'nearest' });
          }
          if (!directEstimate) {
            status(`${options.length} route option(s) loaded — first route selected`, '#22c55e');
          }
        };
        $('__frFind').onclick = findRoutes;
        $('__frStored').onclick = async () => {
          if (storedPoints.length < 2) {
            status('No stored route', '#f87171');
            return;
          }
          routeSearchVersion++;
          window.__SWP_PDF_ROUTE_OVERRIDE = null;
          $('__frOptions').style.display = 'none';
          $('__frOptions').replaceChildren();
          const storedDistance = Number(pass.travel_distance);
          await renderPoints(
            storedPoints,
            startAddress,
            endAddress,
            null,
            Number.isFinite(storedDistance) && storedDistance > 0 ? storedDistance : null
          );
        };
        $('__frClear').onclick = () => {
          routeSearchVersion++;
          mapRenderVersion++;
          activePoints = [];
          activeDataUrl = '';
          activeKm = null;
          activeTime = null;
          window.__SWP_PDF_ROUTE_OVERRIDE = null;
          window.__SWP_LAST_ROUTE = null;
          window.__SWP_SELECTED_ROUTE_POLYLINE = '';
          $('__frPreview').style.display = 'none';
          $('__frApply').style.display = 'none';
          $('__frOptions').style.display = 'none';
          $('__frOptions').innerHTML = '';
          $('__frKm').textContent = '—';
          $('__frDuration').textContent = '—';
          $('__frTimeStart').textContent = '—';
          $('__frTimeEnd').textContent = '—';
          $('__frApplyTime').style.display = 'none';
          status('Map cleared — find or reuse a route', '#fbbf24');
        };
        $('__frApply').onclick = () => {
          if (!activeDataUrl || !activePoints.length) {
            status('Select a route before applying its map to the PDF', '#fbbf24');
            return;
          }
          window.__SWP_PDF_ROUTE_OVERRIDE = {
            dataUrl: activeDataUrl,
            fromAddress: activeFrom,
            toAddress: activeTo,
            km: activeKm
          };
          window.__SWP_SELECTED_PASS_CODE =
            pass.pass_code ||
            pass.dispatch_id ||
            editState.rowRef?.pass_code ||
            editState.rowRef?.dispatch_id ||
            '';
          status('Applied — download the PDF to use this route map', '#22c55e');
        };
        $('__frPreviewBtn').onclick = findRoutes;

        if (!hasStoredRoute || !originalStartPoint) {
          $('__frFind').disabled = true;
          $('__frPreviewBtn').disabled = true;
          $('__frFind').style.opacity = '0.5';
          $('__frPreviewBtn').style.opacity = '0.5';
          status(
            originalRouteError ||
              'No stored route — start (S) unavailable. Use a pass with a saved route.',
            '#fbbf24'
          );
          $('__frEnd').focus();
        } else if (
          storedPoints.length >= 2 &&
          endAddress.trim().toLowerCase() === storedEndAddress.trim().toLowerCase()
        ) {
          const storedDistance = Number(pass.travel_distance);
          await renderPoints(
            storedPoints,
            startAddress,
            endAddress,
            null,
            Number.isFinite(storedDistance) && storedDistance > 0 ? storedDistance : null
          );
          status('Stored route preview loaded — find options to compare', '#94a3b8');
        } else {
          status('Original stockyard locked — enter an End address and find route options', '#94a3b8');
        }
      };
      window.__swpOpenFullRouteSelector = swpOpenFullRouteSelector;
      window.__swpOpenRouteSelector = swpOpenFullRouteSelector;

      window.__SWP_APP_QR_URLS = Array.from(new Set(
        (Array.isArray(window.__SWP_APP_QR_URLS) ? window.__SWP_APP_QR_URLS : [])
          .filter(value => typeof value === 'string')
      ));
      const swpPdfPatchOwner = {};
      const swpInstallPdfRoutePatch = () => {
        if (!window.pdfMake?.createPdf) return;
        const pdfMake = window.pdfMake;
        const sameInstance = window.__SWP_PDF_ROUTE_PATCHED_INSTANCE === pdfMake;
        const currentCreatePdf = pdfMake.createPdf;
        if (
          sameInstance &&
          window.__SWP_PDF_ROUTE_PATCH_OWNER === swpPdfPatchOwner &&
          window.__SWP_PDF_ROUTE_PATCHED_FUNCTION === currentCreatePdf
        ) return;
        const previousWrapper = window.__SWP_PDF_ROUTE_PATCHED_FUNCTION;
        const originalCreatePdf = sameInstance &&
          currentCreatePdf === previousWrapper &&
          typeof window.__SWP_PDF_ROUTE_ORIGINAL_CREATE_PDF === 'function'
          ? window.__SWP_PDF_ROUTE_ORIGINAL_CREATE_PDF
          : currentCreatePdf;
        const wrappedCreatePdf = function (docDefinition) {
          try {
            if (window.__SWP_RENDERING_QR_PREVIEW) {
              return originalCreatePdf.apply(this, arguments);
            }
            const qrUrls = window.__SWP_APP_QR_URLS ||
              (window.__SWP_APP_QR_URLS = []);
            const passPdfContext = activePassPdfContext;
            const callStack = passPdfContext?.serviceName
              ? String(new Error().stack || '')
              : '';
            const targetPassPdfContext = passPdfContext &&
              (!passPdfContext.serviceName || callStack.includes(passPdfContext.serviceName))
              ? passPdfContext
              : null;
            const nextPdfOverride = targetPassPdfContext?.queuedQr || null;
            const nextPdfQr = nextPdfOverride?.content || '';
            let appliedNextPdfQr = false;
            let hasNextPdfQr = false;
            const seenObjects = new WeakSet();
            const walkForQr = value => {
              if (!value || typeof value !== 'object' || seenObjects.has(value)) return;
              seenObjects.add(value);
              if (Array.isArray(value)) {
                value.forEach(walkForQr);
                return;
              }
              if (typeof value.qr === 'string') {
                if (!qrUrls.includes(value.qr)) qrUrls.push(value.qr);
                if (nextPdfQr && value.qr === nextPdfQr) hasNextPdfQr = true;
                const passId = targetPassPdfContext?.passId ?? SWAPS.targetId;
                const passSide = targetPassPdfContext?.side ?? currentSide;
                let qrForPass = value.qr;
                if (
                  targetPassPdfContext &&
                  passId != null &&
                  value.qr !== nextPdfQr
                ) {
                  const storageKey = `__swpAppQr_${passSide}_${passId}`;
                  try {
                    sessionStorage.setItem(storageKey, value.qr);
                  } catch (error) {
                    console.warn('[swap] Could not persist captured QR in session storage:', error);
                  }
                }
                const replaceWithLinkQr =
                  typeof nextPdfQr === 'string' &&
                  !!nextPdfQr &&
                  value.qr !== nextPdfQr;
                if (replaceWithLinkQr) {
                  value.qr = nextPdfQr;
                  appliedNextPdfQr = true;
                }
                window.__SWP_REFRESH_QR_INFO?.(
                  replaceWithLinkQr ? nextPdfQr : qrForPass,
                  passId,
                  passSide
                );
              }
              Object.keys(value).forEach(key => walkForQr(value[key]));
            };
            walkForQr(docDefinition);
            if (
              targetPassPdfContext &&
              nextPdfOverride &&
              (appliedNextPdfQr || hasNextPdfQr)
            ) {
              window.__SWP_LAST_PASS_QR_REPLACEMENT = {
                passId: targetPassPdfContext.passId,
                side: targetPassPdfContext.side,
                content: nextPdfQr
              };
              window.__SWP_REFRESH_QR_INFO?.(
                nextPdfQr,
                targetPassPdfContext.passId,
                targetPassPdfContext.side
              );
              window.__SWP_QR_APPLY_STATUS?.(
                appliedNextPdfQr
                  ? 'Pass-details link QR replaced original QR codes in the PDF'
                  : 'Pass-details link QR is already present in the PDF'
              );
            }
          } catch (error) {
            console.warn('[swap] PDF QR capture failed:', error);
          }
          try {
            const override = window.__SWP_PDF_ROUTE_OVERRIDE;
            if (!override?.dataUrl) {
              return originalCreatePdf.apply(this, arguments);
            }
            const nodes = docDefinition?.content || [];
            const isRoutePage = nodes.some(node =>
              node &&
              typeof node.text === 'string' &&
              /ROUTE|SELECTED ROUTE|DISPATCH ROUTE|TRANSIT ROUTE/i.test(node.text)
            );
            if (!isRoutePage) {
              return originalCreatePdf.apply(this, arguments);
            }

            const walk = value => {
              if (!Array.isArray(value)) return;
              value.forEach(node => {
                if (!node || typeof node !== 'object') return;
                if (
                  typeof node.image === 'string' &&
                  (
                    node.image.startsWith('data:image/jpeg') ||
                    node.image.startsWith('data:image/png') ||
                    node.image.length > 50000
                  )
                ) {
                  node.image = override.dataUrl;
                  node.width = 500;
                }
                if (node.columns) walk(node.columns.flat());
                if (node.stack) walk(node.stack);
                if (node.table?.body) walk(node.table.body.flat());
              });
            };
            walk(nodes);

            nodes.forEach(node => {
              if (
                node &&
                typeof node.text === 'string' &&
                (
                  /\s+to\s+/i.test(node.text) ||
                  node.text.includes('|')
                )
              ) {
                const passCode =
                  window.__SWP_SELECTED_PASS_CODE ||
                  editState.rowRef?.pass_code ||
                  editState.rowRef?.transit_no ||
                  editState.rowRef?.dispatch_id ||
                  '';
                node.text =
                  `${passCode}   |   ${override.fromAddress || ''} to ` +
                  `${override.toAddress || ''}`;
              }
            });
          } catch (error) {
            console.warn('[swap] PDF route override failed:', error);
          }
          return originalCreatePdf.apply(this, arguments);
        };
        pdfMake.createPdf = wrappedCreatePdf;
        window.__SWP_PDF_ROUTE_PATCHED = true;
        window.__SWP_PDF_ROUTE_PATCHED_INSTANCE = pdfMake;
        window.__SWP_PDF_ROUTE_PATCHED_FUNCTION = wrappedCreatePdf;
        window.__SWP_PDF_ROUTE_PATCH_OWNER = swpPdfPatchOwner;
        window.__SWP_PDF_ROUTE_ORIGINAL_CREATE_PDF = originalCreatePdf;
      };
      swpInstallPdfRoutePatch();
      const isCurrentPdfPatchInstalled = () =>
        window.pdfMake &&
        window.__SWP_PDF_ROUTE_PATCHED_INSTANCE === window.pdfMake &&
        window.__SWP_PDF_ROUTE_PATCH_OWNER === swpPdfPatchOwner &&
        window.__SWP_PDF_ROUTE_PATCHED_FUNCTION === window.pdfMake.createPdf;
      if (!isCurrentPdfPatchInstalled()) {
        if (window.__SWP_PDF_ROUTE_PATCH_RETRY) {
          clearInterval(window.__SWP_PDF_ROUTE_PATCH_RETRY);
        }
        let patchAttempts = 0;
        const patchRetry = setInterval(() => {
          patchAttempts++;
          swpInstallPdfRoutePatch();
          if (isCurrentPdfPatchInstalled() || patchAttempts >= 40) {
            clearInterval(patchRetry);
            window.__SWP_PDF_ROUTE_PATCH_RETRY = null;
          }
        }, 500);
        window.__SWP_PDF_ROUTE_PATCH_RETRY = patchRetry;
      }

      const waitForSlipRouteAndMap = async (timeoutMs = 8000) => {
        if (currentSide === 'transit') return false;
        const started = Date.now();
        const expectedAt = window.__SWP_ROUTE_EXPECT_AT || started;
        while (Date.now() - started < timeoutMs) {
          const responsePolyline = window.__SWP_LAST_ROUTE?.polyline || '';
          const isFresh = !window.__SWP_LAST_ROUTE_AT ||
            window.__SWP_LAST_ROUTE_AT >= expectedAt;
          if (responsePolyline && isFresh) {
            await swpOpenSlipRouteOverlay();
            return true;
          }
          await new Promise(resolve => setTimeout(resolve, 250));
        }
        return false;
      };
      window.__swpWaitForSlipRouteAndMap = waitForSlipRouteAndMap;

      const showGpsAlert = (result, plate) => {
        let message;
        let state = 'warn';
        if (!result) {
          message = `GPS status unavailable for ${plate}.`;
        } else if (!result.found) {
          message = `GPS record not found for ${plate}.`;
          state = 'err';
        } else if (result.installed) {
          message = `GPS INSTALLED\nVehicle: ${result.plate}\nInstalled on: ${result.installed_on || '-'}\nOwner: ${result.owner || '-'}\nContact: ${result.contact || '-'}`;
          state = 'ok';
        } else {
          message = `GPS NOT INSTALLED\nVehicle: ${result.plate}\nOwner: ${result.owner || '-'}\nContact: ${result.contact || '-'}`;
        }
        gpsDialogMessage.textContent = message;
        gpsDialog.dataset.state = state;
        gpsDialogIcon.innerHTML = svgIcon(state === 'ok' ? 'check' : 'alert', 20);
        if (!gpsDialog.open) gpsDialog.showModal();
      };

      const wireGpsCheckOnField = (fieldEl) => {
        if (!fieldEl || fieldEl.__gpsWired) return;
        fieldEl.__gpsWired = true;

        let lastChecked = '';
        let checkTimer = null;
        fieldEl.__gpsReset = () => { lastChecked = ''; };

        const runCheck = async () => {
          clearTimeout(checkTimer);
          checkTimer = null;
          const plate = fieldEl.value.trim().toUpperCase();
          if (!plate || plate === lastChecked) return;
          lastChecked = plate;
          const result = await checkVehicleGps(plate);
          if (fieldEl.value.trim().toUpperCase() !== plate) return;
          showGpsAlert(result, plate);
        };

        fieldEl.addEventListener('blur', runCheck);
        fieldEl.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') { e.preventDefault(); fieldEl.blur(); }
        });
        fieldEl.addEventListener('input', () => {
          const plate = fieldEl.value.trim().toUpperCase();
          if (plate !== lastChecked) {
            lastChecked = '';
          }
          clearTimeout(checkTimer);
          if (fieldEl.id === '__swpSearch' && plate.length >= 9 && /^[A-Z]{2}[0-9A-Z]/.test(plate)) {
            checkTimer = setTimeout(runCheck, 700);
          }
        });
      };

      wireGpsCheckOnField($('__swpVeh'));
      wireGpsCheckOnField($('__swpSearch'));

      const resetGpsGate = () => {
        const el = $('__swpVeh');
        if (el && el.__gpsReset) el.__gpsReset();
      };

      let editState = {
        rowRef: null,
        cached: null,
        rawDetailResponse: null,
        originalDistance: '',
        originalHours: '',
        originalStart: '',
        originalEnd: '',
        lastComputedMinutes: null,
        routeDurationMinutes: null,
        routeDurationSource: null,
        liveFormSubs: [],
        liveFormRef: null,
        liveDistCtrl: null,
        liveHrsCtrl: null,
        liveStartCtrl: null,
        liveEndCtrl: null
      };

      let isMirroring = false;
      const mirror = (fn) => {
        if (isMirroring) return;
        isMirroring = true;
        try { fn(); } finally { setTimeout(() => { isMirroring = false; }, 0); }
      };

      const setFieldAuto = (el, on) => {
        if (!el) return;
        el.classList.toggle('swp-autofilled', !!on);
      };

      const START_OFFSET_MS = 60 * 1000;
      const getSelectedStartOffsetMinutes = () => {
        const choice = $('__swpStartOffset')?.value;
        if (!choice) return null;
        const rawMinutes = choice === 'custom'
          ? $('__swpStartCustom')?.value.trim()
          : choice;
        if (!rawMinutes) return null;
        const minutes = Number(rawMinutes);
        return Number.isInteger(minutes) && minutes >= 0 && minutes <= 50 ? minutes : null;
      };

      const getCurrentRouteDuration = () => {
        if (
          editState.routeDurationSource === 'manual' &&
          editState.routeDurationMinutes != null
        ) {
          return { minutes: editState.routeDurationMinutes, source: 'manual' };
        }

        const distance = Number($('__swpDist').value);
        const selectedRoute = window.__SWP_SELECTED_ROUTE;
        const routes = window.__SWP_LAST_DISTANCE_RESPONSE?.routes || [];
        const route = selectedRoute && Number(selectedRoute.distance) === distance
          ? selectedRoute
          : routes.find(item => Number(item.distance) === distance);
        if (route) {
          const isGT = editState.cached?.mineral_type == 1;
          const routeMinutes = Number(isGT
            ? (route.gtMins ?? route.mins)
            : (route.otherMins ?? route.mins));
          if (Number.isFinite(routeMinutes) && routeMinutes > 0) {
            return { minutes: Math.max(1, Math.round(routeMinutes)), source: 'route' };
          }
        }

        if (Number.isFinite(distance) && distance > 0) {
          return {
            minutes: Math.max(1, Math.round((distance / 30) * 60)),
            source: 'distance'
          };
        }

        const minutes = editState.routeDurationMinutes ?? editState.lastComputedMinutes ??
          parseHoursToMinutes($('__swpHrs').value);
        return Number.isFinite(minutes) && minutes > 0
          ? { minutes, source: editState.routeDurationSource || 'original' }
          : null;
      };

      const setStartToNow = () => {
        const response = window.__SWP_LAST_DISTANCE_RESPONSE;
        const serverTime = parseStore(response?.serverTime);
        const offsetMinutes = getSelectedStartOffsetMinutes();
        const baseTime = offsetMinutes == null
          ? (serverTime || new Date())
          : new Date();
        const offsetMs = offsetMinutes == null
          ? -START_OFFSET_MS
          : offsetMinutes * 60000;
        const now = new Date(baseTime.getTime() + offsetMs);
        const s = fmtStore(now);
        $('__swpStart').value = s;
        setFieldAuto($('__swpStart'), true);
        return s;
      };

      const pushStartToLiveForm = () => {
        if (!editState.liveStartCtrl || isMirroring) return;
        try {
          isMirroring = true;
          editState.liveStartCtrl.setValue($('__swpStart').value);
          editState.liveStartCtrl.markAsDirty?.();
          editState.liveStartCtrl.markAsTouched?.();
          setTimeout(() => { isMirroring = false; }, 0);
        } catch { isMirroring = false; }
      };

      const recalcEndFromStartAndMinutes = () => {
        const startStr = $('__swpStart').value.trim();
        const mins = editState.lastComputedMinutes;
        if (mins == null || !startStr) return;
        const start = parseStore(startStr);
        if (!start) return;
        const end = new Date(start.getTime() + mins * 60000);
        $('__swpEnd').value = fmtStore(end);
        setFieldAuto($('__swpEnd'), true);
        const startPreview = document.getElementById('__frTimeStart');
        const endPreview = document.getElementById('__frTimeEnd');
        const durationPreview = document.getElementById('__frDuration');
        if (startPreview) startPreview.textContent = startStr;
        if (endPreview) endPreview.textContent = $('__swpEnd').value;
        if (durationPreview) durationPreview.textContent = formatMinutes(mins);
        if (editState.liveEndCtrl) {
          try {
            editState.liveEndCtrl.setValue($('__swpEnd').value);
            editState.liveEndCtrl.markAsDirty?.();
            editState.liveEndCtrl.markAsTouched?.();
          } catch {}
        }
      };

      const recalcTravelHoursFromTimes = () => {
        const startText = $('__swpStart').value.trim();
        const endText = $('__swpEnd').value.trim();
        const start = parseStore(startText);
        const end = parseStore(endText);
        const startPreview = document.getElementById('__frTimeStart');
        const endPreview = document.getElementById('__frTimeEnd');
        if (startPreview) startPreview.textContent = startText || '—';
        if (endPreview) endPreview.textContent = endText || '—';
        if (!start || !end) return null;

        const minutes = Math.round((end.getTime() - start.getTime()) / 60000);
        if (minutes <= 0) {
          editState.lastComputedMinutes = null;
          editState.routeDurationMinutes = null;
          editState.routeDurationSource = null;
          $('__swpHrs').value = '';
          setFieldAuto($('__swpHrs'), false);
          const durationPreview = document.getElementById('__frDuration');
          if (durationPreview) durationPreview.textContent = '—';
          if (editState.liveHrsCtrl) {
            const wasMirroring = isMirroring;
            isMirroring = true;
            try {
              editState.liveHrsCtrl.setValue('');
              editState.liveHrsCtrl.markAsDirty?.();
            } catch (error) {
              console.warn('[swap] failed to clear invalid travel hours:', error);
            } finally {
              isMirroring = wasMirroring;
            }
          }
          setStatus('End time must be later than start time to calculate travel hours', 'err');
          return null;
        }

        editState.lastComputedMinutes = minutes;
        editState.routeDurationMinutes = minutes;
        editState.routeDurationSource = 'manual';
        const hoursValue = formatMinutes(minutes);
        $('__swpHrs').value = hoursValue;
        setFieldAuto($('__swpHrs'), true);
        const durationPreview = document.getElementById('__frDuration');
        if (durationPreview) durationPreview.textContent = hoursValue;
        if (editState.liveHrsCtrl) {
          const wasMirroring = isMirroring;
          isMirroring = true;
          try {
            editState.liveHrsCtrl.setValue(hoursValue);
            editState.liveHrsCtrl.markAsDirty?.();
            editState.liveHrsCtrl.markAsTouched?.();
          } catch (error) {
            console.warn('[swap] failed to sync calculated travel hours:', error);
          } finally {
            isMirroring = wasMirroring;
          }
        }
        return minutes;
      };

      const applyStartOffset = offsetMinutes => {
        if (!Number.isInteger(offsetMinutes) || offsetMinutes < 0 || offsetMinutes > 50) return;
        const duration = getCurrentRouteDuration();
        if (!duration) {
          setStatus('Select a route or enter travel hours before changing start time', 'err');
          return;
        }
        $('__swpStart').value = fmtStore(new Date(Date.now() + offsetMinutes * 60000));
        setFieldAuto($('__swpStart'), true);
        pushStartToLiveForm();
        editState.lastComputedMinutes = duration.minutes;
        editState.routeDurationMinutes = duration.minutes;
        editState.routeDurationSource = duration.source;
        const hoursValue = formatMinutes(duration.minutes);
        $('__swpHrs').value = hoursValue;
        setFieldAuto($('__swpHrs'), true);
        if (editState.liveHrsCtrl) {
          const wasMirroring = isMirroring;
          isMirroring = true;
          try {
            editState.liveHrsCtrl.setValue(hoursValue);
            editState.liveHrsCtrl.markAsDirty?.();
            editState.liveHrsCtrl.markAsTouched?.();
          } catch (error) {
            console.warn('[swap] failed to sync route travel duration:', error);
          } finally {
            isMirroring = wasMirroring;
          }
        }
        recalcEndFromStartAndMinutes();
      };

      const getLiveForm = () => {
        if (typeof ng === 'undefined' || !ng.getOwningComponent) return null;
        const candidates = [
          'form input[formcontrolname]',
          'mat-dialog-container input[formcontrolname]',
          'mat-card input[formcontrolname]',
          'input[formcontrolname="kilo_meter"]',
          'input[formcontrolname="travel_distance"]'
        ];
        for (const sel of candidates) {
          const el = document.querySelector(sel);
          if (!el) continue;
          try {
            const c = ng.getOwningComponent(el);
            let node = c;
            for (let i = 0; i < 6 && node; i++) {
              for (const key of ['form', 'dispatchForm', 'editForm', 'formGroup', 'dispatchFormGroup', 'passForm']) {
                const fg = node[key];
                if (fg && typeof fg.get === 'function' && fg.controls) return fg;
              }
              node = Object.getPrototypeOf(node);
            }
          } catch {}
        }
        return null;
      };

      const teardownLiveForm = () => {
        editState.liveFormSubs.forEach(s => { try { s.unsubscribe(); } catch {} });
        editState.liveFormSubs = [];
        editState.liveFormRef = null;
        editState.liveDistCtrl = null;
        editState.liveHrsCtrl = null;
        editState.liveStartCtrl = null;
        editState.liveEndCtrl = null;
      };

      const bindLiveForm = () => {
        teardownLiveForm();
        const form = getLiveForm();
        if (!form) return false;

        const distCtrl  = form.get('travel_distance')  || form.get('kilo_meter') || form.get('distance');
        const hrsCtrl   = form.get('travel_hours')     || form.get('hours');
        const startCtrl = form.get('start_datetime')   || form.get('start_date');
        const endCtrl   = form.get('end_datetime')     || form.get('end_date');

        if (!distCtrl && !hrsCtrl && !endCtrl) return false;

        editState.liveFormRef   = form;
        editState.liveDistCtrl  = distCtrl;
        editState.liveHrsCtrl   = hrsCtrl;
        editState.liveStartCtrl = startCtrl;
        editState.liveEndCtrl   = endCtrl;

        const subs = editState.liveFormSubs;
        const track = (s) => { subs.push(s); window.__swapLiveSubs.push(s); };

        if (distCtrl) {
          track(distCtrl.valueChanges.subscribe(v => {
            if (v == null) return;
            const sv = String(v);
            if (isMirroring) return;
            mirror(() => {
              if (sv !== $('__swpDist').value) $('__swpDist').value = sv;
              setFieldAuto($('__swpDist'), true);
            });
          }));
        }

        if (hrsCtrl) {
          track(hrsCtrl.valueChanges.subscribe(v => {
            if (isMirroring || v == null || v === '') return;
            mirror(() => {
              const sv = String(v);
              $('__swpHrs').value = sv;
              setFieldAuto($('__swpHrs'), true);
              const mins = parseHoursToMinutes(sv);
              if (mins) {
                editState.lastComputedMinutes = mins;
                editState.routeDurationMinutes = mins;
                editState.routeDurationSource = 'manual';
                if ($('__swpStart').value.trim()) recalcEndFromStartAndMinutes();
              }
            });
          }));
        }

        if (startCtrl) {
          track(startCtrl.valueChanges.subscribe(v => {
            if (isMirroring || v == null || v === '') return;
            mirror(() => {
              $('__swpStart').value = String(v);
              setFieldAuto($('__swpStart'), true);
              recalcEndFromStartAndMinutes();
            });
          }));
        }

        if (endCtrl) {
          track(endCtrl.valueChanges.subscribe(v => {
            if (isMirroring || v == null || v === '') return;
            mirror(() => {
              $('__swpEnd').value = String(v);
              setFieldAuto($('__swpEnd'), true);
              recalcTravelHoursFromTimes();
            });
          }));
        }

        return true;
      };

      const scheduleDistanceRecalc = async () => {
        const raw = $('__swpDist').value.trim();
        const d = parseFloat(raw);
        if (!d || d <= 0) { editState.lastComputedMinutes = null; return; }

        const response = window.__SWP_LAST_DISTANCE_RESPONSE;
        const route = response?.routes?.find(item => item.distance === d);
        if (route) {
          applyTransitRouteSelection(route);
          return;
        }

        if (editState.liveDistCtrl) {
          try {
            editState.liveDistCtrl.setValue(d, { emitEvent: true });
            editState.liveDistCtrl.markAsDirty?.();
            editState.liveDistCtrl.markAsTouched?.();
          } catch (e) {
            console.warn('[swap] setValue failed:', e.message);
            return;
          }
          setStatus('select a route to calculate distance and hours', 'warn');
          return;
        }
        setStatus('select a route to calculate distance and hours', 'warn');
      };

      const onHoursTyped = () => {
        const mins = parseHoursToMinutes($('__swpHrs').value);
        if (!mins) {
          editState.lastComputedMinutes = null;
          editState.routeDurationMinutes = null;
          editState.routeDurationSource = null;
          return;
        }
        editState.lastComputedMinutes = mins;
        editState.routeDurationMinutes = mins;
        editState.routeDurationSource = 'manual';
        setFieldAuto($('__swpHrs'), true);
        if (editState.liveHrsCtrl && !isMirroring) {
          try {
            isMirroring = true;
            editState.liveHrsCtrl.setValue($('__swpHrs').value);
            editState.liveHrsCtrl.markAsDirty?.();
            editState.liveHrsCtrl.markAsTouched?.();
            setTimeout(() => { isMirroring = false; }, 0);
          } catch (error) {
            isMirroring = false;
            console.warn('[swap] failed to sync travel hours:', error);
          }
        }
        recalcEndFromStartAndMinutes();
      };

      const onStartTyped = () => {
        setFieldAuto($('__swpStart'), false);
        if (editState.liveStartCtrl && !isMirroring) {
          try {
            isMirroring = true;
            editState.liveStartCtrl.setValue($('__swpStart').value);
            editState.liveStartCtrl.markAsDirty?.();
            editState.liveStartCtrl.markAsTouched?.();
            setTimeout(() => { isMirroring = false; }, 0);
          } catch (error) {
            isMirroring = false;
            console.warn('[swap] failed to sync start time:', error);
          }
        }
        recalcEndFromStartAndMinutes();
      };

      const onEndTyped = () => {
        setFieldAuto($('__swpEnd'), false);
        if (editState.liveEndCtrl && !isMirroring) {
          try {
            isMirroring = true;
            editState.liveEndCtrl.setValue($('__swpEnd').value);
            editState.liveEndCtrl.markAsDirty?.();
            editState.liveEndCtrl.markAsTouched?.();
            setTimeout(() => { isMirroring = false; }, 0);
          } catch (error) {
            isMirroring = false;
            console.warn('[swap] failed to sync end time:', error);
          }
        }
        recalcTravelHoursFromTimes();
      };

      /* ═══════════════════════════════════════════════════════
        15. API LOG RENDER
        ═══════════════════════════════════════════════════════ */
      function escapeApiHtml(value) {
        return String(value ?? '').replace(/[&<>"']/g, ch => ({
          '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        })[ch]);
      }

      function renderApiLog() {
        const listEl = $('__swpApiList');
        if (!listEl) return;
        const count = $('__swpApiCount');
        if (count) count.textContent = API_LOG.length;
        const shown = apiOnlySlow ? API_LOG.filter(e => e.ms >= SLOW_MS) : API_LOG;
        if (!shown.length) {
          listEl.innerHTML = '<div class="swp-empty">No API calls captured yet</div>';
          return;
        }
        listEl.innerHTML = shown.map(e => {
          let cls = '', msCls = 'swp-ok';
          if (e.ms >= 1000)         { cls = 'swp-very-slow'; msCls = 'swp-err'; }
          else if (e.ms >= SLOW_MS) { cls = 'swp-slow';      msCls = 'swp-warn'; }
          if (!e.ok)                { cls = 'swp-err';       msCls = 'swp-err'; }
          let known = '';
          if (/\/api\/list\/dispatchslips/.test(e.url)) known = 'stone';
          if (/\/api\/list\/transitpass/.test(e.url))   known = 'transit';
          const shortUrl = escapeApiHtml(String(e.url || '').replace(/^https?:\/\/[^/]+/, ''));
          const response = e.response;
          const responseBody = response
            ? escapeApiHtml(response.body) + (response.truncated ? '\n\n[Response truncated]' : '')
            : 'Loading response…';
          const responseType = response?.contentType
            ? `<div class="swp-api-response-type">${escapeApiHtml(response.contentType)}</div>`
            : '';
          const canCopyResponse = !!response?.available;
          return `<div class="swp-api-row ${cls}" data-known="${known}" title="${escapeApiHtml(e.url)}">
            <div class="swp-api-head">
              <span class="swp-api-method">${escapeApiHtml(e.method)}</span>
              <span class="swp-api-url">${shortUrl}</span>
              <span class="swp-api-ms ${msCls}">${escapeApiHtml(e.ms)}ms</span>
            </div>
            <div class="swp-api-meta">status ${escapeApiHtml(e.status)}</div>
            <details class="swp-api-response" data-api-entry="${e.id}"${expandedApiEntries.has(e.id) ? ' open' : ''}>
              <summary>View response</summary>
              ${responseType}
              <div class="swp-api-response-actions">
                <button class="swp-btn swp-api-copy" type="button" data-api-entry="${e.id}"${canCopyResponse ? '' : ' disabled'}>Copy response</button>
              </div>
              <pre class="swp-api-response-body">${responseBody}</pre>
            </details>
          </div>`;
        }).join('');
        listEl.querySelectorAll('.swp-api-response').forEach(details => {
          details.addEventListener('toggle', () => {
            const id = Number(details.dataset.apiEntry);
            if (details.open) expandedApiEntries.add(id);
            else expandedApiEntries.delete(id);
          });
        });
      }
      $('__swpApiToggleSlow').onclick = (e) => {
        apiOnlySlow = !apiOnlySlow;
        e.currentTarget.innerHTML = `${svgIcon('clock', 13)} ${apiOnlySlow ? 'Show all' : 'Only slow'}`;
        renderApiLog();
      };

      const setApiStatus = (message, kind = '') => {
        const el = $('__swpApiStatus');
        if (!el) return;
        renderStatus(el, message, kind);
        el.className = 'swp-status' + (kind ? ' swp-' + kind : '');
      };

      const copyText = async text => {
        if (navigator.clipboard?.writeText && window.isSecureContext) {
          await navigator.clipboard.writeText(text);
          return;
        }
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', '');
        textarea.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
        document.body.appendChild(textarea);
        let copied = false;
        try {
          textarea.select();
          copied = document.execCommand('copy');
        } finally {
          textarea.remove();
        }
        if (!copied) throw new Error('Clipboard access is unavailable');
      };

      const PDF_SHARE_PAGE_URL = 'https://pdfformeditorpro-afk.github.io/PDF/data.html';
      let pdfShareRequestVersion = 0;
      const clearPdfShareUrl = () => {
        pdfShareRequestVersion++;
        $('__swpPdfShareUrl').value = '';
        $('__swpPdfShareWrap').style.display = 'none';
        setPdfShareStatus('');
      };
      const setPdfShareStatus = (message, isError = false) => {
        const statusEl = $('__swpPdfShareStatus');
        statusEl.textContent = message;
        statusEl.style.color = isError ? '#f87171' : '';
      };
      const showPdfShareUrl = (url, expiresAt, includesRouteMap) => {
        $('__swpPdfShareUrl').value = url;
        $('__swpPdfShareWrap').style.display = '';
        setPdfShareStatus(
          `Warning: anyone with this link can view all pass and applicant data. ` +
          `Link expires ${new Date(expiresAt).toLocaleString()}. ` +
          (includesRouteMap ? 'Route map included.' : 'No selected route map to include.')
        );
      };
      const fetchFullPdfPassResponse = (pass, cachedResponse) => {
        const cachedRows = Array.isArray(cachedResponse?.Data)
          ? cachedResponse.Data
          : (Array.isArray(cachedResponse?.data) ? cachedResponse.data : []);
        const cachedApplicant = cachedResponse?.Applicant ||
          cachedResponse?.applicant ||
          cachedRows[0]?.Applicant ||
          cachedRows[0]?.applicant;
        const hasApplicantIdentity = cachedApplicant &&
          ['name', 'applicant_name', 'membercode', 'member_code', 'pannumber', 'pan_number']
            .some(key => cachedApplicant[key] !== undefined && cachedApplicant[key] !== null &&
              String(cachedApplicant[key]).trim() !== '');
        if (cachedRows.length && (currentSide !== 'transit' || hasApplicantIdentity)) {
          return Promise.resolve(cachedResponse);
        }
        const isTransit = currentSide === 'transit';
        const passId = Number(pass.id ?? SWAPS.targetId);
        if (!Number.isSafeInteger(passId) || passId <= 0) {
          throw new Error('A valid pass ID is required to fetch the complete pass record');
        }
        if (!ds || !hasMethod(ds, 'post')) {
          throw new Error('The Mimas API client is unavailable; could not fetch the complete pass record');
        }
        return new Promise((resolve, reject) => {
          let settled = false;
          ds.post(
            isTransit ? '/api/edit/transitpass' : '/api/edit/dispatch',
            isTransit ? { pass_id: passId } : { dispatch_id: passId }
          ).subscribe({
            next: response => {
              if (settled) return;
              settled = true;
              resolve(response);
            },
            error: error => {
              if (settled) return;
              settled = true;
              reject(error);
            }
          });
        });
      };
      const createPdfShareUrl = async (pass, cachedResponse) => {
        const user = auth.currentUser;
        if (!user?.uid) throw new Error('Sign in to create a PDF data link');
        if (typeof firebase.database !== 'function') {
          await loadScript(firebaseScriptUrl('firebase-database'));
        }
        if (typeof firebaseApp.database !== 'function') {
          throw new Error('Firebase Realtime Database SDK did not initialize');
        }
        if (auth.currentUser?.uid !== user.uid) {
          throw new Error('Firebase account changed before creating the PDF data link');
        }

        const apiResponse = await fetchFullPdfPassResponse(pass, cachedResponse);
        if (!apiResponse || typeof apiResponse !== 'object' || Array.isArray(apiResponse)) {
          throw new Error('The Mimas API did not return a complete pass record');
        }
        const data = JSON.parse(JSON.stringify(apiResponse));
        const passRows = Array.isArray(data.Data)
          ? data.Data
          : (Array.isArray(data.data) ? data.data : null);
        if (!passRows?.[0] || typeof passRows[0] !== 'object') {
          throw new Error('The Mimas response did not contain a pass record');
        }
        Object.assign(passRows[0], JSON.parse(JSON.stringify(pass)));
        const routeMap = window.__SWP_PDF_ROUTE_OVERRIDE?.dataUrl || '';
        if (routeMap) {
          if (!/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/i.test(routeMap)) {
            throw new Error('The selected route map is not a supported image');
          }
          if (routeMap.length > 1500000) {
            throw new Error('The route map is too large to share in Realtime Database');
          }
          data.route_map = routeMap;
        }
        if (new Blob([JSON.stringify(data)]).size > 8 * 1024 * 1024) {
          throw new Error('The complete pass record is too large to share in Realtime Database');
        }

        const rawEnd = pass.end_datetime || passRows[0].end_datetime;
        const endText = String(rawEnd?.toDate ? rawEnd.toDate().toISOString() : rawEnd || '').trim();
        const normalizedEnd = endText.replace(/^(\d{4}-\d{2}-\d{2})\s+/, '$1T');
        const expiry = new Date(normalizedEnd);
        if (!Number.isFinite(expiry.getTime()) || expiry.getTime() <= Date.now()) {
          throw new Error('The pass end_datetime is missing, invalid, or already passed');
        }
        const expiresAt = expiry.toISOString();
        const bytes = new Uint8Array(32);
        window.crypto.getRandomValues(bytes);
        const id = btoa(String.fromCharCode(...bytes))
          .replace(/\+/g, '-')
          .replace(/\//g, '_')
          .replace(/=+$/g, '');
        const database = firebaseApp.database();
        await database.ref(`pdfRecords/${id}`).set({
          data,
          expiresAt: expiry.getTime(),
          createdAt: firebase.database.ServerValue.TIMESTAMP,
          ownerUid: user.uid
        });

        const url = `${PDF_SHARE_PAGE_URL}?id=${encodeURIComponent(id)}`;
        const parsedUrl = new URL(url);
        const expectedUrl = new URL(PDF_SHARE_PAGE_URL);
        if (
          parsedUrl.origin !== expectedUrl.origin ||
          parsedUrl.pathname !== expectedUrl.pathname ||
          !/^[A-Za-z0-9_-]{43}$/.test(parsedUrl.searchParams.get('id') || '')
        ) {
          throw new Error('Could not construct a valid PDF data page URL');
        }
        return {
          url: parsedUrl.href,
          expiresAt,
          includesRouteMap: typeof data.route_map === 'string' && !!data.route_map
        };
      };
      $('__swpPdfShareCopy').addEventListener('click', async () => {
        const url = $('__swpPdfShareUrl').value;
        if (!url) return;
        try {
          await copyText(url);
          setPdfShareStatus('PDF data page URL copied.');
        } catch (error) {
          console.warn('[swap] Could not copy PDF data page URL:', error);
          setPdfShareStatus(error?.message || 'Could not copy the PDF data page URL', true);
        }
      });

      $('__swpApiList').addEventListener('click', async event => {
        const button = event.target.closest('.swp-api-copy');
        if (!button || button.disabled) return;
        const entry = API_LOG.find(item => item.id === Number(button.dataset.apiEntry));
        if (!entry?.response?.available) {
          setApiStatus('This response is not available to copy.', 'err');
          return;
        }
        button.disabled = true;
        try {
          const suffix = entry.response.truncated ? '\n\n[Response truncated]' : '';
          await copyText(entry.response.body + suffix);
          button.textContent = 'Copied';
          setApiStatus('API response copied to clipboard.', 'ok');
          setTimeout(() => {
            if (button.isConnected) button.textContent = 'Copy response';
          }, 1500);
        } catch (error) {
          setApiStatus(`Could not copy response: ${error?.message || error}`, 'err');
        } finally {
          button.disabled = false;
        }
      });

      const getExportApiRows = () =>
        (apiOnlySlow ? API_LOG.filter(entry => entry.ms >= SLOW_MS) : API_LOG)
          .map(({ id, ...entry }) => entry);

      const makeApiReportHtml = (entries, title) => {
        const responseHtml = entry => {
          const response = entry.response;
          const body = response
            ? response.body + (response.truncated ? '\n\n[Response truncated]' : '')
            : 'Response capture pending.';
          const type = response?.contentType
            ? `<div>${escapeApiHtml(response.contentType)}</div>`
            : '';
          return `${type}<pre>${escapeApiHtml(body)}</pre>`;
        };
        const rows = entries.map(entry => `<tr>
          <td>${escapeApiHtml(new Date(entry.at || Date.now()).toLocaleString())}</td>
          <td>${escapeApiHtml(entry.method)}</td>
          <td>${escapeApiHtml(entry.url)}</td>
          <td>${escapeApiHtml(entry.ms)}</td>
          <td>${entry.ok ? 'Yes' : 'No'}</td>
          <td>${escapeApiHtml(entry.status)}</td>
          <td>${responseHtml(entry)}</td>
        </tr>`).join('');
        return `<!doctype html><html><head><meta charset="utf-8"><title>${escapeApiHtml(title)}</title>
          <style>body{font:12px Arial,sans-serif;padding:20px}h1{font-size:18px}
          table{border-collapse:collapse;width:100%}th,td{border:1px solid #bbb;padding:5px;text-align:left}
          th{background:#eee}td:nth-child(3){word-break:break-all}td:last-child{min-width:320px}
          pre{white-space:pre-wrap;word-break:break-word;margin:4px 0;font:10px/1.35 Consolas,monospace}</style></head><body>
          <h1>${escapeApiHtml(title)}</h1><p>${entries.length} API entries</p>
          <table><thead><tr><th>Time</th><th>Method</th><th>URL</th><th>Duration (ms)</th><th>OK</th><th>Status</th><th>Response</th></tr></thead>
          <tbody>${rows || '<tr><td colspan="7">No API entries</td></tr>'}</tbody></table></body></html>`;
      };

      const downloadApiFile = (content, mime, filename) => {
        const blob = new Blob([content], { type: mime });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      };

      const apiExportName = extension =>
        `api-log-${new Date().toISOString().replace(/[:.]/g, '-')}.${extension}`;

      $('__swpApiJson').onclick = () => {
        const entries = getExportApiRows();
        downloadApiFile(JSON.stringify({ exportedAt: new Date().toISOString(), entries }, null, 2),
          'application/json;charset=utf-8', apiExportName('json'));
        setApiStatus(`Downloaded ${entries.length} JSON entr${entries.length === 1 ? 'y' : 'ies'}`, 'ok');
      };

      $('__swpApiHtml').onclick = () => {
        const entries = getExportApiRows();
        downloadApiFile(makeApiReportHtml(entries, 'API Log'), 'text/html;charset=utf-8', apiExportName('html'));
        setApiStatus(`Downloaded ${entries.length} HTML entr${entries.length === 1 ? 'y' : 'ies'}`, 'ok');
      };

      $('__swpApiExcel').onclick = () => {
        const entries = getExportApiRows();
        downloadApiFile(makeApiReportHtml(entries, 'API Log'),
          'application/vnd.ms-excel;charset=utf-8', apiExportName('xls'));
        setApiStatus(`Downloaded Excel-compatible file (${entries.length} entries)`, 'ok');
      };

      $('__swpApiPdf').onclick = () => {
        const entries = getExportApiRows();
        const printWindow = window.open('', '_blank');
        if (!printWindow) {
          setApiStatus('PDF window blocked — allow pop-ups and retry', 'err');
          return;
        }
        printWindow.document.open();
        printWindow.document.write(makeApiReportHtml(entries, 'API Log'));
        printWindow.document.close();
        setTimeout(() => {
          printWindow.focus();
          printWindow.print();
        }, 300);
        setApiStatus('Print dialog opened — choose Save as PDF', 'ok');
      };

      $('__swpApiClear').onclick = () => {
        API_LOG.length = 0;
        renderApiLog();
        setApiStatus('Current API log cleared', 'ok');
      };

      const setPdfHistoryStatus = (message, kind = '') => {
        const el = $('__swpPdfHistoryStatus');
        if (!el) return;
        renderStatus(el, message, kind);
        el.className = 'swp-status' + (kind ? ' swp-' + kind : '');
      };

      const getPdfHistoryRef = async () => {
        if (isPageLocked('history')) throw new Error('PDF history is locked by administrator');
        const user = auth.currentUser;
        if (!user?.uid) throw new Error('Sign in to save PDF history to Firebase');
        if (typeof firebase.database !== 'function') {
          await loadScript(firebaseScriptUrl('firebase-database'));
        }
        if (typeof firebaseApp.database !== 'function') {
          throw new Error('Firebase Realtime Database did not initialize');
        }
        if (auth.currentUser?.uid !== user.uid) {
          throw new Error('Firebase account changed before PDF history access');
        }
        return firebaseApp.database().ref(`users/${user.uid}/pdfHistory`);
      };

      const syncPdfHistoryAdminIndex = async historyRef => {
        if (isPageLocked('history')) throw new Error('PDF history is locked by administrator');
        const user = auth.currentUser;
        if (!user?.uid) throw new Error('Sign in to sync PDF history');
        const historySnapshot = await historyRef.once('value');
        const history = historySnapshot.val() || {};
        const indexRef = firebaseApp.database().ref(`controls/pdfHistoryIndex/${user.uid}`);
        const indexSnapshot = await indexRef.once('value');
        const indexed = indexSnapshot.val() || {};
        const updates = {};
        Object.entries(history).forEach(([key, record]) => {
          if (indexed[key] == null) {
            updates[`controls/pdfHistoryIndex/${user.uid}/${key}`] = {
              passCode: record?.passCode || 'PDF data',
              side: record?.side || 'unknown',
              savedAt: record?.savedAt || 0,
              method: record?.method || 'PDF'
            };
          }
        });
        if (Object.keys(updates).length) await firebaseApp.database().ref().update(updates);
      };

      const clonePdfHistoryValue = value => {
        const ancestors = [];
        const serialized = JSON.stringify(value, function (key, item) {
          if (key === 'adsign') return undefined;
          if (/^(image|imageUrl|base64|pdfData|pdfBytes|routeMap)$/i.test(key)) return undefined;
          if (typeof item === 'string' && item.length > 16384) {
            return `[large string omitted:${item.length}]`;
          }
          if (typeof item === 'function' || typeof item === 'undefined') return undefined;
          if (typeof item === 'bigint') return String(item);
          if (item && typeof item === 'object') {
            while (ancestors.length && ancestors[ancestors.length - 1] !== this) ancestors.pop();
            if (ancestors.includes(item)) return undefined;
            ancestors.push(item);
          }
          return item;
        });
        if (serialized === undefined) throw new Error('PDF data could not be serialized');
        return JSON.parse(serialized);
      };
      const getPdfHistorySignature = (side, data) => {
        const serialized = JSON.stringify([side, data]);
        let hash = 2166136261;
        for (let index = 0; index < serialized.length; index++) {
          hash = Math.imul(hash ^ serialized.charCodeAt(index), 16777619);
        }
        return `${side}:${(hash >>> 0).toString(36)}:${serialized.length}`;
      };
      const collectPdfPassRows = (value, rows = [], seen = new WeakSet(), depth = 0) => {
        if (!value || typeof value !== 'object' || depth > 8 || seen.has(value)) return rows;
        seen.add(value);
        if (Array.isArray(value)) {
          value.forEach(item => collectPdfPassRows(item, rows, seen, depth + 1));
          return rows;
        }
        const looksLikePass = (
          'vehicle_number' in value || 'dispatch_id' in value || 'pass_code' in value ||
          'transit_id' in value || 'transit_number' in value || 'epermit_number' in value
        );
        if (looksLikePass) {
          rows.push(value);
          return rows;
        }
        Object.keys(value).forEach(key => collectPdfPassRows(value[key], rows, seen, depth + 1));
        return rows;
      };
      const reportPdfHistoryError = error => {
        console.error('[swap] PDF history save failed:', error);
        setPdfHistoryStatus(`PDF history save failed: ${error?.message || error}`, 'err');
      };

      const savePdfHistory = async (args, methodName) => {
        if (isPageLocked('history')) {
          setPdfHistoryStatus('PDF history is locked by administrator; this entry was not saved.', 'err');
          return;
        }
        const rows = collectPdfPassRows(args);
        if (!rows.length && SWAPS.targetId != null) {
          const selectedRow = listRows.find(row => String(row.id) === String(SWAPS.targetId));
          if (selectedRow) rows.push(selectedRow);
        }
        const payloads = rows.length ? rows : [args];
        const historyRef = await getPdfHistoryRef();
        const user = auth.currentUser;
        if (!user?.uid) throw new Error('Sign in to save PDF history to Firebase');
        let savedCount = 0;
        let duplicateCount = 0;
        let indexSyncError = null;

        for (const payload of payloads) {
          if (isPageLocked('history')) throw new Error('PDF history was locked before the entry could be saved');
          const data = clonePdfHistoryValue(payload);
          const side = currentSide === 'stone' || currentSide === 'transit'
            ? currentSide
            : (data?.transit_id || data?.transit_number || data?.transit_no || data?.pass_code ? 'transit' : 'stone');
          const passCode = data?.pass_code || data?.transit_no || data?.dispatch_id || data?.sp_no || data?.id;
          const record = {
            savedAt: Date.now(),
            side,
            passCode: passCode == null ? 'PDF data' : String(passCode),
            method: String(methodName),
            isPass: rows.length > 0,
            data: {
              id: data?.id ?? null,
              pass_code: data?.pass_code ?? data?.transit_no ?? null,
              dispatch_id: data?.dispatch_id ?? null,
              transit_number: data?.transit_number ?? null,
              vehicle_number: data?.vehicle_number ?? null,
              mineral_name: data?.mineral_name ?? null,
              consignee_name: data?.consignee_name ?? null,
              consignee_address: data?.consignee_address ?? null,
              location: data?.location ?? null,
              travel_distance: data?.travel_distance ?? null,
              travel_hours: data?.travel_hours ?? null,
              start_datetime: data?.start_datetime ?? null,
              end_datetime: data?.end_datetime ?? null,
              sp_no: data?.sp_no ?? null
            }
          };
          const signature = getPdfHistorySignature(side, record.data);
          if (recentPdfHistoryWrites.has(signature)) {
            duplicateCount++;
            continue;
          }
          const key = historyRef.push().key;
          if (!key) throw new Error('Could not create a PDF history key');
          const historyWrite = historyRef.child(key).set(record);
          recentPdfHistoryWrites.set(signature, historyWrite);
          try {
            await historyWrite;
            savedCount++;
          } catch (error) {
            if (recentPdfHistoryWrites.get(signature) === historyWrite) recentPdfHistoryWrites.delete(signature);
            throw error;
          }

          try {
            await firebaseApp.database().ref(`controls/pdfHistoryIndex/${user.uid}/${key}`).set({
              passCode: record.passCode,
              side: record.side,
              savedAt: record.savedAt,
              method: record.method
            });
          } catch (error) {
            indexSyncError = error;
            console.error('[swap] PDF history saved, but admin index update failed:', error);
          }
          setTimeout(() => {
            if (recentPdfHistoryWrites.get(signature) === historyWrite) recentPdfHistoryWrites.delete(signature);
          }, 2000);
        }

        const rendered = await renderPdfHistory();
        if (indexSyncError) {
          setPdfHistoryStatus(
            `Saved ${savedCount} PDF history entr${savedCount === 1 ? 'y' : 'ies'}, but admin index sync failed: ${indexSyncError.message}. Check Firebase rules.`,
            'err'
          );
        } else if (rendered && savedCount) {
          setPdfHistoryStatus(`Saved ${savedCount} PDF history entr${savedCount === 1 ? 'y' : 'ies'} to Firebase.`, 'ok');
        } else if (rendered && duplicateCount) {
          setPdfHistoryStatus(`Skipped ${duplicateCount} duplicate PDF history entr${duplicateCount === 1 ? 'y' : 'ies'}.`, 'ok');
        }
      };

      let pdfHistoryEntries = [];
      const renderPdfHistoryEntries = () => {
        const listEl = $('__swpPdfHistoryList');
        if (!listEl) return;
        const query = $('__swpPdfHistorySearch').value.trim().toLowerCase();
        const shown = pdfHistoryEntries.filter(entry => [
          entry.passCode,
          entry.side,
          entry.method,
          new Date(entry.savedAt).toLocaleString()
        ].join(' ').toLowerCase().includes(query));
        const historyDeleteLocked = isPageLocked('history');
        if (!shown.length) {
          listEl.innerHTML = `<div class="swp-empty">${pdfHistoryEntries.length ? 'No history matches your search' : 'No PDF data saved yet'}</div>`;
          return;
        }
        listEl.innerHTML = shown.map(entry => `
          <div class="swp-api-row" data-known="${entry.side === 'transit' ? 'transit' : 'stone'}">
            <div class="swp-api-head">
              <span class="swp-api-method">${escapeApiHtml(String(entry.side || 'stone').toUpperCase())}</span>
              <span class="swp-api-url">${escapeApiHtml(entry.passCode || 'PDF data')}</span>
            </div>
            <div class="swp-api-meta">${escapeApiHtml(new Date(entry.savedAt).toLocaleString())} · ${escapeApiHtml(entry.method || 'PDF')}</div>
            <div class="swp-api-response-actions">
              <button class="swp-btn swp-history-load" type="button" data-history-id="${escapeApiHtml(entry.id)}"${entry.isPass && entry.data?.id != null ? '' : ' disabled'}>Load into editor</button>
              <button class="swp-btn swp-danger swp-history-delete" type="button" data-history-id="${escapeApiHtml(entry.id)}" data-history-code="${escapeApiHtml(entry.passCode || 'PDF data')}"${historyDeleteLocked ? ' disabled title="Admin must unlock PDF History"' : ' title="Delete PDF history entry"'}>Delete</button>
            </div>
          </div>
        `).join('');
      };

      async function renderPdfHistory() {
        const listEl = $('__swpPdfHistoryList');
        if (!listEl) return false;
        if (isPageLocked('history')) {
          listEl.innerHTML = '<div class="swp-empty">PDF history is locked by administrator</div>';
          return false;
        }
        try {
          const historyRef = await getPdfHistoryRef();
          const snapshot = await historyRef.once('value');
          pdfHistoryEntries = Object.entries(snapshot.val() || {})
            .filter(([, entry]) => entry && typeof entry === 'object')
            .map(([id, entry]) => ({ id, ...entry }));
          pdfHistoryEntries.sort((a, b) => Number(b.savedAt) - Number(a.savedAt));
          renderPdfHistoryEntries();
          try {
            await syncPdfHistoryAdminIndex(historyRef);
          } catch (error) {
            console.error('[swap] Could not sync history to admin index:', error);
            setPdfHistoryStatus(
              `Loaded your history, but admin index sync failed: ${error?.message || error}. Check Firebase rules.`,
              'err'
            );
          }
          return true;
        } catch (error) {
          pdfHistoryEntries = [];
          listEl.innerHTML = '<div class="swp-empty">History unavailable — check status</div>';
          setPdfHistoryStatus(`Could not load PDF history: ${error?.message || error}`, 'err');
          return false;
        }
      }

      async function loadPdfHistoryEntry(id) {
        try {
          if (isPageLocked('history') || isPageLocked('swap')) {
            setPdfHistoryStatus('History or Swap page is locked by administrator', 'err');
            return;
          }
          const snapshot = await (await getPdfHistoryRef()).child(String(id)).once('value');
          const entry = snapshot.val();
          if (!entry || !entry.isPass || !entry.data || typeof entry.data !== 'object' || entry.data.id == null) {
            throw new Error('This PDF history entry has no loadable pass record');
          }

          const restored = clonePdfHistoryValue(entry.data);
          if (restored.id == null && entry.passCode) {
            restored.id = entry.passCode;
          }
          if (entry.side === 'transit') {
            restored.pass_code = restored.pass_code || entry.passCode;
          } else {
            restored.dispatch_id = restored.dispatch_id || entry.passCode;
          }
          currentSide = entry.side === 'transit' ? 'transit' : 'stone';
          lockedSide = currentSide;
          listRows = [restored];
          renderSideBadge(currentSide);
          updateButtonLocks();
          const cacheKey = restored.dispatch_id || restored.pass_code || restored.transit_no || restored.id;
          DETAIL_CACHE[cacheKey] = restored;
          DETAIL_CACHE[restored.id] = restored;
          EDITED_PDF_ROWS.set(String(restored.id), restored);
          const swapTab = panel.querySelector('.swp-tab[data-tab="swap"]');
          if (swapTab) swapTab.click();
          const dispatchAuto = autoDispatchNumberEnabled;
          const transitAuto = autoTransitNumberEnabled;
          autoDispatchNumberEnabled = false;
          autoTransitNumberEnabled = false;
          try {
            selectRow(restored);
          } finally {
            autoDispatchNumberEnabled = dispatchAuto;
            autoTransitNumberEnabled = transitAuto;
          }
          setStatus(`Loaded saved ${currentSide} PDF data — adjust options and Apply to reuse`, 'ok');
          setPdfHistoryStatus('History loaded into the editor.', 'ok');
        } catch (error) {
          setPdfHistoryStatus(`Could not load PDF history entry: ${error?.message || error}`, 'err');
        }
      }

      async function deletePdfHistoryEntry(id, passCode) {
        if (isPageLocked('history')) {
          setPdfHistoryStatus('PDF history is locked by administrator', 'err');
          return;
        }
        if (!window.confirm(`Delete PDF history for ${passCode}?`)) return;
        try {
          const historyRef = await getPdfHistoryRef();
          const user = auth.currentUser;
          if (!user?.uid) throw new Error('Sign in before deleting PDF history');
          await firebaseApp.database().ref().update({
            [`users/${user.uid}/pdfHistory/${String(id)}`]: null,
            [`controls/pdfHistoryIndex/${user.uid}/${String(id)}`]: null
          });
          pdfHistoryEntries = pdfHistoryEntries.filter(entry => entry.id !== String(id));
          renderPdfHistoryEntries();
          setPdfHistoryStatus('PDF history entry deleted from Firebase.', 'ok');
        } catch (error) {
          setPdfHistoryStatus(`Could not delete PDF history entry: ${error?.message || error}`, 'err');
        }
      }

      $('__swpPdfHistoryRefresh').onclick = () => renderPdfHistory();
      $('__swpPdfHistorySearch').addEventListener('input', renderPdfHistoryEntries);
      $('__swpPdfHistoryList').addEventListener('click', event => {
        const loadButton = event.target.closest('.swp-history-load');
        if (loadButton && !loadButton.disabled) {
          loadPdfHistoryEntry(loadButton.dataset.historyId);
          return;
        }
        const deleteButton = event.target.closest('.swp-history-delete');
        if (deleteButton) deletePdfHistoryEntry(deleteButton.dataset.historyId, deleteButton.dataset.historyCode);
      });

      /* ═══════════════════════════════════════════════════════
        16. SWAP LIST LOGIC
        ═══════════════════════════════════════════════════════ */
      let listRows = [];
      let currentSide = null;
      let lockedSide = null;
      let swapActivityRef = null;
      let swapActivityUid = null;
      let swapActivityVisibilityListener = null;

      const getSwapActivityLocation = () => {
        const activeTab = panel.querySelector('.swp-tab[data-tab].swp-active');
        const tab = activeTab?.dataset.tab || 'swap';
        const activePage = panel.querySelector('.swp-page.swp-current');
        const page = tab === 'swap'
          ? `swap/${activePage?.id === '__swpPageEdit' ? 'edit' : 'list'}`
          : tab;
        return {
          currentTab: tab,
          currentPage: page,
          currentSide: currentSide || null,
          visible: document.visibilityState === 'visible',
          panelVisible: !panel.classList.contains('swp-hidden')
        };
      };

      const recordSwapActivity = action => {
        if (!swapActivityRef || !auth.currentUser || auth.currentUser.uid !== swapActivityUid) {
          return Promise.resolve();
        }
        const at = Date.now();
        const location = getSwapActivityLocation();
        const event = { at, action, ...location };
        const updates = {
          online: true,
          ...location,
          lastAction: action,
          lastActivityAt: at
        };
        const ref = swapActivityRef;
        const statusWrite = ref.update(updates).catch(error => {
          console.warn('[swap] Could not update Firebase activity status:', error?.message || error);
        });
        const eventWrite = new Promise(resolve => {
          try {
            ref.child('recentActions').transaction(current => {
              const recent = Array.isArray(current) ? current : [];
              return [...recent.slice(-19), event];
            }, (error, committed) => {
              if (error || !committed) {
                console.warn('[swap] Could not save Firebase activity event:', error?.message || 'transaction not committed');
              }
              resolve();
            }, false);
          } catch (error) {
            console.warn('[swap] Could not save Firebase activity event:', error?.message || error);
            resolve();
          }
        });
        return Promise.all([statusWrite, eventWrite]).then(() => undefined);
      };

      const stopSwapActivitySync = () => {
        if (swapActivityVisibilityListener) {
          document.removeEventListener('visibilitychange', swapActivityVisibilityListener);
        }
        swapActivityVisibilityListener = null;
        swapActivityRef = null;
        swapActivityUid = null;
      };

      const startSwapActivitySync = (user, database) => {
        stopSwapActivitySync();
        if (!user || auth.currentUser?.uid !== user.uid) return;
        swapActivityUid = user.uid;
        swapActivityRef = database.ref(`controls/swapActivity/${user.uid}`);
        const ref = swapActivityRef;
        try {
          ref.onDisconnect().update({
            online: false,
            visible: false,
            panelVisible: false,
            lastSeenAt: firebase.database.ServerValue.TIMESTAMP
          }).catch(error =>
            console.warn('[swap] Could not register activity disconnect status:', error?.message || error)
          );
        } catch (error) {
          console.warn('[swap] Could not register activity disconnect status:', error?.message || error);
        }
        swapActivityVisibilityListener = () => recordSwapActivity('visibility_changed');
        document.addEventListener('visibilitychange', swapActivityVisibilityListener);
        recordSwapActivity('session_started');
      };

      const endSwapActivitySession = async () => {
        if (!swapActivityRef || auth.currentUser?.uid !== swapActivityUid) return;
        const ref = swapActivityRef;
        const uid = swapActivityUid;
        recordSwapActivity('signed_out');
        let timeoutId;
        const saved = await Promise.race([
          ref.update({
            online: false,
            visible: false,
            panelVisible: false,
            lastActivityAt: Date.now()
          }).then(() => true).catch(error => {
            console.warn(`[swap] Could not mark activity offline for ${uid}:`, error?.message || error);
            return false;
          }),
          new Promise(resolve => {
            timeoutId = setTimeout(() => resolve(false), 1000);
          })
        ]);
        clearTimeout(timeoutId);
        if (saved) {
          ref.onDisconnect().cancel().catch(error =>
            console.warn(`[swap] Could not cancel activity disconnect status for ${uid}:`, error?.message || error)
          );
        }
      };

      panel.addEventListener('click', event => {
        const button = event.target.closest('button');
        if (!button || !button.id || button.classList.contains('swp-tab') ||
            button.id === '__swpSignout' || button.id === '__swpLoadStone' ||
            button.id === '__swpLoadTransit') return;
        const name = button.id.replace(/^__swp/, '')
          .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
          .toLowerCase();
        setTimeout(() => recordSwapActivity(`clicked_${name || 'button'}`), 0);
      }, true);

      const getRowId       = r => r.id;
      const getRowPassCode = r => r.pass_code || r.transit_no || r.dispatch_id || r.sp_no || String(r.id);
      const getRowMineral  = r => r.mineral_name || '—';
      const getRowVehicle  = r => r.vehicle_number || '—';
      const getDriverLicense = r => String(r?.driver_license ?? r?.license_number ?? '').trim();
      const STATUS_ICONS = { ok: 'check', warn: 'alert', err: 'close' };
      const renderStatus = (el, message, kind = '', iconName = '') => {
        el.replaceChildren();
        const name = iconName || STATUS_ICONS[kind];
        if (name) {
          const icon = document.createElement('span');
          icon.innerHTML = svgIcon(name, 12);
          el.appendChild(icon);
        }
        const text = document.createElement('span');
        text.textContent = message;
        el.appendChild(text);
      };
      let remoteMenuLocks = { swap: false, mimas: false, history: false };
      let menuLockReady = false;
      let menuLockMessage = 'Checking online page-lock status…';
      let menuLockRef = null;
      let menuLockListener = null;

      const setStatusList = (msg, kind = '', iconName = '') => {
        const el = $('__swpStatusList');
        if (!el) return;
        renderStatus(el, msg, kind, iconName);
        el.className = 'swp-status' + (kind ? ' swp-' + kind : '');
      };
      const setStatus = (msg, kind = '', iconName = '') => {
        const el = $('__swpStatus');
        if (!el) return;
        renderStatus(el, msg, kind, iconName);
        el.className = 'swp-status' + (kind ? ' swp-' + kind : '');
      };

      const APPEARANCE_RANGES = {
        width: [260, 700],
        height: [300, 900]
      };
      let appearanceRef = null;
      let appearanceListener = null;
      let appearanceUid = null;
      let permitNumbersRef = null;
      let permitNumbersListener = null;
      let permitNumbersUid = null;
      let permitNumbersReady = false;
      let permitNumbersSaveBusy = false;
      const appearanceInputId = key =>
        '__swpAppearance' + key[0].toUpperCase() + key.slice(1);
      const setAppearanceStatus = (message, kind = '') => {
        const el = $('__swpAppearanceStatus');
        if (!el) return;
        renderStatus(el, message, kind);
        el.className = 'swp-status swp-settings-status' + (kind ? ' swp-' + kind : '');
      };
      const setPermitNumbersStatus = (message, kind = '') => {
        const el = $('__swpPermitNumbersStatus');
        if (!el) return;
        renderStatus(el, message, kind);
        el.className = 'swp-status swp-settings-status' + (kind ? ' swp-' + kind : '');
      };

      const stopPermitNumbersSync = () => {
        if (permitNumbersRef && permitNumbersListener) {
          permitNumbersRef.off('value', permitNumbersListener);
        }
        permitNumbersRef = null;
        permitNumbersListener = null;
        permitNumbersUid = null;
        permitNumbersReady = false;
        stonePermitNumber = '';
        transitPermitNumber = '';
        $('__swpStonePermitNumber').value = '';
        $('__swpTransitPermitNumber').value = '';
        $('__swpPermitNumbersSave').disabled = true;
      };

      const startPermitNumbersSync = user => {
        stopPermitNumbersSync();
        if (!user?.uid) {
          setPermitNumbersStatus('Sign in to load your permit numbers.');
          return;
        }
        if (typeof firebaseApp.database !== 'function') {
          setPermitNumbersStatus('Firebase Realtime Database is not available.', 'err');
          return;
        }

        try {
          permitNumbersUid = user.uid;
          permitNumbersRef = firebaseApp.database().ref(`users/${user.uid}/menuPermitNumbers`);
          permitNumbersListener = snapshot => {
            if (auth.currentUser?.uid !== user.uid || permitNumbersUid !== user.uid) return;
            const saved = snapshot.val();
            const values = saved && typeof saved === 'object' ? saved : {};
            stonePermitNumber = typeof values.stoneEpermitNumber === 'string'
              ? values.stoneEpermitNumber
              : '';
            transitPermitNumber = typeof values.transitPermitNumber === 'string'
              ? values.transitPermitNumber
              : '';
            $('__swpStonePermitNumber').value = stonePermitNumber;
            $('__swpTransitPermitNumber').value = transitPermitNumber;
            permitNumbersReady = true;
            $('__swpPermitNumbersSave').disabled = false;
            setPermitNumbersStatus(
              saved ? 'Permit numbers loaded from Firebase.' : 'No saved permit numbers in Firebase.',
              saved ? 'ok' : ''
            );
          };
          permitNumbersRef.on('value', permitNumbersListener, error => {
            permitNumbersReady = false;
            $('__swpPermitNumbersSave').disabled = true;
            setPermitNumbersStatus(
              `Could not load permit numbers: ${error?.message || error}`,
              'err'
            );
          });
          setPermitNumbersStatus('Loading permit numbers from Firebase…');
        } catch (error) {
          stopPermitNumbersSync();
          setPermitNumbersStatus(
            `Could not start permit number sync: ${error?.message || error}`,
            'err'
          );
        }
      };

      const getPermitNumbersRefForCurrentUser = () => {
        const user = auth.currentUser;
        if (!user?.uid) throw new Error('Sign in before saving permit numbers');
        if (typeof firebaseApp.database !== 'function') {
          throw new Error('Firebase Realtime Database is not available yet');
        }
        if (!permitNumbersReady || permitNumbersUid !== user.uid || !permitNumbersRef) {
          throw new Error('Permit number settings are still loading; try again in a moment');
        }
        return permitNumbersRef;
      };

      const normalizeAppearance = value => {
        const raw = value && typeof value === 'object' ? value : {};
        const normalized = { ...APPEARANCE_DEFAULTS };
        Object.keys(APPEARANCE_RANGES).forEach(key => {
          const [min, max] = APPEARANCE_RANGES[key];
          const number = Number(raw[key]);
          if (Number.isInteger(number) && number >= min && number <= max) normalized[key] = number;
        });
        return normalized;
      };

      const fillAppearanceForm = value => {
        const theme = normalizeAppearance(value);
        ['width', 'height'].forEach(key => {
          $(appearanceInputId(key)).value = theme[key];
        });
      };

      const readAppearanceForm = () => {
        const theme = {};
        for (const [key, [min, max]] of Object.entries(APPEARANCE_RANGES)) {
          const input = $(appearanceInputId(key));
          const number = Number(input.value);
          if (!Number.isInteger(number) || number < min || number > max) {
            setAppearanceStatus(`${input.previousElementSibling.textContent} must be ${min}–${max}.`, 'err');
            input.focus();
            return null;
          }
          theme[key] = number;
        }
        return theme;
      };

      const applyAppearance = value => {
        const theme = normalizeAppearance(value);
        const existingStyle = document.getElementById('__swpAppearanceStyles');
        if (theme.width === APPEARANCE_DEFAULTS.width &&
            theme.height === APPEARANCE_DEFAULTS.height) {
          existingStyle?.remove();
          return;
        }
        let style = existingStyle;
        if (!style) {
          style = document.createElement('style');
          style.id = '__swpAppearanceStyles';
        }
        style.textContent = `
          #__swapPanel {
            width: ${theme.width}px !important;
            height: ${theme.height}px !important;
            max-width: calc(100vw - 24px) !important;
            max-height: calc(100vh - 24px) !important;
          }
          #__swapPanel.swp-auth { height: auto !important; min-height: 0 !important; }
        `;
        if (!style.parentNode) document.head.appendChild(style);
      };

      const fillAndApplyAppearance = value => {
        const theme = normalizeAppearance(value);
        fillAppearanceForm(theme);
        applyAppearance(theme);
      };

      const previewAppearance = () => {
        const theme = readAppearanceForm();
        if (!theme) return;
        applyAppearance(theme);
        setAppearanceStatus('Size preview only — save to keep it on this account.');
      };

      ['width', 'height'].forEach(key => {
        const input = $(appearanceInputId(key));
        input.addEventListener('input', previewAppearance);
        input.addEventListener('change', previewAppearance);
      });

      let appearanceSaveBusy = false;
      const getAppearanceRefForCurrentUser = () => {
        const user = auth.currentUser;
        if (!user?.uid) throw new Error('Sign in before saving your panel size');
        if (typeof firebaseApp.database !== 'function') {
          throw new Error('Firebase Realtime Database is not available yet');
        }
        if (appearanceUid !== user.uid || !appearanceRef) {
          throw new Error('Panel size settings are still loading; try again in a moment');
        }
        return appearanceRef;
      };

      $('__swpAppearanceSave').onclick = async () => {
        if (appearanceSaveBusy) return;
        const theme = readAppearanceForm();
        if (!theme) return;
        appearanceSaveBusy = true;
        $('__swpAppearanceSave').disabled = true;
        setAppearanceStatus('Saving to Firebase…');
        try {
          await getAppearanceRefForCurrentUser().set(theme);
          applyAppearance(theme);
          setAppearanceStatus('Panel size saved.', 'ok');
        } catch (error) {
          setAppearanceStatus(`Could not save panel size: ${error?.message || error}`, 'err');
        } finally {
          appearanceSaveBusy = false;
          $('__swpAppearanceSave').disabled = false;
        }
      };

      $('__swpAppearanceReset').onclick = async () => {
        if (appearanceSaveBusy) return;
        appearanceSaveBusy = true;
        $('__swpAppearanceReset').disabled = true;
        fillAndApplyAppearance(APPEARANCE_DEFAULTS);
        setAppearanceStatus('Restoring and saving built-in panel size…');
        try {
          await getAppearanceRefForCurrentUser().set({ ...APPEARANCE_DEFAULTS });
          setAppearanceStatus('Built-in panel size restored and saved.', 'ok');
        } catch (error) {
          setAppearanceStatus(`Default size applied locally but could not be saved: ${error?.message || error}`, 'err');
        } finally {
          appearanceSaveBusy = false;
          $('__swpAppearanceReset').disabled = false;
        }
      };

      $('__swpAppearanceRemove').onclick = async () => {
        if (appearanceSaveBusy) return;
        if (!confirm('Remove your saved panel size and restore the built-in size?')) return;
        appearanceSaveBusy = true;
        $('__swpAppearanceRemove').disabled = true;
        try {
          await getAppearanceRefForCurrentUser().remove();
          fillAndApplyAppearance(APPEARANCE_DEFAULTS);
          setAppearanceStatus('Saved panel size removed. Built-in size restored.', 'ok');
        } catch (error) {
          setAppearanceStatus(`Could not remove saved panel size: ${error?.message || error}`, 'err');
        } finally {
          appearanceSaveBusy = false;
          $('__swpAppearanceRemove').disabled = false;
        }
      };

      const stopAppearanceSync = () => {
        if (appearanceRef && appearanceListener) appearanceRef.off('value', appearanceListener);
        appearanceRef = null;
        appearanceListener = null;
        appearanceUid = null;
      };

      const startAppearanceSync = user => {
        stopAppearanceSync();
        fillAndApplyAppearance(APPEARANCE_DEFAULTS);
        if (!user?.uid) {
          setAppearanceStatus('Sign in to load your personal panel size.');
          return;
        }
        if (typeof firebaseApp.database !== 'function') {
          setAppearanceStatus('Firebase Realtime Database is not available.', 'err');
          return;
        }

        try {
          appearanceUid = user.uid;
          appearanceRef = firebaseApp.database().ref(`users/${user.uid}/menuAppearance`);
          appearanceListener = snapshot => {
            const saved = snapshot.val();
            if (saved == null) {
              fillAndApplyAppearance(APPEARANCE_DEFAULTS);
              setAppearanceStatus('No saved panel size — using the built-in size.');
              return;
            }
            const theme = normalizeAppearance(saved);
            fillAndApplyAppearance(theme);
            setAppearanceStatus('Personal panel size loaded from Firebase.', 'ok');
          };
          appearanceRef.on('value', appearanceListener, error => {
            setAppearanceStatus(`Could not load panel size: ${error?.message || error}`, 'err');
          });
          setAppearanceStatus('Loading personal panel size…');
        } catch (error) {
          stopAppearanceSync();
          setAppearanceStatus(`Could not start panel size sync: ${error?.message || error}`, 'err');
        }
      };

      fillAndApplyAppearance(APPEARANCE_DEFAULTS);
      setAppearanceStatus('Sign in to load your personal panel size.');
      const autoDispatchNumberToggle = $('__swpAutoDispatchNumber');
      const autoTransitNumberToggle = $('__swpAutoTransitNumber');
      autoDispatchNumberToggle.checked = autoDispatchNumberEnabled;
      autoTransitNumberToggle.checked = autoTransitNumberEnabled;
      $('__swpStonePermitNumber').value = stonePermitNumber;
      $('__swpTransitPermitNumber').value = transitPermitNumber;
      $('__swpPermitNumbersSave').disabled = true;
      $('__swpPermitNumbersSave').addEventListener('click', async () => {
        if (permitNumbersSaveBusy) return;
        const stoneValue = $('__swpStonePermitNumber').value.trim();
        const transitValue = $('__swpTransitPermitNumber').value.trim();
        permitNumbersSaveBusy = true;
        $('__swpPermitNumbersSave').disabled = true;
        setPermitNumbersStatus('Saving permit numbers to Firebase…');
        try {
          await getPermitNumbersRefForCurrentUser().set({
            stoneEpermitNumber: stoneValue,
            transitPermitNumber: transitValue
          });
          stonePermitNumber = stoneValue;
          transitPermitNumber = transitValue;
          setPermitNumbersStatus('Permit numbers saved to Firebase.', 'ok');
        } catch (error) {
          setPermitNumbersStatus(
            `Could not save permit numbers: ${error?.message || error}`,
            'err'
          );
        } finally {
          permitNumbersSaveBusy = false;
          $('__swpPermitNumbersSave').disabled = !permitNumbersReady;
        }
      });
      autoDispatchNumberToggle.addEventListener('change', () => {
        autoDispatchNumberEnabled = autoDispatchNumberToggle.checked;
        try {
          localStorage.setItem(AUTO_DISPATCH_NUMBER_KEY, autoDispatchNumberEnabled ? '1' : '0');
          setAppearanceStatus('Dispatch auto-calculate setting saved locally.', 'ok');
        } catch (error) {
          setAppearanceStatus(`Could not save Dispatch auto-calculate setting: ${error?.message || error}`, 'err');
        }
      });
      autoTransitNumberToggle.addEventListener('change', () => {
        autoTransitNumberEnabled = autoTransitNumberToggle.checked;
        try {
          localStorage.setItem(AUTO_TRANSIT_NUMBER_KEY, autoTransitNumberEnabled ? '1' : '0');
          setAppearanceStatus('Transit auto-calculate setting saved locally.', 'ok');
        } catch (error) {
          setAppearanceStatus(`Could not save Transit auto-calculate setting: ${error?.message || error}`, 'err');
        }
      });

      const renderSideBadge = (side) => {
        const el = $('__swpSideBadge');
        if (!el) return;
        if (side === 'stone') {
          el.innerHTML = `${svgIcon('mountain', 12)}<span>Stone</span>`;
          el.style.color = '#22c55e';
          el.style.background = '#14532d';
        } else if (side === 'transit') {
          el.innerHTML = `${svgIcon('truck', 13)}<span>Transit</span>`;
          el.style.color = '#fbbf24';
          el.style.background = '#451a03';
        } else {
          el.innerHTML = svgIcon('help', 13);
          el.style.color = '#94a3b8';
          el.style.background = '#1e293b';
        }
        el.style.display = 'inline-flex';
        el.style.alignItems = 'center';
        el.style.gap = '4px';
      };
      renderSideBadge(currentSide);

      const lockField = (id, lblId, locked, lockedTitle = '', normalTitle = '') => {
        const el = $(id);
        const lbl = $(lblId);
        if (!el) return;
        el.disabled = !!locked;
        el.title = locked ? lockedTitle : normalTitle;
        if (lbl) {
          lbl.classList.toggle('swp-locked', !!locked);
          updateLabelIcons(lbl);
        }
      };

      /* Transit-locked fields: destination and vehicle type */
      const TRANSIT_LOCKED_FIELDS = [
        ['__swpDest',  '__swpDestLbl'],
        ['__swpVType', '__swpVTypeLbl'],
      ];
      const applyTransitLocks = (on) => {
        lockField('__swpLic', '__swpLicLbl', false, '', '');
        lockField('__swpPhn', '__swpPhnLbl', false, '', '');
        TRANSIT_LOCKED_FIELDS.forEach(([id, lblId]) => {
          lockField(id, lblId, on, 'Locked — not editable on Transit side', '');
        });
      };

      const updateButtonLocks = () => {
        const stoneBtn   = $('__swpLoadStone');
        const transitBtn = $('__swpLoadTransit');
        const unlockBtn  = $('__swpUnlock');
        if (!stoneBtn || !transitBtn || !unlockBtn) return;

        const stoneLocallyLocked = lockedSide === 'transit';
        const transitLocallyLocked = lockedSide === 'stone';
        stoneBtn.disabled = stoneLocallyLocked;
        transitBtn.disabled = transitLocallyLocked;
        stoneBtn.title = stoneLocallyLocked
          ? 'Locked — Transit is active. Unlock with password.'
          : 'Load Stone Pass list';
        transitBtn.title = transitLocallyLocked
          ? 'Locked — Stone is active. Unlock with password.'
          : 'Load Transit Pass list';
        unlockBtn.style.display = lockedSide ? 'inline-flex' : 'none';
      };

      const PAGE_LABELS = { swap: 'Swap', mimas: 'LOGIN', history: 'History' };

      const updatePageLocks = () => {
        ['swap', 'mimas', 'history'].forEach(page => {
          const pane = panel.querySelector(`.swp-tabpane[data-pane="${page}"]`);
          const tab = panel.querySelector(`.swp-tab[data-tab="${page}"]`);
          const notice = pane?.querySelector('[data-lock-notice]');
          if (!pane || !tab || !notice) return;

          const label = PAGE_LABELS[page];
          const locked = !menuLockReady || remoteMenuLocks[page] === true;
          tab.disabled = locked;
          tab.title = menuLockReady
            ? (locked ? `${label} page locked by administrator` : `Open ${label} page`)
            : 'Waiting for online lock status';
          notice.hidden = !locked;
          notice.replaceChildren();
          if (menuLockReady) {
            notice.insertAdjacentHTML('beforeend', svgIcon('lock', 15));
            const text = document.createElement('span');
            text.textContent = `${label} page is locked by the administrator.`;
            notice.appendChild(text);
          } else {
            notice.textContent = menuLockMessage;
          }

          pane.querySelectorAll('button, input, select, textarea').forEach(control => {
            if (locked) {
              if (control.__menuLockWasDisabled === undefined) {
                control.__menuLockWasDisabled = control.disabled;
              }
              control.disabled = true;
            } else if (control.__menuLockWasDisabled !== undefined) {
              control.disabled = control.__menuLockWasDisabled;
              delete control.__menuLockWasDisabled;
            }
          });
        });

        const activeTab = panel.querySelector('.swp-tab[data-tab].swp-active');
        if (menuLockReady && activeTab && remoteMenuLocks[activeTab.dataset.tab]) {
          panel.querySelector('.swp-tab[data-tab="api"]').click();
        }
      };

      const isPageLocked = page => !menuLockReady || remoteMenuLocks[page] === true;

      const applyRemoteMenuLocks = (value) => {
        remoteMenuLocks = {
          swap: value?.swap === true,
          mimas: value?.mimas === true,
          history: value?.history === true
        };
        menuLockReady = true;
        menuLockMessage = '';
        updatePageLocks();
        renderPdfHistoryEntries();
      };

      const stopMenuLockSync = () => {
        if (menuLockRef && menuLockListener) {
          menuLockRef.off('value', menuLockListener);
        }
        menuLockRef = null;
        menuLockListener = null;
      };

      const startMenuLockSync = async (user) => {
        stopMenuLockSync();
        stopAppearanceSync();
        stopPermitNumbersSync();
        stopSwapActivitySync();
        fillAndApplyAppearance(APPEARANCE_DEFAULTS);
        remoteMenuLocks = { swap: false, mimas: false, history: false };
        menuLockReady = false;
        menuLockMessage = 'Checking online page-lock status…';
        updateButtonLocks();
        updatePageLocks();

        if (!user) {
          startAppearanceSync(null);
          startPermitNumbersSync(null);
          return;
        }
        setAppearanceStatus('Connecting to personal settings…');

        try {
          if (typeof firebase.database !== 'function') {
            await loadScript(firebaseScriptUrl('firebase-database'));
          }
          if (typeof firebaseApp.database !== 'function') {
            throw new Error('Firebase Realtime Database SDK did not initialize');
          }
          if (auth.currentUser?.uid !== user.uid) return;
          const database = firebaseApp.database();
          startSwapActivitySync(user, database);
          const forceWebSockets = database.INTERNAL?.forceWebSockets;
          if (typeof forceWebSockets === 'function') {
            database.INTERNAL.forceWebSockets();
          } else {
            console.warn('[swap] Firebase WebSocket transport override is unavailable; using the SDK default.');
          }
          startAppearanceSync(user);
          startPermitNumbersSync(user);
          menuLockRef = database.ref('controls/menuLocks');
          menuLockListener = snapshot => {
            applyRemoteMenuLocks(snapshot.val() || {});
            if (!isPageLocked('history')) {
              getPdfHistoryRef()
                .then(syncPdfHistoryAdminIndex)
                .catch(error => {
                  console.error('[swap] PDF history index sync failed:', error);
                  setPdfHistoryStatus(`Could not sync history index: ${error?.message || error}`, 'err');
                });
            }
          };
          menuLockRef.on('value', menuLockListener, error => {
            menuLockReady = false;
            menuLockMessage = 'Online lock service is unavailable; page access is disabled.';
            updatePageLocks();
            setStatusList(`Online menu lock sync failed: ${error?.message || error}`, 'err');
          });
          window.__swpMenuLockCleanup = () => {
            stopMenuLockSync();
            stopAppearanceSync();
            stopPermitNumbersSync();
            stopSwapActivitySync();
          };
        } catch (e) {
          menuLockReady = false;
          menuLockMessage = 'Online lock service is unavailable; page access is disabled.';
          updatePageLocks();
          setStatusList(`Online menu lock setup failed: ${e?.message || e}`, 'err');
          setAppearanceStatus(`Firebase settings setup failed: ${e?.message || e}`, 'err');
          setPermitNumbersStatus(`Firebase settings setup failed: ${e?.message || e}`, 'err');
        }
      };

      const renderList = (filter = '') => {
        const f = filter.toLowerCase();
        const shown = listRows.filter(r => !f ||
          String(getRowPassCode(r)).toLowerCase().includes(f) ||
          String(r.vehicle_number || '').toLowerCase().includes(f) ||
          String(r.mineral_name || '').toLowerCase().includes(f) ||
          String(r.sp_no || '').toLowerCase().includes(f) ||
          String(r.driver_name || '').toLowerCase().includes(f)
        );
        const listEl = $('__swpList');
        if (!listEl) return;
        if (!shown.length) {
          listEl.innerHTML = '<div class="swp-empty">no rows match</div>';
          return;
        }
        listEl.innerHTML = shown.map((r, i) => {
          const sel = getRowId(r) === SWAPS.targetId ? ' swp-selected' : '';
          return `<div class="swp-row${sel}" data-idx="${i}">
            <div class="swp-row-id">${getRowPassCode(r)}</div>
            <div class="swp-row-sub">${getRowMineral(r)} · ${getRowVehicle(r)}${r.quantity ? ' · ' + r.quantity + ' ' + (r.mineral_unit || '') : ''}${r.driver_name ? ' · ' + r.driver_name : ''}</div>
          </div>`;
        }).join('');
        listEl.querySelectorAll('[data-idx]').forEach(el => {
          el.onclick = () => selectRow(shown[+el.dataset.idx]);
        });
      };

      const selectRow = (r) => {
        if (!r) return;
        if (isPageLocked('swap')) {
          setStatusList('Swap page is locked by administrator', 'err');
          return;
        }
        clearPdfShareUrl();
        SWAPS.targetId = getRowId(r);
        SWAPS.targetPassCode = r.pass_code || r.transit_no || r.dispatch_id || null;
        window.__SWP_REFRESH_SELECTED_PASS_QR?.(SWAPS.targetId, currentSide);
        recordSwapActivity('selected_row');

        $('__swpSel').textContent = getRowPassCode(r);

        const isTransit = currentSide === 'transit';

        const cacheKey = r.dispatch_id || r.pass_code || r.transit_no || r.id;
        const cached = DETAIL_CACHE[cacheKey] || DETAIL_CACHE[r.id];
        const src = cached || r;
        const autoNumberWarnings = [];
        const setPassNumberInput = (id, value, enabled, side, label) => {
          const input = $(id);
          const current = String(value || '');
          input.value = current;
          if (!enabled) return;
          const incremented = incrementPassNumber(current, side);
          if (incremented === null) {
            autoNumberWarnings.push(`${label} auto-calculate skipped: number format is not recognized.`);
            return;
          }
          input.value = incremented;
        };

        teardownLiveForm();
        editState.rowRef = r;
        editState.cached = cached || null;
        editState.rawDetailResponse =
          DETAIL_RESPONSE_CACHE[cacheKey] || DETAIL_RESPONSE_CACHE[r.id] || null;
        editState.originalDistance = String(src.travel_distance ?? '');
        editState.originalHours    = String(src.travel_hours ?? '');
        editState.originalStart    = String(src.start_datetime ?? '');
        editState.originalEnd      = String(src.end_datetime ?? '');
        editState.lastComputedMinutes = parseHoursToMinutes(src.travel_hours) || null;
        editState.routeDurationMinutes = editState.lastComputedMinutes;
        editState.routeDurationSource = editState.lastComputedMinutes == null ? null : 'original';

        const vlist = Array.isArray(src.vehicles) ? src.vehicles : [];
        const v0 = vlist[0] || {};

        approvedQtyInputEdited = false;
        const savedApprovedQty = [
          src.total_quantity,
          src.approved_quantity,
          src.total_approved_qty
        ].find(value => value != null && String(value).trim() !== '');
        $('__swpApprovedQty').value = savedApprovedQty == null ? '' : String(savedApprovedQty);
        $('__swpSp').value       = src.sp_no || '';
        $('__swpVeh').value      = src.vehicle_number || '';
        $('__swpVType').value    = v0.vehicle ?? src.vehicle ?? '';
        $('__swpQty').value      = v0.quantity_per_trip ?? src.quantity ?? '';
        updateShareQuantitySummary();
        $('__swpDrv').value      = src.driver_name || '';
        $('__swpLic').value      = getDriverLicense(src);
        $('__swpPhn').value      = src.driver_number || '';
        $('__swpDest').value     = src.location || '';
        $('__swpCons').value     = src.consignee_name || '';
        $('__swpConsAddr').value = src.consignee_address || '';
        $('__swpVia').value      = src.travel_via || '';
        /* stone: dispatch_id is a string like DISP… — use it as the dispatch number */
        setPassNumberInput(
          '__swpTn', src.pass_code || src.transit_no,
          isTransit && autoTransitNumberEnabled, 'transit', 'Transit'
        );
        setPassNumberInput(
          '__swpDisp', readDispatchNo(src),
          !isTransit && autoDispatchNumberEnabled, 'stone', 'Dispatch'
        );

        $('__swpDist').value  = editState.originalDistance;
        $('__swpHrs').value   = editState.originalHours;
        $('__swpStart').value = editState.originalStart;
        $('__swpEnd').value   = editState.originalEnd;

        /* re-arm GPS check for the new plate */
        resetGpsGate();

        [ '__swpDist','__swpHrs','__swpStart','__swpEnd' ].forEach(id => setFieldAuto($(id), false));

        $('__swpTnWrap').style.display   = isTransit ? '' : 'none';
        $('__swpDispWrap').style.display = isTransit ? 'none' : '';
        $('__swpTransitMinWrap').style.display = isTransit ? '' : 'none';
        $('__swpViaWrap').style.display = isTransit ? 'none' : '';
        $('__swpMinWrap').style.display  = isTransit ? 'none' : '';
        $('__swpMidWrap').style.display  = isTransit ? 'none' : '';
        const destMapButton = $('__swpDestMap');
        const consigneeMapButton = $('__swpConsAddrMap');
        if (destMapButton) {
          destMapButton.style.display = isTransit ? 'none' : '';
          destMapButton.disabled = isTransit;
          destMapButton.hidden = isTransit;
          destMapButton.textContent = 'Get & Map';
        }
        if (consigneeMapButton) {
          consigneeMapButton.style.display = isTransit ? '' : 'none';
          consigneeMapButton.disabled = !isTransit;
          consigneeMapButton.hidden = !isTransit;
          consigneeMapButton.textContent = 'Get & Map';
        }

        if (isTransit) {
          let curVariety = null;
          try {
            const v = typeof src.mineral_variety === 'string' ? JSON.parse(src.mineral_variety) : src.mineral_variety;
            if (Array.isArray(v)) curVariety = v[0];
          } catch {}
          const sel = $('__swpTransitMin');
          sel.value = TRANSIT_MINERALS.some(m => m.name === curVariety) ? curVariety : 'Rough Stone';
          sel.disabled = false;
          applyTransitLocks(true);
          lockField('__swpDrv', '__swpDrvLbl', false, '', '');
        } else {
          $('__swpMin').value = src.mineral_name || '';
          $('__swpMin').disabled = false;
          $('__swpMin').title = '';
          $('__swpMinLbl').classList.remove('swp-locked');

          $('__swpMid').value = src.mineral_id || '';
          $('__swpMid').disabled = false;
          $('__swpMid').title = '';
          $('__swpMidLbl').classList.remove('swp-locked');

          applyTransitLocks(false);
        }

        showPage('edit');

        if (!cached && ds && hasMethod(ds, 'post')) {
          setStatus('loading detail…', '');
          const numericId = (typeof r.id === 'number') ? r.id : Number(r.id);
          if (!numericId || isNaN(numericId)) {
            setStatus(
              ['no numeric id on row — cannot fetch detail', ...autoNumberWarnings].join(' · '),
              'err'
            );
          } else {
            const editUrl = isTransit ? '/api/edit/transitpass' : '/api/edit/dispatch';
            const detailBody = isTransit
              ? { pass_id: numericId }
              : { dispatch_id: numericId };
            try {
              ds.post(editUrl, detailBody).subscribe({
                next: res => {
                  const d = res?.Data?.[0];
                  if (!d) {
                    setStatus(['detail response empty', ...autoNumberWarnings].join(' · '), 'err');
                    return;
                  }
                  const ck = d.dispatch_id || d.pass_code || d.transit_no || d.id;
                  if (ck && !DETAIL_CACHE[ck]) DETAIL_CACHE[ck] = JSON.parse(JSON.stringify(d));
                  if (d.id != null && !DETAIL_CACHE[d.id]) DETAIL_CACHE[d.id] = DETAIL_CACHE[ck];
                  if (ck) DETAIL_RESPONSE_CACHE[ck] = JSON.parse(JSON.stringify(res));
                  if (d.id != null) DETAIL_RESPONSE_CACHE[d.id] = DETAIL_RESPONSE_CACHE[ck];

                  editState.cached = d;
                  editState.rawDetailResponse = res;
                  editState.originalDistance = String(d.travel_distance ?? '');
                  editState.originalHours    = String(d.travel_hours ?? '');
                  editState.originalStart    = String(d.start_datetime ?? '');
                  editState.originalEnd      = String(d.end_datetime ?? '');
                  editState.lastComputedMinutes = parseHoursToMinutes(d.travel_hours) || null;
                  editState.routeDurationMinutes = editState.lastComputedMinutes;
                  editState.routeDurationSource = editState.lastComputedMinutes == null ? null : 'original';

                  const dv = Array.isArray(d.vehicles) ? (d.vehicles[0] || {}) : {};

                  const refreshedApprovedQty = [
                    d.total_quantity,
                    d.approved_quantity,
                    d.total_approved_qty
                  ].find(value => value != null && String(value).trim() !== '');
                  if (!approvedQtyInputEdited) {
                    $('__swpApprovedQty').value = refreshedApprovedQty == null
                      ? ''
                      : String(refreshedApprovedQty);
                  }
                  $('__swpSp').value       = d.sp_no          || $('__swpSp').value;
                  $('__swpVeh').value      = d.vehicle_number || $('__swpVeh').value;
                  $('__swpVType').value    = dv.vehicle ?? d.vehicle ?? $('__swpVType').value;
                  $('__swpQty').value      = dv.quantity_per_trip ?? d.quantity ?? $('__swpQty').value;
                  updateShareQuantitySummary();
                  $('__swpDrv').value      = d.driver_name    || '';
                  $('__swpLic').value      = getDriverLicense(d);
                  $('__swpPhn').value      = d.driver_number  || '';
                  $('__swpDest').value     = d.location          || '';
                  $('__swpCons').value     = d.consignee_name    || '';
                  $('__swpConsAddr').value = d.consignee_address || '';
                  $('__swpVia').value      = d.travel_via        || '';
                  autoNumberWarnings.length = 0;
                  setPassNumberInput(
                    '__swpTn', d.pass_code || d.transit_no,
                    isTransit && autoTransitNumberEnabled, 'transit', 'Transit'
                  );
                  setPassNumberInput(
                    '__swpDisp', readDispatchNo(d),
                    !isTransit && autoDispatchNumberEnabled, 'stone', 'Dispatch'
                  );
                  $('__swpDist').value  = editState.originalDistance;
                  $('__swpHrs').value   = editState.originalHours;
                  $('__swpStart').value = editState.originalStart;
                  $('__swpEnd').value   = editState.originalEnd;

                  resetGpsGate();

                  if (!isTransit) {
                    if (d.mineral_name) $('__swpMin').value = d.mineral_name;
                    if (d.mineral_id)   $('__swpMid').value = d.mineral_id;
                  } else {
                    let curVariety = null;
                    try {
                      const v = typeof d.mineral_variety === 'string' ? JSON.parse(d.mineral_variety) : d.mineral_variety;
                      if (Array.isArray(v)) curVariety = v[0];
                    } catch {}
                    const sel = $('__swpTransitMin');
                    sel.value = TRANSIT_MINERALS.some(m => m.name === curVariety) ? curVariety : 'Rough Stone';
                    applyTransitLocks(true);
                    lockField('__swpDrv', '__swpDrvLbl', false, '', '');
                  }

                  const bound = bindLiveForm();
                  const detailsMessage = bound
                      ? 'details loaded — live form bound (distance fires on blur)'
                      : 'details loaded — edit then Apply';
                  setStatus(
                    [detailsMessage, ...autoNumberWarnings].join(' · '),
                    autoNumberWarnings.length ? 'warn' : 'ok'
                  );
                },
                error: e => {
                  const msg = e?.message || e?.statusText || 'HTTP error';
                  setStatus(
                    [`detail fetch failed (${msg}) — click row on site once`, ...autoNumberWarnings].join(' · '),
                    'err'
                  );
                }
              });
            } catch (e) {
              setStatus(
                [`detail fetch error: ${e?.message || e}`, ...autoNumberWarnings].join(' · '),
                'err'
              );
            }
          }
        } else if (cached) {
          const bound = bindLiveForm();
          const detailsMessage = bound
              ? 'details from cache — live form bound'
              : 'details from cache';
          setStatus(
            [detailsMessage, ...autoNumberWarnings].join(' · '),
            autoNumberWarnings.length ? 'warn' : 'ok'
          );
        } else {
          setStatus(
            ['no detail — click row on site once, then re-select', ...autoNumberWarnings].join(' · '),
            autoNumberWarnings.length ? 'warn' : ''
          );
        }
      };

      /* ── Auto-PDF helper ── */
      const clickRowPdfButton = (rowId) => {
        const liveComp = getFreshComp() || comp;
        installPdfHooks(liveComp?.dispatchPdfService);
        swpInstallPdfRoutePatch();
        syncPdfRows(liveComp?.dataSource?.data);

        const row = listRows.find(x => getRowId(x) === rowId);
        if (!row) { console.warn('[auto-pdf] row not in listRows', rowId); return false; }
        const passCode = getRowPassCode(row);
        const passCodes = [...new Set([passCode, SWAPS.targetPassCode].filter(Boolean).map(String))];

        let rowEl = [...document.querySelectorAll('mat-row')]
          .find(el => passCodes.some(code => el.textContent.includes(code)));

        if (!rowEl) {
          const idx = listRows.findIndex(x => getRowId(x) === rowId);
          if (idx >= 0) {
            const rows = document.querySelectorAll('mat-table mat-row');
            rowEl = rows[idx] || null;
          }
        }
        if (!rowEl) { console.warn('[auto-pdf] row DOM not found for', passCode); return false; }

        let pdfBtn = [...rowEl.querySelectorAll('mat-cell.mat-column-actions button')]
          .find(b => /fa-file-pdf-o|Download Dispatch/i.test(b.innerHTML + ' ' + (b.getAttribute('mattooltip') || '')));

        if (!pdfBtn) {
          pdfBtn = [...rowEl.querySelectorAll('button')]
            .find(b => /fa-file-pdf-o/i.test(b.innerHTML));
        }
        if (!pdfBtn) { console.warn('[auto-pdf] PDF button not found on row', passCode); return false; }

        rowEl.style.outline = '2px solid #22c55e';
        setTimeout(() => { rowEl.style.outline = ''; }, 1500);

        pdfBtn.click();
        return true;
      };

      $('__swpSearch').oninput = e => renderList(e.target.value);

      const loadSide = async (side) => {
        if (isPageLocked('swap')) {
          setStatusList('Swap page is locked by administrator', 'err');
          return;
        }
        if (lockedSide && lockedSide !== side) {
          setStatusList(`${lockedSide} is locked in. Unlock with password to switch.`, 'err', 'lock');
          return;
        }

        currentSide = side;
        window.__SWP_REFRESH_SELECTED_PASS_QR?.(SWAPS.targetId, currentSide);
        const isTransitSide = side === 'transit';
        const destMapButton = $('__swpDestMap');
        const consigneeMapButton = $('__swpConsAddrMap');
        if (destMapButton) {
          destMapButton.style.display = isTransitSide ? 'none' : '';
          destMapButton.disabled = isTransitSide;
          destMapButton.hidden = isTransitSide;
          destMapButton.textContent = 'Get & Map';
        }
        if (consigneeMapButton) {
          consigneeMapButton.style.display = isTransitSide ? '' : 'none';
          consigneeMapButton.disabled = !isTransitSide;
          consigneeMapButton.hidden = !isTransitSide;
          consigneeMapButton.textContent = 'Get & Map';
        }
        renderSideBadge(side);
        recordSwapActivity(`loading_${side}_list`);
        setStatusList(`loading ${side}…`, '');
        const t0 = performance.now();

        const liveComp = getFreshComp() || comp;
        installPdfHooks(liveComp?.dispatchPdfService);
        const ctorName = liveComp?.constructor?.name || '';
        const liveRegion = liveComp?.regionService || region;

        let rows = [];
        let via = '';
        let errReason = '';

        try {
          if (side === 'transit') {
            if (/Transit/i.test(ctorName) && liveComp.dataSource?.data?.length) {
              rows = liveComp.dataSource.data;
              via = `in-memory (${ctorName})`;
            } else {
              via = 'GET /api/list/transitpass';
              const res = await window.__origFetch(
                '/0.2/api/list/transitpass',
                { method: 'GET', headers: { Accept: 'application/json' }, credentials: 'same-origin' }
              );
              if (!res.ok) {
                errReason = `HTTP ${res.status} ${res.statusText}`;
                throw new Error(errReason);
              }
              const json = await res.json();
              rows = json?.Data || json?.data || [];
              if (!Array.isArray(rows)) {
                errReason = 'response did not contain Data[] array';
                rows = [];
              }
            }
          } else {
            if (/Dispatch/i.test(ctorName) && liveComp.dataSource?.data?.length) {
              rows = liveComp.dataSource.data;
              via = `in-memory (${ctorName})`;
            } else {
              via = 'region.getCreateDispatchList()';
              if (typeof liveRegion?.getCreateDispatchList === 'function') {
                const r = await liveRegion.getCreateDispatchList().toPromise();
                rows = r?.Data || r?.data || [];
              } else {
                via = 'GET /api/list/dispatchslips';
                const res = await window.__origFetch(
                  '/0.2/api/list/dispatchslips',
                  { method: 'GET', headers: { Accept: 'application/json' }, credentials: 'same-origin' }
                );
                if (!res.ok) {
                  errReason = `HTTP ${res.status} ${res.statusText}`;
                  throw new Error(errReason);
                }
                const json = await res.json();
                rows = json?.Data || json?.data || [];
              }
            }
          }
        } catch (e) {
          const msg = errReason || e?.message || String(e);
          recordSwapActivity(`load_${side}_list_failed`);
          setStatusList(`${side} load failed: ${msg}`, 'err');
          return;
        }

        listRows = rows;
        recordSwapActivity(`loaded_${side}_list`);
        const ms = Math.round(performance.now() - t0);
        renderList($('__swpSearch').value);

        if (rows.length) {
          lockedSide = side;
          updateButtonLocks();
          setStatusList(`${side} — ${listRows.length} rows in ${ms}ms via ${via} — LOCKED`, 'ok', 'lock');
        } else {
          setStatusList(`${side} — 0 rows in ${ms}ms via ${via}`, 'err');
        }
      };

      $('__swpLoadTransit').onclick = () => loadSide('transit');
      $('__swpLoadStone').onclick   = () => loadSide('stone');

      let driverDirectory = null;
      const setDriverStatus = (message, isError = false) => {
        const status = $('__swpDriverStatus');
        status.textContent = message;
        status.style.color = isError ? '#f87171' : '';
      };
      $('__swpDrv').addEventListener('input', () => setDriverStatus(''));
      const fetchDriverDirectory = async () => {
        const headers = swpGetRouteAuthHeaders();
        delete headers['Content-Type'];
        headers.Accept = 'application/json, text/plain, */*';
        const response = await (window.__origFetch || fetch.bind(window))(
          '/0.2/api/list_driver',
          {
            method: 'GET',
            headers,
            credentials: 'include',
            cache: 'no-store',
            referrer: `${location.origin}/dist/driverlist`
          }
        );
        if (!response.ok) {
          throw new Error(`Driver list request failed: HTTP ${response.status}`);
        }
        const payload = await response.json();
        if (payload?.isSuccess === false) {
          throw new Error(payload.message || payload.value || 'MIMAS rejected the driver list request');
        }
        const records = payload?.Data ?? payload?.data;
        if (!Array.isArray(records)) {
          throw new Error('Driver list response did not contain a Data array');
        }
        driverDirectory = records.filter(record =>
          record &&
          String(record.status || '').trim().toLowerCase() === 'active' &&
          String(record.name || '').trim()
        );
        const options = $('__swpDriverOptions');
        options.replaceChildren();
        driverDirectory.forEach(record => {
          const option = document.createElement('option');
          option.value = String(record.name).trim();
          const details = [record.licence, record.mobile_no].filter(Boolean).join(' · ');
          if (details) option.label = details;
          options.appendChild(option);
        });
        return driverDirectory;
      };
      const renderDriverPicker = () => {
        const results = $('__swpDriverResults');
        const query = $('__swpDriverSearch').value.trim().toLowerCase();
        const matches = (driverDirectory || []).filter(driver =>
          [driver.name, driver.licence, driver.mobile_no]
            .some(value => String(value || '').toLowerCase().includes(query))
        );
        results.replaceChildren();
        $('__swpDriverResultsStatus').textContent =
          `${matches.length} of ${(driverDirectory || []).length} active drivers`;
        if (!matches.length) {
          const empty = document.createElement('div');
          empty.className = 'swp-empty';
          empty.textContent = 'No matching drivers. You can still enter a new name manually.';
          results.appendChild(empty);
          return;
        }
        matches.forEach(driver => {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'swp-btn';
          button.style.cssText =
            'width:100%;min-height:40px;height:auto;flex:0 0 auto;display:flex;' +
            'flex-direction:column;align-items:flex-start;gap:3px;text-align:left;' +
            'white-space:normal;overflow:visible;padding:6px';
          const name = document.createElement('span');
          name.style.cssText =
            'display:block;width:100%;font-weight:700;line-height:1.3;' +
            'white-space:normal;overflow-wrap:anywhere';
          name.textContent = String(driver.name).trim();
          const details = document.createElement('span');
          details.style.cssText =
            'display:block;width:100%;color:#94a3b8;font-size:9px;line-height:1.3;' +
            'text-align:left;white-space:normal;overflow-wrap:anywhere';
          details.textContent = [
            driver.licence ? `Licence: ${driver.licence}` : '',
            driver.mobile_no ? `Mobile: ${driver.mobile_no}` : ''
          ].filter(Boolean).join(' · ');
          button.append(name, details);
          button.addEventListener('click', () => {
            $('__swpDrv').value = String(driver.name).trim();
            $('__swpLic').value = String(driver.licence ?? '').trim();
            $('__swpPhn').value = String(driver.mobile_no ?? '').trim();
            ['__swpDrv', '__swpLic', '__swpPhn'].forEach(id => {
              $(id).dispatchEvent(new Event('input', { bubbles: true }));
              $(id).dispatchEvent(new Event('change', { bubbles: true }));
            });
            $('__swpDriverPicker').style.display = 'none';
            setDriverStatus('Driver name, licence number, and mobile number filled from MIMAS.');
          });
          results.appendChild(button);
        });
      };
      $('__swpDriverSearch').addEventListener('input', renderDriverPicker);
      $('__swpDriverClose').addEventListener('click', () => {
        $('__swpDriverPicker').style.display = 'none';
      });
      $('__swpDriverDetails').addEventListener('click', async () => {
        const button = $('__swpDriverDetails');
        button.disabled = true;
        $('__swpDriverPicker').style.display = '';
        $('__swpDriverResultsStatus').textContent = 'Loading active drivers from MIMAS…';
        $('__swpDriverResults').replaceChildren();
        try {
          const drivers = await fetchDriverDirectory();
          $('__swpDriverSearch').value = '';
          renderDriverPicker();
          setDriverStatus(`Loaded ${drivers.length} active drivers. Search and select a driver.`);
          $('__swpDriverSearch').focus();
        } catch (error) {
          console.error('[swap] Could not load MIMAS driver list:', error);
          const message = error?.message || 'Could not load drivers from MIMAS';
          $('__swpDriverResultsStatus').textContent = message;
          setDriverStatus(message, true);
        } finally {
          button.disabled = false;
        }
      });

      $('__swpUnlock').onclick = () => {
        const pwd = prompt('Enter unlock password:');
        if (pwd === null) return;
        if (pwd === UNLOCK_PASSWORD) {
          lockedSide = null;
          updateButtonLocks();
          setStatusList('Unlocked — you can switch sides now', 'ok', 'unlock');
        } else {
          setStatusList('Wrong password', 'err');
        }
      };

      const autoDetectSide = () => {
        const liveComp = getFreshComp();
        if (!liveComp) return null;
        const ctorName = liveComp?.constructor?.name || '';

        if (/Transit/i.test(ctorName)) return 'transit';
        if (/Dispatch/i.test(ctorName)) return 'stone';

        const headers = [...document.querySelectorAll('mat-header-cell')]
          .map(h => h.textContent.trim()).join('|');
        if (/Transit Number/i.test(headers)) return 'transit';
        if (/Dispatch/i.test(headers)) return 'stone';

        return null;
      };

      const applyAutoLock = () => {
        const detected = autoDetectSide();
        if (!detected) return;

        if (lockedSide === null) {
          lockedSide = detected;
          currentSide = detected;
          renderSideBadge(detected);
          updateButtonLocks();
          setStatusList(
            `Auto-detected ${detected} page — ${detected === 'stone' ? 'Transit' : 'Stone'} button locked. Click Unlock to switch.`,
            'ok',
            'search'
          );
        } else if (lockedSide !== detected) {
          lockedSide = detected;
          currentSide = detected;
          renderSideBadge(detected);
          updateButtonLocks();
          setStatusList(
            `Page changed to ${detected} — auto-locked. Click Unlock to unlock.`,
            'ok',
            'search'
          );
        }
      };

      updateButtonLocks();

      let tries = 0;
      const detectNow = () => {
        if (autoDetectSide()) {
          applyAutoLock();
        } else if (tries++ < 10) {
          setTimeout(detectNow, 300);
        }
      };
      detectNow();

      let lastDetectedCtor = comp?.constructor?.name || '';
      const pageWatch = setInterval(() => {
        if (!document.getElementById('__swapPanel')) {
          clearInterval(pageWatch);
          return;
        }
        const liveComp = getFreshComp();
        installPdfHooks(liveComp?.dispatchPdfService);
        const ctorNow = liveComp?.constructor?.name || '';
        if (ctorNow && ctorNow !== lastDetectedCtor) {
          lastDetectedCtor = ctorNow;
          applyAutoLock();
        }
      }, 1500);

      /* ═══════════════════════════════════════════════════════
        17. AUTO-FILL WIRING
        ═══════════════════════════════════════════════════════ */
      const distEl = $('__swpDist');

      let lastDistanceTriggered = null;

      const triggerDistanceOnce = () => {
        const raw = distEl.value.trim();
        const d = parseFloat(raw);
        if (!d || d <= 0) { editState.lastComputedMinutes = null; return; }
        if (lastDistanceTriggered === raw) return;
        lastDistanceTriggered = raw;
        scheduleDistanceRecalc();
      };

      distEl.addEventListener('change', triggerDistanceOnce);

      distEl.addEventListener('keydown', e => {
        if (e.key === 'Enter') {
          e.preventDefault();
          e.stopPropagation();
          if (document.activeElement === distEl) {
            distEl.blur();
            if (lastDistanceTriggered !== distEl.value.trim()) triggerDistanceOnce();
          }
        }
      });

      distEl.addEventListener('focus', () => { lastDistanceTriggered = null; });

      distEl.addEventListener('input', () => {
        if (distEl.value.trim() !== lastDistanceTriggered) lastDistanceTriggered = null;
      });

      $('__swpHrs').addEventListener('input', onHoursTyped);
      $('__swpStart').addEventListener('input', onStartTyped);
      $('__swpEnd').addEventListener('input', onEndTyped);
      const updateStartOffset = () => {
        const minutes = getSelectedStartOffsetMinutes();
        if (minutes != null) {
          applyStartOffset(minutes);
        } else if (
          $('__swpStartOffset').value === 'custom' &&
          $('__swpStartCustom').value.trim()
        ) {
          setStatus('Start offset must be between 0 and 50 minutes', 'err');
        }
      };
      $('__swpStartOffset').addEventListener('change', () => {
        const isCustom = $('__swpStartOffset').value === 'custom';
        $('__swpStartCustom').style.display = isCustom ? '' : 'none';
        if (isCustom) {
          $('__swpStartCustom').focus();
        }
        updateStartOffset();
      });
      $('__swpStartCustom').addEventListener('change', updateStartOffset);

      /* ═══════════════════════════════════════════════════════
        18. APPLY HANDLER
        ═══════════════════════════════════════════════════════ */
      $('__swpApply').onclick = () => {
        if (isPageLocked('swap')) {
          setStatus('Swap page is locked by administrator', 'err');
          return;
        }
        const r = listRows.find(x => getRowId(x) === SWAPS.targetId);
        if (!r) { setStatus('select a row first', 'err'); return; }
        const shareQuantityOverride = getShareQuantityOverride();
        if (shareQuantityOverride?.error) {
          setStatus(shareQuantityOverride.error, 'err');
          $('__swpApprovedQty').focus();
          return;
        }
        const isTransit = currentSide === 'transit';
        const applyAddress = isTransit
          ? $('__swpConsAddr')?.value.trim()
          : $('__swpDest')?.value.trim();
        if (applyAddress) {
          window.__SWP_PENDING_DESTINATION = applyAddress;
          window.__SWP_ROUTE_EXPECT_AT = Date.now();
        }
        const cacheKey = r.dispatch_id || r.pass_code || r.transit_no || r.id;
        const cached = DETAIL_CACHE[cacheKey] || DETAIL_CACHE[r.id];
        const sp    = $('__swpSp').value.trim();
        const veh   = $('__swpVeh').value.trim();
        const vtype = $('__swpVType').value.trim();
        const qty   = $('__swpQty').value.trim();

        const changes = [];
        const warnings = [];
        const shareQuantityMessage = shareQuantityOverride
          ? `link quantities total ${shareQuantityOverride.total} MT, used ${shareQuantityOverride.used} MT, remaining ${shareQuantityOverride.remaining} MT`
          : '';
        const destinationAddress = !isTransit ? $('__swpDest').value.trim() : '';
        if (destinationAddress) {
          window.__SWP_PENDING_DESTINATION = destinationAddress;
          window.__SWP_ROUTE_EXPECT_AT = Date.now();
          window.__SWP_LAST_ROUTE = null;
          window.__SWP_LAST_ROUTE_AT = 0;
        } else {
          window.__SWP_PENDING_DESTINATION = '';
        }

        if (sp && sp !== r.sp_no) {
          SWAPS.SP_NO[r.sp_no] = sp;
          changes.push(`sp_no ${r.sp_no} → ${sp}`);
          if (cached) cached.sp_no = sp;
          r.sp_no = sp;
        }
        if (veh && veh !== r.vehicle_number) {
          SWAPS.VEHICLE[r.vehicle_number] = veh;
          changes.push(`vehicle ${r.vehicle_number} → ${veh}`);
          if (cached) cached.vehicle_number = veh;
          r.vehicle_number = veh;
        }

        const cachedV0 = cached && Array.isArray(cached.vehicles) ? (cached.vehicles[0] || {}) : {};
        const curVType = cachedV0.vehicle ?? cached?.vehicle ?? r.vehicle ?? '';
        const curQty   = cachedV0.quantity_per_trip ?? cached?.quantity ?? r.quantity ?? '';

        if (vtype && vtype !== curVType) {
          if (curVType) {
            SWAPS.VEHICLE_TYPE[curVType] = vtype;
            changes.push(`vehicle_type ${curVType} → ${vtype}`);
          } else warnings.push('vehicle_type: no original');
          if (cached) {
            cached.vehicle = vtype;
            if (Array.isArray(cached.vehicles) && cached.vehicles[0]) cached.vehicles[0].vehicle = vtype;
          }
          r.vehicle = vtype;
          if (Array.isArray(r.vehicles) && r.vehicles[0]) r.vehicles[0].vehicle = vtype;
        }

        if (qty && qty !== curQty) {
          if (curQty) {
            SWAPS.QUANTITY[curQty] = qty;
            changes.push(`quantity ${curQty} → ${qty}`);
          } else warnings.push('quantity: no original');
          if (cached) {
            cached.quantity = qty;
            if (Array.isArray(cached.vehicles) && cached.vehicles[0]) cached.vehicles[0].quantity_per_trip = qty;
          }
          r.quantity = qty;
          if (Array.isArray(r.vehicles) && r.vehicles[0]) r.vehicles[0].quantity_per_trip = qty;
        }

        /* NEW: transit_no swap (transit) / dispatch_no swap (stone) */
        if (isTransit) {
          const curTn = cached?.pass_code ?? cached?.transit_no ?? r.pass_code ?? r.transit_no ?? '';
          const newTn = $('__swpTn').value.trim();
          if (newTn && newTn !== curTn) {
            if (curTn) {
              SWAPS.TRANSIT_NO[curTn] = newTn;
              changes.push(`transit_no ${curTn} → ${newTn}`);
            } else warnings.push('transit_no: no original');
            if (cached) { cached.transit_no = newTn; if ('pass_code' in cached) cached.pass_code = newTn; }
            r.transit_no = newTn;
            if ('pass_code' in r) r.pass_code = newTn;
          }
            } else {
          // Stone side: the PDF reads `dispatch_id` (string like DISP…).
          // Use the SAME candidate list that applySwap uses.
          const curDn = readDispatchNo(cached || r) || readDispatchNo(r);
          const newDn = $('__swpDisp').value.trim();
          if (newDn && newDn !== curDn) {
            if (curDn) {
              SWAPS.DISP_NO[curDn] = newDn;
              changes.push(`dispatch_id ${curDn} → ${newDn}`);
            } else {
              warnings.push('dispatch_id: no original — open row on site first, then re-apply');
            }
            if (cached) {
              DISP_FIELD_NAMES.forEach(k => { if (k in cached) cached[k] = newDn; });
              if (isStringDispatchId(cached.dispatch_id)) cached.dispatch_id = newDn;
            }
            DISP_FIELD_NAMES.forEach(k => { if (k in r) r[k] = newDn; });
            if (isStringDispatchId(r.dispatch_id)) r.dispatch_id = newDn;
          }
        }

        const permitField = isTransit ? 'transit_number' : 'epermit_number';
        const permitMap = isTransit ? SWAPS.PERMIT_NO : SWAPS.EPERMIT_NO;
        const currentPermit = cached?.[permitField] ?? r[permitField] ?? '';
        const newPermit = isTransit ? transitPermitNumber : stonePermitNumber;
        if (newPermit && newPermit !== currentPermit) {
          if (currentPermit) {
            permitMap[currentPermit] = newPermit;
            changes.push(`${permitField} ${currentPermit} → ${newPermit}`);
            if (cached) cached[permitField] = newPermit;
            r[permitField] = newPermit;
          } else {
            warnings.push(`${permitField}: no original — open the row on site first, then re-apply`);
          }
        }

        /* DRIVER DETAILS — BOTH SIDES */
        {
          const driverOverrides = Object.assign(
            {},
            EDITED_DRIVER_FIELDS.get(String(SWAPS.targetId)) || {}
          );
          const curDrv = String(cached?.driver_name ?? r.driver_name ?? '').trim();
          const drv = $('__swpDrv').value.trim();
          if (drv && drv !== curDrv) {
            if (curDrv) {
              SWAPS.DRIVER[curDrv] = drv;
              changes.push(`driver ${curDrv} → ${drv}`);
            } else {
              changes.push(`driver set to ${drv}`);
            }
            if (cached) cached.driver_name = drv;
            r.driver_name = drv;
            driverOverrides.driver_name = drv;
          }
          const curLic = getDriverLicense(cached) || getDriverLicense(r);
          const curPhn = String(cached?.driver_number ?? r.driver_number ?? '').trim();
          const lic = $('__swpLic').value.trim();
          const phn = $('__swpPhn').value.trim();

          if (lic && lic !== curLic) {
            if (curLic) {
              SWAPS.LICENCE[curLic] = lic;
              changes.push(`licence ${curLic} → ${lic}`);
            } else {
              changes.push('driver licence set');
            }
            if (cached) {
              cached.driver_license = lic;
              if ('license_number' in cached) cached.license_number = lic;
            }
            r.driver_license = lic;
            driverOverrides.driver_license = lic;
            if ('license_number' in r || (cached && 'license_number' in cached)) {
              r.license_number = lic;
              driverOverrides.license_number = lic;
            }
          }
          if (phn && phn !== curPhn) {
            if (curPhn) {
              SWAPS.PHONE[curPhn] = phn;
              changes.push(`phone ${curPhn} → ${phn}`);
            } else {
              changes.push('driver phone set');
            }
            if (cached) cached.driver_number = phn;
            r.driver_number = phn;
            driverOverrides.driver_number = phn;
          }
          if (Object.keys(driverOverrides).length) {
            EDITED_DRIVER_FIELDS.set(String(SWAPS.targetId), driverOverrides);
          }
        }

        /* DESTINATION / STONE-MINERAL — STONE ONLY */
        if (!isTransit) {
          const curDest = cached?.location ?? r.location ?? '';
          const dest = $('__swpDest').value.trim();
          if (dest && dest !== curDest) {
            if (curDest) {
              SWAPS.DESTINATION[curDest] = dest;
              changes.push(`destination ${curDest} → ${dest}`);
              if (cached) cached.location = dest;
              r.location = dest;
            } else warnings.push('destination: no original — open row on site first, then re-apply');
          }

          const curVia = String(cached?.travel_via ?? r.travel_via ?? '');
          const via = $('__swpVia').value.trim();
          if (via && via !== curVia.trim()) {
            if (curVia) {
              SWAPS.TRAVEL_VIA[curVia] = via;
              changes.push(`via ${curVia.trim()} → ${via}`);
              if (cached) cached.travel_via = via;
              r.travel_via = via;
            } else warnings.push('via: no original — open row on site first, then re-apply');
          }

          const min = $('__swpMin').value.trim();
          const midRaw = $('__swpMid').value.trim();
          const mid = midRaw ? parseInt(midRaw, 10) : NaN;

          if (min && min !== r.mineral_name) {
            SWAPS.MINERAL[r.mineral_name] = min;
            changes.push(`mineral ${r.mineral_name} → ${min}`);
            if (cached) cached.mineral_name = min;
            r.mineral_name = min;
          }
          if (!isNaN(mid) && mid !== r.mineral_id) {
            SWAPS.MINERAL_ID[r.mineral_id] = mid;
            changes.push(`mineral_id ${r.mineral_id} → ${mid}`);
            if (cached) cached.mineral_id = mid;
            r.mineral_id = mid;
          }
        } else {
          /* TRANSIT: write ONLY mineral_variety. */
          const label = $('__swpTransitMin').value || 'Rough Stone';
          const picked = TRANSIT_MINERALS.find(m => m.name === label) || TRANSIT_DEFAULT;

          let curVariety = null;
          try {
            const v = typeof r.mineral_variety === 'string' ? JSON.parse(r.mineral_variety) : r.mineral_variety;
            if (Array.isArray(v)) curVariety = v[0];
          } catch {}

          if (curVariety !== picked.name) {
            SWAPS.TRANSIT_MINERAL[r.mineral_name] = picked;
            changes.push(`mineral_variety ${curVariety || '(none)'} → ${picked.name}`);
          }

          r.mineral_variety = JSON.stringify([picked.name]);
          if (cached) cached.mineral_variety = JSON.stringify([picked.name]);
        }

        /* consignee — both sides */
        const curCons = cached?.consignee_name ?? r.consignee_name ?? '';
        const cons = $('__swpCons').value.trim();
        if (cons && cons !== curCons) {
          if (curCons) {
            SWAPS.CONSIGNEE[curCons] = cons;
            changes.push(`delivered-to name ${curCons} → ${cons}`);
            if (cached) cached.consignee_name = cons;
            r.consignee_name = cons;
          } else warnings.push('delivered-to name: no original — open row on site first, then re-apply');
        }

        const curConsAddr = cached?.consignee_address ?? r.consignee_address ?? '';
        const consAddr = $('__swpConsAddr').value.trim();
        if (consAddr && consAddr !== curConsAddr) {
          if (curConsAddr) {
            SWAPS.CONSIGNEE_ADDR[curConsAddr] = consAddr;
            changes.push(`delivered-to addr ${curConsAddr} → ${consAddr}`);
            if (cached) cached.consignee_address = consAddr;
            r.consignee_address = consAddr;
          } else warnings.push('delivered-to address: no original — open row on site first, then re-apply');
        }

        /* time / distance */
        const curDist  = String(cached?.travel_distance ?? r.travel_distance ?? '');
        const curHrs   = String(cached?.travel_hours    ?? r.travel_hours    ?? '');
        const curStart = String(cached?.start_datetime  ?? r.start_datetime  ?? '');
        const curEnd   = String(cached?.end_datetime    ?? r.end_datetime    ?? '');

        const newDist  = formatDistanceKm($('__swpDist').value.trim());
        const newHrs   = $('__swpHrs').value.trim();
        const newStart = $('__swpStart').value.trim();
        const newEnd   = $('__swpEnd').value.trim();
        if (newStart && newEnd) {
          const parsedStart = parseStore(newStart);
          const parsedEnd = parseStore(newEnd);
          if (!parsedStart || !parsedEnd || parsedEnd <= parsedStart) {
            setStatus('Enter a valid start time and a later end time before applying', 'err');
            return;
          }
        }

        if (newDist && newDist !== curDist) {
          if (curDist) { SWAPS.TRAVEL_DIST[curDist] = newDist; changes.push(`distance ${curDist} → ${newDist}`); }
          else warnings.push('distance: no original');
          if (cached) cached.travel_distance = newDist;
          r.travel_distance = newDist;
        }
        if (newHrs && newHrs !== curHrs) {
          if (curHrs) { SWAPS.TRAVEL_HRS[curHrs] = newHrs; changes.push(`hours ${curHrs} → ${newHrs}`); }
          else warnings.push('hours: no original');
          if (cached) cached.travel_hours = newHrs;
          r.travel_hours = newHrs;
        }
        if (newStart && newStart !== curStart) {
          if (curStart) { SWAPS.START_DT[curStart] = newStart; changes.push(`start ${curStart} → ${newStart}`); }
          else warnings.push('start: no original');
          if (cached) cached.start_datetime = newStart;
          r.start_datetime = newStart;
        }
        if (newEnd && newEnd !== curEnd) {
          if (curEnd) { SWAPS.END_DT[curEnd] = newEnd; changes.push(`end ${curEnd} → ${newEnd}`); }
          else warnings.push('end: no original');
          if (cached) cached.end_datetime = newEnd;
          r.end_datetime = newEnd;
        }

        const pdfCacheKey = r.dispatch_id || r.pass_code || r.transit_no || r.id;
        const pdfCached = DETAIL_CACHE[pdfCacheKey] || DETAIL_CACHE[r.id] || cached;
        EDITED_PDF_ROWS.set(String(SWAPS.targetId), Object.assign({}, pdfCached || {}, r));
        const shareRequestVersion = ++pdfShareRequestVersion;
        const sharePassId = String(SWAPS.targetId);
        const sharePassSide = currentSide;
        $('__swpPdfShareUrl').value = '';
        $('__swpPdfShareWrap').style.display = '';
        setPdfShareStatus('Creating the PDF data page link…');
        const sharePassData = Object.assign({}, cached || {}, pdfCached || {}, editState.cached || {}, r);
        if (sharePassData.travel_distance != null) {
          sharePassData.travel_distance = formatDistanceKm(sharePassData.travel_distance);
        }
        const shareResponse = editState.rawDetailResponse ||
          DETAIL_RESPONSE_CACHE[pdfCacheKey] ||
          DETAIL_RESPONSE_CACHE[r.id] ||
          null;
        if (shareQuantityOverride) {
          Object.assign(sharePassData, {
            total_quantity: shareQuantityOverride.total,
            approved_quantity: shareQuantityOverride.total,
            total_approved_qty: shareQuantityOverride.total,
            used_quantity: shareQuantityOverride.used,
            used_qty: shareQuantityOverride.used,
            bal_quantity: shareQuantityOverride.remaining,
            remaining_balance: shareQuantityOverride.remaining,
            remaining_qty: shareQuantityOverride.remaining,
            mineral_unit: 'MT',
            quantity_unit: 'MT',
            unit: 'MT'
          });
        }
        let shareLinkForPdf = '';
        const shareUrlReady = createPdfShareUrl(sharePassData, shareResponse).then(({ url, expiresAt, includesRouteMap }) => {
          if (
            shareRequestVersion === pdfShareRequestVersion &&
            String(SWAPS.targetId) === sharePassId &&
            currentSide === sharePassSide
          ) {
            showPdfShareUrl(url, expiresAt, includesRouteMap);
            shareLinkForPdf = url;
            window.__SWP_LAST_PASS_QR_REPLACEMENT = null;
            window.__SWP_NEXT_PDF_QR = {
              content: url,
              passId: sharePassId,
              side: sharePassSide
            };
            window.__SWP_SET_PASS_LINK_QR?.(url, sharePassId, sharePassSide);
            return true;
          }
          return false;
        }).catch(error => {
          console.error('[swap] Could not create PDF data page link:', error);
          if (
            shareRequestVersion === pdfShareRequestVersion &&
            String(SWAPS.targetId) === sharePassId &&
            currentSide === sharePassSide
          ) {
            setPdfShareStatus(error?.message || 'Could not create the PDF data page link', true);
          }
          return false;
        });
        const pdfRefresh = changes.length
          ? refreshSelectedPdfRow(r.id).then(
            () => true,
            error => {
              setStatus(`Detail refresh failed (${error?.message || error}); using current edits`, 'warn');
              return false;
            }
          )
          : Promise.resolve(false);

        const msg = []
          .concat(changes.length ? [changes.join(' · ')] : [])
          .concat(shareQuantityMessage ? [shareQuantityMessage] : [])
          .concat(warnings.length ? ['Warnings: ' + warnings.join(' · ')] : [])
          .join(' | ') || 'no changes';

        setStatus(msg, warnings.length ? 'err' : (changes.length ? 'ok' : ''), warnings.length ? 'alert' : '');

        if (!autoPdfEnabled && changes.length) {
          pdfRefresh.then(refreshed => {
            if (refreshed) setStatus(msg + ' · detail refreshed', warnings.length ? 'err' : 'ok');
          });
        }

        if (!warnings.length) {
          const rowId = SWAPS.targetId;
          setStatus(msg + ' · preparing link QR and PDF…', 'ok');
          setTimeout(async () => {
            const [refreshed, linkReady] = await Promise.all([pdfRefresh, shareUrlReady]);
            if (!autoPdfEnabled && !linkReady) {
              setStatus(msg + ' · link QR unavailable; automatic download skipped', 'warn');
              return;
            }
            const ok = clickRowPdfButton(rowId);
            if (ok) {
              let linkQrApplied = false;
              if (linkReady) {
                for (let attempt = 0; attempt < 150; attempt++) {
                  const replacement = window.__SWP_LAST_PASS_QR_REPLACEMENT;
                  if (
                    replacement?.passId === String(rowId) &&
                    replacement?.side === sharePassSide &&
                    replacement?.content === shareLinkForPdf
                  ) {
                    linkQrApplied = true;
                    break;
                  }
                  await new Promise(resolve => setTimeout(resolve, 100));
                }
              }
              setStatus(
                msg +
                  (changes.length && !refreshed ? ' · using current edits' : '') +
                  (linkQrApplied
                    ? ' · link QR replaced the original QR'
                    : linkReady
                      ? ' · QR replacement not detected; check downloaded PDF'
                      : ' · link QR unavailable; existing QR retained') +
                  ' · PDF generated',
                linkQrApplied ? 'ok' : 'warn'
              );
            } else {
              setStatus(msg + ' · PDF failed — click manually', 'warn');
            }
          }, 2000);
        }
      };

      $('__swpClear').onclick = () => {
        clearPdfShareUrl();
        EDITED_DRIVER_FIELDS.delete(String(SWAPS.targetId));
        SWAPS.targetId = null;
        SWAPS.targetPassCode = null;
        teardownLiveForm();
        editState.rowRef = null;
        editState.cached = null;
        editState.rawDetailResponse = null;
        editState.originalDistance = '';
        editState.originalHours = '';
        editState.originalStart = '';
        editState.originalEnd = '';
        editState.lastComputedMinutes = null;
        editState.routeDurationMinutes = null;
        editState.routeDurationSource = null;
        resetGpsGate();
        setStatus('target cleared', '');
        showPage('list');
      };

      /* ═══════════════════════════════════════════════════════
        19. PAGE 3 — MIMAS LOGOUT → LOGIN
        ═══════════════════════════════════════════════════════ */
      const mlog = (...a) => {
        const out = $('__swpMLog');
        if (!out) return;
        out.textContent += a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' ') + '\n';
        out.scrollTop = 1e9;
      };

      function getCaptchaVal() {
        const el = document.querySelector('input[formcontrolname="CaptchaDiv"]');
        return el ? (el.value || '').trim() : null;
      }

      function fillCaptcha() {
        if (isPageLocked('mimas')) {
          mlog('LOGIN page is locked or online lock status is unavailable');
          return false;
        }
        const shownEl = document.querySelector('input[formcontrolname="CaptchaDiv"]');
        const box = document.getElementById('txtCaptcha');
        if (!shownEl || !box) { mlog('CAPTCHA: fields not found'); return false; }
        const shown = (shownEl.value || '').trim();
        if (!shown) {
          box.focus();
          box.scrollIntoView({ block: 'center', behavior: 'smooth' });
          mlog('CAPTCHA: image-based — type manually (field focused)');
          return false;
        }
        const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
        setter.call(box, shown);
        box.dispatchEvent(new Event('input', { bubbles: true }));
        box.dispatchEvent(new Event('change', { bubbles: true }));
        box.classList.remove('ng-invalid', 'ng-pristine', 'ng-untouched');
        box.classList.add('ng-valid', 'ng-dirty', 'ng-touched');
        mlog('CAPTCHA filled:', shown);
        return true;
      }

      $('__swpCaptcha').onclick = () => fillCaptcha();

      $('__swpCaptchaRefresh').onclick = () => {
        if (isPageLocked('mimas')) {
          mlog('LOGIN page is locked or online lock status is unavailable');
          return;
        }
        const before = getCaptchaVal();
        const span = document.getElementById('reloadSpan');
        if (!span) { mlog('CAPTCHA refresh: #reloadSpan not found'); return; }
        const img = span.querySelector('img');
        const fire = el => {
          if (!el) return;
          ['mousedown', 'mouseup', 'click'].forEach(t =>
            el.dispatchEvent(new MouseEvent(t, { bubbles: true, cancelable: true, view: window })));
        };
        try { img && img.click(); } catch (e) {}
        try { span.click(); } catch (e) {}
        fire(img); fire(span);
        setTimeout(() => {
          const after = getCaptchaVal();
          if (after && after !== before) mlog('CAPTCHA refreshed:', after);
          else mlog('CAPTCHA refresh clicked (value unchanged — site may rotate via API)');
        }, 600);
      };

      async function doLogout(U, omit) {
        if (isPageLocked('mimas')) {
          mlog('LOGIN page is locked or online lock status is unavailable');
          return;
        }
        const r = await fetch('https://mimas.tn.gov.in/0.2/api/logout', {
          method: 'POST',
          credentials: omit ? 'omit' : 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: U })
        });
        mlog('LOGOUT', r.status, await r.text());
        return r.status;
      }

      async function doLogin(U, P) {
        if (isPageLocked('mimas')) {
          mlog('LOGIN page is locked or online lock status is unavailable');
          return;
        }
        const el = document.querySelector('app-login input, form input');
        if (!el) { mlog('Login page இல்லை — https://mimas.tn.gov.in/ செல்லுங்கள்'); return; }
        if (!window.ng || !ng.getOwningComponent) { mlog('Angular dev mode இல்லை (ng undefined)'); return; }
        const c = ng.getOwningComponent(el);
        if (!c || !c.authService) { mlog('authService கிடைக்கவில்லை'); return; }
        return new Promise(res => {
          c.authService.login(U, c.encryptData(U, P)).subscribe({
            next: x => {
              mlog('LOGIN', x.isSuccess ? 'OK' : 'FAIL', (JSON.stringify(x.value) || '').slice(0, 120));
              res(x);
            },
            error: e => { mlog('LOGIN ERROR', e && e.message || e); res(null); }
          });
        });
      }

      $('__swpMimasRun').onclick = async () => {
        if (isPageLocked('mimas')) {
          mlog('LOGIN page is locked or online lock status is unavailable');
          return;
        }
        const U = $('__swpMUser').value.trim();
        const P = $('__swpMPass').value;
        if (!U) { mlog('Username தேவை'); return; }
        if (!P) { mlog('Password தேவை'); return; }
        const runBtn = $('__swpMimasRun');
        runBtn.disabled = true;
        runBtn.textContent = 'Working…';
        try {
          fillCaptcha();
          await doLogout(U, $('__swpOmit').checked);
          await new Promise(r => setTimeout(r, 800));
          await doLogin(U, P);
        } catch (e) {
          mlog('ERR', e.message);
        } finally {
          if (runBtn.__menuLockWasDisabled !== undefined) {
            runBtn.__menuLockWasDisabled = false;
          }
          runBtn.disabled = isPageLocked('mimas');
          runBtn.textContent = 'Logout → Login';
        }
      };

      $('__swpSignout').onclick = async () => {
        if (isPageLocked('mimas')) {
          mlog('LOGIN page is locked or online lock status is unavailable');
          return;
        }
        try {
          await endSwapActivitySession();
          await auth.signOut();
        } catch (e) {
          mlog('SIGNOUT ERR', e.message);
        }
      };

      $('__swpMPass').addEventListener('keydown', e => {
        if (e.key === 'Enter') $('__swpMimasRun').click();
      });

      mlog('Ready — drag header to move.');

      /* ═══════════════════════════════════════════════════════
        20. KEYBOARD
        ═══════════════════════════════════════════════════════ */
      panel.addEventListener('keydown', e => {
        if (
          e.key === 'Enter' &&
          e.target.tagName === 'INPUT' &&
          !['__swpSearch', '__swpMPass', '__swpDist', '__swpVeh', '__swpTn', '__swpDisp'].includes(e.target.id)
        ) {
          e.preventDefault();
          $('__swpApply').click();
        }
        if (e.key === 'Escape') $('__swpClear').click();
      });

      /* ═══════════════════════════════════════════════════════
        21. AUTH STATE
        ═══════════════════════════════════════════════════════ */
      auth.onAuthStateChanged(user => {
        isAuthed = !!user;
        startMenuLockSync(user);
        if (user) {
          showMainUI();
        } else {
          const btn = $('__swpLGo');
          if (btn) { btn.disabled = false; btn.textContent = 'Sign in'; }
          const passEl = $('__swpLPass');
          if (passEl) passEl.value = '';
          loginMsg('');
          showAuthUI();
          panel.classList.add('swp-hidden');
        }
      }); 

      if (auth.currentUser) {
        isAuthed = true;
        showMainUI();
      } else {
        showAuthUI();
      }
    })();
