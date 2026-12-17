/* Animațiile pentru § 3 „Cîmpul gravitațional” (clasa a 9-a). */
(function () {
  "use strict";

  const F = window.Fizica;
  const $ = function (id) { return document.getElementById(id); };
  const PI = Math.PI;
  const CERNEALA = "#1f2430";
  const GRI = "#5f6573";
  const AXA = "#8a919c";
  const FORTA = "#d42a7f";       // forța, roz ca în manual
  const CAMP = "#7b45c4";        // intensitatea cîmpului și liniile de cîmp
  const CAMP_INCHIS = "#55289a";
  const TEAL = "#0f8a79";
  const ROSU = "#e0314b";

  const neted = function (x) { x = F.limita(x); return x * x * (3 - 2 * x); };
  const it = function (l, ind) { return ind ? [[l, "i"], [ind, "sub"]] : [[l, "i"]]; };
  const vf = function (l, ind) { return ind ? [[l, "v"], [ind, "sub"]] : [[l, "v"]]; };
  const cat = function () { return Array.prototype.concat.apply([], arguments); };

  function latime(ctx, parti, m) { return F.scrie(ctx, parti, -5000, -5000, { marime: m }); }

  function pastila(ctx, parti, x, y, o) {
    o = o || {};
    const m = o.marime || 20;
    const lat = F.scrie(ctx, parti, -9999, -9999, { marime: m, greutate: 700 }) + 2 * (o.pad || 16);
    const h = m * 1.75;
    F.rotunjit(ctx, x - lat / 2, y - h / 2, lat, h, h / 2);
    ctx.fillStyle = o.fond || TEAL;
    ctx.fill();
    F.scrie(ctx, parti, x, y + m * 0.36, { marime: m, greutate: 700, align: "center", culoare: o.culoare || "#ffffff" });
    return lat;
  }

  function linie(ctx, x1, y1, x2, y2, o) {
    o = o || {};
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineWidth = o.grosime || 1.5;
    ctx.strokeStyle = o.culoare || AXA;
    if (o.punctat) ctx.setLineDash(o.punctat);
    ctx.stroke();
    ctx.restore();
  }

  function vector(ctx, x1, y1, x2, y2, cul, gros, cap) {
    const L = Math.hypot(x2 - x1, y2 - y1);
    if (L < 2) return;
    F.sageata(ctx, x1, y1, x2, y2, { culoare: cul, grosime: gros || 5, cap: Math.min(cap || 15, L * 0.75) });
  }

  function punct(ctx, x, y, c, r) {
    ctx.fillStyle = c || CERNEALA;
    ctx.beginPath(); ctx.arc(x, y, r || 5, 0, 2 * PI); ctx.fill();
  }

  function cota(ctx, A, B, eticheta, o) {
    o = o || {};
    const dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1;
    const nx = -dy / L, ny = dx / L;
    const c = o.culoare || GRI;
    linie(ctx, A.x, A.y, B.x, B.y, { culoare: c, grosime: 1.6 });
    [A, B].forEach(function (P) { linie(ctx, P.x - nx * 8, P.y - ny * 8, P.x + nx * 8, P.y + ny * 8, { culoare: c, grosime: 1.6 }); });
    if (eticheta) {
      const d = o.dist || 14;
      F.scrie(ctx, eticheta, (A.x + B.x) / 2 - nx * d, (A.y + B.y) / 2 - ny * d + 7, { marime: o.marime || 22, align: "center", culoare: o.culoareText || CERNEALA });
    }
  }

  // „chevron” mic (vîrful de săgeată al unei linii de cîmp), orientat după unghiul q
  function chevron(ctx, x, y, q, cul, alfa, k) {
    k = k || 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(q);
    ctx.globalAlpha = alfa === undefined ? 1 : alfa;
    ctx.strokeStyle = cul;
    ctx.lineWidth = 2.6 * k;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(-7 * k, -7 * k); ctx.lineTo(1 * k, 0); ctx.lineTo(-7 * k, 7 * k); ctx.stroke();
    ctx.restore();
  }

  // ---------- corpurile ----------

  function pamint(ctx, x, y, R) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, R, 0, PI * 2);
    const g = ctx.createRadialGradient(x - R * 0.3, y - R * 0.35, R * 0.1, x, y, R);
    g.addColorStop(0, "#8fd0ff");
    g.addColorStop(0.6, "#2f7fd6");
    g.addColorStop(1, "#174a94");
    ctx.fillStyle = g;
    ctx.fill();
    ctx.clip();
    ctx.fillStyle = "rgba(92, 168, 84, 0.9)";
    [[-0.35, -0.25, 0.42, 0.26, 0.5], [0.25, 0.05, 0.3, 0.42, -0.4], [-0.1, 0.5, 0.36, 0.16, 0.2], [0.55, -0.45, 0.22, 0.14, 0.3]]
      .forEach(function (c) {
        ctx.beginPath();
        ctx.ellipse(x + c[0] * R, y + c[1] * R, c[2] * R, c[3] * R, c[4], 0, PI * 2);
        ctx.fill();
      });
    ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
    ctx.beginPath();
    ctx.ellipse(x, y - R * 0.97, R * 0.45, R * 0.14, 0, 0, PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function luna(ctx, x, y, R) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, R, 0, PI * 2);
    const g = ctx.createRadialGradient(x - R * 0.3, y - R * 0.35, R * 0.1, x, y, R);
    g.addColorStop(0, "#f1f1ef");
    g.addColorStop(1, "#8f9095");
    ctx.fillStyle = g;
    ctx.fill();
    ctx.clip();
    ctx.fillStyle = "rgba(110, 112, 118, 0.35)";
    [[-0.3, -0.2, 0.22], [0.3, 0.25, 0.18], [0.05, 0.5, 0.12], [0.35, -0.4, 0.1]].forEach(function (c) {
      ctx.beginPath();
      ctx.arc(x + c[0] * R, y + c[1] * R, c[2] * R, 0, PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  function bila(ctx, x, y, R, c0, c1) {
    const g = ctx.createRadialGradient(x - R * 0.35, y - R * 0.4, R * 0.08, x, y, R);
    g.addColorStop(0, c0 || "#f7f7f8");
    g.addColorStop(1, c1 || "#6d7179");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, R, 0, PI * 2); ctx.fill();
  }

  function proba(ctx, x, y, R) { bila(ctx, x, y, R || 11, "#ffe08a", "#b07d12"); }

  // astronaut simplu: (x, y) = tălpile, h = înălțimea
  function astronaut(ctx, x, y, h) {
    const cap = h * 0.15;
    ctx.save();
    // rucsacul
    ctx.fillStyle = "#b9c0cb";
    F.rotunjit(ctx, x - h * 0.26, y - h * 0.72, h * 0.14, h * 0.34, 6);
    ctx.fill();
    // corpul și picioarele
    ctx.fillStyle = "#f4f5f7";
    ctx.strokeStyle = "#9aa1ab";
    ctx.lineWidth = 2;
    F.rotunjit(ctx, x - h * 0.17, y - h * 0.74, h * 0.34, h * 0.44, 12);
    ctx.fill(); ctx.stroke();
    F.rotunjit(ctx, x - h * 0.16, y - h * 0.34, h * 0.13, h * 0.34, 6);
    ctx.fill(); ctx.stroke();
    F.rotunjit(ctx, x + h * 0.03, y - h * 0.34, h * 0.13, h * 0.34, 6);
    ctx.fill(); ctx.stroke();
    // casca
    ctx.beginPath();
    ctx.arc(x, y - h + cap * 1.3, cap * 1.3, 0, 2 * PI);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#2b3d63";
    ctx.beginPath();
    ctx.ellipse(x + cap * 0.25, y - h + cap * 1.3, cap * 0.85, cap * 0.65, 0, 0, 2 * PI);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.beginPath();
    ctx.ellipse(x + cap * 0.55, y - h + cap * 1.05, cap * 0.22, cap * 0.14, -0.5, 0, 2 * PI);
    ctx.fill();
    ctx.restore();
  }

  // cîmpul radial: linii cu săgeți care „curg” spre centru
  function campRadial(ctx, t, C, R0, R1, n, o) {
    o = o || {};
    const faza = o.faza || 0.1;
    for (let i = 0; i < n; i++) {
      const q = (i * 2 * PI) / n + faza;
      const cx = Math.cos(q), cy = Math.sin(q);
      linie(ctx, C.x + cx * (R0 + 4), C.y + cy * (R0 + 4), C.x + cx * R1, C.y + cy * R1, { culoare: o.linie || "rgba(123, 69, 196, 0.35)", grosime: 1.7 });
      const span = R1 - R0 - 14;
      for (let j = 0; j < 3; j++) {
        const r = R1 - ((t * (o.viteza || 42) + j * (span / 3) + i * 7) % span);
        chevron(ctx, C.x + cx * r, C.y + cy * r, q + PI, CAMP, 0.25 + 0.65 * (1 - (r - R0) / (R1 - R0)));
      }
    }
  }

  // =====================================================================
  //  1. Titlu: Pămîntul și cîmpul său
  // =====================================================================
  Deck.animatie($("a-titlu"), function (a) {
    const E = { x: 280, y: 280 }, RP = 92, RMAX = 262;
    return function (ctx, t) {
      const g = ctx.createRadialGradient(E.x, E.y, RP, E.x, E.y, RMAX);
      g.addColorStop(0, "rgba(123, 69, 196, 0.25)");
      g.addColorStop(1, "rgba(123, 69, 196, 0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(E.x, E.y, RMAX, 0, 2 * PI); ctx.fill();
      campRadial(ctx, t, E, RP, RMAX, 18);
      pamint(ctx, E.x, E.y, RP);
      // un corp de probă pe o orbită largă, cu vectorul g
      const q = -0.9 + t * 0.25;
      const r = 205;
      const P = { x: E.x + r * Math.cos(q), y: E.y + r * Math.sin(q) };
      const ux = (E.x - P.x) / r, uy = (E.y - P.y) / r;
      vector(ctx, P.x + ux * 12, P.y + uy * 12, P.x + ux * 66, P.y + uy * 66, CAMP_INCHIS, 5, 16);
      proba(ctx, P.x, P.y, 11);
      F.scrie(ctx, vf("g"), P.x + ux * 40 - uy * 24, P.y + uy * 40 + ux * 24 + 9, { marime: 28, align: "center", culoare: CAMP_INCHIS });
    };
  });

  // =====================================================================
  //  2. Pămîntul creează un cîmp; cîmpul acționează asupra corpului de probă
  // =====================================================================
  Deck.animatie($("a-camp"), function (a) {
    const E = { x: 320, y: 312 }, RP = 78, RMAX = 250;
    return function (ctx, t) {
      const g = ctx.createRadialGradient(E.x, E.y, RP, E.x, E.y, RMAX);
      g.addColorStop(0, "rgba(123, 69, 196, 0.22)");
      g.addColorStop(1, "rgba(123, 69, 196, 0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(E.x, E.y, RMAX, 0, 2 * PI); ctx.fill();
      campRadial(ctx, t, E, RP, RMAX, 16);
      pamint(ctx, E.x, E.y, RP);

      // corpul de probă se plimbă prin cîmp; forța e mai mare aproape de Pămînt
      const r = 175 + 55 * Math.sin(t * 0.6);
      const q = 0.5 + t * 0.3;
      const P = { x: E.x + r * Math.cos(q), y: E.y + r * Math.sin(q) };
      const ux = (E.x - P.x) / r, uy = (E.y - P.y) / r;
      const LF = 62 * Math.pow(140 / r, 2);
      vector(ctx, P.x + ux * 12, P.y + uy * 12, P.x + ux * (12 + LF), P.y + uy * (12 + LF), FORTA, 5, 15);
      proba(ctx, P.x, P.y, 11);
      F.scrie(ctx, vf("F"), P.x + ux * (12 + LF / 2) - uy * 22, P.y + uy * (12 + LF / 2) + ux * 22 + 8, { marime: 24, align: "center", culoare: FORTA });
      F.scrie(ctx, cat([["corp de probă "]], it("m")), P.x - ux * 34, P.y - uy * 34 + 6, { marime: 16, greutate: 700, align: "center", culoare: GRI });

      F.scrie(ctx, [["Pămîntul creează în jurul său un cîmp gravitațional"]], a.w / 2, 30, { marime: 20, greutate: 800, align: "center", culoare: CERNEALA });
      pastila(ctx, [["substanță"]], E.x, E.y + 6, { marime: 18, fond: "rgba(23, 63, 115, 0.85)", pad: 12 });
      pastila(ctx, [["cîmp"]], 80, 98, { marime: 18, fond: CAMP, pad: 14 });
      F.scrie(ctx, [["cîmpul acționează asupra corpului de probă"]], a.w / 2, 590, { marime: 19, greutate: 700, align: "center", culoare: TEAL });
    };
  });

  // =====================================================================
  //  3. Intensitatea: trageți corpul de probă; g = F/m, g ~ 1/r²
  // =====================================================================
  (function () {
    const c = $("a-intensitate");
    if (!c) return;
    const W = 640, H = 560;
    const M = { x: 150, y: 300 }, RM = 54, R0 = 200;   // r0 = 200 px: aici g = g0
    const st = { x: M.x + R0, y: M.y, auto: true, ta: 0, m: 1, trage: false };
    const butonM = $("masa-proba");

    function poz(e) {
      const r = c.getBoundingClientRect();
      return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H];
    }
    function limiteaza(x, y) {
      x = Math.max(20, Math.min(W - 20, x));
      y = Math.max(96, Math.min(H - 60, y));
      const dx = x - M.x, dy = y - M.y, d = Math.hypot(dx, dy);
      const dmin = RM + 34;
      if (d < dmin) { x = M.x + (dx / (d || 1)) * dmin; y = M.y + (dy / (d || 1)) * dmin; }
      return [x, y];
    }
    c.addEventListener("pointerdown", function (e) {
      const p = poz(e);
      st.auto = false;
      st.trage = true;
      const q = limiteaza(p[0], p[1]);
      st.x = q[0]; st.y = q[1];
      c.setPointerCapture(e.pointerId);
      e.preventDefault();
    });
    c.addEventListener("pointermove", function (e) {
      if (!st.trage) return;
      const p = poz(e);
      const q = limiteaza(p[0], p[1]);
      st.x = q[0]; st.y = q[1];
    });
    ["pointerup", "pointercancel"].forEach(function (ev) { c.addEventListener(ev, function () { st.trage = false; }); });
    function scrieButon() {
      butonM.innerHTML = "Masa corpului de probă: " + (st.m === 1 ? "" : st.m) + '<i class="m">m</i>';
    }
    butonM.addEventListener("click", function () { st.m = st.m % 3 + 1; scrieButon(); butonM.blur(); });

    Deck.animatie(c, function () { return {
      reset: function () { st.auto = true; st.ta = 0; },
      draw: function (ctx, t, dt) {
        if (st.auto) {
          st.ta += dt;
          // corpul se apropie și se depărtează, pe un arc
          const r = R0 + 150 * Math.sin(st.ta * 0.45);
          const q = -0.35 * Math.sin(st.ta * 0.3);
          const p = limiteaza(M.x + r * Math.cos(q), M.y + r * Math.sin(q));
          st.x = p[0]; st.y = p[1];
        }
        // liniile cîmpului și cercurile r0, 2r0
        for (let i = 0; i < 24; i++) {
          const q = (i * 2 * PI) / 24;
          linie(ctx, M.x + Math.cos(q) * (RM + 4), M.y + Math.sin(q) * (RM + 4), M.x + Math.cos(q) * 900, M.y + Math.sin(q) * 900, { culoare: "rgba(123, 69, 196, 0.18)", grosime: 1.4 });
        }
        [[R0, it("r", "0")], [2 * R0, cat([["2"]], it("r", "0"))]].forEach(function (k) {
          ctx.save();
          ctx.setLineDash([5, 7]);
          ctx.strokeStyle = "rgba(95, 101, 115, 0.35)";
          ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(M.x, M.y, k[0], 0, 2 * PI); ctx.stroke();
          ctx.restore();
          F.scrie(ctx, k[1], M.x + k[0] * Math.cos(-1.05) + 6, M.y + k[0] * Math.sin(-1.05) - 6, { marime: 17, greutate: 700, culoare: GRI });
        });
        bila(ctx, M.x, M.y, RM, "#c9b8e8", "#5b3f8f");
        F.scrie(ctx, it("M"), M.x, M.y + 10, { marime: 30, align: "center", culoare: "#fff" });

        const dx = M.x - st.x, dy = M.y - st.y, r = Math.hypot(dx, dy);
        const ux = dx / r, uy = dy / r;
        const k = r / R0;                         // distanța în r0
        const gRel = 1 / (k * k);                 // g / g0
        linie(ctx, st.x, st.y, M.x, M.y, { culoare: "rgba(95, 101, 115, 0.55)", punctat: [6, 6] });
        // forța (roz) și intensitatea (violet), una lîngă alta
        const LG = Math.min(190, 110 * gRel);
        const LF = Math.min(280, 70 * gRel * st.m);
        const nx = -uy, ny = ux;
        const Rp = 9 + 4 * Math.cbrt(st.m);
        vector(ctx, st.x + ux * Rp, st.y + uy * Rp, st.x + ux * (Rp + LF), st.y + uy * (Rp + LF), FORTA, 5, 15);
        vector(ctx, st.x + nx * 22, st.y + ny * 22, st.x + nx * 22 + ux * LG, st.y + ny * 22 + uy * LG, CAMP, 5, 15);
        proba(ctx, st.x, st.y, Rp);
        F.scrie(ctx, vf("F"), st.x + ux * (Rp + Math.max(LF / 2, 12)) - nx * 26, st.y + uy * (Rp + Math.max(LF / 2, 12)) - ny * 26 + 8, { marime: 24, align: "center", culoare: FORTA });
        F.scrie(ctx, vf("g"), st.x + nx * 48 + ux * Math.max(LG / 2, 10), st.y + ny * 48 + uy * Math.max(LG / 2, 10) + 8, { marime: 26, align: "center", culoare: CAMP_INCHIS });

        // valorile
        const fRel = gRel * st.m;
        F.scrie(ctx, cat(it("r"), [[" = " + F.numar(k, 2) + " "]], it("r", "0")), W - 20, 34, { marime: 21, greutate: 700, align: "right", culoare: CERNEALA });
        F.scrie(ctx, cat(it("F"), [[" = " + F.numar(fRel, 2) + " "]], it("F", "0")), W - 20, 64, { marime: 21, greutate: 700, align: "right", culoare: FORTA });
        F.scrie(ctx, cat(it("g"), [[" = "]], it("F"), [["/"]], it("m"), [[" = " + F.numar(gRel, 2) + " "]], it("g", "0")), W - 20, 94, { marime: 21, greutate: 800, align: "right", culoare: CAMP_INCHIS });
        F.scrie(ctx, cat(it("g", "0"), [[", "]], it("F", "0"), [[" – valorile la distanța "]], it("r", "0"), [[" pentru corpul "]], it("m")), 20, 34, { marime: 15, greutate: 600, culoare: GRI });
        F.scrie(ctx, cat([["masa corpului de probă: "]], st.m === 1 ? [] : [[st.m + ""]], it("m")), 20, 60, { marime: 17, greutate: 700, culoare: "#9a6b0c" });

        const mesaj = st.m > 1
          ? cat([["Masa e de " + st.m + " ori mai mare: "]], it("F"), [[" crește, "]], it("g"), [[" rămîne aceeași"]])
          : cat([["Mai departe de corp  →  "]], it("g"), [[" mai mică (scade cu "]], it("r"), [["2", "sup"]], [[")"]]);
        F.scrie(ctx, mesaj, W / 2, H - 18, { marime: 19, greutate: 700, align: "center", culoare: TEAL });
      },
    }; });
    scrieButon();
  })();

  // =====================================================================
  //  4. Fig. 1: a) vectori, b) linii de cîmp, c) lîngă suprafața Pămîntului
  // =====================================================================
  (function () {
    const c = $("a-linii");
    if (!c) return;
    const W = 620, H = 560;
    const E = { x: 310, y: 300 }, RP = 70;
    const butoane = Array.prototype.slice.call(document.querySelectorAll("[data-mod]"));
    const st = { mod: 0, prec: 0, tm: 0, auto: true, ta: 0 };
    function alege(m, deLaUtilizator) {
      if (m === st.mod) return;
      st.prec = st.mod;
      st.mod = m;
      st.tm = 0;
      if (deLaUtilizator) st.auto = false;
    }
    butoane.forEach(function (b) {
      b.addEventListener("click", function () { alege(+b.dataset.mod, true); b.blur(); });
    });
    c.addEventListener("click", function () { alege((st.mod + 1) % 3, true); });

    function vectori(ctx, t) {
      pamint(ctx, E.x, E.y, RP);
      [120, 175, 240].forEach(function (r, k) {
        const n = 12;
        for (let i = 0; i < n; i++) {
          const q = (i * 2 * PI) / n + (k % 2 ? PI / n : 0);
          const x = E.x + r * Math.cos(q), y = E.y + r * Math.sin(q);
          if (y < 70 || y > H - 50) continue;
          const L = 62 * Math.pow(120 / r, 2);
          vector(ctx, x, y, x - Math.cos(q) * L, y - Math.sin(q) * L, CAMP, 4, 13);
          punct(ctx, x, y, CAMP_INCHIS, 3);
        }
      });
      F.scrie(ctx, [["a) cîmpul reprezentat prin vectori "]].concat(vf("g")), W / 2, 34, { marime: 21, greutate: 800, align: "center", culoare: CERNEALA });
      F.scrie(ctx, [["aproape de Pămînt vectorii sînt mai lungi — cîmpul e mai puternic"]], W / 2, H - 16, { marime: 18, greutate: 700, align: "center", culoare: TEAL });
    }

    function linii(ctx, t) {
      campRadial(ctx, t, E, RP, 300, 20, { linie: "rgba(123, 69, 196, 0.55)" });
      pamint(ctx, E.x, E.y, RP);
      // densitatea: aceeași porțiune de arc lîngă Pămînt și departe
      ctx.save();
      ctx.strokeStyle = ROSU;
      ctx.lineWidth = 3;
      [[105, "dese"], [245, "rare"]].forEach(function (k) {
        ctx.beginPath(); ctx.arc(E.x, E.y, k[0], -0.95, -0.95 + 0.66); ctx.stroke();
        const q = -0.95 + 0.33;
        F.scrie(ctx, [[k[1]]], E.x + (k[0] + 22) * Math.cos(q) + 12, E.y + (k[0] + 22) * Math.sin(q), { marime: 17, greutate: 800, culoare: ROSU });
      });
      ctx.restore();
      F.scrie(ctx, [["b) liniile de cîmp: drepte orientate spre centrul Pămîntului"]], W / 2, 34, { marime: 20, greutate: 800, align: "center", culoare: CERNEALA });
      F.scrie(ctx, [["liniile mai dese — cîmp mai intens"]], W / 2, H - 16, { marime: 18, greutate: 700, align: "center", culoare: TEAL });
    }

    function suprafata(ctx, t) {
      // o porțiune mică din Pămînt, mult mărită: arcul aproape drept
      const RC = 2600, CX = W / 2, CY = 470 + RC;
      ctx.save();
      ctx.beginPath(); ctx.arc(CX, CY, RC, 0, 2 * PI);
      const g = ctx.createLinearGradient(0, 470, 0, H);
      g.addColorStop(0, "#6fb36a"); g.addColorStop(0.15, "#4f8f4a"); g.addColorStop(1, "#7a5b3a");
      ctx.fillStyle = g;
      ctx.fill();
      ctx.restore();
      const xs = [80, 160, 240, 320, 400, 480, 560];
      xs.forEach(function (x, i) {
        const y0 = CY - Math.sqrt(RC * RC - (x - CX) * (x - CX));
        // linia, foarte puțin înclinată spre centru (practic verticală)
        const ux = (CX - x) / RC;
        linie(ctx, x - ux * 400, 80, x, y0, { culoare: "rgba(123, 69, 196, 0.55)", grosime: 1.8 });
        for (let j = 0; j < 3; j++) {
          const span = y0 - 100;
          const y = 90 + ((t * 40 + j * (span / 3) + i * 11) % span);
          chevron(ctx, x - ux * (y0 - y), y, PI / 2, CAMP, 0.85);
        }
      });
      // vectori g egali în cîteva puncte
      [[120, 200], [360, 160], [520, 300], [240, 360]].forEach(function (p) {
        vector(ctx, p[0] + 20, p[1], p[0] + 20, p[1] + 60, CAMP_INCHIS, 5, 15);
        punct(ctx, p[0] + 20, p[1], CAMP_INCHIS, 4);
        F.scrie(ctx, vf("g"), p[0] + 44, p[1] + 38, { marime: 22, align: "center", culoare: CAMP_INCHIS });
      });
      F.scrie(ctx, [["c) lîngă suprafața Pămîntului (porțiune mică)"]], W / 2, 34, { marime: 21, greutate: 800, align: "center", culoare: CERNEALA });
      pastila(ctx, cat([["linii paralele, verticale, în jos:  "]], vf("g"), [[" = const"]]), W / 2, 520, { marime: 18, fond: TEAL });
    }

    const DESENE = [vectori, linii, suprafata];
    Deck.animatie(c, function () { return {
      reset: function () { st.auto = true; st.ta = 0; st.mod = 0; st.prec = 0; st.tm = 1; },
      draw: function (ctx, t, dt) {
        st.tm += dt;
        if (st.auto) {
          st.ta += dt;
          const m = Math.floor(st.ta / 7) % 3;
          if (m !== st.mod) alege(m, false);
        }
        const f = neted(st.tm / 0.6);
        if (f < 1) {
          ctx.globalAlpha = 1 - f;
          DESENE[st.prec](ctx, t);
        }
        ctx.globalAlpha = f;
        DESENE[st.mod](ctx, t);
        ctx.globalAlpha = 1;
        F.scrie(ctx, [["Fig. 1"]], 16, 62, { marime: 17, culoare: GRI, greutate: 600 });
        butoane.forEach(function (b) { b.classList.toggle("activ", +b.dataset.mod === st.mod); });
      },
    }; });
  })();

  // =====================================================================
  //  5. Pămîntul, Luna, Marte: g = γM/R² și greutatea astronautului
  // =====================================================================
  (function () {
    const c = $("a-planete");
    if (!c) return;
    const W = 640, H = 580;
    const GAM = 6.67e-11, MASA = 85;
    const CORPURI = [
      { nume: "Pămîntul", M: [6, 24], R: 6400, g: 9.8, sol: ["#6fb36a", "#3f7a3b"], cer: ["#9fd3ff", "#e8f5ff"] },
      { nume: "Luna", M: [7, 22], R: 1730, sol: ["#c9c9c6", "#8e8f93"], cer: ["#0d1630", "#25305a"] },
      { nume: "Marte", M: [6, 23], R: 3300, sol: ["#d98b4f", "#9c4f26"], cer: ["#e7b48d", "#f6dcc5"] },
    ];
    CORPURI.forEach(function (k) {
      if (!k.g) k.g = (GAM * k.M[0] * Math.pow(10, k.M[1])) / Math.pow(k.R * 1000, 2);
      k.G = MASA * k.g;
    });
    const st = { i: 0, tc: 0 };
    c.addEventListener("click", function () { st.i = (st.i + 1) % CORPURI.length; st.tc = 0; });

    const SOL = 440, V0 = 210, K = 68;      // săritura: aceeași viteză inițială, alt g
    Deck.animatie(c, function () { return {
      reset: function () { st.i = 0; st.tc = 0; },
      draw: function (ctx, t, dt) {
        st.tc += dt;
        const k = CORPURI[st.i];
        ctx.globalAlpha = F.limita(st.tc / 0.4);
        // cerul și solul
        F.rotunjit(ctx, 0, 0, W, H, 22);
        const gc = ctx.createLinearGradient(0, 0, 0, SOL);
        gc.addColorStop(0, k.cer[0]); gc.addColorStop(1, k.cer[1]);
        ctx.fillStyle = gc;
        ctx.fill();
        ctx.save();
        F.rotunjit(ctx, 0, 0, W, H, 22);
        ctx.clip();
        const RC = 1500;
        ctx.beginPath(); ctx.arc(W / 2, SOL + RC, RC, 0, 2 * PI);
        const gs = ctx.createLinearGradient(0, SOL, 0, H);
        gs.addColorStop(0, k.sol[0]); gs.addColorStop(1, k.sol[1]);
        ctx.fillStyle = gs;
        ctx.fill();
        if (st.i === 1) {             // stele pe cerul Lunii
          ctx.fillStyle = "#fff";
          for (let s = 0; s < 40; s++) {
            const x = (s * 137.5) % W, y = (s * 71.3) % 300 + 10;
            ctx.globalAlpha = 0.4 + 0.4 * Math.sin(t * 1.5 + s);
            ctx.beginPath(); ctx.arc(x, y, 1.2, 0, 2 * PI); ctx.fill();
          }
          ctx.globalAlpha = F.limita(st.tc / 0.4);
          pamint(ctx, 540, 80, 30);
        }
        ctx.restore();

        // săritura astronautului: înălțimea ~ 1/g
        const gpx = k.g * K;
        const T = (2 * V0) / gpx;
        const ts = (st.tc % (T + 0.9)) - 0.9;
        const y = ts > 0 ? V0 * ts - 0.5 * gpx * ts * ts : 0;
        const X = 250;
        astronaut(ctx, X, SOL - y, 118);
        // greutatea, aplicată în centrul corpului
        const LG = k.G * 0.12;
        vector(ctx, X + 4, SOL - y - 56, X + 4, SOL - y - 56 + LG, FORTA, 6, 17);
        F.scrie(ctx, vf("G"), X + 34, SOL - y - 56 + Math.max(LG, 20) / 2 + 22, { marime: 26, align: "center", culoare: FORTA });
        const htext = (V0 * V0) / (2 * gpx);
        ctx.save();
        ctx.setLineDash([5, 6]);
        ctx.strokeStyle = "rgba(255,255,255,0.7)";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(X + 50, SOL - htext); ctx.lineTo(X + 110, SOL - htext); ctx.stroke();
        ctx.restore();

        // fișa cu date
        const lumin = st.i !== 1;
        const cul = lumin ? CERNEALA : "#ffffff";
        const fx = 360, fy = 140;
        F.rotunjit(ctx, fx, fy - 40, 262, 200, 16);
        ctx.fillStyle = lumin ? "rgba(255,255,255,0.82)" : "rgba(255,255,255,0.12)";
        ctx.fill();
        F.scrie(ctx, [[k.nume]], fx + 18, fy - 6, { marime: 24, greutate: 800, culoare: cul });
        F.scrie(ctx, cat(it("M"), [[" ≈ " + k.M[0] + "·10"]], [[k.M[1] + "", "sup"]], [[" kg"]]), fx + 18, fy + 28, { marime: 19, greutate: 600, culoare: cul });
        F.scrie(ctx, cat(it("R"), [[" ≈ " + (k.R >= 1000 ? Math.floor(k.R / 1000) + " " + String(k.R % 1000).padStart(3, "0") : k.R) + " km"]]), fx + 18, fy + 58, { marime: 19, greutate: 600, culoare: cul });
        F.scrie(ctx, cat(it("g"), [[" = "]], it("γ"), it("M"), [["/"]], it("R"), [["2", "sup"]], [[" ≈ " + F.numar(k.g, 1) + " N/kg"]]), fx + 18, fy + 94, { marime: 19, greutate: 800, culoare: lumin ? CAMP_INCHIS : "#d8c4ff" });
        F.scrie(ctx, cat(it("G"), [[" = "]], it("mg"), [[" ≈ " + Math.round(k.G) + " N"]]), fx + 18, fy + 128, { marime: 19, greutate: 800, culoare: lumin ? FORTA : "#ff9fcd" });
        F.scrie(ctx, [["astronautul: " + MASA + " kg — aceeași masă peste tot"]], W / 2, 30, { marime: 18, greutate: 700, align: "center", culoare: lumin ? GRI : "#dfe3ea" });
        F.scrie(ctx, [["aceeași săritură: unde g e mai mic, sare mai sus"]], W / 2, H - 20, { marime: 18, greutate: 700, align: "center", culoare: "#ffffff" });
        ctx.globalAlpha = 1;
      },
    }; });
  })();

  // =====================================================================
  //  6. La înălțimea h: g = γM/(R + h)²
  // =====================================================================
  Deck.animatie($("a-inaltime"), function (a) {
    const E = { x: 112, y: 196 }, RP = 78, RKM = 6400, G = 9.8, PER = 14;
    const GX = 84, GY = 588, GW = 470, GH = 236, HMAX = 4;   // h în raze terestre
    function inaltime(s) {
      const u = function (a0, b0) { return neted((s - a0) / (b0 - a0)); };
      const h1 = 100 / RKM;
      return h1 * u(1.4, 3.2) + (1 - h1) * u(3.9, 6.4) + 2 * u(7.6, 10.1) - 3 * u(11.3, 13.3);
    }
    const gxp = function (h) { return GX + (h / HMAX) * GW; };
    const gyp = function (g) { return GY - (g / 10) * GH; };
    return function (ctx, t) {
      const s = t % PER;
      const h = inaltime(s);
      const gh = G / ((1 + h) * (1 + h));
      const x = E.x + RP * (1 + h);

      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, a.w, 300); ctx.clip();
      ctx.setLineDash([5, 7]);
      ctx.strokeStyle = "rgba(123, 69, 196, 0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(E.x, E.y, RP * (1 + h), 0, 2 * PI); ctx.stroke();
      ctx.restore();
      pamint(ctx, E.x, E.y, RP);
      linie(ctx, E.x, E.y, E.x - RP * 0.7, E.y + RP * 0.7, { culoare: "#ffffff", grosime: 2 });
      F.scrie(ctx, it("R"), E.x - RP * 0.28, E.y + RP * 0.52, { marime: 22, align: "center", culoare: "#ffffff" });
      if (h > 0.05) cota(ctx, { x: E.x + RP, y: E.y + 34 }, { x: x, y: E.y + 34 }, it("h"), { marime: 22, dist: -26 });
      const L = 82 / ((1 + h) * (1 + h));
      vector(ctx, x - 10, E.y, x - 10 - L, E.y, CAMP, 5, 15);
      proba(ctx, x, E.y, 10);
      F.scrie(ctx, vf("g"), x - 10 - Math.max(L / 2, 10), E.y - 22, { marime: 24, align: "center", culoare: CAMP });

      const hkm = Math.round(h * RKM);
      const txtH = hkm >= 1000 ? Math.floor(hkm / 1000) + " " + String(hkm % 1000).padStart(3, "0") : String(hkm);
      F.scrie(ctx, cat(it("h"), [[" = " + txtH + " km"]]), a.w - 20, 46, { marime: 22, greutate: 700, align: "right", culoare: CERNEALA });
      F.scrie(ctx, cat(it("g"), [[" = " + F.numar(gh, 2) + " N/kg"]]), a.w - 20, 82, { marime: 22, greutate: 800, align: "right", culoare: CAMP_INCHIS });
      let nota = null;
      if (s > 2.6 && s < 3.9) nota = cat(it("h"), [[" mult mai mic decît "]], it("R"), [[":  "]], it("g"), [[" ≈ 9,8 N/kg"]]);
      else if (s > 6.0 && s < 7.6) nota = cat(it("h"), [[" = "]], it("R"), [[":  "]], it("g"), [[" de 4 ori mai mic"]]);
      else if (s > 9.7 && s < 11.3) nota = cat(it("h"), [[" = 3"]], it("R"), [[":  "]], it("g"), [[" de 16 ori mai mic"]]);
      if (nota) pastila(ctx, nota, a.w - 20 - (latime(ctx, nota, 19) + 28) / 2 - 6, 122, { marime: 19, fond: TEAL, pad: 14 });

      // graficul g(h)
      F.sageata(ctx, GX, GY, GX + GW + 16, GY, { culoare: GRI, grosime: 2, cap: 9 });
      F.sageata(ctx, GX, GY, GX, GY - GH - 16, { culoare: GRI, grosime: 2, cap: 9 });
      F.scrie(ctx, it("g"), GX - 24, GY - GH - 6, { marime: 22, align: "center", culoare: GRI });
      F.scrie(ctx, it("h"), GX + GW + 22, GY - 12, { marime: 22, align: "center", culoare: GRI });
      for (let k = 1; k <= HMAX; k++) {
        linie(ctx, gxp(k), GY - 5, gxp(k), GY + 5, { culoare: GRI, grosime: 2 });
        F.scrie(ctx, k === 1 ? it("R") : cat([[k + ""]], it("R")), gxp(k), GY + 28, { marime: 18, align: "center", culoare: GRI });
      }
      [[G, "9,8"], [G / 4, "2,45"]].forEach(function (q) {
        linie(ctx, GX - 5, gyp(q[0]), GX + 5, gyp(q[0]), { culoare: GRI, grosime: 2 });
        F.scrie(ctx, [[q[1]]], GX - 10, gyp(q[0]) + 6, { marime: 15, greutate: 700, align: "right", culoare: GRI });
      });
      F.scrie(ctx, [["N/kg"]], GX + 10, GY - GH - 6, { marime: 15, greutate: 700, culoare: GRI });
      ctx.beginPath();
      for (let q = 0; q <= HMAX; q += 0.02) {
        const y = gyp(G / ((1 + q) * (1 + q)));
        if (q === 0) ctx.moveTo(gxp(q), y); else ctx.lineTo(gxp(q), y);
      }
      ctx.strokeStyle = CAMP;
      ctx.lineWidth = 3.5;
      ctx.stroke();
      const px = gxp(h), py = gyp(gh);
      linie(ctx, px, py, px, GY, { culoare: "rgba(95,101,115,0.6)", punctat: [4, 5] });
      linie(ctx, GX, py, px, py, { culoare: "rgba(95,101,115,0.6)", punctat: [4, 5] });
      punct(ctx, px, py, ROSU, 7);
    };
  });

  // =====================================================================
  //  7. Masa: măsură a inertității și a atracției
  // =====================================================================
  Deck.animatie($("a-mase"), function (a) {
    const PER = 4.2;
    function carucior(ctx, x, y, w, h, cul, text) {
      F.rotunjit(ctx, x, y - h, w, h, 8);
      ctx.fillStyle = cul;
      ctx.fill();
      punct(ctx, x + w * 0.22, y + 7, "#3b3f47", 8);
      punct(ctx, x + w * 0.78, y + 7, "#3b3f47", 8);
      F.scrie(ctx, text, x + w / 2, y - h / 2 + 8, { marime: 22, greutate: 800, align: "center", culoare: "#fff" });
    }
    return function (ctx, t) {
      // --- sus: aceeași forță, accelerații diferite ---
      F.scrie(ctx, [["Masa — măsură a inertității"]], 20, 34, { marime: 21, greutate: 800, culoare: CERNEALA });
      const s = t % PER;
      const tm = Math.max(0, s - 0.6);
      const A = 120;                                   // px/s² pentru masa m
      [[110, 1, "#5b8fd8", it("m")], [228, 2, "#e0559c", cat([["2"]], it("m"))]].forEach(function (r) {
        const y = r[0];
        linie(ctx, 20, y + 15, a.w - 20, y + 15, { culoare: GRI, grosime: 2 });
        const w = 58 + 26 * r[1];
        const x = 70 + Math.min(330, 0.5 * (A / r[1]) * tm * tm);
        vector(ctx, x + w, y - 24, x + w + 70, y - 24, FORTA, 5, 15);
        F.scrie(ctx, vf("F"), x + w + 38, y - 40, { marime: 22, align: "center", culoare: FORTA });
        carucior(ctx, x, y + 8, w, 46, r[2], r[3]);
      });
      F.scrie(ctx, [["aceeași forță: corpul cu masă mai mare își schimbă viteza mai încet"]], a.w / 2, 290, { marime: 17, greutate: 700, align: "center", culoare: TEAL });

      linie(ctx, 20, 318, a.w - 20, 318, { culoare: "rgba(95,101,115,0.3)", grosime: 1.5, punctat: [5, 6] });

      // --- jos: Pămîntul atrage mai puternic corpul cu masă mai mare ---
      F.scrie(ctx, [["Masa — măsură a atracției gravitaționale"]], 20, 356, { marime: 21, greutate: 800, culoare: CERNEALA });
      const RC = 1400, SOLY = 560;
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, a.w, a.h); ctx.clip();
      ctx.beginPath(); ctx.arc(a.w / 2, SOLY + RC, RC, 0, 2 * PI);
      const gs = ctx.createLinearGradient(0, SOLY, 0, a.h);
      gs.addColorStop(0, "#6fb36a"); gs.addColorStop(1, "#3f7a3b");
      ctx.fillStyle = gs;
      ctx.fill();
      ctx.restore();
      F.scrie(ctx, [["Pămîntul"]], a.w / 2, 588, { marime: 17, greutate: 800, align: "center", culoare: "#ffffff" });
      const pul = 1 + 0.06 * Math.sin(t * 3);
      [[200, 1, 18, it("m")], [420, 2, 24, cat([["2"]], it("m"))]].forEach(function (r) {
        const y = 430;
        bila(ctx, r[0], y, r[2], "#ffe08a", "#b07d12");
        F.scrie(ctx, r[3], r[0] - r[2] - 26, y + 8, { marime: 22, align: "center" });
        const L = 52 * r[1] * pul;
        vector(ctx, r[0], y + r[2], r[0], y + r[2] + L, FORTA, 5, 14);
        F.scrie(ctx, r[1] === 1 ? vf("F") : cat([["2"]], vf("F")), r[0] + 34, y + r[2] + L / 2 + 8, { marime: 22, align: "center", culoare: FORTA });
      });
      F.scrie(ctx, [["masa de 2 ori mai mare — forța de atracție de 2 ori mai mare"]], a.w / 2, 384, { marime: 17, greutate: 700, align: "center", culoare: TEAL });
    };
  });

  // =====================================================================
  //  8. Cîmpul Pămîntului și al Lunii; punctul în care g = 0
  // =====================================================================
  Deck.animatie($("a-pamint-luna"), function (a) {
    const W = a.w, H = a.h;
    const P = { x: 190, y: 300, R: 58, M: 81 };
    const L = { x: 520, y: 300, R: 18, M: 1 };
    const D = L.x - P.x;
    const X0 = L.x - D / 10;                 // g = 0 la d/10 de centrul Lunii (MP = 81 ML)
    function cimp(x, y) {
      let gx = 0, gy = 0;
      [P, L].forEach(function (c) {
        const dx = c.x - x, dy = c.y - y, r2 = dx * dx + dy * dy, r = Math.sqrt(r2);
        gx += (c.M * dx) / (r2 * r);
        gy += (c.M * dy) / (r2 * r);
      });
      return [gx, gy];
    }
    // liniile: pornesc de pe fiecare corp și merg împotriva cîmpului, pînă ies din desen
    const drumuri = [];
    function traseaza(c, n, faza) {
      for (let i = 0; i < n; i++) {
        const q = faza + (i * 2 * PI) / n;
        let x = c.x + (c.R + 2) * Math.cos(q), y = c.y + (c.R + 2) * Math.sin(q);
        const pts = [[x, y]];
        for (let k = 0; k < 1400; k++) {
          const g = cimp(x, y), m = Math.hypot(g[0], g[1]) || 1;
          x -= (g[0] / m) * 3; y -= (g[1] / m) * 3;
          pts.push([x, y]);
          if (x < -40 || x > W + 40 || y < -40 || y > H + 40) break;
          if (Math.hypot(x - P.x, y - P.y) < P.R || Math.hypot(x - L.x, y - L.y) < L.R) break;
        }
        drumuri.push(pts.reverse());        // de la margine spre corp (sensul lui g)
      }
    }
    traseaza(P, 26, 0.06);
    traseaza(L, 10, 0.31);
    const lung = drumuri.map(function (d) {
      let s = 0; const cum = [0];
      for (let i = 1; i < d.length; i++) { s += Math.hypot(d[i][0] - d[i - 1][0], d[i][1] - d[i - 1][1]); cum.push(s); }
      return cum;
    });
    function laDistanta(i, s) {
      const d = drumuri[i], cum = lung[i];
      let k = 1;
      while (k < cum.length - 1 && cum[k] < s) k++;
      const f = (s - cum[k - 1]) / ((cum[k] - cum[k - 1]) || 1);
      const x = d[k - 1][0] + (d[k][0] - d[k - 1][0]) * f, y = d[k - 1][1] + (d[k][1] - d[k - 1][1]) * f;
      return [x, y, Math.atan2(d[k][1] - d[k - 1][1], d[k][0] - d[k - 1][0])];
    }
    return function (ctx, t) {
      F.rotunjit(ctx, 0, 0, W, H, 22);
      ctx.fillStyle = "#0d1630";
      ctx.fill();
      ctx.save();
      F.rotunjit(ctx, 0, 0, W, H, 22);
      ctx.clip();
      drumuri.forEach(function (d, i) {
        ctx.beginPath();
        d.forEach(function (p, k) { if (k) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); });
        ctx.strokeStyle = "rgba(190, 160, 255, 0.45)";
        ctx.lineWidth = 1.6;
        ctx.stroke();
        const tot = lung[i][lung[i].length - 1];
        for (let j = 0; j < 4; j++) {
          const s = (t * 40 + j * (tot / 4) + i * 13) % tot;
          const p = laDistanta(i, s);
          chevron(ctx, p[0], p[1], p[2], "#d8c4ff", 0.9, 0.9);
        }
      });
      ctx.restore();
      pamint(ctx, P.x, P.y, P.R);
      luna(ctx, L.x, L.y, L.R);
      pastila(ctx, [["Pămîntul"]], P.x, P.y + P.R + 26, { marime: 17, fond: "rgba(13, 22, 48, 0.88)", pad: 10 });
      pastila(ctx, [["Luna"]], L.x, L.y + L.R + 26, { marime: 17, fond: "rgba(13, 22, 48, 0.88)", pad: 10 });
      // punctul în care cîmpurile se compensează
      const pl = 0.5 + 0.5 * Math.sin(t * 3);
      ctx.beginPath(); ctx.arc(X0, P.y, 7 + 3 * pl, 0, 2 * PI);
      ctx.fillStyle = "rgba(255, 214, 90, " + (0.5 + 0.4 * pl) + ")";
      ctx.fill();
      F.rotunjit(ctx, X0 - 44, P.y - 58, 76, 38, 10);
      ctx.fillStyle = "rgba(13, 22, 48, 0.9)";
      ctx.fill();
      F.scrie(ctx, cat(vf("g"), [[" = 0"]]), X0 - 6, P.y - 30, { marime: 22, greutate: 800, align: "center", culoare: "#ffd65a" });
      F.scrie(ctx, [["Cîmpul gravitațional al Pămîntului și al Lunii"]], W / 2, 34, { marime: 20, greutate: 800, align: "center", culoare: "#ffffff" });
      F.scrie(ctx, [["(distanțele nu sînt la scară)"]], W / 2, 58, { marime: 15, greutate: 600, align: "center", culoare: "#aab3c5" });
      pastila(ctx, cat([["în punctul galben "]], vf("g"), [[" = 0: atracția Pămîntului și a Lunii se compensează"]]), W / 2, H - 30, { marime: 16, fond: "rgba(13, 22, 48, 0.92)", culoare: "#ffd65a", pad: 12 });
    };
  });
})();
