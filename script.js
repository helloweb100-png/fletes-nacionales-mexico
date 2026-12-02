/* =====================================================================
   FLETES NACIONALES MÉXICO — "La Torre de Control"
   JavaScript vanilla · sin librerías · todo está envuelto en try/catch:
   si un módulo falla, la página se sigue viendo completa.
   ===================================================================== */

/* ÚNICO lugar donde vive el número de WhatsApp (formato internacional sin "+").
   Si queda vacío, se ocultan el botón flotante, los CTA de WhatsApp y el formulario. */
const WHATSAPP_NUMBER = "528129175789";
const WA_BASE_MSG = "Hola, vi la página de Fletes Nacionales México y quiero cotizar un flete.";

(function () {
  "use strict";
  window.__ok = true;

  /* ---------- Utilidades ---------- */
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const TAU = Math.PI * 2;
  const root = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(pointer: fine)").matches;
  const safe = (fn, name) => { try { fn(); } catch (e) { if (window.console) console.warn("[módulo " + (name || "") + "]", e); } };
  const raf = window.requestAnimationFrame.bind(window);
  const waURL = (msg) => "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(msg || WA_BASE_MSG);
  let vh = window.innerHeight, vw = window.innerWidth;
  const mouse = { x: 0, y: 0 };
  let heroReady = false;

  /* ---------- 1. WhatsApp ---------- */
  safe(function () {
    const has = !!WHATSAPP_NUMBER;
    $$("[data-wa]").forEach(function (a) {
      if (!has) { a.hidden = true; return; }
      a.href = waURL(a.getAttribute("data-wa"));
      a.target = "_blank";
      a.rel = "noopener";
    });
    if (!has) {
      const wa = $("#wa"); if (wa) wa.hidden = true;
      const qc = $(".qcard"); if (qc) qc.hidden = true;
      $$(".menu .btn").forEach(function (b) { b.hidden = true; });
    }
  }, "wa");

  /* ---------- 2. Contorno de México para minimapas ---------- */
  const OUT = [[-117.12,32.53],[-114.72,32.72],[-114.81,32.49],[-111.07,31.33],[-108.21,31.33],[-108.21,31.78],[-106.53,31.78],[-105,30.65],[-104.5,29.65],[-103.15,28.97],[-102.4,29.78],[-101.4,29.77],[-100.5,28.7],[-99.5,27.5],[-99.1,26.4],[-97.15,25.95],[-97.5,24.5],[-97.75,22.25],[-97.4,20.9],[-96.8,20.2],[-96.1,19.1],[-95.2,18.6],[-94.4,18.15],[-93.5,18.4],[-92.5,18.65],[-91.8,18.7],[-90.72,19.35],[-90.53,19.85],[-90.4,20.85],[-89.67,21.3],[-88.3,21.5],[-87.05,21.6],[-86.8,21.2],[-87.45,20.2],[-87.5,19.2],[-87.8,18.3],[-88.3,18.5],[-89.15,17.95],[-89.15,17.8],[-90.98,17.82],[-90.98,16.9],[-90.4,16.1],[-91.2,16],[-92.2,15.25],[-92.2,14.53],[-93.9,15.9],[-94.8,16.2],[-95.2,16.15],[-96.5,15.7],[-97.8,15.85],[-98.8,16.5],[-99.9,16.85],[-101,17.5],[-102.2,17.95],[-103.7,18.9],[-104.3,19.05],[-105,19.8],[-105.25,20.65],[-105.5,21.5],[-105.7,22.5],[-106.45,23.2],[-107.5,24.5],[-108.5,25.5],[-109.2,25.8],[-110.5,27],[-110.9,27.9],[-112.2,28.9],[-112.8,30.2],[-113.6,31.3],[-114.8,31.75],[-114.84,31.03],[-114.65,30.35],[-113.55,28.95],[-112.27,27.34],[-111.34,26.01],[-110.3,24.14],[-109.7,23.06],[-109.9,22.88],[-110.2,23.4],[-112.1,24.6],[-113.7,26.7],[-114.5,27.3],[-114.1,28],[-114.9,29],[-115.7,30],[-116.3,31],[-116.7,31.9]];
  const W_ = 29.2, H_ = 18.6, ASP = W_ / H_;
  const norm = (lo, la) => [(lo + 118.4) * 0.917 / W_, (32.9 - la) / H_];

  safe(function () {
    const d = "M" + OUT.map(function (p) { const n = norm(p[0], p[1]); return (n[0] * 100).toFixed(1) + " " + (n[1] * (100 / ASP)).toFixed(1); }).join("L") + "Z";
    const el = $("#mx-outline"); if (el) el.setAttribute("d", d);
  }, "outline");

  /* ---------- 3. Ciudades y rutas ---------- */
  const CITY = {
    mty: [-100.31, 25.67, "Monterrey"], qro: [-100.39, 20.59, "Querétaro"], cdmx: [-99.13, 19.43, "Ciudad de México"],
    tij: [-117.04, 32.51, "Tijuana"], jua: [-106.49, 31.69, "Cd. Juárez"], chi: [-106.09, 28.63, "Chihuahua"], her: [-110.96, 29.07, "Hermosillo"],
    nld: [-99.51, 27.48, "Nuevo Laredo"], tor: [-103.43, 25.54, "Torreón"], tam: [-97.86, 22.25, "Tampico"], slp: [-100.98, 22.15, "San Luis Potosí"],
    leo: [-101.68, 21.12, "León"], gdl: [-103.35, 20.67, "Guadalajara"], maz: [-106.42, 23.25, "Mazatlán"], man: [-104.32, 19.11, "Manzanillo"],
    pue: [-98.2, 19.04, "Puebla"], ver: [-96.13, 19.18, "Veracruz"], oax: [-96.73, 17.07, "Oaxaca"], tux: [-93.12, 16.75, "Tuxtla"],
    vhs: [-92.93, 17.99, "Villahermosa"], mer: [-89.62, 20.97, "Mérida"], can: [-86.85, 21.16, "Cancún"]
  };
  const CN = {}; Object.keys(CITY).forEach(function (k) { CN[k] = norm(CITY[k][0], CITY[k][1]); });
  const HUBS = ["mty", "qro", "cdmx"];
  const ROUTES = [["mty", "qro"], ["qro", "cdmx"], ["mty", "cdmx"]];
  [["mty", ["tij", "jua", "chi", "nld", "tor", "tam"]], ["qro", ["gdl", "maz", "leo", "slp", "her"]], ["cdmx", ["pue", "ver", "oax", "tux", "vhs", "mer", "can", "man"]]]
    .forEach(function (g) { g[1].forEach(function (c) { ROUTES.push([g[0], c]); }); });

  /* Puntos del mapa: se muestrea una rejilla dentro del contorno */
  const ptsCache = {};
  function getPoints(step) {
    if (ptsCache[step]) return ptsCache[step];
    const mc = document.createElement("canvas"); mc.width = 200; mc.height = 127;
    const c = mc.getContext("2d"), p2 = new Path2D();
    OUT.forEach(function (p, i) { const n = norm(p[0], p[1]); if (i) p2.lineTo(n[0] * 200, n[1] * 127); else p2.moveTo(n[0] * 200, n[1] * 127); });
    p2.closePath();
    const pts = []; let row = 0;
    for (let y = step / 2; y < 127; y += step * 0.866, row++) {
      for (let x = step / 2 + (row % 2 ? step / 2 : 0); x < 200; x += step) {
        if (c.isPointInPath(p2, x, y)) pts.push({ nx: x / 200, ny: y / 127, ph: Math.random() * TAU, r: 1.1 + Math.random() * 0.5 });
      }
    }
    return (ptsCache[step] = pts);
  }

  /* Vista de canvas reutilizable */
  function View(canvas, draw) {
    const v = { c: canvas, ctx: canvas.getContext("2d"), draw: draw, vis: true, w: 0, h: 0, dpr: 1, sq: 0.62, baseSq: 0.62, mx: 0, my: 0, pts: [], px: null, py: null, mob: false };
    v.resize = function () {
      const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
      v.mob = window.innerWidth < 768;
      v.dpr = Math.min(window.devicePixelRatio || 1, v.mob ? 1.5 : 2);
      canvas.width = Math.round(w * v.dpr); canvas.height = Math.round(h * v.dpr);
      v.w = w; v.h = h; v.ctx.setTransform(v.dpr, 0, 0, v.dpr, 0, 0);
      v.baseSq = v.mob ? 0.74 : (canvas.id === "rutaMap" ? 0.92 : 0.62); v.sq = v.baseSq;
      v.mw = w * 0.94; v.ox = (w - v.mw) / 2; v.mh = v.mw / ASP;
      v.oy = (h - v.mh * v.baseSq) / 2 + h * 0.05;
      v.pts = getPoints(v.mob ? 3.1 : 2.5);
      v.px = new Float32Array(v.pts.length); v.py = new Float32Array(v.pts.length);
      v.needs = true;
    };
    v.P = function (nx, ny, k) { return [v.ox + nx * v.mw + v.mx * (k || 0), v.oy + ny * v.mh * v.sq + v.my * (k || 0)]; };
    v.city = function (key, k) { return v.P(CN[key][0], CN[key][1], k); };
    v.arc = function (A, B, f) {
      const dist = Math.hypot(B[0] - A[0], B[1] - A[1]), cx = (A[0] + B[0]) / 2, cy = (A[1] + B[1]) / 2 - 0.18 * dist, u = 1 - f;
      return [u * u * A[0] + 2 * u * f * cx + f * f * B[0], u * u * A[1] + 2 * u * f * cy + f * f * B[1], cx, cy];
    };
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) { es.forEach(function (e) { v.vis = e.isIntersecting; }); }, { rootMargin: "120px" }).observe(canvas);
    }
    v.resize();
    return v;
  }

  /* ---------- 4. Mapa del hero ---------- */
  let heroView = null;
  const heroRoutes = ROUTES.map(function (r, i) { return { a: r[0], b: r[1], period: 4 + ((i * 37) % 50) / 10 * 0.8 + (i % 3), phase: (i * 0.173) % 1, cyc: null }; });
  const pings = [], labels = [];
  const hubLabels = { mty: ["MONTERREY", 10, 3, "left"], qro: ["QUERÉTARO", -10, 4, "right"], cdmx: ["CIUDAD DE MÉXICO", 10, 15, "left"] };

  function drawHero(v, t) {
    const ctx = v.ctx; ctx.clearRect(0, 0, v.w, v.h);
    if (!v.pts.length) return;
    v.sq = v.baseSq + 0.03 * Math.sin(t * 0.5);
    v.mx += (mouse.x * 9 - v.mx) * 0.06; v.my += (mouse.y * 9 - v.my) * 0.06;
    const cd = v.city("cdmx", 1), qr = v.city("qro", 1), n = v.pts.length;
    const waveR = ((t % 4.5) / 4.5) * v.mw * 0.8, waveW = v.mw * 0.04, sweep = ((t / 9) * TAU) % TAU, maxRad = v.mw * 0.75;
    const lit = [];
    ctx.fillStyle = "#EAF0FF";
    for (let i = 0; i < n; i++) {
      const p = v.pts[i], x = v.ox + p.nx * v.mw + v.mx, y = v.oy + p.ny * v.mh * v.sq + v.my;
      const dd = Math.hypot(x - cd[0], y - cd[1]);
      const lw = waveR < v.mw * 0.78 ? Math.exp(-Math.pow((dd - waveR) / waveW, 2)) : 0;
      let sw = 0;
      const rd = Math.hypot(x - qr[0], y - qr[1]);
      if (rd < maxRad) {
        const ang = Math.atan2(y - qr[1], x - qr[0]), da = (((sweep - ang) % TAU) + TAU) % TAU;
        if (da < 1.047) sw = Math.pow(1 - da / 1.047, 1.5) * 0.9;
      }
      const l = Math.max(lw, sw);
      if (l > 0.06) { lit.push(x, y, l, p.r); continue; }
      ctx.globalAlpha = 0.18 + 0.27 * (0.5 + 0.5 * Math.sin(t * 1.3 + p.ph));
      ctx.fillRect(x - p.r, y - p.r, p.r * 2, p.r * 2);
    }
    ctx.fillStyle = "#EBCB85";
    for (let j = 0; j < lit.length; j += 4) {
      const l = lit[j + 2], r = lit[j + 3] * (1 + l * 0.9);
      ctx.globalAlpha = Math.min(1, 0.45 + l * 0.55);
      ctx.fillRect(lit[j] - r, lit[j + 1] - r, r * 2, r * 2);
    }
    ctx.globalAlpha = 1;
    /* Barrido de radar desde Querétaro */
    const q2 = v.city("qro", 1.5), g = ctx.createRadialGradient(q2[0], q2[1], 0, q2[0], q2[1], maxRad);
    g.addColorStop(0, "rgba(214,166,74,.16)"); g.addColorStop(1, "rgba(214,166,74,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(q2[0], q2[1]); ctx.arc(q2[0], q2[1], maxRad, sweep - 1.047, sweep); ctx.closePath(); ctx.fill();
    /* Arcos de ruta (tenues) */
    ctx.strokeStyle = "rgba(214,166,74,.16)"; ctx.lineWidth = 0.8; ctx.beginPath();
    heroRoutes.forEach(function (r) { const A = v.city(r.a, 1.5), B = v.city(r.b, 1.5), c = v.arc(A, B, 0.5); ctx.moveTo(A[0], A[1]); ctx.quadraticCurveTo(c[2], c[3], B[0], B[1]); });
    ctx.stroke();
    /* Paquetes de luz */
    heroRoutes.forEach(function (r) {
      const A = v.city(r.a, 1.5), B = v.city(r.b, 1.5), u = t / r.period + r.phase, cyc = Math.floor(u), f0 = u - cyc, f = f0 * f0 * (3 - 2 * f0);
      if (r.cyc !== null && cyc !== r.cyc) {
        pings.push({ key: r.a, t0: t, dur: 1.4, col: "235,203,133", mr: 22 });
        pings.push({ key: r.b, t0: t, dur: 1.6, col: "47,191,113", mr: 26 });
        labels.push({ key: r.b, txt: CITY[r.b][2], t0: t });
      }
      r.cyc = cyc;
      ctx.lineCap = "round";
      for (let k = 0; k < 9; k++) {
        const a = Math.max(0, f - (k + 1) * 0.011), b = Math.max(0, f - k * 0.011);
        if (b <= 0) break;
        const P1 = v.arc(A, B, a), P2 = v.arc(A, B, b);
        ctx.strokeStyle = "rgba(255,244,204," + ((1 - k / 9) * 0.85).toFixed(2) + ")"; ctx.lineWidth = 2.2 * (1 - k / 14);
        ctx.beginPath(); ctx.moveTo(P1[0], P1[1]); ctx.lineTo(P2[0], P2[1]); ctx.stroke();
      }
      const H = v.arc(A, B, f);
      ctx.fillStyle = "rgba(255,244,204,.25)"; ctx.beginPath(); ctx.arc(H[0], H[1], 5, 0, TAU); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(H[0], H[1], 2, 0, TAU); ctx.fill();
    });
    /* Pings */
    for (let i = pings.length - 1; i >= 0; i--) {
      const p = pings[i], f = (t - p.t0) / p.dur;
      if (f >= 1 || f < 0) { if (f >= 1) pings.splice(i, 1); continue; }
      const pos = v.city(p.key, 1.5);
      ctx.strokeStyle = "rgba(" + p.col + "," + (1 - f).toFixed(2) + ")"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(pos[0], pos[1], p.mr * f, p.mr * f * 0.6, 0, 0, TAU); ctx.stroke();
    }
    /* Ciudades de destino */
    ctx.fillStyle = "rgba(234,240,255,.55)";
    Object.keys(CN).forEach(function (k) { if (HUBS.indexOf(k) > -1) return; const p = v.city(k, 1.5); ctx.beginPath(); ctx.arc(p[0], p[1], 1.8, 0, TAU); ctx.fill(); });
    /* Hubs: anillos y etiquetas */
    const fs = v.mob ? 9 : 10.5;
    ctx.font = "500 " + fs + "px 'JetBrains Mono',monospace";
    HUBS.forEach(function (k, hi) {
      const p = v.city(k, 1.5);
      for (let j = 0; j < 3; j++) {
        const f = (t * 0.45 + j / 3 + hi * 0.17) % 1;
        ctx.strokeStyle = "rgba(214,166,74," + ((1 - f) * 0.7).toFixed(2) + ")"; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.ellipse(p[0], p[1], 4 + f * 26, (4 + f * 26) * 0.6, 0, 0, TAU); ctx.stroke();
      }
      ctx.fillStyle = "#D6A64A"; ctx.beginPath(); ctx.arc(p[0], p[1], 4.2, 0, TAU); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(p[0], p[1], 1.8, 0, TAU); ctx.fill();
      const L = hubLabels[k]; ctx.fillStyle = "rgba(255,255,255,.88)"; ctx.textAlign = L[3]; ctx.fillText(L[0], p[0] + L[1], p[1] + L[2]);
    });
    /* Nombres de llegada (1.5 s) */
    for (let i = labels.length - 1; i >= 0; i--) {
      const l = labels[i], f = (t - l.t0) / 1.5;
      if (f >= 1) { labels.splice(i, 1); continue; }
      const p = v.city(l.key, 1.5);
      ctx.fillStyle = "rgba(47,191,113," + (1 - f * f).toFixed(2) + ")"; ctx.textAlign = "left"; ctx.fillText(l.txt.toUpperCase(), p[0] + 7, p[1] - 8 - f * 6);
    }
    ctx.textAlign = "left";
  }

  /* ---------- 5. Mapa de "La ruta" ---------- */
  let rutaP = 0, rutaView = null, rutaHudLast = "", rutaStatic = false;
  const RK = ["mty", "qro", "cdmx", "ver", "vhs", "mer"];
  const RNAMES = ["Monterrey", "Querétaro", "Ciudad de México", "Veracruz", "Villahermosa", "Mérida"];
  const RN = (function () {
    const P = RK.map(function (k) { return CN[k]; }), out = [], ci = [];
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
      ci.push(out.length);
      for (let s = 0; s < 24; s++) {
        const t = s / 24, t2 = t * t, t3 = t2 * t;
        out.push([0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
                  0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
      }
    }
    ci.push(out.length); out.push(P[P.length - 1]);
    return { pts: out, ci: ci };
  })();
  const passAt = RK.map(function () { return null; });

  function drawTruck(ctx, x, y, ang, s) {
    ctx.save(); ctx.translate(x, y);
    if (Math.abs(ang) > Math.PI / 2) { ctx.rotate(ang + Math.PI); ctx.scale(-1, 1); } else ctx.rotate(ang);
    ctx.scale(s, s);
    ctx.fillStyle = "#EBCB85"; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-15, -8, 19, 11, 2) : ctx.rect(-15, -8, 19, 11); ctx.fill();
    ctx.fillStyle = "#D6A64A"; ctx.beginPath(); ctx.moveTo(5, -5); ctx.lineTo(11, -5); ctx.lineTo(15, 0); ctx.lineTo(15, 3); ctx.lineTo(5, 3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#0A1230"; ctx.fillRect(8, -3.5, 4, 3);
    ctx.beginPath(); ctx.arc(-9, 4, 2.6, 0, TAU); ctx.arc(9, 4, 2.6, 0, TAU); ctx.fill();
    ctx.restore();
  }

  function drawRuta(v, t) {
    const ctx = v.ctx; ctx.clearRect(0, 0, v.w, v.h);
    if (!v.pts.length) return;
    v.sq = v.baseSq;
    ctx.fillStyle = "#EAF0FF"; ctx.globalAlpha = 0.2;
    for (let i = 0; i < v.pts.length; i++) { const p = v.pts[i], q = v.P(p.nx, p.ny, 0); ctx.fillRect(q[0] - p.r, q[1] - p.r, p.r * 2, p.r * 2); }
    ctx.globalAlpha = 1;
    const S = RN.pts.map(function (p) { return v.P(p[0], p[1], 0); }), cum = [0];
    for (let i = 1; i < S.length; i++) cum.push(cum[i - 1] + Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]));
    const total = cum[cum.length - 1], Ld = rutaP * total;
    /* ruta guía tenue */
    ctx.setLineDash([4, 7]); ctx.strokeStyle = "rgba(214,166,74,.3)"; ctx.lineWidth = 1.4; ctx.beginPath();
    S.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.stroke(); ctx.setLineDash([]);
    /* tramo recorrido */
    let hx = S[0][0], hy = S[0][1], ang = 0;
    ctx.strokeStyle = "#D6A64A"; ctx.lineWidth = v.mob ? 2.6 : 3.4; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(S[0][0], S[0][1]);
    for (let i = 1; i < S.length; i++) {
      if (cum[i] <= Ld) { ctx.lineTo(S[i][0], S[i][1]); hx = S[i][0]; hy = S[i][1]; ang = Math.atan2(S[i][1] - S[i - 1][1], S[i][0] - S[i - 1][0]); }
      else { const f = (Ld - cum[i - 1]) / (cum[i] - cum[i - 1]); hx = S[i - 1][0] + (S[i][0] - S[i - 1][0]) * f; hy = S[i - 1][1] + (S[i][1] - S[i - 1][1]) * f; ang = Math.atan2(S[i][1] - S[i - 1][1], S[i][0] - S[i - 1][0]); ctx.lineTo(hx, hy); break; }
    }
    ctx.stroke();
    /* ciudades */
    const fs = v.mob ? 9 : 10.5; ctx.font = "500 " + fs + "px 'JetBrains Mono',monospace"; ctx.textAlign = "left";
    let seg = 0;
    RK.forEach(function (k, i) {
      const c = S[RN.ci[i]], pass = Ld >= cum[RN.ci[i]] - 0.5;
      if (pass && passAt[i] === null) passAt[i] = t; if (!pass) passAt[i] = null;
      if (pass) seg = Math.min(i, RK.length - 2);
      if (pass && passAt[i] !== null) {
        const f = clamp((t - passAt[i]) / 1.4, 0, 1);
        if (f < 1) { ctx.strokeStyle = "rgba(47,191,113," + (1 - f).toFixed(2) + ")"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(c[0], c[1], 3 + f * 22, (3 + f * 22) * 0.6, 0, 0, TAU); ctx.stroke(); }
      }
      ctx.fillStyle = pass ? "#2FBF71" : "rgba(234,240,255,.5)"; ctx.beginPath(); ctx.arc(c[0], c[1], pass ? 4.4 : 3, 0, TAU); ctx.fill();
      ctx.fillStyle = pass ? "#fff" : "rgba(234,240,255,.45)"; ctx.fillText(RNAMES[i].toUpperCase(), c[0] + (i <= 2 ? -ctx.measureText(RNAMES[i].toUpperCase()).width - 8 : 8), c[1] + (i === 2 ? 14 : 4));
    });
    /* halo + camión */
    const pulse = 0.5 + 0.5 * Math.sin(t * 3), g = ctx.createRadialGradient(hx, hy, 0, hx, hy, 30 + pulse * 6);
    g.addColorStop(0, "rgba(235,203,133,.55)"); g.addColorStop(1, "rgba(235,203,133,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hx, hy, 36, 0, TAU); ctx.fill();
    drawTruck(ctx, hx, hy - 3, ang, v.mob ? 0.95 : 1.25);
    /* rótulo HUD */
    const lab = (RNAMES[seg] + " → " + RNAMES[seg + 1]).toUpperCase();
    if (lab !== rutaHudLast) { rutaHudLast = lab; const el = $("#rutaHud"); if (el) el.textContent = lab; }
  }

  /* ---------- 6. Bucle de canvas ---------- */
  const views = [];
  safe(function () {
    const hc = $("#heroMap"); if (hc) { heroView = View(hc, drawHero); views.push(heroView); }
    const rc = $("#rutaMap"); if (rc) { rutaView = View(rc, drawRuta); views.push(rutaView); }
    let rt; const rs = function () { clearTimeout(rt); rt = setTimeout(function () { views.forEach(function (v) { v.resize(); }); if (reduce) paintStatic(); }, 120); };
    window.addEventListener("resize", rs);
    if ("ResizeObserver" in window) views.forEach(function (v) { let first = true; new ResizeObserver(function () { if (first) { first = false; return; } rs(); }).observe(v.c); });
  }, "canvas");

  function paintStatic() { views.forEach(function (v) { if (v === rutaView) { rutaP = 1; } v.draw(v, 2.2); }); }
  let t0 = performance.now();
  function canvasLoop(now) {
    if (!document.hidden) { const t = (now - t0) / 1000; views.forEach(function (v) { if (v.vis) v.draw(v, t); }); }
    raf(canvasLoop);
  }
  if (views.length) { if (reduce) { paintStatic(); $$("svg").forEach(function (s) { if (s.pauseAnimations) s.pauseAnimations(); }); } else raf(canvasLoop); }

  /* ---------- 7. Motor de scroll ---------- */
  const scrubs = [];
  function addScrub(el, fn, mode) { if (el) scrubs.push({ el: el, fn: fn, mode: mode || "pin", cur: null, last: -1 }); }
  const isSticky = (el) => { const st = el && $(".stage", el); return !!st && getComputedStyle(st).position === "sticky"; };

  /* Ruta */
  safe(function () {
    const sec = $("#ruta"); if (!sec) return;
    const steps = $$(".step", sec), big = $("#bigNum"), ticks = $$(".ticks i", sec), cta = $("#rutaCta");
    let lastIdx = -1;
    addScrub(sec, function (p) {
      const pinned = isSticky(sec);
      if (!pinned) { rutaP = 1; return; }
      rutaP = p;
      const idx = p < 0.25 ? 0 : p < 0.5 ? 1 : p < 0.75 ? 2 : 3;
      if (idx !== lastIdx) {
        lastIdx = idx;
        steps.forEach(function (s, i) { s.classList.toggle("is-on", i === idx); });
        if (big) big.style.setProperty("--idx", idx);
        ticks.forEach(function (t, i) { t.classList.toggle("on", i <= idx); });
      }
      if (cta) cta.classList.toggle("show", p > 0.84);
    });
  }, "ruta");

  /* Flota */
  safe(function () {
    const sec = $("#flota"); if (!sec) return;
    const track = $("#track"), vp = $("#fleetVp"), bg = $("#planoBg"), bar = $("#rulerBar"), num = $("#rulerN"), units = $$(".unit", track);
    let lastActive = -1;
    function mark() {
      let best = 0, bd = 1e9; const c = vw / 2;
      units.forEach(function (u, i) {
        const r = u.getBoundingClientRect();
        if (r.right > vw * 0.08 && r.left < vw * 0.92) u.classList.add("seen");
        const d = Math.abs((r.left + r.right) / 2 - c); if (d < bd) { bd = d; best = i; }
      });
      if (best !== lastActive) {
        lastActive = best; units.forEach(function (u, i) { u.classList.toggle("on", i === best); });
        if (num) num.textContent = String(Math.min(best + 1, 9)).padStart(2, "0") + " / 09";
      }
    }
    addScrub(sec, function (p) {
      if (!isSticky(sec)) { track.style.transform = ""; mark(); return; }
      const maxX = Math.max(0, track.scrollWidth - vp.clientWidth);
      track.style.transform = "translate3d(" + (-p * maxX).toFixed(1) + "px,0,0)";
      if (bg) bg.style.setProperty("--bgx", (-p * maxX * 0.3).toFixed(1) + "px");
      if (bar) bar.style.setProperty("--rp", Math.max(0.04, p).toFixed(3));
      mark();
    });
    if (!isSticky(sec)) { vp.addEventListener("scroll", function () { raf(mark); }, { passive: true }); }
  }, "flota");

  /* Unidades: la foto se abre a pantalla completa */
  safe(function () {
    const pin = $(".uni__pin"); if (!pin) return;
    addScrub(pin, function (p) { pin.style.setProperty("--p", isSticky(pin) ? p.toFixed(4) : "1"); });
  }, "uni");

  /* Manifiesto palabra por palabra */
  safe(function () {
    const p = $("#manP"); if (!p) return;
    const words = (function () {
      const out = [];
      (function walk(node) {
        Array.from(node.childNodes).forEach(function (ch) {
          if (ch.nodeType === 3) {
            const frag = document.createDocumentFragment();
            ch.textContent.split(/(\s+)/).forEach(function (pt) {
              if (!pt) return;
              if (/^\s+$/.test(pt)) frag.appendChild(document.createTextNode(pt));
              else { const s = document.createElement("span"); s.className = "mw"; s.textContent = pt; frag.appendChild(s); out.push(s); }
            });
            node.replaceChild(frag, ch);
          } else if (ch.nodeType === 1) walk(ch);
        });
      })(p);
      return out;
    })();
    const kws = $$(".kw", p); let lastK = -1;
    addScrub(p, function (v) {
      const k = Math.floor(v * (words.length + 1.5));
      if (k === lastK) return; lastK = k;
      words.forEach(function (w, i) { w.classList.toggle("on", i < k); });
      kws.forEach(function (b) { const w = b.querySelector(".mw"); b.classList.toggle("lit", !!(w && w.classList.contains("on"))); });
    }, "words");
  }, "manifiesto");

  /* Relleno del título final */
  safe(function () {
    const h = $("[data-fill]"); if (!h) return;
    addScrub(h, function (p) { h.style.setProperty("--p", p.toFixed(4)); }, "fill");
  }, "fill");

  /* Baraja de maniobras */
  const pile = [];
  safe(function () { $$(".pcard").forEach(function (c) { pile.push(c); }); }, "pile");

  /* Cursor, tilt y paralaje */
  const cur = { x: -100, y: -100, tx: -100, ty: -100, el: $("#cursor") };
  const tilts = [];
  function targetOf(s, r) {
    if (s.mode === "pin") { const d = r.height - vh; return d > 0 ? clamp(-r.top / d, 0, 1) : 0; }
    if (s.mode === "fill") return clamp((vh * 0.95 - r.top) / (vh * 0.6), 0, 1);
    return clamp((vh * 0.85 - r.top) / (vh * 0.5 + r.height), 0, 1);
  }
  let lastSy = window.scrollY, menuOpen = false;
  const hdr = $("#hdr"), prog = $("#progress"), parEls = $$("[data-par]");

  function tick() {
    vh = window.innerHeight; vw = window.innerWidth;
    const sy = window.scrollY, max = root.scrollHeight - vh;
    if (prog) prog.style.setProperty("--sp", max > 0 ? (sy / max).toFixed(4) : 0);
    if (hdr) {
      if (sy > 140 && sy > lastSy + 6 && !menuOpen) hdr.classList.add("hide");
      else if (sy < lastSy - 6 || sy < 140) hdr.classList.remove("hide");
      if (Math.abs(sy - lastSy) > 6) lastSy = sy;
    }
    for (let i = 0; i < scrubs.length; i++) {
      const s = scrubs[i], r = s.el.getBoundingClientRect(), tg = targetOf(s, r);
      if (s.cur === null) s.cur = tg; else { s.cur += (tg - s.cur) * (reduce ? 1 : 0.1); if (Math.abs(tg - s.cur) < 0.0004) s.cur = tg; }
      if (Math.abs(s.cur - s.last) > 1e-5) { s.last = s.cur; try { s.fn(s.cur, r); } catch (e) {} }
    }
    /* Paralaje de imágenes */
    for (let i = 0; i < parEls.length; i++) {
      const el = parEls[i], r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) continue;
      const c = (r.top + r.height / 2 - vh / 2) / vh;
      el.style.setProperty("--py", (clamp(c, -1, 1) * -parseFloat(el.getAttribute("data-par")) * 100).toFixed(2) + "%");
    }
    /* Baraja */
    if (pile.length && getComputedStyle(pile[0]).position === "sticky") {
      const stick = parseFloat(getComputedStyle(pile[0]).top) || 0;
      for (let i = 0; i < pile.length - 1; i++) {
        const nx = pile[i + 1].getBoundingClientRect().top, h = pile[i].offsetHeight * 1.1;
        const pr = clamp(1 - (nx - stick) / h, 0, 1);
        pile[i].style.setProperty("--s", (1 - 0.06 * pr).toFixed(4)); pile[i].style.setProperty("--b", (1 - 0.45 * pr).toFixed(3));
      }
    }
    /* Tilt 3D */
    for (let i = 0; i < tilts.length; i++) {
      const t = tilts[i]; t.cx += (t.tx - t.cx) * 0.12; t.cy += (t.ty - t.cy) * 0.12;
      if (Math.abs(t.cx) < 0.01 && Math.abs(t.cy) < 0.01 && !t.on) { if (t.set) { t.el.style.transform = ""; t.set = false; } }
      else { t.el.style.transform = "perspective(900px) rotateX(" + t.cx.toFixed(2) + "deg) rotateY(" + t.cy.toFixed(2) + "deg)"; t.set = true; }
    }
    /* Cursor */
    if (cur.el && fine) { cur.x += (cur.tx - cur.x) * 0.2; cur.y += (cur.ty - cur.y) * 0.2; cur.el.style.transform = "translate3d(" + cur.x.toFixed(1) + "px," + cur.y.toFixed(1) + "px,0)"; }
    raf(tick);
  }
  raf(tick);

  /* ---------- 8. Revelados con respaldo por geometría ---------- */
  const reveals = $$(".reveal");
  function showEl(el) { el.classList.add("in"); }
  function sweep() {
    reveals.forEach(function (el) {
      if (el.classList.contains("in")) return;
      if (el.hasAttribute("data-hero") && !heroReady) return;
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.96 && r.bottom > 0) showEl(el);
    });
  }
  safe(function () {
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          if (e.target.hasAttribute("data-hero") && !heroReady) return;
          showEl(e.target); io.unobserve(e.target);
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0 });
      reveals.forEach(function (el) { io.observe(el); });
    }
    let q = false;
    const sched = function () { if (q) return; q = true; raf(function () { q = false; sweep(); }); };
    window.addEventListener("scroll", sched, { passive: true });
    window.addEventListener("resize", sched);
    setTimeout(sweep, 2000); setTimeout(sweep, 4000);
    if (reduce) reveals.forEach(showEl);
  }, "reveal");

  /* ---------- 9. Entrada del hero + contadores + rótulo del radar ---------- */
  function countUp(el, to, dur) {
    const t0 = performance.now();
    (function f(now) { const k = clamp((now - t0) / dur, 0, 1), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(to * e); if (k < 1) raf(f); })(t0);
  }
  function typeRoute() {
    const el = $("#hudRoute"); if (!el) return;
    const order = []; for (let i = 0; i < ROUTES.length; i++) order.push(ROUTES[(i * 5) % ROUTES.length]);
    let idx = 0, timer = null;
    function next() {
      const r = order[idx++ % order.length], txt = CITY[r[0]][2] + " → " + CITY[r[1]][2]; let i = 0;
      clearInterval(timer);
      timer = setInterval(function () { i++; el.textContent = txt.slice(0, i) + (i < txt.length ? "▍" : ""); if (i >= txt.length) clearInterval(timer); }, 28);
    }
    next(); if (!reduce) setInterval(next, 2600);
  }
  function startHero() {
    if (heroReady) return; heroReady = true;
    root.classList.add("ready");
    $$("[data-hero]").forEach(function (el) { showEl(el); });
    safe(function () {
      if (!reduce) $$("[data-count]").forEach(function (el) { countUp(el, +el.getAttribute("data-count"), 1800); });
      typeRoute();
    }, "hero");
  }

  /* ---------- 10. Cargador ---------- */
  safe(function () {
    const L = $("#loader");
    if (!L || reduce) { startHero(); return; }
    const pct = $("#ldPct"), start = performance.now(); let done = false;
    function finish() {
      if (done) return; done = true;
      if (pct) pct.textContent = "100"; L.style.setProperty("--ld", 100);
      root.classList.add("go");
      setTimeout(startHero, 250);
      setTimeout(function () { root.classList.add("done"); }, 700);
    }
    (function frame(now) {
      if (done) return;
      const k = clamp((now - start) / 1450, 0, 1), e = 1 - Math.pow(1 - k, 2.2), v = Math.round(e * 100);
      if (pct) pct.textContent = v; L.style.setProperty("--ld", v);
      if (k < 1) raf(frame); else finish();
    })(start);
    setTimeout(finish, 1800);
  }, "loader");
  setTimeout(startHero, 3000);

  /* ---------- 11. Encabezado, menú ---------- */
  safe(function () {
    const burger = $("#burger"), menu = $("#menu"); if (!burger || !menu) return;
    function set(open) {
      menuOpen = open; menu.classList.toggle("open", open);
      burger.setAttribute("aria-expanded", open); burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
      menu.setAttribute("aria-hidden", !open); document.body.style.overflow = open ? "hidden" : "";
      if (open && hdr) hdr.classList.remove("hide");
    }
    burger.addEventListener("click", function () { set(!menuOpen); });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { set(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && menuOpen) { set(false); burger.focus(); } });
    window.addEventListener("resize", function () { if (window.innerWidth >= 1100 && menuOpen) set(false); });
  }, "menu");

  /* ---------- 12. Cursor, magnéticos, tilt y foco ---------- */
  safe(function () {
    if (!fine) return;
    window.addEventListener("pointermove", function (e) {
      cur.tx = e.clientX; cur.ty = e.clientY; if (cur.el) cur.el.classList.add("on");
      mouse.x = (e.clientX / window.innerWidth - 0.5) * 2; mouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });
    document.addEventListener("mouseover", function (e) {
      if (!cur.el) return;
      const t = e.target.closest ? e.target : null; if (!t) return;
      cur.el.classList.toggle("ver", !!t.closest("[data-cursor='ver']"));
      cur.el.classList.toggle("big", !!t.closest("a,button,summary,label.chip,[data-cursor='ver']"));
    });
    document.addEventListener("mouseleave", function () { if (cur.el) cur.el.classList.remove("on"); });
    $$(".mag").forEach(function (b) {
      b.addEventListener("pointermove", function (e) {
        const r = b.getBoundingClientRect();
        const dx = clamp((e.clientX - (r.left + r.width / 2)) * 0.25, -8, 8), dy = clamp((e.clientY - (r.top + r.height / 2)) * 0.25, -8, 8);
        b.style.translate = dx.toFixed(1) + "px " + dy.toFixed(1) + "px";
      });
      b.addEventListener("pointerleave", function () { b.style.translate = ""; });
    });
    $$(".tilt").forEach(function (c) {
      const t = { el: c, cx: 0, cy: 0, tx: 0, ty: 0, on: false, set: false }; tilts.push(t);
      c.addEventListener("pointermove", function (e) {
        const r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        c.style.setProperty("--mx", (px * 100).toFixed(1) + "%"); c.style.setProperty("--my", (py * 100).toFixed(1) + "%");
        if (e.pointerType === "mouse") { t.tx = (0.5 - py) * 10; t.ty = (px - 0.5) * 10; t.on = true; }
      });
      c.addEventListener("pointerleave", function () { t.tx = 0; t.ty = 0; t.on = false; });
    });
  }, "pointer");

  /* ---------- 13. Preguntas frecuentes ---------- */
  safe(function () {
    $$(".qa").forEach(function (d) {
      const sm = $("summary", d);
      sm.addEventListener("click", function (e) {
        e.preventDefault();
        if (d.open && d.classList.contains("is-open")) {
          d.classList.remove("is-open");
          setTimeout(function () { if (!d.classList.contains("is-open")) d.removeAttribute("open"); }, 460);
        } else {
          d.setAttribute("open", ""); raf(function () { raf(function () { d.classList.add("is-open"); }); });
        }
      });
    });
  }, "faq");

  /* ---------- 14. Cotizador por pasos ---------- */
  safe(function () {
    const form = $("#qform"); if (!form) return;
    const panels = $$(".qp", form), bar = $(".qbar", form), stops = $$(".stop", form), done = $("#qDone");
    let step = 1;
    const err = (k, m) => { const e = $("[data-err='" + k + "']", form); if (e) e.textContent = m || ""; const i = form.elements[k]; if (i && i.length === undefined) { i.classList.toggle("bad", !!m); i.setAttribute("aria-invalid", !!m); } };
    const val = (k) => ((form.elements[k] && form.elements[k].value) || "").trim();
    function validate(n) {
      let ok = true;
      if (n === 1) { const c = form.querySelector("input[name='unidad']:checked"); if (!c) { err("unidad", "Elija una opción para continuar."); ok = false; } else err("unidad", ""); }
      if (n === 2) {
        if (val("origen").length < 2) { err("origen", "Escriba la ciudad o estado de origen."); ok = false; } else err("origen", "");
        if (val("destino").length < 2) { err("destino", "Escriba la ciudad o estado de destino."); ok = false; } else err("destino", "");
      }
      if (n === 3) {
        if (val("nombre").length < 2) { err("nombre", "Díganos su nombre para dirigirnos a usted."); ok = false; } else err("nombre", "");
        if (val("carga").length < 3) { err("carga", "Cuéntenos brevemente qué va a mover."); ok = false; } else err("carga", "");
      }
      return ok;
    }
    function show(n, back) {
      step = n;
      panels.forEach(function (p) { const on = +p.getAttribute("data-step") === n; p.classList.toggle("active", on); p.classList.toggle("back", on && !!back); });
      bar.style.setProperty("--t", (n - 1) / 2); bar.style.setProperty("--f", ((n - 1) / 2 * 100) + "%");
      stops.forEach(function (s, i) { s.classList.toggle("is-on", i < n); });
      const f = $(".qp.active input:not([type=radio]),.qp.active textarea", form); if (f && n > 1) f.focus({ preventScroll: true });
    }
    form.addEventListener("click", function (e) {
      if (e.target.closest("[data-next]")) { if (validate(step)) show(step + 1); }
      else if (e.target.closest("[data-prev]")) show(step - 1, true);
    });
    form.addEventListener("change", function (e) { if (e.target.name === "unidad") err("unidad", ""); });
    form.addEventListener("input", function (e) { if (e.target.classList && e.target.classList.contains("bad")) { err(e.target.name, ""); } });
    form.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && e.target.tagName !== "TEXTAREA" && e.target.tagName !== "BUTTON") { e.preventDefault(); if (step < 3) { if (validate(step)) show(step + 1); } else form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event("submit", { cancelable: true })); }
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      for (let n = 1; n <= 3; n++) { if (!validate(n)) { show(n, n < step); return; } }
      const u = form.querySelector("input[name='unidad']:checked").value;
      let fecha = val("fecha"); fecha = fecha ? fecha.split("-").reverse().join("/") : "por definir";
      const msg = "Hola, soy " + val("nombre") + ". Quiero cotizar un flete.\n• Unidad: " + u + "\n• Origen: " + val("origen") + "\n• Destino: " + val("destino") + "\n• Carga: " + val("carga") + "\n• Fecha aproximada: " + fecha + "\n¿Me pueden apoyar?";
      const w = window.open(waURL(msg), "_blank", "noopener");
      if (!w) window.location.href = waURL(msg);
      panels.forEach(function (p) { p.classList.remove("active"); }); if (bar) bar.hidden = true;
      if (done) done.hidden = false;
    });
    const again = $("#qAgain");
    if (again) again.addEventListener("click", function () { form.reset(); if (done) done.hidden = true; if (bar) bar.hidden = false; show(1, true); });
    show(1);
  }, "cotizador");

  /* ---------- 15. Lightbox ---------- */
  safe(function () {
    const dlg = $("#lb"), img = $("#lbImg"), cap = $("#lbCap"), btns = $$("[data-lb]"); if (!dlg || !btns.length) return;
    let i = 0;
    function load(n) {
      i = (n + btns.length) % btns.length;
      const im = $("img", btns[i]), tag = $(".tag", btns[i]);
      img.src = im.currentSrc || im.src; img.alt = im.alt; cap.textContent = tag ? tag.textContent : "";
    }
    function open(n) { load(n); if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", ""); }
    function close() { if (dlg.close) dlg.close(); else dlg.removeAttribute("open"); }
    btns.forEach(function (b, n) { b.addEventListener("click", function () { open(n); }); });
    $("[data-lbx]", dlg).addEventListener("click", close);
    $("[data-lbp]", dlg).addEventListener("click", function () { load(i - 1); });
    $("[data-lbn]", dlg).addEventListener("click", function () { load(i + 1); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) close(); });
    dlg.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") load(i - 1); else if (e.key === "ArrowRight") load(i + 1); });
  }, "lightbox");

  /* ---------- 16. Burbuja del WhatsApp flotante ---------- */
  safe(function () {
    const b = $("#waBubble"), x = $("#waClose"); if (!b || !WHATSAPP_NUMBER) return;
    let closed = false;
    setTimeout(function () { if (!closed) b.hidden = false; }, 6000);
    setTimeout(function () { b.hidden = true; closed = true; }, 14000);
    if (x) x.addEventListener("click", function () { b.hidden = true; closed = true; });
  }, "bubble");

  /* ---------- 17. Cinta de estados: duplica el contenido para el bucle infinito ---------- */
  safe(function () {
    $$(".mq__track").forEach(function (tr) {
      const ul = tr.firstElementChild; if (!ul) return;
      const cl = ul.cloneNode(true); cl.setAttribute("aria-hidden", "true"); tr.appendChild(cl);
    });
  }, "marquee");
})();
