/* Animațiile pentru 2.4 „Atracția universală” (clasa a 10-a). */
(function () {
  "use strict";

  const F = window.Fizica;
  const $ = function (id) { return document.getElementById(id); };
  const PI = Math.PI;
  const CERNEALA = "#1f2430";
  const GRI = "#5f6573";
  const AXA = "#8a919c";
  const VITEZA = "#e0314b";
  const FORTA = "#2f7fd6";
  const FORTA_INCHIS = "#173f73";
  const CAMP = "#9b59d0";
  const CAMP_INCHIS = "#6b35a6";
  const GREUTATE = "#2e9e5b";
  const TEAL = "#0f8a79";
  const ORBITA = "#f0a81c";
  const SOL = "#d5d9df";

  const neted = function (x) { x = F.limita(x); return x * x * (3 - 2 * x); };
  const estompare = function (s, per, d) { d = d || 0.4; return F.limita(Math.min(s / d, (per - s) / d)); };
  const it = function (l, ind) { return ind ? [[l, "i"], [ind, "sub"]] : [[l, "i"]]; };
  const vf = function (l, ind) { return ind ? [[l, "v"], [ind, "sub"]] : [[l, "v"]]; };
  const cat = function () { return Array.prototype.concat.apply([], arguments); };

  function latime(ctx, parti, m) { return F.scrie(ctx, parti, -5000, -5000, { marime: m }); }

  // expresie din bucăți: { p: părți } sau fracție { num, den }
  function expresie(ctx, bucati, x, y, o) {
    o = o || {};
    const m = o.marime || 24;
    const mf = m * 0.86;
    const lat = bucati.map(function (b) {
      return b.num ? Math.max(latime(ctx, b.num, mf), latime(ctx, b.den, mf)) + 12 : latime(ctx, b.p, m);
    });
    const total = lat.reduce(function (s, w) { return s + w; }, 0);
    let xx = o.align === "center" ? x - total / 2 : o.align === "right" ? x - total : x;
    bucati.forEach(function (b, i) {
      const c = b.c || o.culoare || CERNEALA;
      if (b.num) {
        const cx = xx + lat[i] / 2;
        F.scrie(ctx, b.num, cx, y - m * 0.55, { marime: mf, align: "center", culoare: c });
        F.scrie(ctx, b.den, cx, y + m * 0.78, { marime: mf, align: "center", culoare: c });
        ctx.fillStyle = c;
        ctx.fillRect(xx + 3, y - m * 0.36, lat[i] - 6, Math.max(1.5, m * 0.07));
      } else {
        F.scrie(ctx, b.p, xx, y, { marime: m, culoare: c, greutate: o.greutate });
      }
      xx += lat[i];
    });
    return total;
  }

  function pastila(ctx, parti, x, y, o) {
    o = o || {};
    const m = o.marime || 20;
    const lat = F.scrie(ctx, parti, -9999, -9999, { marime: m, greutate: 700 }) + 2 * (o.pad || 16);
    const h = m * 1.75;
    if (o.stanga) x += lat / 2;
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

  // cotă: segment cu capete scurte și eticheta la mijloc (deasupra)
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

  function aleator(seed) {
    return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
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

  // sferă colorată (c0 = lumina, c1 = umbra)
  function bila(ctx, x, y, R, c0, c1) {
    const g = ctx.createRadialGradient(x - R * 0.35, y - R * 0.4, R * 0.08, x, y, R);
    g.addColorStop(0, c0 || "#f7f7f8");
    g.addColorStop(1, c1 || "#6d7179");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, R, 0, PI * 2); ctx.fill();
  }

  // satelit: corp auriu cu două panouri solare; ang = direcția mișcării
  function satelit(ctx, x, y, ang, k) {
    k = k || 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.fillStyle = "#3d6fc4";
    ctx.fillRect(-5 * k, -22 * k, 10 * k, 13 * k);
    ctx.fillRect(-5 * k, 9 * k, 10 * k, 13 * k);
    ctx.strokeStyle = "#9aa1ab";
    ctx.lineWidth = 1.5 * k;
    ctx.beginPath(); ctx.moveTo(0, -9 * k); ctx.lineTo(0, 9 * k); ctx.stroke();
    F.rotunjit(ctx, -8 * k, -7 * k, 16 * k, 14 * k, 2 * k);
    ctx.fillStyle = "#e3b23c";
    ctx.fill();
    ctx.restore();
  }

  // cer: dreptunghi rotunjit bleumarin cu stele care sclipesc
  function cer(w, h, n, seed) {
    const r = aleator(seed);
    const stele = [];
    for (let i = 0; i < n; i++) stele.push({ x: r() * w, y: r() * h, m: 0.6 + r() * 1.4, f: r() * 6 });
    return function (ctx, t) {
      F.rotunjit(ctx, 0, 0, w, h, 22);
      ctx.fillStyle = "#0d1630";
      ctx.fill();
      stele.forEach(function (s) {
        ctx.globalAlpha = 0.45 + 0.4 * Math.sin(t * 1.6 + s.f);
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(s.x, s.y, s.m, 0, 2 * PI); ctx.fill();
      });
      ctx.globalAlpha = 1;
    };
  }

  // =====================================================================
  //  1. Titlu: Pământul, Luna și un satelit; F = K m1 m2 / r²
  // =====================================================================
  Deck.animatie($("a-titlu"), function (a) {
    const O = { x: 280, y: 340 }, RO = 182, RS = 104;
    return function (ctx, t) {
      expresie(ctx, [{ p: cat(it("F"), [[" = "]], it("K")) }, { num: cat(it("m", "1"), it("m", "2")), den: cat(it("r"), [["2", "sup"]]) }],
        a.w / 2, 74, { marime: 42, align: "center" });
      ctx.save();
      ctx.setLineDash([3, 9]);
      ctx.lineWidth = 2;
      ctx.strokeStyle = "rgba(138, 145, 156, 0.7)";
      ctx.beginPath(); ctx.arc(O.x, O.y, RO, 0, PI * 2); ctx.stroke();
      ctx.strokeStyle = "rgba(240, 168, 28, 0.6)";
      ctx.beginPath(); ctx.arc(O.x, O.y, RS, 0, PI * 2); ctx.stroke();
      ctx.restore();

      // satelitul, pe orbita mică (în sensul acelor de ceasornic)
      const ts = 1.2 + t * 0.85;
      satelit(ctx, O.x + RS * Math.cos(ts), O.y + RS * Math.sin(ts), ts + PI / 2, 0.9);

      const th = 0.6 + t * 0.3;
      const L = { x: O.x + RO * Math.cos(th), y: O.y - RO * Math.sin(th) };
      const ux = (O.x - L.x) / RO, uy = (O.y - L.y) / RO;
      linie(ctx, O.x, O.y, L.x, L.y, { culoare: "rgba(138, 145, 156, 0.55)", punctat: [6, 7] });
      pamint(ctx, O.x, O.y, 62);
      luna(ctx, L.x, L.y, 19);
      const LF = 46;
      vector(ctx, L.x + ux * 22, L.y + uy * 22, L.x + ux * (22 + LF), L.y + uy * (22 + LF), FORTA, 5, 17);
      vector(ctx, O.x - ux * 66, O.y - uy * 66, O.x - ux * (66 + LF), O.y - uy * (66 + LF), FORTA, 5, 17);
      const nx = -uy, ny = ux;
      F.scrie(ctx, vf("F"), L.x + ux * 45 + nx * 28, L.y + uy * 45 + ny * 28 + 10, { marime: 28, align: "center", culoare: FORTA });
      F.scrie(ctx, vf("F"), O.x - ux * 89 - nx * 28, O.y - uy * 89 - ny * 28 + 10, { marime: 28, align: "center", culoare: FORTA });
    };
  });

  // =====================================================================
  //  2. Fig. 2.11: Luna „cade” spre Pământ (de la A la B)
  // =====================================================================
  Deck.animatie($("a-luna"), function (a) {
    const E = { x: 310, y: 500 }, RP = 88, RO = 330, RL = 20;
    const D = (24 * PI) / 180, T0 = (128 * PI) / 180, SEG = 2.8, NS = 3;
    const PER = NS * SEG + 1.4;
    const poz = function (th) { return { x: E.x + RO * Math.cos(th), y: E.y - RO * Math.sin(th) }; };
    const tang = function (th) { return { x: Math.sin(th), y: Math.cos(th) }; };   // sensul mișcării (orar)

    function constructie(ctx, j, q, etichete) {
      const th = T0 - j * D;
      const P = poz(th), tg = tang(th);
      const dA = RO * D;
      const G = { x: P.x + tg.x * dA * q, y: P.y + tg.y * dA * q };
      linie(ctx, P.x, P.y, G.x, G.y, { culoare: "rgba(95,101,115,0.8)", grosime: 2, punctat: [7, 6] });
      if (q > 0 && q < 1) {
        ctx.save();
        ctx.globalAlpha *= 0.35;
        luna(ctx, G.x, G.y, RL);
        ctx.restore();
      }
      if (q >= 1) {
        const B = poz(th - D);
        linie(ctx, G.x, G.y, B.x, B.y, { culoare: VITEZA, grosime: 3, punctat: [5, 5] });
        punct(ctx, G.x, G.y, CERNEALA, 4);
        if (etichete) {
          F.scrie(ctx, it("A"), G.x + 10, G.y - 12, { marime: 24, culoare: CERNEALA });
          const ux = (B.x - E.x) / RO, uy = (B.y - E.y) / RO;
          F.scrie(ctx, it("B"), B.x - ux * 34 + 4, B.y - uy * 34 + 8, { marime: 24, align: "center", culoare: CERNEALA });
        }
      }
    }

    // pomul cu mărul care cade, pe „vârful” Pământului
    function pom(ctx, t) {
      ctx.fillStyle = "#7a5432";
      ctx.fillRect(292, 392, 6, 22);
      ctx.fillStyle = "#3f9a52";
      ctx.beginPath(); ctx.arc(295, 384, 13, 0, 2 * PI); ctx.fill();
      const q = (t % 1.6) / 1.0;
      const y = 392 + 19 * Math.min(1, q * q);
      ctx.fillStyle = "#e0314b";
      ctx.beginPath(); ctx.arc(306, y, 3.6, 0, 2 * PI); ctx.fill();
    }

    return function (ctx, t) {
      const s = t % PER;
      ctx.globalAlpha = estompare(s, PER);
      const baza = ctx.globalAlpha;
      const k = Math.min(NS - 1, Math.floor(s / SEG));
      const u = s - k * SEG;
      const q = F.limita((u - 0.6) / 1.5);
      const th = T0 - k * D - D * q;

      // orbita
      ctx.save();
      ctx.setLineDash([10, 8]);
      ctx.strokeStyle = ORBITA;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(E.x, E.y, RO, PI, 2 * PI); ctx.stroke();
      ctx.restore();

      // construcțiile de mai înainte, estompate
      for (let j = 0; j < k; j++) {
        ctx.globalAlpha = baza * 0.3;
        constructie(ctx, j, 1, false);
      }
      ctx.globalAlpha = baza;
      constructie(ctx, k, q, u > 2.1);

      // raza r
      const M = poz(th);
      linie(ctx, E.x, E.y, M.x, M.y, { culoare: "rgba(95,101,115,0.7)", grosime: 1.6 });
      const ux = (M.x - E.x) / RO, uy = (M.y - E.y) / RO;
      F.scrie(ctx, it("r"), E.x + ux * 200 - uy * 16, E.y + uy * 200 + ux * 16 + 8, { marime: 24, align: "center", culoare: GRI });

      pamint(ctx, E.x, E.y, RP);
      pom(ctx, t);

      // viteza în punctul de plecare (tangentă)
      if (u < 2.1) {
        const P = poz(T0 - k * D), tg = tang(T0 - k * D);
        const av = F.limita(u / 0.4);
        ctx.globalAlpha = baza * av;
        vector(ctx, P.x + tg.x * 22, P.y + tg.y * 22, P.x + tg.x * 104, P.y + tg.y * 104, VITEZA, 5, 15);
        F.scrie(ctx, vf("v"), P.x + tg.x * 70 - tg.y * 22, P.y + tg.y * 70 + tg.x * 22 - 6, { marime: 26, align: "center", culoare: VITEZA });
        ctx.globalAlpha = baza;
      }
      luna(ctx, M.x, M.y, RL);
      // forța gravitațională: spre centrul Pământului
      vector(ctx, M.x - ux * 22, M.y - uy * 22, M.x - ux * 82, M.y - uy * 82, FORTA, 5, 15);
      F.scrie(ctx, vf("F"), M.x - ux * 56 + uy * 22, M.y - uy * 56 - ux * 22 + 8, { marime: 24, align: "center", culoare: FORTA });

      F.scrie(ctx, [["Luna „cade” permanent spre Pământ"]], a.w / 2, 36, { marime: 22, greutate: 800, align: "center", culoare: CERNEALA });
      const mesaj = u < 0.6 ? [["viteza Lunii este tangentă la orbită"]]
        : u < 2.1 ? cat([["fără forța gravitațională Luna ar ajunge în "]], it("A"))
          : cat([["sub acțiunea forței ea „cade” până în "]], it("B"), [[": distanța de cădere "]], it("AB"));
      F.scrie(ctx, mesaj, a.w / 2, 68, { marime: 19, greutate: 700, align: "center", culoare: GRI });
      ctx.globalAlpha = 1;
    };
  });

  // =====================================================================
  //  3. Fig. 2.12: perechea de forțe; F ~ m1·m2 / r²
  // =====================================================================
  Deck.animatie($("a-legea"), function (a) {
    const XM = a.w / 2, Y = 180, R0 = 150, L0 = 40, R1B = 22, R2B = 38;
    const PER = 15.6;
    const GX = 82, GY = 556, GW = 470, GH = 196, KMAX = 3.4, FMAX = 2;

    function stare(s) {
      const u = function (a0, b0) { return neted((s - a0) / (b0 - a0)); };
      const k = 1 + u(1.0, 2.2) + u(3.4, 4.6) - 1.5 * u(5.8, 7.0) - 0.5 * u(13.0, 14.2);
      const m1 = 1 + u(8.2, 9.4) - u(13.0, 14.2);
      const m2 = 1 + u(10.6, 11.8) - u(13.0, 14.2);
      let msg;
      if (s < 1.0) msg = [["Corpurile se atrag cu forțe egale în modul, de sensuri opuse"]];
      else if (s < 3.4) msg = cat(it("r"), [[" crește de 2 ori  →  "]], it("F"), [[" scade de 2"]], [["2", "sup"]], [[" = 4 ori"]]);
      else if (s < 5.8) msg = cat(it("r"), [[" crește de 3 ori  →  "]], it("F"), [[" scade de 3"]], [["2", "sup"]], [[" = 9 ori"]]);
      else if (s < 8.2) msg = cat([["Apropiem corpurile:  "]], it("r"), [[" = 1,5 "]], it("r", "0"));
      else if (s < 10.6) msg = cat(it("m", "1"), [[" crește de 2 ori  →  "]], it("F"), [[" crește de 2 ori"]]);
      else if (s < 13.0) msg = cat([["și "]], it("m", "2"), [[" crește de 2 ori  →  "]], it("F"), [[" crește de 4 ori"]]);
      else msg = [["Revenim la starea de la început"]];
      return { k: k, m1: m1, m2: m2, msg: msg };
    }
    const gxp = function (k) { return GX + (k / KMAX) * GW; };
    const gyp = function (f) { return GY - (f / FMAX) * GH; };

    return function (ctx, t) {
      const s = t % PER;
      const st = stare(s);
      const r = R0 * st.k;
      const R1 = R1B * Math.cbrt(st.m1), R2 = R2B * Math.cbrt(st.m2);
      const P2 = { x: XM - r / 2, y: Y }, P1 = { x: XM + r / 2, y: Y };
      const f = (st.m1 * st.m2) / (st.k * st.k);
      const L = L0 * f;

      linie(ctx, 20, Y, a.w - 20, Y, { culoare: "rgba(138,145,156,0.7)", punctat: [7, 7] });
      const dc = Math.max(R1, R2) + 32;
      cota(ctx, { x: P2.x, y: Y - dc }, { x: P1.x, y: Y - dc }, it("r"), { marime: 24 });
      linie(ctx, P2.x, Y - R2 - 4, P2.x, Y - dc - 8, { culoare: "rgba(138,145,156,0.6)", grosime: 1 });
      linie(ctx, P1.x, Y - R1 - 4, P1.x, Y - dc - 8, { culoare: "rgba(138,145,156,0.6)", grosime: 1 });

      bila(ctx, P2.x, P2.y, R2, "#ff9a9a", "#c0182e");
      bila(ctx, P1.x, P1.y, R1, "#ff9a9a", "#c0182e");
      F.scrie(ctx, [["2"]], P2.x, Y + 8, { marime: 22, greutate: 800, align: "center", culoare: "#fff" });
      F.scrie(ctx, [["1"]], P1.x, Y + 7, { marime: 18, greutate: 800, align: "center", culoare: "#fff" });
      F.scrie(ctx, it("m", "2"), P2.x, Y + R2 + 32, { marime: 24, align: "center" });
      F.scrie(ctx, it("m", "1"), P1.x, Y + R1 + 32, { marime: 24, align: "center" });

      // F21 acționează asupra corpului 2 (spre 1), F12 asupra corpului 1 (spre 2)
      vector(ctx, P2.x + R2, Y, P2.x + R2 + L, Y, FORTA, 5, 15);
      vector(ctx, P1.x - R1, Y, P1.x - R1 - L, Y, FORTA_INCHIS, 5, 15);
      F.scrie(ctx, vf("F", "21"), P2.x + R2 + Math.max(L / 2, 16), Y - 18, { marime: 24, align: "center", culoare: FORTA });
      F.scrie(ctx, vf("F", "12"), P1.x - R1 - Math.max(L / 2, 16), Y - 18, { marime: 24, align: "center", culoare: FORTA_INCHIS });

      // forța relativă
      expresie(ctx, [
        { p: cat(it("F"), [[" = "]]) },
        { num: [[F.numar(st.m1, 1) + " · " + F.numar(st.m2, 1)]], den: [[F.numar(st.k, 1)], ["2", "sup"]] },
        { p: cat([[" · "]], it("F", "0"), [[" = "]]) },
        { p: cat([[F.numar(f, 2) + " "]], it("F", "0")), c: TEAL },
      ], XM, 46, { marime: 24, align: "center" });

      F.scrie(ctx, st.msg, XM, 306, { marime: 20, greutate: 700, align: "center", culoare: CERNEALA });

      // graficul F(r)
      F.sageata(ctx, GX, GY, GX + GW + 16, GY, { culoare: GRI, grosime: 2, cap: 9 });
      F.sageata(ctx, GX, GY, GX, GY - GH - 16, { culoare: GRI, grosime: 2, cap: 9 });
      F.scrie(ctx, it("F"), GX - 22, GY - GH - 4, { marime: 22, align: "center", culoare: GRI });
      F.scrie(ctx, it("r"), GX + GW + 14, GY + 28, { marime: 22, align: "center", culoare: GRI });
      [1, 2, 3].forEach(function (k) {
        linie(ctx, gxp(k), GY - 5, gxp(k), GY + 5, { culoare: GRI, grosime: 2 });
        F.scrie(ctx, k === 1 ? it("r", "0") : cat([[k + ""]], it("r", "0")), gxp(k), GY + 28, { marime: 18, align: "center", culoare: GRI });
      });
      linie(ctx, GX - 5, gyp(1), GX + 5, gyp(1), { culoare: GRI, grosime: 2 });
      F.scrie(ctx, it("F", "0"), GX - 12, gyp(1) + 7, { marime: 18, align: "right", culoare: GRI });
      ctx.save();
      ctx.beginPath(); ctx.rect(GX + 1, GY - GH - 6, GW, GH + 6); ctx.clip();
      const curba = function (c, cul, gros, pct) {
        ctx.beginPath();
        for (let k = 0.55; k <= KMAX; k += 0.02) {
          const x = gxp(k), y = gyp(c / (k * k));
          if (k === 0.55) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = cul;
        ctx.lineWidth = gros;
        ctx.setLineDash(pct || []);
        ctx.stroke();
        ctx.setLineDash([]);
      };
      if (st.m1 * st.m2 > 1.01) curba(1, "rgba(95,101,115,0.5)", 2, [6, 6]);
      curba(st.m1 * st.m2, TEAL, 3.5);
      ctx.restore();
      const px = gxp(st.k), py = gyp(Math.min(f, FMAX));
      linie(ctx, px, py, px, GY, { culoare: "rgba(95,101,115,0.6)", punctat: [4, 5] });
      linie(ctx, GX, py, px, py, { culoare: "rgba(95,101,115,0.6)", punctat: [4, 5] });
      punct(ctx, px, py, VITEZA, 7);
      F.scrie(ctx, cat(it("F", "0"), [[" — forța la distanța "]], it("r", "0"), [[" (masele inițiale)"]]), XM, 610,
        { marime: 17, greutate: 600, align: "center", culoare: GRI });
    };
  });

  // =====================================================================
  //  4. Balanța de torsiune a lui Cavendish (vedere de sus)
  // =====================================================================
  Deck.animatie($("a-cavendish"), function (a) {
    const O = { x: 286, y: 280 }, RL = 150, rm = 11, RM = 26, PER = 12.6;
    const TH = (7 * PI) / 180, XS = 566, TAU = 1.1, W = 1.7;
    return function (ctx, t) {
      const s = t % PER;
      ctx.globalAlpha = estompare(s, PER);
      const baza = ctx.globalAlpha;
      const beta = ((75 - 51 * neted((s - 0.8) / 1.6)) * PI) / 180;
      const u = s - 2.4;
      const th = u > 0 ? TH * (1 - Math.exp(-u / TAU) * (Math.cos(W * u) + Math.sin(W * u) / (W * TAU))) : 0;
      const c = Math.cos(th), sn = Math.sin(th), cb = Math.cos(beta), sb = Math.sin(beta);
      const p1 = { x: O.x + RL * c, y: O.y + RL * sn }, p2 = { x: O.x - RL * c, y: O.y - RL * sn };
      const b1 = { x: O.x + RL * cb, y: O.y + RL * sb }, b2 = { x: O.x - RL * cb, y: O.y - RL * sb };

      // cadrul rotitor cu bilele mari
      ctx.save();
      ctx.setLineDash([4, 8]);
      ctx.strokeStyle = "rgba(138,145,156,0.6)";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(O.x, O.y, RL, 0, 2 * PI); ctx.stroke();
      ctx.restore();
      linie(ctx, b1.x, b1.y, b2.x, b2.y, { culoare: "#d3d7de", grosime: 9 });
      bila(ctx, b1.x, b1.y, RM, "#b7bcc6", "#4b515c");
      bila(ctx, b2.x, b2.y, RM, "#b7bcc6", "#4b515c");

      // raza de lumină: sursa → oglinda → scara
      const lampa = { x: O.x, y: 566 };
      const fi = (225 * PI) / 180 + th;
      const n = { x: Math.cos(fi), y: Math.sin(fi) };
      const d = { x: 0, y: -1 };
      const dn = d.x * n.x + d.y * n.y;
      const rr = { x: d.x - 2 * dn * n.x, y: d.y - 2 * dn * n.y };
      const pata = { x: XS, y: O.y + (rr.y * (XS - O.x)) / rr.x };
      ctx.save();
      ctx.strokeStyle = "rgba(255, 196, 40, 0.85)";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(lampa.x, lampa.y - 12); ctx.lineTo(O.x, O.y); ctx.lineTo(pata.x, pata.y); ctx.stroke();
      ctx.restore();
      F.rotunjit(ctx, lampa.x - 16, lampa.y - 12, 32, 24, 5);
      ctx.fillStyle = "#4b515c";
      ctx.fill();
      // scara
      linie(ctx, XS + 6, 150, XS + 6, 430, { culoare: "#6b7280", grosime: 3 });
      for (let y = 160; y <= 420; y += 20) linie(ctx, XS + 6, y, XS + (y % 100 === 0 ? 20 : 14), y, { culoare: "#6b7280", grosime: 2 });
      linie(ctx, XS - 8, O.y, XS + 4, O.y, { culoare: GRI, grosime: 2, punctat: [3, 3] });
      const gl = ctx.createRadialGradient(pata.x, pata.y, 1, pata.x, pata.y, 14);
      gl.addColorStop(0, "rgba(255, 220, 80, 1)");
      gl.addColorStop(1, "rgba(255, 200, 40, 0)");
      ctx.fillStyle = gl;
      ctx.beginPath(); ctx.arc(pata.x, pata.y, 14, 0, 2 * PI); ctx.fill();

      // pârghia cu bilele mici
      linie(ctx, p1.x, p1.y, p2.x, p2.y, { culoare: "#3b4252", grosime: 4 });
      bila(ctx, p1.x, p1.y, rm, "#ffe08a", "#b07d12");
      bila(ctx, p2.x, p2.y, rm, "#ffe08a", "#b07d12");
      // oglinda, legată de fir
      const mx = -n.y, my = n.x;
      linie(ctx, O.x - mx * 14, O.y - my * 14, O.x + mx * 14, O.y + my * 14, { culoare: "#9fb7d6", grosime: 6 });
      punct(ctx, O.x, O.y, CERNEALA, 4);

      // forțele de atracție asupra bilelor mici
      const af = F.limita((s - 2.2) / 0.5);
      if (af > 0) {
        ctx.globalAlpha = baza * af;
        [[p1, b1], [p2, b2]].forEach(function (q) {
          const dx = q[1].x - q[0].x, dy = q[1].y - q[0].y, L = Math.hypot(dx, dy);
          vector(ctx, q[0].x, q[0].y, q[0].x + (dx / L) * 34, q[0].y + (dy / L) * 34, FORTA, 4, 12);
        });
        ctx.globalAlpha = baza;
      }

      // etichete
      F.scrie(ctx, it("m"), p1.x + 4, p1.y - 18, { marime: 22, align: "center" });
      F.scrie(ctx, it("m"), p2.x - 4, p2.y - 18, { marime: 22, align: "center" });
      F.scrie(ctx, it("M"), b1.x + 30, b1.y + 34, { marime: 24, align: "center" });
      F.scrie(ctx, it("M"), b2.x - 30, b2.y - 24, { marime: 24, align: "center" });
      F.scrie(ctx, [["firul și oglinda"]], O.x - 16, O.y + 40, { marime: 16, greutate: 700, align: "right", culoare: GRI });
      F.scrie(ctx, [["sursă de lumină"]], lampa.x - 26, lampa.y + 6, { marime: 16, greutate: 700, align: "right", culoare: GRI });
      F.scrie(ctx, [["scară"]], XS + 8, 456, { marime: 16, greutate: 700, align: "center", culoare: GRI });

      F.scrie(ctx, [["Balanța de torsiune (vedere de sus)"]], a.w / 2, 30, { marime: 21, greutate: 800, align: "center", culoare: CERNEALA });
      const mesaj = s < 2.4 ? [["Bilele mari sunt aduse lângă bilele mici"]]
        : s < 6.8 ? [["Bilele se atrag: firul se răsucește puțin"]]
          : [["Din unghiul de răsucire se află forța, apoi K"]];
      F.scrie(ctx, mesaj, a.w / 2, 60, { marime: 19, greutate: 700, align: "center", culoare: GRI });
      const ak = F.limita((s - 6.8) / 0.5);
      if (ak > 0) {
        ctx.globalAlpha = baza * ak;
        pastila(ctx, cat(it("K"), [[" = 6,67 · 10"], ["–11", "sup"], [" N·m²/kg²"]]), 148, 520, { marime: 18, fond: TEAL });
        ctx.globalAlpha = baza;
      }
      F.scrie(ctx, [["unghiul de răsucire este mărit"]], a.w - 10, 592, { marime: 14, greutate: 600, align: "right", culoare: AXA });
      ctx.globalAlpha = 1;
    };
  });

  // =====================================================================
  //  5. Contact direct, legătură materială, acțiune la distanță
  // =====================================================================
  Deck.animatie($("a-distanta"), function (a) {
    const DUR = 6.6, PER = 3 * DUR, XM = a.w / 2, SOLY = 470;
    const PASTILE = ["1  contact direct", "2  legătură materială", "3  la distanță"];

    // ----- 1. lovitura mingii -----
    const H = { x: 176, y: 238 }, LL = 206, RB = 24;
    function unghi(u) {
      const g = PI / 180;
      if (u < 0.4) return 0;
      if (u < 1.1) return -50 * g * neted((u - 0.4) / 0.7);
      if (u < 1.45) { const q = (u - 1.1) / 0.35; return (-50 + 62 * q * q) * g; }
      if (u < 1.8) { const q = (u - 1.45) / 0.35; return (12 + 20 * (1 - (1 - q) * (1 - q))) * g; }
      return 32 * g * (1 - neted((u - 1.8) / 1.2));
    }
    function picior(ctx, hx, hy, fi, cul) {
      const fx = hx + LL * Math.sin(fi), fy = hy + LL * Math.cos(fi);
      ctx.strokeStyle = cul;
      ctx.lineWidth = 18;
      ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(fx, fy); ctx.stroke();
      ctx.lineCap = "butt";
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(-fi);
      F.rotunjit(ctx, -10, -9, 46, 18, 8);
      ctx.fillStyle = "#1c1f26";
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(4, -9, 3, 12); ctx.fillRect(11, -9, 3, 12);
      ctx.restore();
      return { x: fx, y: fy };
    }
    function minge(ctx, x, y, rot) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(0, 0, RB, 0, 2 * PI); ctx.fill();
      ctx.strokeStyle = "#1c1f26"; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = "#1c1f26";
      ctx.beginPath();
      for (let k = 0; k < 5; k++) { const q = (k * 2 * PI) / 5 - PI / 2; ctx.lineTo(Math.cos(q) * 8, Math.sin(q) * 8); }
      ctx.closePath(); ctx.fill();
      for (let k = 0; k < 5; k++) {
        const q = (k * 2 * PI) / 5 + PI / 2;
        ctx.beginPath(); ctx.arc(Math.cos(q) * 20, Math.sin(q) * 20, 5, 0, 2 * PI); ctx.fill();
      }
      ctx.restore();
    }
    function scena1(ctx, u, baza) {
      ctx.fillStyle = "#7cc36a";
      ctx.fillRect(10, SOLY, a.w - 20, 14);
      // jucătorul: piciorul de sprijin, trunchiul, capul
      picior(ctx, H.x - 8, H.y, 0, "#24324d");
      ctx.fillStyle = "#e0712f";
      F.rotunjit(ctx, H.x - 30, H.y - 92, 60, 100, 22);
      ctx.fill();
      ctx.fillStyle = "#f1c27d";
      ctx.beginPath(); ctx.arc(H.x, H.y - 116, 22, 0, 2 * PI); ctx.fill();
      F.scrie(ctx, [["10"]], H.x, H.y - 40, { marime: 24, greutate: 800, align: "center", culoare: "#fff" });
      picior(ctx, H.x + 8, H.y, unghi(u), "#2f4470");
      // mingea
      const X0 = 282, Y0 = SOLY - RB, T0 = 1.45;
      let bx = X0, by = Y0, rot = 0;
      if (u > T0) { const q = u - T0; bx = X0 + 320 * q; by = Y0 - 330 * q + 260 * q * q; rot = q * 8; if (by > Y0) by = Y0; }
      minge(ctx, bx, by, rot);
      // forța: doar în momentul loviturii
      const af = F.limita(Math.min((u - 1.42) / 0.05, (1.85 - u) / 0.25));
      if (af > 0) {
        ctx.globalAlpha = baza * af;
        const ux = 320 / Math.hypot(320, 330), uy = -330 / Math.hypot(320, 330);
        vector(ctx, bx, by, bx + ux * 84, by + uy * 84, FORTA, 6, 17);
        F.scrie(ctx, vf("F"), bx + ux * 60 + 22, by + uy * 60 + 6, { marime: 28, align: "center", culoare: FORTA });
        ctx.globalAlpha = baza;
      }
      F.scrie(ctx, [["Fotbalistul acționează asupra mingii"]], XM, 532, { marime: 20, greutate: 700, align: "center", culoare: CERNEALA });
      F.scrie(ctx, [["numai în momentul loviturii"]], XM, 560, { marime: 20, greutate: 700, align: "center", culoare: CERNEALA });
    }

    // ----- 2. macaraua -----
    function scena2(ctx, u, baza) {
      ctx.fillStyle = SOL;
      ctx.fillRect(10, SOLY, a.w - 20, 12);
      // turnul (zăbrele)
      const TX = 120, TOP = 128;
      ctx.strokeStyle = "#e0a21b";
      ctx.lineWidth = 4;
      ctx.strokeRect(TX - 14, TOP, 28, SOLY - TOP);
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let y = TOP; y < SOLY - 20; y += 28) { ctx.moveTo(TX - 14, y); ctx.lineTo(TX + 14, y + 28); ctx.moveTo(TX + 14, y); ctx.lineTo(TX - 14, y + 28); }
      ctx.stroke();
      // brațul și contragreutatea
      ctx.fillStyle = "#e0a21b";
      ctx.fillRect(56, TOP - 14, 470, 14);
      ctx.fillStyle = "#6b7280";
      ctx.fillRect(58, TOP, 40, 30);
      ctx.fillStyle = "#c98a12";
      ctx.fillRect(TX + 14, TOP, 34, 30);
      // căruciorul, cablul și sarcina
      const CX = 420;
      const ys = SOLY - 24 - 170 * neted((u - 0.8) / 3.6);   // mijlocul sarcinii
      ctx.fillStyle = "#4b515c";
      ctx.fillRect(CX - 16, TOP, 32, 12);
      linie(ctx, CX, TOP + 12, CX, ys - 34, { culoare: "#3b4252", grosime: 2.5 });
      ctx.strokeStyle = "#3b4252"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(CX, ys - 30, 5, 0, PI); ctx.stroke();
      F.rotunjit(ctx, CX - 38, ys - 24, 76, 48, 4);
      ctx.fillStyle = "#b9824a";
      ctx.fill();
      ctx.strokeStyle = "#8a5d31"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(CX - 38, ys - 24); ctx.lineTo(CX + 38, ys + 24); ctx.moveTo(CX + 38, ys - 24); ctx.lineTo(CX - 38, ys + 24); ctx.stroke();
      const af = F.limita((u - 0.6) / 0.4);
      if (af > 0) {
        ctx.globalAlpha = baza * af;
        vector(ctx, CX + 54, ys, CX + 54, ys - 74, FORTA, 6, 17);
        F.scrie(ctx, vf("F"), CX + 80, ys - 40, { marime: 28, align: "center", culoare: FORTA });
        F.scrie(ctx, [["prin cablu"]], CX + 92, ys - 14, { marime: 16, greutate: 700, align: "center", culoare: FORTA });
        ctx.globalAlpha = baza;
      }
      F.scrie(ctx, [["Macaraua ridică greutăți"]], XM, 532, { marime: 20, greutate: 700, align: "center", culoare: CERNEALA });
      F.scrie(ctx, [["prin intermediul unui cablu"]], XM, 560, { marime: 20, greutate: 700, align: "center", culoare: CERNEALA });
    }

    // ----- 3. Pământul și Luna: acțiune la distanță -----
    function scena3(ctx, u, baza) {
      const E = { x: 150, y: 300 }, RO = 320;
      const th = 0.18 * Math.sin(u * 0.6);
      const L = { x: E.x + RO * Math.cos(th), y: E.y - RO * Math.sin(th) };
      const ux = (L.x - E.x) / RO, uy = (L.y - E.y) / RO;
      linie(ctx, E.x, E.y, L.x, L.y, { culoare: "rgba(138,145,156,0.55)", punctat: [6, 7] });
      pamint(ctx, E.x, E.y, 70);
      luna(ctx, L.x, L.y, 22);
      vector(ctx, L.x - ux * 26, L.y - uy * 26, L.x - ux * 86, L.y - uy * 86, FORTA, 5, 15);
      vector(ctx, E.x + ux * 74, E.y + uy * 74, E.x + ux * 134, E.y + uy * 134, FORTA, 5, 15);
      F.scrie(ctx, vf("F"), L.x - ux * 56 + uy * 24, L.y - uy * 56 - ux * 24 + 8, { marime: 26, align: "center", culoare: FORTA });
      F.scrie(ctx, vf("F"), E.x + ux * 104 + uy * 24, E.y + uy * 104 - ux * 24 + 8, { marime: 26, align: "center", culoare: FORTA });
      const mx = (E.x + L.x) / 2 + 20, my = (E.y + L.y) / 2;
      ctx.globalAlpha = baza * (0.55 + 0.25 * Math.sin(u * 3));
      F.scrie(ctx, [["?"]], mx, my + 60, { marime: 64, greutate: 800, align: "center", culoare: CAMP });
      ctx.globalAlpha = baza;
      const ap = F.limita((u - 2.6) / 0.5);
      if (ap > 0) {
        ctx.globalAlpha = baza * ap;
        pastila(ctx, [["instantaneu, prin spațiu „gol”?"]], XM, 430, { marime: 19, fond: CAMP });
        ctx.globalAlpha = baza;
      }
      F.scrie(ctx, [["Pământul și Luna se atrag fără contact."]], XM, 532, { marime: 20, greutate: 700, align: "center", culoare: CERNEALA });
      F.scrie(ctx, [["Cum se transmite acțiunea?"]], XM, 560, { marime: 20, greutate: 700, align: "center", culoare: CAMP_INCHIS });
    }

    return function (ctx, t) {
      const s = t % PER;
      const si = Math.min(2, Math.floor(s / DUR));
      const u = s - si * DUR;
      ctx.globalAlpha = estompare(u, DUR, 0.35);
      const baza = ctx.globalAlpha;
      const TITLURI = ["Prin contact direct", "Prin legături materiale", "La distanță"];
      F.scrie(ctx, [[TITLURI[si]]], XM, 88, { marime: 26, greutate: 800, align: "center", culoare: CERNEALA });
      if (si === 0) scena1(ctx, u, baza);
      else if (si === 1) scena2(ctx, u, baza);
      else scena3(ctx, u, baza);
      PASTILE.forEach(function (n, i) {
        ctx.globalAlpha = baza * (i === si ? 1 : 0.5);
        pastila(ctx, [[n]], XM + (i - 1) * 198, 30,
          { marime: 16, pad: 13, fond: i === si ? TEAL : "#e4e7eb", culoare: i === si ? "#fff" : CERNEALA });
      });
      ctx.globalAlpha = 1;
    };
  });

  // =====================================================================
  //  6. Câmpul gravitațional al Pământului și corpul de probă
  // =====================================================================
  Deck.animatie($("a-camp"), function (a) {
    const E = { x: 300, y: 300 }, RP = 76, RMAX = 238, NL = 16;
    return function (ctx, t) {
      // „aura” câmpului: mai intensă lângă Pământ
      const g = ctx.createRadialGradient(E.x, E.y, RP, E.x, E.y, RMAX);
      g.addColorStop(0, "rgba(155, 89, 208, 0.22)");
      g.addColorStop(1, "rgba(155, 89, 208, 0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(E.x, E.y, RMAX, 0, 2 * PI); ctx.fill();
      // liniile de câmp, cu săgeți care curg spre centru
      for (let i = 0; i < NL; i++) {
        const q = (i * 2 * PI) / NL + 0.1;
        const cx = Math.cos(q), cy = Math.sin(q);
        linie(ctx, E.x + cx * (RP + 6), E.y + cy * (RP + 6), E.x + cx * RMAX, E.y + cy * RMAX, { culoare: "rgba(155, 89, 208, 0.35)", grosime: 1.6 });
        for (let j = 0; j < 3; j++) {
          const span = RMAX - RP - 20;
          const r = RMAX - (((t * 45 + j * (span / 3) + i * 7) % span));
          const x = E.x + cx * r, y = E.y + cy * r;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(q + PI);
          ctx.globalAlpha = 0.25 + 0.6 * (1 - (r - RP) / (RMAX - RP));
          ctx.strokeStyle = CAMP;
          ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.moveTo(-6, -6); ctx.lineTo(2, 0); ctx.lineTo(-6, 6); ctx.stroke();
          ctx.restore();
        }
      }
      pamint(ctx, E.x, E.y, RP);

      // corpul de probă
      const r = 168 + 50 * Math.sin(t * 0.6);
      const q = 0.5 + t * 0.32;
      const P = { x: E.x + r * Math.cos(q), y: E.y + r * Math.sin(q) };
      const ux = (E.x - P.x) / r, uy = (E.y - P.y) / r;
      const LF = 60 * Math.pow(140 / r, 2);
      vector(ctx, P.x + ux * 12, P.y + uy * 12, P.x + ux * (12 + LF), P.y + uy * (12 + LF), FORTA, 5, 15);
      bila(ctx, P.x, P.y, 11, "#ffe08a", "#b07d12");
      F.scrie(ctx, vf("F"), P.x + ux * (12 + LF / 2) - uy * 22, P.y + uy * (12 + LF / 2) + ux * 22 + 8, { marime: 24, align: "center", culoare: FORTA });
      F.scrie(ctx, cat([["corp de probă "]], it("m")), P.x - ux * 30, P.y - uy * 30 + 6, { marime: 16, greutate: 700, align: "center", culoare: GRI });

      F.scrie(ctx, [["Pământul creează în jurul său un câmp gravitațional"]], a.w / 2, 30, { marime: 20, greutate: 800, align: "center", culoare: CERNEALA });
      pastila(ctx, [["substanță"]], E.x, E.y + 6, { marime: 18, fond: "rgba(23, 63, 115, 0.85)", pad: 12 });
      pastila(ctx, [["câmp"]], 74, 96, { marime: 18, fond: CAMP, pad: 14 });
      F.scrie(ctx, [["câmpul acționează asupra corpului de probă"]], a.w / 2, 592, { marime: 19, greutate: 700, align: "center", culoare: TEAL });
    };
  });

  // =====================================================================
  //  7. Intensitatea: Γ = F/m nu depinde de m; Γ ~ 1/r²
  // =====================================================================
  Deck.animatie($("a-intensitate"), function (a) {
    const P = { x: 92, y: 200 }, RP = 52, R0 = 200, G0 = 8, PER = 14.2;
    const XA = P.x + R0, XB = P.x + 2 * R0;
    const RANDURI = [
      { m: 1, F: 8, G: 8, t: 0.8 }, { m: 2, F: 16, G: 8, t: 3.1 }, { m: 3, F: 24, G: 8, t: 5.4 },
      { m: 1, F: 2, G: 2, t: 10.4, departe: true },
    ];
    function stare(s) {
      // masa corpului de probă și distanța lui (în r0)
      const u = function (a0, b0) { return neted((s - a0) / (b0 - a0)); };
      const m = 1 + u(2.4, 3.0) + u(4.7, 5.3) - 2 * u(7.0, 7.6);
      const k = 1 + u(7.8, 10.2) - u(12.6, 13.4);
      return { m: m, k: k };
    }
    return function (ctx, t) {
      const s = t % PER;
      const st = stare(s);
      const x = P.x + R0 * st.k;
      const Gx = G0 / (st.k * st.k);

      // liniile câmpului radial
      for (let i = -2; i <= 2; i++) {
        const q = i * 0.17;
        linie(ctx, P.x + Math.cos(q) * (RP + 6), P.y + Math.sin(q) * (RP + 6), P.x + Math.cos(q) * 520, P.y + Math.sin(q) * 520,
          { culoare: "rgba(155, 89, 208, 0.25)", grosime: 1.5 });
      }
      bila(ctx, P.x, P.y, RP, "#c9b8e8", "#5b3f8f");
      F.scrie(ctx, it("M"), P.x, P.y + 10, { marime: 30, align: "center", culoare: "#fff" });
      // punctele A (r0) și B (2r0)
      [[XA, it("r", "0")], [XB, cat([["2"]], it("r", "0"))]].forEach(function (q) {
        linie(ctx, q[0], P.y - 10, q[0], P.y + 10, { culoare: GRI, grosime: 2 });
      });
      cota(ctx, { x: P.x, y: 306 }, { x: XA, y: 306 }, it("r", "0"), { marime: 20 });
      cota(ctx, { x: XA, y: 306 }, { x: XB, y: 306 }, it("r", "0"), { marime: 20 });

      // corpul de probă, forța și intensitatea
      const R = 9 + 5 * Math.cbrt(st.m);
      const LF = 26 * st.m * (1 / (st.k * st.k));
      vector(ctx, x - R, P.y, x - R - LF, P.y, FORTA, 5, 15);
      bila(ctx, x, P.y, R, "#ffe08a", "#b07d12");
      F.scrie(ctx, vf("F"), x - R - Math.max(LF / 2, 14), P.y - 18, { marime: 24, align: "center", culoare: FORTA });
      F.scrie(ctx, cat(it("m"), [[" = " + F.numar(st.m, 1) + " kg"]]), x, P.y - R - 34, { marime: 18, greutate: 700, align: "center", culoare: GRI });
      const LG = 52 / (st.k * st.k);
      vector(ctx, x, P.y + 40, x - LG, P.y + 40, CAMP, 5, 15);
      punct(ctx, x, P.y + 40, CAMP, 4);
      F.scrie(ctx, vf("Γ"), x - Math.max(LG / 2, 12), P.y + 74, { marime: 24, align: "center", culoare: CAMP });

      // tabelul
      const cols = [130, 290, 460], y0 = 376;
      F.scrie(ctx, cat(it("m"), [[", kg"]]), cols[0], y0, { marime: 19, greutate: 700, align: "center", culoare: GRI });
      F.scrie(ctx, cat(it("F"), [[", N"]]), cols[1], y0, { marime: 19, greutate: 700, align: "center", culoare: GRI });
      F.scrie(ctx, cat(it("Γ"), [[" = "]], it("F"), [["/"]], it("m"), [[", N/kg"]]), cols[2], y0, { marime: 19, greutate: 700, align: "center", culoare: CAMP_INCHIS });
      linie(ctx, 50, y0 + 12, a.w - 30, y0 + 12, { culoare: "rgba(95,101,115,0.5)", grosime: 1.5 });
      RANDURI.forEach(function (rd, i) {
        const al = F.limita((s - rd.t) / 0.4);
        if (al <= 0) return;
        const y = y0 + 44 + i * 38 + (rd.departe ? 16 : 0);
        ctx.globalAlpha = al;
        if (rd.departe) {
          linie(ctx, 50, y - 30, a.w - 30, y - 30, { culoare: "rgba(95,101,115,0.35)", grosime: 1, punctat: [4, 4] });
          F.scrie(ctx, cat([["la 2"]], it("r", "0"), [[":"]]), 50, y, { marime: 16, greutate: 700, culoare: GRI });
        }
        F.scrie(ctx, [[String(rd.m)]], cols[0], y, { marime: 21, greutate: 700, align: "center", culoare: CERNEALA });
        F.scrie(ctx, [[String(rd.F)]], cols[1], y, { marime: 21, greutate: 700, align: "center", culoare: FORTA });
        F.scrie(ctx, [[String(rd.G)]], cols[2], y, { marime: 21, greutate: 800, align: "center", culoare: CAMP_INCHIS });
        ctx.globalAlpha = 1;
      });
      const mesaj = s < 7.2 ? [["Corpuri de probă cu mase diferite în același punct"]]
        : s < 12.4 ? cat([["Corpul de probă este dus la distanța 2"]], it("r", "0"))
          : [["Revenim în punctul de la început"]];
      F.scrie(ctx, mesaj, a.w / 2, 36, { marime: 20, greutate: 700, align: "center", culoare: CERNEALA });
      const ac = F.limita((s - 6.0) / 0.4), ad = F.limita((s - 10.8) / 0.4);
      if (ac > 0) {
        ctx.globalAlpha = ac;
        F.scrie(ctx, cat(it("Γ"), [[" nu depinde de masa corpului de probă"]]), a.w / 2, 568, { marime: 18, greutate: 700, align: "center", culoare: TEAL });
        ctx.globalAlpha = 1;
      }
      if (ad > 0) {
        ctx.globalAlpha = ad;
        F.scrie(ctx, cat(it("r"), [[" de 2 ori mai mare  →  "]], it("Γ"), [[" de 4 ori mai mică"]]), a.w / 2, 600, { marime: 18, greutate: 700, align: "center", culoare: TEAL });
        ctx.globalAlpha = 1;
      }
      F.scrie(ctx, cat(it("Γ"), [[" = " + F.numar(Gx, 1) + " N/kg"]]), a.w - 20, 120, { marime: 20, greutate: 800, align: "right", culoare: CAMP_INCHIS });
    };
  });

  // =====================================================================
  //  8. Galilei: corpuri cu mase diferite cad cu aceeași accelerație g
  // =====================================================================
  Deck.animatie($("a-galilei"), function (a) {
    const SOLY = 530, Y0 = 158, T0 = 0.8, TF = 2.0, PER = 6.2, NG = 6;
    const BILE = [
      { x: 262, r: 14, m: 1, G: "9,8", c0: "#ffe08a", c1: "#b07d12" },
      { x: 400, r: 27, m: 5, G: "49", c0: "#b7bcc6", c1: "#4b515c" },
    ];
    function turn(ctx) {
      // turnul din Pisa, ușor înclinat, desenat simplu
      ctx.save();
      ctx.translate(112, SOLY);
      ctx.rotate(0.07);
      ctx.fillStyle = "#ece6d6";
      ctx.fillRect(-46, -400, 92, 400);
      ctx.fillStyle = "#e2dac5";
      ctx.fillRect(-34, -440, 68, 40);
      ctx.strokeStyle = "#cfc5ab";
      ctx.lineWidth = 2;
      for (let k = 1; k <= 7; k++) {
        const y = -k * 52;
        ctx.beginPath(); ctx.moveTo(-46, y); ctx.lineTo(46, y); ctx.stroke();
        for (let j = -1; j <= 1; j++) { ctx.beginPath(); ctx.arc(j * 28, y + 30, 9, PI, 0); ctx.lineTo(j * 28 + 9, y + 44); ctx.moveTo(j * 28 - 9, y + 44); ctx.lineTo(j * 28 - 9, y + 30); ctx.stroke(); }
      }
      ctx.restore();
    }
    return function (ctx, t) {
      const s = t % PER;
      ctx.globalAlpha = estompare(s, PER);
      const baza = ctx.globalAlpha;
      const q = F.limita((s - T0) / TF);
      const cade = s > T0 && q < 1;
      ctx.fillStyle = "#cfd8c4";
      ctx.fillRect(10, SOLY, a.w - 20, 14);
      turn(ctx);
      // pozițiile la intervale egale de timp: aceleași pentru ambele bile
      for (let k = 1; k < NG; k++) {
        if (q < k / NG) break;
        const d = (SOLY - Y0) * (k / NG) * (k / NG);
        linie(ctx, BILE[0].x - 30, Y0 + d, BILE[1].x + 40, Y0 + d, { culoare: "rgba(95,101,115,0.35)", punctat: [4, 5] });
        BILE.forEach(function (b) {
          ctx.globalAlpha = baza * 0.22;
          bila(ctx, b.x, Y0 + d - b.r, b.r, b.c0, b.c1);
          ctx.globalAlpha = baza;
        });
      }
      const d = (SOLY - Y0) * q * q;
      BILE.forEach(function (b, i) {
        const cy = Y0 + d - b.r;
        bila(ctx, b.x, cy, b.r, b.c0, b.c1);
        F.scrie(ctx, it("m", String(i + 1)), b.x - b.r - 26, cy + 8, { marime: 22, align: "center" });
        if (cade) {
          vector(ctx, b.x, cy, b.x, cy + 16 * b.m, GREUTATE, 5, 14);
          F.scrie(ctx, vf("G", String(i + 1)), b.x - 26, cy + 16 * b.m + 2, { marime: 22, align: "center", culoare: GREUTATE });
          vector(ctx, b.x + b.r + 16, cy - 20, b.x + b.r + 16, cy + 34, CAMP, 5, 14);
          F.scrie(ctx, vf("g"), b.x + b.r + 38, cy + 18, { marime: 24, align: "center", culoare: CAMP });
        }
      });
      BILE.forEach(function (b, i) {
        const y = 40 + i * 34;
        F.scrie(ctx, cat(it("m", String(i + 1)), [[" = " + b.m + " kg:   "]], it("G", String(i + 1)), [[" = " + b.G + " N,   "]],
          it("a"), [[" = "]], it("G", String(i + 1)), [["/"]], it("m", String(i + 1)), [[" = 9,8 m/s²"]]),
        a.w / 2, y, { marime: 19, greutate: 700, align: "center", culoare: i ? "#4b515c" : "#9a6b0c" });
      });
      if (q >= 1) {
        ctx.globalAlpha = baza * F.limita((s - T0 - TF) / 0.4);
        pastila(ctx, cat([["ating solul în același moment:  "]], it("a"), [[" = "]], it("g"), [[" = "]], it("Γ")), a.w / 2, 576, { marime: 19, fond: TEAL });
        ctx.globalAlpha = baza;
      }
      ctx.globalAlpha = 1;
    };
  });

  // =====================================================================
  //  9. Accelerația gravitațională la înălțimea h: gh = g R²/(R + h)²
  // =====================================================================
  Deck.animatie($("a-inaltime"), function (a) {
    const E = { x: 112, y: 196 }, RP = 78, RKM = 6371, G = 9.81, PER = 14;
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

      // cercul de rază R + h (doar în partea de sus a desenului)
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, a.w, 300); ctx.clip();
      ctx.setLineDash([5, 7]);
      ctx.strokeStyle = "rgba(155, 89, 208, 0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(E.x, E.y, RP * (1 + h), 0, 2 * PI); ctx.stroke();
      ctx.restore();
      pamint(ctx, E.x, E.y, RP);
      linie(ctx, E.x, E.y, E.x - RP * 0.7, E.y + RP * 0.7, { culoare: "#ffffff", grosime: 2 });
      F.scrie(ctx, it("R"), E.x - RP * 0.28, E.y + RP * 0.52, { marime: 22, align: "center", culoare: "#ffffff" });
      if (h > 0.05) cota(ctx, { x: E.x + RP, y: E.y + 34 }, { x: x, y: E.y + 34 }, it("h"), { marime: 22, dist: -26 });
      // corpul de probă și accelerația lui
      const L = 82 / ((1 + h) * (1 + h));
      vector(ctx, x - 10, E.y, x - 10 - L, E.y, CAMP, 5, 15);
      bila(ctx, x, E.y, 10, "#ffe08a", "#b07d12");
      F.scrie(ctx, vf("g", "h"), x - 10 - Math.max(L / 2, 10), E.y - 22, { marime: 24, align: "center", culoare: CAMP });

      // valorile
      const hkm = Math.round(h * RKM);
      const txtH = hkm >= 1000 ? Math.floor(hkm / 1000) + " " + String(hkm % 1000).padStart(3, "0") : String(hkm);
      F.scrie(ctx, cat(it("h"), [[" = " + txtH + " km"]]), a.w - 20, 46, { marime: 22, greutate: 700, align: "right", culoare: CERNEALA });
      F.scrie(ctx, cat(it("g", "h"), [[" = " + F.numar(gh, 2) + " m/s²"]]), a.w - 20, 82, { marime: 22, greutate: 800, align: "right", culoare: CAMP_INCHIS });
      let nota = null;
      if (s > 2.6 && s < 3.9) nota = cat(it("h"), [[" ≪ "]], it("R"), [[":  "]], it("g", "h"), [[" ≈ "]], it("g"));
      else if (s > 6.0 && s < 7.6) nota = cat(it("h"), [[" = "]], it("R"), [[":  "]], it("g", "h"), [[" = "]], it("g"), [["/4"]]);
      else if (s > 9.7 && s < 11.3) nota = cat(it("h"), [[" = 3"]], it("R"), [[":  "]], it("g", "h"), [[" = "]], it("g"), [["/16"]]);
      if (nota) pastila(ctx, nota, a.w - 20 - (latime(ctx, nota, 19) + 28) / 2 - 6, 122, { marime: 19, fond: TEAL, pad: 14 });

      // graficul gh(h)
      F.sageata(ctx, GX, GY, GX + GW + 16, GY, { culoare: GRI, grosime: 2, cap: 9 });
      F.sageata(ctx, GX, GY, GX, GY - GH - 16, { culoare: GRI, grosime: 2, cap: 9 });
      F.scrie(ctx, it("g", "h"), GX - 24, GY - GH - 6, { marime: 22, align: "center", culoare: GRI });
      F.scrie(ctx, it("h"), GX + GW + 14, GY + 28, { marime: 22, align: "center", culoare: GRI });
      for (let k = 1; k <= HMAX; k++) {
        linie(ctx, gxp(k), GY - 5, gxp(k), GY + 5, { culoare: GRI, grosime: 2 });
        F.scrie(ctx, k === 1 ? it("R") : cat([[k + ""]], it("R")), gxp(k), GY + 28, { marime: 18, align: "center", culoare: GRI });
      }
      [[G, "9,81"], [G / 4, "2,45"]].forEach(function (q) {
        linie(ctx, GX - 5, gyp(q[0]), GX + 5, gyp(q[0]), { culoare: GRI, grosime: 2 });
        F.scrie(ctx, [[q[1]]], GX - 10, gyp(q[0]) + 6, { marime: 15, greutate: 700, align: "right", culoare: GRI });
      });
      linie(ctx, GX, gyp(G), GX + GW, gyp(G), { culoare: "rgba(95,101,115,0.45)", punctat: [5, 6] });
      F.scrie(ctx, cat(it("g"), [[" = 9,81 m/s²"]]), GX + GW, gyp(G) - 8, { marime: 16, greutate: 700, align: "right", culoare: GRI });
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
      punct(ctx, px, py, VITEZA, 7);
    };
  });

  // =====================================================================
  //  10. Fig. 2.13: de la cădere la orbită (B, B1, B2, B3, apoi cerc)
  // =====================================================================
  Deck.animatie($("a-sateliti"), function (a) {
    const E = { x: 300, y: 404 }, RP = 186, HA = 0.3;
    const V1 = 6.94;                                     // km/s pentru r = 1,3 R
    const FR = [0, 0.5, 0.72, 0.88, 1];
    const ET = ["B", "B₁", "B₂", "B₃"];
    const X = function (p) { return { x: E.x + p[0] * RP, y: E.y - p[1] * RP }; };
    // traiectoriile, calculate o singură dată (unități: R = 1, GM = 1)
    const TR = FR.map(function (fr) {
      const vc = Math.sqrt(1 / (1 + HA));
      let x = 0, y = 1 + HA, vx = fr * vc, vy = 0, ang = 0, prev = Math.atan2(x, y);
      const pts = [[x, y]];
      const h = 0.002;
      const acc = function (px, py) { const r3 = Math.pow(px * px + py * py, 1.5); return [-px / r3, -py / r3]; };
      for (let i = 0; i < 20000; i++) {
        const a1 = acc(x, y);
        const k1 = [vx, vy, a1[0], a1[1]];
        const a2 = acc(x + k1[0] * h / 2, y + k1[1] * h / 2);
        const k2 = [vx + k1[2] * h / 2, vy + k1[3] * h / 2, a2[0], a2[1]];
        const a3 = acc(x + k2[0] * h / 2, y + k2[1] * h / 2);
        const k3 = [vx + k2[2] * h / 2, vy + k2[3] * h / 2, a3[0], a3[1]];
        const a4 = acc(x + k3[0] * h, y + k3[1] * h);
        const k4 = [vx + k3[2] * h, vy + k3[3] * h, a4[0], a4[1]];
        x += (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
        y += (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
        vx += (h / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]);
        vy += (h / 6) * (k1[3] + 2 * k2[3] + 2 * k3[3] + k4[3]);
        const r = Math.hypot(x, y);
        const cur = Math.atan2(x, y);
        let dA = cur - prev; if (dA < -PI) dA += 2 * PI; if (dA > PI) dA -= 2 * PI;
        ang += dA; prev = cur;
        if (r <= 1) { pts.push([x / r, y / r]); break; }
        if (i % 4 === 0) pts.push([x, y]);
        if (ang >= 2 * PI) { pts.push([0, 1 + HA]); break; }
      }
      return pts;
    });
    const START = [0.7, 2.7, 4.7, 6.7, 8.7], DURS = [1.4, 1.4, 1.4, 1.4, 5.2];
    const PER = 15.6;

    function cale(ctx, pts, n) {
      ctx.beginPath();
      for (let i = 0; i <= n; i++) {
        const P = X(pts[i]);
        if (i === 0) ctx.moveTo(P.x, P.y); else ctx.lineTo(P.x, P.y);
      }
    }

    return function (ctx, t) {
      const s = t % PER;
      ctx.globalAlpha = estompare(s, PER);
      const baza = ctx.globalAlpha;
      const A = X([0, 1 + HA]);
      let cur = 0;
      for (let i = 0; i < FR.length; i++) if (s >= START[i]) cur = i;

      pamint(ctx, E.x, E.y, RP);
      // h: de la A până la suprafață
      cota(ctx, { x: A.x - 34, y: A.y }, { x: A.x - 34, y: E.y - RP }, it("h"), { marime: 24, dist: -20 });

      // traiectoriile terminate (punctat) și cea curentă
      TR.forEach(function (pts, i) {
        if (i > cur) return;
        const q = F.limita((s - START[i]) / DURS[i]);
        const n = Math.max(1, Math.round(q * (pts.length - 1)));
        const terminata = i < cur || q >= 1;
        ctx.save();
        ctx.lineWidth = i === 4 ? 3.5 : 3;
        ctx.strokeStyle = ORBITA;
        if (i < cur) { ctx.setLineDash([9, 7]); ctx.globalAlpha *= 0.8; }
        cale(ctx, pts, n);
        ctx.stroke();
        ctx.restore();
        if (i < 4 && terminata) {
          const P = pts[pts.length - 1], L = Math.hypot(P[0], P[1]);
          const Q = X([(P[0] / L) * 1.1, (P[1] / L) * 1.1]);
          const S = X(P);
          punct(ctx, S.x, S.y, CERNEALA, 4);
          F.scrie(ctx, [[ET[i]]], Q.x, Q.y + 8, { marime: 22, greutate: 700, align: "center", culoare: CERNEALA });
        }
        if (i === cur && q < 1) {
          const B = X(pts[n]);
          bila(ctx, B.x, B.y, 8, "#f7f7f8", "#6d7179");
        }
      });
      if (cur === 4 && s >= START[4] + DURS[4]) {
        // săgeata de sens pe orbită și raza r = R + h
        const ang = -PI / 5, rA = RP * (1 + HA);
        const P = { x: E.x + rA * Math.cos(ang), y: E.y + rA * Math.sin(ang) };
        vector(ctx, P.x - 12 * Math.sin(ang), P.y + 12 * Math.cos(ang), P.x + 8 * Math.sin(-ang), P.y + 8 * Math.cos(ang), ORBITA, 4, 16);
        const Rr = { x: E.x + rA * Math.cos(PI * 0.82), y: E.y + rA * Math.sin(PI * 0.82) };
        linie(ctx, E.x, E.y, Rr.x, Rr.y, { culoare: "#ffffff", grosime: 2 });
        F.scrie(ctx, cat(it("r"), [[" = "]], it("R"), [[" + "]], it("h")), (E.x + Rr.x) / 2 - 6, (E.y + Rr.y) / 2 + 30, { marime: 20, align: "center", culoare: "#ffffff" });
      }
      // viteza în A
      const fr = FR[cur];
      if (fr > 0) {
        vector(ctx, A.x, A.y, A.x + 130 * fr, A.y, VITEZA, 5, 15);
        F.scrie(ctx, vf("v", "A"), A.x + 130 * fr - 14, A.y - 16, { marime: 24, align: "center", culoare: VITEZA });
      }
      punct(ctx, A.x, A.y, CERNEALA, 5);
      F.scrie(ctx, it("A"), A.x - 6, A.y - 16, { marime: 24, align: "right", culoare: CERNEALA });

      const vtxt = cur === 0 ? cat(it("v", "A"), [[" = 0: cade vertical în B"]])
        : cur < 4 ? cat(it("v", "A"), [[" = " + F.numar(V1 * fr, 1) + " km/s: cade în " + ET[cur]]])
          : cat(it("v", "A"), [[" = "]], it("v", "1"), [[" ≈ " + F.numar(V1, 1) + " km/s: nu mai cade"]]);
      F.scrie(ctx, vtxt, a.w / 2, 36, { marime: 21, greutate: 700, align: "center", culoare: CERNEALA });
      if (cur === 4 && s > START[4] + 2) {
        ctx.globalAlpha = baza * F.limita((s - START[4] - 2) / 0.5);
        pastila(ctx, [["satelit artificial"]], a.w / 2, 76, { marime: 20, fond: TEAL });
        ctx.globalAlpha = baza;
      }
      ctx.globalAlpha = 1;
    };
  });

  // =====================================================================
  //  11. Lansarea: racheta purtătoare, separarea, satelitul pe orbită
  // =====================================================================
  Deck.animatie($("a-lansare"), function (a) {
    const E = { x: 300, y: 470 }, RP = 140, RO = 260, PER = 14.4;
    const fond = cer(a.w, a.h, 90, 11);
    const TI = (55 * PI) / 180;
    const I = { x: E.x + RO * Math.cos(TI), y: E.y - RO * Math.sin(TI) };
    const TG = { x: Math.sin(TI), y: Math.cos(TI) };
    const P0 = { x: E.x, y: E.y - RP }, P1 = { x: E.x, y: E.y - RP - 60 }, P2 = { x: I.x - TG.x * 70, y: I.y - TG.y * 70 }, P3 = I;
    const bez = function (q) {
      const m = 1 - q;
      return {
        x: m * m * m * P0.x + 3 * m * m * q * P1.x + 3 * m * q * q * P2.x + q * q * q * P3.x,
        y: m * m * m * P0.y + 3 * m * m * q * P1.y + 3 * m * q * q * P2.y + q * q * q * P3.y,
      };
    };
    const T1 = 0.6, T2 = 4.0, W = 0.62;

    function racheta(ctx, x, y, ang, flacara, doarTreapta) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang);
      // nasul în direcția +x
      if (flacara) {
        const fl = 18 + 5 * Math.sin(x * 0.7 + y);
        const g = ctx.createLinearGradient(-22, 0, -22 - fl, 0);
        g.addColorStop(0, "#fff3b0"); g.addColorStop(0.5, "#ffb02e"); g.addColorStop(1, "rgba(255,120,30,0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(-22, -5); ctx.quadraticCurveTo(-22 - fl * 1.3, 0, -22, 5); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = "#e8ebef";
      ctx.fillRect(-22, -6, doarTreapta ? 26 : 34, 12);
      ctx.fillStyle = "#d8344a";
      ctx.beginPath(); ctx.moveTo(-22, -6); ctx.lineTo(-28, -11); ctx.lineTo(-16, -6); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-22, 6); ctx.lineTo(-28, 11); ctx.lineTo(-16, 6); ctx.closePath(); ctx.fill();
      if (!doarTreapta) {
        ctx.beginPath(); ctx.moveTo(12, -6); ctx.quadraticCurveTo(22, -4, 26, 0); ctx.quadraticCurveTo(22, 4, 12, 6); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }

    return function (ctx, t) {
      const s = t % PER;
      fond(ctx, t);
      ctx.globalAlpha = estompare(s, PER);
      const baza = ctx.globalAlpha;
      // orbita (punctat)
      ctx.save();
      ctx.setLineDash([6, 8]);
      ctx.strokeStyle = "rgba(240, 168, 28, 0.55)";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(E.x, E.y, RO, 0, 2 * PI); ctx.stroke();
      ctx.restore();
      ctx.save();
      F.rotunjit(ctx, 0, 0, a.w, a.h, 22);
      ctx.clip();
      pamint(ctx, E.x, E.y, RP);
      ctx.restore();

      let mesaj;
      if (s < T2) {
        // zborul rachetei purtătoare
        const q = Math.pow(F.limita((s - T1) / (T2 - T1)), 1.5);
        const p = bez(q), p2 = bez(Math.min(1, q + 0.01)), p0 = bez(Math.max(0, q - 0.01));
        const ang = Math.atan2(p2.y - p0.y, p2.x - p0.x) || -PI / 2;
        // urma
        ctx.save();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let k = 0; k <= 30; k++) { const b = bez((q * k) / 30); if (k === 0) ctx.moveTo(b.x, b.y); else ctx.lineTo(b.x, b.y); }
        ctx.stroke();
        ctx.restore();
        racheta(ctx, p.x, p.y, ang, s > T1 - 0.2, false);
        if (s > T1) F.scrie(ctx, [["racheta purtătoare"]], p.x - 24, p.y + 4, { marime: 16, greutate: 700, align: "right", culoare: "#ffffff" });
        mesaj = [["Racheta duce satelitul la înălțimea dorită"]];
      } else {
        const u = s - T2;
        // treapta rămasă în urmă: încetinește, cade spre Pământ și dispare
        const at = 1 - F.limita(u / 1.8);
        if (at > 0) {
          ctx.globalAlpha = baza * at;
          const sx = I.x - TG.x * 30 + TG.x * 40 * u, sy = I.y - TG.y * 30 + TG.y * 40 * u + 18 * u * u;
          racheta(ctx, sx, sy, Math.atan2(TG.y, TG.x) + 0.4 * u, false, true);
          ctx.globalAlpha = baza;
        }
        // satelitul pe orbită
        const th = TI - W * u;
        const S = { x: E.x + RO * Math.cos(th), y: E.y - RO * Math.sin(th) };
        const tg = { x: Math.sin(th), y: Math.cos(th) };
        ctx.save();
        ctx.strokeStyle = ORBITA;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(E.x, E.y, RO, -TI, -th); ctx.stroke();
        ctx.restore();
        satelit(ctx, S.x, S.y, Math.atan2(tg.y, tg.x), 1.1);
        if (S.y < a.h - 20) {
          vector(ctx, S.x + tg.x * 24, S.y + tg.y * 24, S.x + tg.x * 84, S.y + tg.y * 84, VITEZA, 4, 13);
          F.scrie(ctx, vf("v"), S.x + tg.x * 58 + tg.y * 20, S.y + tg.y * 58 - tg.x * 20 + 8, { marime: 22, align: "center", culoare: "#ff8a9a" });
        }
        mesaj = u < 1.6 ? [["Separarea: satelitul primește viteza orizontală"]] : [["Satelitul se mișcă pe orbită în jurul Pământului"]];
      }
      F.scrie(ctx, mesaj, a.w / 2, 38, { marime: 20, greutate: 700, align: "center", culoare: "#ffffff" });
      ctx.globalAlpha = 1;
    };
  });
})();
