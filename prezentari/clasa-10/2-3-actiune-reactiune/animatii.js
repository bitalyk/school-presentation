/* Animațiile pentru 2.3 „Principiul acțiunii și reacțiunii” (clasa a 10-a). */
(function () {
  "use strict";

  const F = window.Fizica;
  const $ = function (id) { return document.getElementById(id); };
  const PI = Math.PI;
  const CERNEALA = "#1f2430";
  const GRI = "#5f6573";
  const VITEZA = "#e0314b";
  const ACCEL = "#9b59d0";
  const ACCEL_INCHIS = "#6b35a6";
  const FORTA = "#2f7fd6";
  const FORTA_INCHIS = "#173f73";
  const GREUTATE = "#2e9e5b";
  const TEAL = "#0f8a79";
  const SOL = "#d5d9df";

  const neted = function (x) { x = F.limita(x); return x * x * (3 - 2 * x); };
  const estompare = function (s, per, d) { d = d || 0.4; return F.limita(Math.min(s / d, (per - s) / d)); };
  const vf = function (ind) { return [["F", "v"], [ind, "sub"]]; };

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

  function punctat(ctx, x1, y1, x2, y2, c, l) {
    ctx.save();
    ctx.setLineDash([7, 6]);
    ctx.strokeStyle = c;
    ctx.lineWidth = l || 2;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.restore();
  }

  // săgeată care rămâne curată și când e foarte scurtă
  function vector(ctx, x1, y1, x2, y2, cul, gros, cap) {
    const L = Math.hypot(x2 - x1, y2 - y1);
    if (L < 2) return;
    F.sageata(ctx, x1, y1, x2, y2, { culoare: cul, grosime: gros || 5, cap: Math.min(cap || 15, L * 0.75) });
  }

  function punct(ctx, x, y, c) {
    ctx.fillStyle = c || CERNEALA;
    ctx.beginPath(); ctx.arc(x, y, 5, 0, 2 * PI); ctx.fill();
  }

  function roata(ctx, cx, cy, R, rot) {
    ctx.fillStyle = "#23262e";
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, 2 * PI); ctx.fill();
    ctx.fillStyle = "#cfd3da";
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.45, 0, 2 * PI); ctx.fill();
    ctx.strokeStyle = "#23262e";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let k = 0; k < 3; k++) {
      const u = rot + (k * 2 * PI) / 3;
      ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(u) * R * 0.45, cy + Math.sin(u) * R * 0.45);
    }
    ctx.stroke();
  }

  // cărucior: x = marginea din stânga, y = solul; întoarce vârful caroseriei
  function carut(ctx, x, y, L, rot) {
    const R = 14, H = 36;
    const yc = y - 2 * R - 2;
    ctx.fillStyle = "#2bb5a0";
    ctx.beginPath();
    ctx.moveTo(x, yc - H); ctx.lineTo(x + L, yc - H); ctx.lineTo(x + L - 12, yc); ctx.lineTo(x + 12, yc);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(0,0,0,0.09)";
    ctx.fillRect(x, yc - H, L, 7);
    roata(ctx, x + 30, y - R, R, rot);
    roata(ctx, x + L - 30, y - R, R, rot);
    return yc - H;
  }

  function bloc(ctx, x, y, s, c) {
    F.rotunjit(ctx, x, y, s, s, 5);
    ctx.fillStyle = c || "#c99a3b";
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.28)";
    ctx.fillRect(x + 4, y + 4, 5, s - 8);
  }

  // generator de numere pseudo-aleatoare (aceleași la fiecare desen)
  function aleator(seed) {
    return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  }

  // =====================================================================
  //  1. Titlu: doi patinatori se împing; forțele egale și opuse
  // =====================================================================
  Deck.animatie($("a-titlu"), function (a) {
    const YG = 440, XC = 236, PER = 6.4, T0 = 1.3, TP = 1.1;
    const V = [25, 50];           // vitezele finale (px/s): m1 = 2·m2  ⇒  v2 = 2·v1
    const P = [
      { h: 196, cul: "#e07a3a", brat: "#c4622a", x0: XC - 72, dir: 1, et: "1" },
      { h: 158, cul: "#c94f7c", brat: "#a83a63", x0: XC + 62, dir: -1, et: "2" },
    ];
    const YM = 322;               // înălțimea mâinilor la contact

    function geom(p, x) {
      const cap = p.h * 0.13, w = p.h * 0.36;
      const talpi = YG - 9;
      const top = talpi - p.h + cap * 2.25;
      return { cap: cap, w: w, talpi: talpi, top: top, cy: talpi - p.h + cap, umar: { x: x + p.dir * w * 0.18, y: top + 16 } };
    }

    function patinator(ctx, p, x, mana) {
      const g = geom(p, x);
      // patinele
      ctx.fillStyle = "#6b7280";
      ctx.fillRect(x - g.w * 0.3 - 3, YG - 9, 6, 7);
      ctx.fillRect(x + g.w * 0.3 - 3, YG - 9, 6, 7);
      ctx.strokeStyle = "#6b7280";
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(x - g.w * 0.62, YG - 2); ctx.lineTo(x + g.w * 0.62, YG - 2); ctx.stroke();
      // corpul și capul
      ctx.fillStyle = p.cul;
      ctx.beginPath();
      ctx.moveTo(x - g.w / 2, g.talpi);
      ctx.lineTo(x - g.w / 2, g.top + g.w * 0.4);
      ctx.quadraticCurveTo(x - g.w / 2, g.top, x, g.top);
      ctx.quadraticCurveTo(x + g.w / 2, g.top, x + g.w / 2, g.top + g.w * 0.4);
      ctx.lineTo(x + g.w / 2, g.talpi);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath(); ctx.arc(x, g.cy, g.cap, 0, 2 * PI); ctx.fill();
      // brațul
      ctx.strokeStyle = p.brat;
      ctx.lineWidth = 12;
      ctx.beginPath(); ctx.moveTo(g.umar.x, g.umar.y); ctx.lineTo(mana.x, mana.y); ctx.stroke();
      ctx.lineCap = "butt";
      F.scrie(ctx, [["m", "i"], [p.et, "sub"]], x, g.talpi - p.h * 0.28, { marime: 24, greutate: 700, align: "center", culoare: "#fff" });
    }

    return function (ctx, t) {
      const s = t % PER;
      ctx.globalAlpha = estompare(s, PER);
      const baza = ctx.globalAlpha;

      F.scrie(ctx, [["F", "v"], ["12", "sub"], [" = –"], ["F", "v"], ["21", "sub"]], a.w / 2, 104,
        { marime: 50, greutate: 800, align: "center", culoare: CERNEALA });
      F.scrie(ctx, [["forțe egale în modul, de sensuri opuse"]], a.w / 2, 146,
        { marime: 21, greutate: 700, align: "center", culoare: TEAL });

      // gheața
      ctx.fillStyle = "#dcecf5";
      F.rotunjit(ctx, 10, YG, a.w - 20, 16, 8);
      ctx.fill();

      // deplasările: forță constantă pe durata împingerii, apoi viteză constantă
      const u = F.limita((s - T0) / TP);
      const dep = function (v) {
        if (s < T0) return 0;
        if (s < T0 + TP) return (v * TP * u * u) / 2;
        return v * (TP / 2 + (s - T0 - TP));
      };
      const xs = [P[0].x0 - dep(V[0]), P[1].x0 + dep(V[1])];
      const contact = s < T0 + TP;
      const desprins = neted((s - T0 - TP) / 0.7);
      P.forEach(function (p, i) {
        const g = geom(p, xs[i]);
        let mana;
        if (contact) mana = { x: XC - p.dir * 3, y: YM };
        else {
          // după desprindere brațul coboară încet
          const L0 = Math.min(78, Math.hypot(XC - g.umar.x, YM - g.umar.y));
          const a0 = Math.atan2(YM - g.umar.y, Math.abs(XC - g.umar.x));
          const ang = a0 + (1.0 - a0) * desprins;
          mana = { x: g.umar.x + p.dir * L0 * Math.cos(ang), y: g.umar.y + L0 * Math.sin(ang) };
        }
        patinator(ctx, p, xs[i], mana);
      });

      // forțele de interacțiune: doar cât timp se împing
      const fa = F.limita(Math.min((s - T0) / 0.15, (T0 + TP - s) / 0.15));
      if (fa > 0) {
        ctx.globalAlpha = baza * fa;
        const yf = 214;
        punctat(ctx, XC, YM - 8, XC, yf + 8, "rgba(95,101,115,0.6)");
        vector(ctx, XC - 4, yf, XC - 92, yf, FORTA_INCHIS, 6, 17);
        vector(ctx, XC + 4, yf, XC + 92, yf, FORTA, 6, 17);
        F.scrie(ctx, vf("12"), XC - 50, yf - 16, { marime: 28, align: "center", culoare: FORTA_INCHIS });
        F.scrie(ctx, vf("21"), XC + 50, yf - 16, { marime: 28, align: "center", culoare: FORTA });
        ctx.globalAlpha = baza;
      }

      // vitezele după împingere: patinatorul mai ușor pleacă mai repede
      const va = F.limita((s - T0 - 0.3) / 0.5);
      if (va > 0) {
        ctx.globalAlpha = baza * va;
        const yv = YG + 48;
        const k = s < T0 + TP ? u : 1;
        vector(ctx, xs[0], yv, xs[0] - 1.6 * V[0] * k, yv, VITEZA, 5, 14);
        vector(ctx, xs[1], yv, xs[1] + 1.6 * V[1] * k, yv, VITEZA, 5, 14);
        F.scrie(ctx, [["v", "v"], ["1", "sub"]], xs[0] - 20, yv + 32, { marime: 24, align: "center", culoare: VITEZA });
        F.scrie(ctx, [["v", "v"], ["2", "sub"]], xs[1] + 40, yv + 32, { marime: 24, align: "center", culoare: VITEZA });
        ctx.globalAlpha = baza;
      }
      F.scrie(ctx, [["m", "i"], ["1", "sub"], [" = 2"], ["m", "i"], ["2", "sub"], ["   ⇒   "], ["v", "i"], ["2", "sub"], [" = 2"], ["v", "i"], ["1", "sub"]],
        a.w / 2, 548, { marime: 22, greutate: 700, align: "center", culoare: GRI });
      ctx.globalAlpha = 1;
    };
  });

  // =====================================================================
  //  2. Cărucioarele cu magneți: m1a1 = m2a2, deci F12 = –F21
  // =====================================================================
  Deck.animatie($("a-forte"), function (a) {
    const M1 = 3, M2 = 2, K = 1500000, C = 80;
    const YS = 332, L = 128, MG = 46, MC = 12;
    const SC = 1 / 200;       // px/s² → m/s²
    const FN = 1 / 1000;      // forța din simulare → newtoni (m1 = 0,6 kg)
    const PXN = 280;          // px pentru 1 N
    const T0 = 0.9;
    const FAZE = [
      { d0: 6, semn: 1, dur: 2.5, poli: ["N", "N"], lit: "a)", nume: "se resping" },
      { d0: 130, semn: -1, dur: 3.1, poli: ["N", "S"], lit: "b)", nume: "se atrag" },
    ];
    FAZE.forEach(function (f) {
      const h = 1 / 960;
      let x1 = 0, x2 = 0, v1 = 0, v2 = 0, lipit = false;
      f.p = []; f.tLipit = Infinity;
      for (let i = 0; i <= Math.round(f.dur / h); i++) {
        const d = f.d0 + x2 - x1;
        const fm = lipit ? 0 : K / ((d + C) * (d + C));
        const a1 = (-f.semn * fm) / M1, a2 = (f.semn * fm) / M2;
        if (i % 8 === 0) f.p.push({ x1: x1, x2: x2, f: fm, a1: Math.abs(a1), a2: Math.abs(a2) });
        if (lipit) continue;
        v1 += a1 * h; v2 += a2 * h; x1 += v1 * h; x2 += v2 * h;
        if (f.d0 + x2 - x1 <= 0) {
          const ex = -(f.d0 + x2 - x1);
          x1 -= (ex * M2) / (M1 + M2); x2 += (ex * M1) / (M1 + M2);
          v1 = v2 = 0; lipit = true; f.tLipit = i * h;
        }
      }
      f.per = T0 + f.dur + 1.7;
    });
    const PER = FAZE[0].per + FAZE[1].per;
    const FMAX = 250;

    function magnet(ctx, x, y, fata, spre) {
      const alt = fata === "N" ? "S" : "N";
      const culori = { N: "#e0314b", S: "#2f7fd6" };
      const x0 = spre > 0 ? x : x - MG;
      const jum = MG / 2;
      const st = spre > 0 ? fata : alt, dr = spre > 0 ? alt : fata;
      ctx.fillStyle = culori[st];
      ctx.fillRect(x0, y, jum, 22);
      ctx.fillStyle = culori[dr];
      ctx.fillRect(x0 + jum, y, jum, 22);
      F.scrie(ctx, [[st]], x0 + jum / 2, y + 17, { marime: 15, greutate: 800, align: "center", culoare: "#fff" });
      F.scrie(ctx, [[dr]], x0 + jum * 1.5, y + 17, { marime: 15, greutate: 800, align: "center", culoare: "#fff" });
    }

    // proiecțiile forțelor pe axa Ox în timp: oglindite față de axa timpului
    function grafic(ctx, f, n, x0, y0, w, h) {
      const ym = y0 + h / 2;
      F.sageata(ctx, x0, ym, x0 + w + 14, ym, { culoare: GRI, grosime: 2, cap: 9 });
      F.sageata(ctx, x0, y0 + h, x0, y0 - 10, { culoare: GRI, grosime: 2, cap: 9 });
      F.scrie(ctx, [["F", "i"], ["x", "sub"]], x0 - 22, y0 + 4, { marime: 20, align: "center", culoare: GRI });
      F.scrie(ctx, [["t", "i"]], x0 + w + 12, ym + 26, { marime: 20, align: "center", culoare: GRI });
      F.scrie(ctx, [["0"]], x0 - 14, ym + 6, { marime: 16, greutate: 600, align: "center", culoare: GRI });
      const serii = [[f.semn, FORTA, "21"], [-f.semn, FORTA_INCHIS, "12"]];
      serii.forEach(function (c, k) {
        ctx.strokeStyle = c[1];
        ctx.lineWidth = 3.5;
        ctx.lineJoin = "round";
        ctx.beginPath();
        let px = x0, py = ym;
        for (let i = 0; i <= n; i += 2) {
          px = x0 + (i / (f.p.length - 1)) * w;
          py = ym - ((c[0] * Math.min(f.p[i].f, FMAX)) / FMAX) * (h / 2);
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
        // legenda, sub grafic
        const lx = x0 + 40 + k * 130, ly = y0 + h + 24;
        ctx.beginPath(); ctx.moveTo(lx, ly - 6); ctx.lineTo(lx + 30, ly - 6); ctx.stroke();
        F.scrie(ctx, [["F", "i"], [c[2] + "x", "sub"]], lx + 38, ly, { marime: 19, culoare: c[1] });
      });
    }

    return function (ctx, t) {
      let s = t % PER, fi = 0;
      if (s >= FAZE[0].per) { s -= FAZE[0].per; fi = 1; }
      const f = FAZE[fi];
      ctx.globalAlpha = estompare(s, f.per, 0.35);
      const baza = ctx.globalAlpha;
      const u = F.limita(s - T0, 0, f.dur);
      const n = Math.min(f.p.length - 1, Math.round(u * 120));
      const st = f.p[n];
      const misca = s > T0 && u < f.tLipit;

      FAZE.forEach(function (g, i) {
        ctx.globalAlpha = baza * (i === fi ? 1 : 0.45);
        pastila(ctx, [[g.lit + " " + g.nume]], a.w / 2 + (i ? 100 : -100), 26,
          { marime: 19, fond: i === fi ? TEAL : "#e4e7eb", culoare: i === fi ? "#fff" : CERNEALA });
      });
      ctx.globalAlpha = baza;
      F.scrie(ctx, [[misca ? "Forțele de interacțiune: egale în modul, de sensuri opuse" : s <= T0 ? "Eliberăm cărucioarele" : "s-au lipit și s-au oprit"]],
        a.w / 2, 80, { marime: 20, greutate: 700, align: "center", culoare: GRI });

      ctx.fillStyle = SOL;
      ctx.fillRect(10, YS, a.w - 20, 9);

      const c1 = a.w / 2 - f.d0 / 2 + st.x1;
      const c2 = a.w / 2 + f.d0 / 2 + st.x2;
      const x1 = c1 - MC - L;
      const sus1 = carut(ctx, x1, YS, L, x1 / 14);
      for (let k = 0; k < 3; k++) bloc(ctx, x1 + 6 + k * 27, sus1 - 25, 25);
      magnet(ctx, c1, sus1 - 22, f.poli[0], -1);
      F.scrie(ctx, [["m", "i"], ["1", "sub"]], x1 + L / 2, YS - 44, { marime: 20, greutate: 700, align: "center", culoare: "#fff" });
      const x2 = c2 + MC;
      const sus2 = carut(ctx, x2, YS, L, x2 / 14);
      for (let k = 0; k < 2; k++) bloc(ctx, x2 + MG - MC + 12 + k * 27, sus2 - 25, 25);
      magnet(ctx, c2, sus2 - 22, f.poli[1], 1);
      F.scrie(ctx, [["m", "i"], ["2", "sub"]], x2 + L / 2, YS - 44, { marime: 20, greutate: 700, align: "center", culoare: "#fff" });
      F.scrie(ctx, [["m", "i"], ["1", "sub"], [" = 0,6 kg"]], x1 + L / 2, YS + 34, { marime: 18, greutate: 600, align: "center", culoare: GRI });
      F.scrie(ctx, [["m", "i"], ["2", "sub"], [" = 0,4 kg"]], x2 + L / 2, YS + 34, { marime: 18, greutate: 600, align: "center", culoare: GRI });

      const m1 = x1 + L / 2, m2 = x2 + L / 2;
      if (misca) {
        // forțele: aplicate fiecărui cărucior, pe aceeași dreaptă-suport
        const LF = st.f * FN * PXN;
        const yf = sus1 - 46;
        punctat(ctx, 14, yf, a.w - 14, yf, "rgba(95,101,115,0.35)", 1.5);
        vector(ctx, m1, yf, m1 - f.semn * LF, yf, FORTA_INCHIS, 5, 14);
        vector(ctx, m2, yf, m2 + f.semn * LF, yf, FORTA, 5, 14);
        punct(ctx, m1, yf, FORTA_INCHIS);
        punct(ctx, m2, yf, FORTA);
        F.scrie(ctx, vf("12"), m1 - f.semn * Math.max(LF / 2, 18), yf - 16, { marime: 24, align: "center", culoare: FORTA_INCHIS });
        F.scrie(ctx, vf("21"), m2 + f.semn * Math.max(LF / 2, 18), yf - 16, { marime: 24, align: "center", culoare: FORTA });
        // accelerațiile: mai mare la căruciorul mai ușor
        const l1 = 16 + st.a1 * 0.9, l2 = 16 + st.a2 * 0.9;
        const ya = sus1 - 112;
        vector(ctx, m1 + (f.semn * l1) / 2, ya, m1 - (f.semn * l1) / 2, ya, ACCEL, 5, 14);
        vector(ctx, m2 - (f.semn * l2) / 2, ya, m2 + (f.semn * l2) / 2, ya, ACCEL_INCHIS, 5, 14);
        F.scrie(ctx, [["a", "v"], ["1", "sub"]], m1, ya - 16, { marime: 22, align: "center", culoare: ACCEL });
        F.scrie(ctx, [["a", "v"], ["2", "sub"]], m2, ya - 16, { marime: 22, align: "center", culoare: ACCEL_INCHIS });
      }

      // graficul F(t) și valorile
      grafic(ctx, f, n, 62, 400, 300, 146);
      const xr = 420;
      const a1 = misca ? st.a1 * SC : 0, a2 = misca ? st.a2 * SC : 0;
      F.scrie(ctx, [["a", "i"], ["1", "sub"], [" = " + F.numar(a1, 2) + " m/s²"]], xr, 418, { marime: 21, greutate: 700, culoare: ACCEL });
      F.scrie(ctx, [["a", "i"], ["2", "sub"], [" = " + F.numar(a2, 2) + " m/s²"]], xr, 450, { marime: 21, greutate: 700, culoare: ACCEL_INCHIS });
      F.scrie(ctx, [["m", "i"], ["1", "sub"], ["a", "i"], ["1", "sub"], [" = " + F.numar(0.6 * a1, 2) + " N"]], xr, 494, { marime: 21, greutate: 700, culoare: FORTA_INCHIS });
      F.scrie(ctx, [["m", "i"], ["2", "sub"], ["a", "i"], ["2", "sub"], [" = " + F.numar(0.4 * a2, 2) + " N"]], xr, 526, { marime: 21, greutate: 700, culoare: FORTA });
      pastila(ctx, [["F", "i"], ["12", "sub"], [" = "], ["F", "i"], ["21", "sub"]], xr, 568, { marime: 21, fond: TEAL, stanga: true });

      F.scrie(ctx, [["m", "i"], ["1", "sub"], ["a", "v"], ["1", "sub"], [" = –"], ["m", "i"], ["2", "sub"], ["a", "v"], ["2", "sub"],
        ["    ⇒    "], ["F", "v"], ["12", "sub"], [" = –"], ["F", "v"], ["21", "sub"]], a.w / 2, 624,
        { marime: 25, greutate: 800, align: "center", culoare: CERNEALA });
      ctx.globalAlpha = 1;
    };
  });

  // =====================================================================
  //  3. Corpul pe burete (fig. 2.10): G + Fcb = 0, Fcb = –Fbc
  // =====================================================================
  Deck.animatie($("a-burete"), function (a) {
    const XC = a.w / 2, BW = 124, BH = 86;
    const X0 = 96, X1 = a.w - 96;          // buretele
    const YS = 344, YB = 452;              // fața de sus (nedeformată) și cea de jos
    const DENT = 24, PER = 11.5, LF = 88;
    const r = aleator(7);
    const GAURI = [];
    for (let i = 0; i < 90; i++) {
      GAURI.push({ x: X0 + 6 + r() * (X1 - X0 - 12), y: YS + 6 + r() * (YB - YS - 12), rx: 3 + r() * 7, ry: 2 + r() * 4.5 });
    }
    function profil(x) {
      const d = Math.abs(x - XC) - BW / 2;
      if (d <= 0) return 1;
      if (d >= 54) return 0;
      return 0.5 + 0.5 * Math.cos((PI * d) / 54);
    }
    function caleBurete(ctx, dent) {
      ctx.beginPath();
      ctx.moveTo(X0, YB);
      for (let x = X0; x <= X1; x += 4) ctx.lineTo(x, YS + dent * profil(x));
      ctx.lineTo(X1, YB);
      ctx.closePath();
    }
    function contur(ctx, deseneaza, al) {
      if (al <= 0) return;
      ctx.save();
      ctx.globalAlpha *= al;
      ctx.setLineDash([9, 6]);
      ctx.strokeStyle = TEAL;
      ctx.lineWidth = 3.5;
      deseneaza();
      ctx.stroke();
      ctx.restore();
    }

    return function (ctx, t) {
      const s = t % PER;
      ctx.globalAlpha = estompare(s, PER);
      const baza = ctx.globalAlpha;

      // coborârea corpului și deformarea buretelui
      const yb = 206 + (YS + DENT - 206) * neted((s - 0.3) / 2.0);
      const dent = Math.max(0, yb - YS);
      const yc = yb - BH / 2;

      // masa
      ctx.fillStyle = "#b8b0de";
      ctx.fillRect(30, YB, a.w - 60, 16);
      ctx.fillStyle = "#9d94c9";
      ctx.fillRect(56, YB + 16, 14, 52);
      ctx.fillRect(a.w - 70, YB + 16, 14, 52);

      // buretele, cu porii comprimați sub corp
      ctx.save();
      caleBurete(ctx, dent);
      const g = ctx.createLinearGradient(0, YS, 0, YB);
      g.addColorStop(0, "#ffd95a"); g.addColorStop(1, "#f0b92e");
      ctx.fillStyle = g;
      ctx.fill();
      ctx.clip();
      ctx.fillStyle = "rgba(196, 140, 20, 0.45)";
      GAURI.forEach(function (q) {
        const k = profil(q.x) * dent;
        const y = q.y + (k * (YB - q.y)) / (YB - YS);
        const sq = 1 - (k / (YB - YS)) * 0.6;
        ctx.beginPath(); ctx.ellipse(q.x, y, q.rx, q.ry * sq, 0, 0, 2 * PI); ctx.fill();
      });
      ctx.restore();

      // corpul
      F.rotunjit(ctx, XC - BW / 2, yb - BH, BW, BH, 6);
      ctx.fillStyle = "#e23a4e";
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      ctx.fillRect(XC - BW / 2 + 6, yb - BH + 6, 8, BH - 12);
      ctx.fillStyle = "rgba(0,0,0,0.12)";
      ctx.fillRect(XC - BW / 2, yb - 8, BW, 8);

      F.scrie(ctx, [["corpul"]], XC - BW / 2 - 14, yb - BH + 20, { marime: 18, greutate: 700, align: "right", culoare: GRI });
      F.scrie(ctx, [["buretele"]], X0 + 10, YB - 14, { marime: 18, greutate: 700, culoare: "#8a5f00" });
      F.scrie(ctx, [["masa"]], a.w - 84, YB + 40, { marime: 18, greutate: 700, align: "right", culoare: GRI });

      // etapa A: forțele aplicate corpului; etapa B: forța aplicată buretelui
      const aG = F.limita((s - 2.5) / 0.4) * (1 - F.limita((s - 5.6) / 0.5));
      const aCb = F.limita((s - 3.3) / 0.4);
      const aBc = F.limita((s - 6.0) / 0.4);
      const aEtA = F.limita((s - 2.5) / 0.4) * (1 - F.limita((s - 5.6) / 0.4));
      const aEtB = F.limita((s - 6.0) / 0.4);
      contur(ctx, function () { F.rotunjit(ctx, XC - BW / 2 - 6, yb - BH - 6, BW + 12, BH + 12, 9); }, aEtA);
      contur(ctx, function () { caleBurete(ctx, dent); }, aEtB);

      if (aG > 0) {
        ctx.globalAlpha = baza * aG;
        vector(ctx, XC, yc, XC, yc + LF, GREUTATE, 6, 17);
        F.scrie(ctx, [["G", "v"]], XC - 28, yc + LF - 8, { marime: 28, align: "center", culoare: GREUTATE });
        ctx.globalAlpha = baza;
      }
      if (aCb > 0) {
        ctx.globalAlpha = baza * aCb;
        vector(ctx, XC, yc, XC, yc - LF, FORTA, 6, 17);
        F.scrie(ctx, vf("cb"), XC + 34, yc - LF + 26, { marime: 28, align: "center", culoare: FORTA });
        ctx.globalAlpha = baza;
      }
      if (aG > 0 || aCb > 0) punct(ctx, XC, yc, CERNEALA);
      if (aBc > 0) {
        ctx.globalAlpha = baza * aBc;
        vector(ctx, XC, yb, XC, yb + LF, FORTA_INCHIS, 6, 17);
        punct(ctx, XC, yb, FORTA_INCHIS);
        F.scrie(ctx, vf("bc"), XC + 36, yb + LF - 14, { marime: 28, align: "center", culoare: FORTA_INCHIS });
        ctx.globalAlpha = baza;
      }
      const aEt = F.limita((s - 7.0) / 0.5);
      if (aEt > 0) {
        ctx.globalAlpha = baza * aEt;
        pastila(ctx, [["reacțiune"]], XC + 150, yc - LF + 18, { marime: 20, fond: FORTA });
        pastila(ctx, [["acțiune"]], XC + 150, yb + LF - 22, { marime: 20, fond: FORTA_INCHIS });
        ctx.globalAlpha = baza;
      }

      // textele de sus
      let mesaj, formula = null;
      if (s < 2.5) mesaj = [["Corpul este așezat pe burete și îl deformează"]];
      else if (s < 5.8) {
        mesaj = [["Forțele aplicate corpului (corpul este în repaus)"]];
        if (aCb > 0) formula = [["G", "v"], [" + "], ["F", "v"], ["cb", "sub"], [" = 0"]];
      } else {
        mesaj = [["Corpul acționează asupra buretelui deformat"]];
        if (aBc > 0) formula = [["F", "v"], ["cb", "sub"], [" = –"], ["F", "v"], ["bc", "sub"]];
      }
      F.scrie(ctx, mesaj, a.w / 2, 40, { marime: 21, greutate: 700, align: "center", culoare: GRI });
      if (formula) {
        ctx.globalAlpha = baza * (s < 5.8 ? aCb : aBc);
        F.scrie(ctx, formula, a.w / 2, 98, { marime: 36, greutate: 800, align: "center", culoare: CERNEALA });
        ctx.globalAlpha = baza;
      }
      if (aEt > 0) {
        ctx.globalAlpha = baza * aEt;
        F.scrie(ctx, [["forțe aplicate la corpuri diferite"]], a.w / 2, 548, { marime: 20, greutate: 700, align: "center", culoare: TEAL });
      }
      ctx.globalAlpha = 1;
    };
  });

  // =====================================================================
  //  4. Proprietățile: 1) aceeași natură, 2) corpuri diferite, 3) simultan
  // =====================================================================
  Deck.animatie($("a-proprietati"), function (a) {
    const DUR = 7.6, PER = 3 * DUR;
    const SCENE = ["1  aceeași natură", "2  corpuri diferite", "3  simultan"];
    const XM = a.w / 2;

    // ----- 1. două dinamometre agățate unul de altul -----
    // coordonate locale: x < 0 spre mâna din stânga, cârligul la x = 0 (mijloc)
    function dinamometru(ctx, y, dir, Fv) {
      const X = function (lx) { return XM + dir * lx; };
      const bx = -148 - 20 * Fv;          // capătul corpului dinspre mână
      const ac = -130;                    // acul indicator (legat de tijă)
      const cutie = function (l1, l2, y1, h, r) { F.rotunjit(ctx, Math.min(X(l1), X(l2)), y1, Math.abs(X(l2) - X(l1)), h, r); };
      // tija și cârligul
      ctx.strokeStyle = "#6b7280";
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(X(ac), y); ctx.lineTo(X(-12), y); ctx.stroke();
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(X(-6), y, 6, 0, 2 * PI); ctx.stroke();
      // corpul
      cutie(bx, bx + 130, y - 24, 48, 10);
      ctx.fillStyle = "#eef1f4";
      ctx.fill();
      ctx.strokeStyle = "#9aa1ab";
      ctx.lineWidth = 2;
      ctx.stroke();
      // scala 0…5 N
      for (let k = 0; k <= 5; k++) {
        const lx = bx + 18 + 20 * k;
        ctx.strokeStyle = "#7c838e";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(X(lx), y - 22); ctx.lineTo(X(lx), y - 12); ctx.stroke();
        F.scrie(ctx, [[String(k)]], X(lx), y + 20, { marime: 12, greutate: 700, align: "center", culoare: "#7c838e" });
      }
      // resortul
      const r0 = bx + 8, r1 = ac;
      ctx.strokeStyle = "#8a6d3b";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(X(r0), y);
      const N = 12;
      for (let i = 1; i < 2 * N; i++) ctx.lineTo(X(r0 + ((r1 - r0) * i) / (2 * N)), y + (i % 2 ? -7 : 7));
      ctx.lineTo(X(r1), y);
      ctx.stroke();
      // acul
      ctx.fillStyle = VITEZA;
      ctx.beginPath(); ctx.moveTo(X(ac), y - 10); ctx.lineTo(X(ac) - 6, y - 22); ctx.lineTo(X(ac) + 6, y - 22); ctx.closePath(); ctx.fill();
      // inelul și mâna
      ctx.strokeStyle = "#6b7280";
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(X(bx - 12), y, 10, 0, 2 * PI); ctx.stroke();
      F.rotunjit(ctx, Math.min(X(bx - 48), X(bx - 18)), y - 15, 30, 30, 12);
      ctx.fillStyle = "#f1c27d";
      ctx.fill();
      return { bx: bx, X: X };
    }

    function scena1(ctx, u, baza) {
      const Fv = 3.6 * neted((u - 0.5) / 1.6) - 1.4 * neted((u - 3.4) / 1.2) + 1.2 * neted((u - 5.0) / 1.0);
      const y = 280;
      const d1 = dinamometru(ctx, y, 1, Fv);
      const d2 = dinamometru(ctx, y, -1, Fv);
      F.scrie(ctx, [["tragem"]], d1.X(d1.bx - 33), y + 42, { marime: 16, greutate: 700, align: "center", culoare: GRI });
      F.scrie(ctx, [["tragem"]], d2.X(d2.bx - 33), y + 42, { marime: 16, greutate: 700, align: "center", culoare: GRI });
      // indicațiile
      const cit = F.numar(Fv, 1) + " N";
      [d1, d2].forEach(function (d) {
        const xc = d.X(d.bx + 65);
        F.rotunjit(ctx, xc - 46, y - 82, 92, 36, 8);
        ctx.fillStyle = "#1d2b24";
        ctx.fill();
        F.scrie(ctx, [[cit]], xc, y - 56, { marime: 22, greutate: 800, align: "center", culoare: "#6ff0a8" });
      });
      // forțele de interacțiune: fiecare dinamometru este tras de celălalt spre mijloc
      const LF = 24 * Fv;
      if (LF > 3) {
        const yf = y + 54;
        const c1 = d1.X(d1.bx + 65), c2 = d2.X(d2.bx + 65);
        vector(ctx, c1, yf, c1 + LF, yf, FORTA_INCHIS, 5, 14);
        vector(ctx, c2, yf, c2 - LF, yf, FORTA, 5, 14);
        punct(ctx, c1, yf, FORTA_INCHIS);
        punct(ctx, c2, yf, FORTA);
        F.scrie(ctx, vf("12"), c1 + Math.max(LF / 2, 16), yf + 34, { marime: 22, align: "center", culoare: FORTA_INCHIS });
        F.scrie(ctx, vf("21"), c2 - Math.max(LF / 2, 16), yf + 34, { marime: 22, align: "center", culoare: FORTA });
      }
      F.scrie(ctx, [["Două dinamometre agățate unul de altul"]], XM, 140, { marime: 20, greutate: 700, align: "center", culoare: GRI });
      F.scrie(ctx, [["ambele forțe sunt elastice"]], XM, 460, { marime: 22, greutate: 800, align: "center", culoare: CERNEALA });
      F.scrie(ctx, [["apar din cauza deformării resorturilor"]], XM, 492, { marime: 20, greutate: 600, align: "center", culoare: GRI });
      F.scrie(ctx, [["dinamometrele indică aceeași valoare"]], XM, 540, { marime: 20, greutate: 700, align: "center", culoare: TEAL });
    }

    // ----- 2. racheta și gazele -----
    function racheta(ctx, x, yb) {
      const W = 54, H = 150, top = yb - H;
      // aripioarele
      ctx.fillStyle = "#d8344a";
      ctx.beginPath(); ctx.moveTo(x - W / 2, yb - 46); ctx.lineTo(x - W / 2 - 22, yb + 4); ctx.lineTo(x - W / 2, yb - 6); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + W / 2, yb - 46); ctx.lineTo(x + W / 2 + 22, yb + 4); ctx.lineTo(x + W / 2, yb - 6); ctx.closePath(); ctx.fill();
      // corpul
      F.rotunjit(ctx, x - W / 2, top + 40, W, H - 40, 6);
      const g = ctx.createLinearGradient(x - W / 2, 0, x + W / 2, 0);
      g.addColorStop(0, "#c9ced6"); g.addColorStop(0.45, "#ffffff"); g.addColorStop(1, "#aab1bb");
      ctx.fillStyle = g;
      ctx.fill();
      // vârful
      ctx.fillStyle = "#d8344a";
      ctx.beginPath(); ctx.moveTo(x - W / 2, top + 42); ctx.quadraticCurveTo(x - W / 2 + 4, top + 6, x, top); ctx.quadraticCurveTo(x + W / 2 - 4, top + 6, x + W / 2, top + 42); ctx.closePath(); ctx.fill();
      // hubloul
      ctx.fillStyle = "#3d86d8";
      ctx.beginPath(); ctx.arc(x, top + 66, 10, 0, 2 * PI); ctx.fill();
      ctx.strokeStyle = "#8a919c"; ctx.lineWidth = 3; ctx.stroke();
      // duza
      ctx.fillStyle = "#6b7280";
      ctx.beginPath(); ctx.moveTo(x - 14, yb); ctx.lineTo(x + 14, yb); ctx.lineTo(x + 19, yb + 12); ctx.lineTo(x - 19, yb + 12); ctx.closePath(); ctx.fill();
    }

    function scena2(ctx, u, baza) {
      const PORN = 0.8, A = 5.2;
      const ybf = function (q) { return 470 - (q > PORN ? 0.5 * A * (q - PORN) * (q - PORN) : 0); };
      const yb = ybf(u);
      // gazele: fiecare particulă pornește din duză și coboară
      const aprins = F.limita((u - 0.5) / 0.3);
      if (aprins > 0) {
        for (let i = 0; i < 160; i++) {
          const t0 = 0.5 + i * 0.045;
          const age = u - t0;
          if (age < 0 || age > 1.1) continue;
          const rr = Math.sin(i * 12.9898) * 43758.5453;
          const fr = rr - Math.floor(rr);
          const r2 = Math.sin(i * 78.233) * 12345.678;
          const fr2 = r2 - Math.floor(r2);
          const vx = (fr2 - 0.5) * 120, vy = 220 + fr * 90;
          const yy = ybf(t0) + 14 + vy * age;
          const xx = XM + vx * age;
          ctx.globalAlpha = baza * aprins * (1 - age / 1.1) * 0.75;
          ctx.fillStyle = age < 0.25 ? "#ffd23f" : age < 0.55 ? "#ff8a2a" : "#b9bec6";
          ctx.beginPath(); ctx.arc(xx, yy, 5 + age * 12, 0, 2 * PI); ctx.fill();
        }
        ctx.globalAlpha = baza * aprins;
        // flacăra
        const fl = 44 + 8 * Math.sin(u * 40);
        const gf = ctx.createLinearGradient(0, yb + 12, 0, yb + 12 + fl);
        gf.addColorStop(0, "#fff3b0"); gf.addColorStop(0.5, "#ffb02e"); gf.addColorStop(1, "rgba(255,120,30,0)");
        ctx.fillStyle = gf;
        ctx.beginPath(); ctx.moveTo(XM - 17, yb + 12); ctx.quadraticCurveTo(XM, yb + 12 + fl * 1.3, XM + 17, yb + 12); ctx.closePath(); ctx.fill();
        ctx.globalAlpha = baza;
      }
      racheta(ctx, XM, yb);
      // forțele
      const af = F.limita((u - 0.8) / 0.4);
      if (af > 0) {
        ctx.globalAlpha = baza * af;
        const LF = 84;
        const yr = yb - 76;
        vector(ctx, XM, yr, XM, yr - LF, FORTA_INCHIS, 6, 17);
        punct(ctx, XM, yr, FORTA_INCHIS);
        F.scrie(ctx, vf("12"), XM + 108, yr - LF + 30, { marime: 26, align: "center", culoare: FORTA_INCHIS });
        F.scrie(ctx, [["asupra rachetei"]], XM + 108, yr - LF + 56, { marime: 17, greutate: 700, align: "center", culoare: FORTA_INCHIS });
        vector(ctx, XM, yb + 14, XM, yb + 14 + LF, FORTA, 6, 17);
        punct(ctx, XM, yb + 14, FORTA);
        F.scrie(ctx, vf("21"), XM - 96, yb + 14 + LF - 24, { marime: 26, align: "center", culoare: FORTA });
        F.scrie(ctx, [["asupra gazelor"]], XM - 96, yb + 14 + LF + 2, { marime: 17, greutate: 700, align: "center", culoare: FORTA });
        ctx.globalAlpha = baza;
      }
      F.scrie(ctx, [["Racheta împinge gazele în jos,"]], XM, 130, { marime: 20, greutate: 700, align: "center", culoare: GRI });
      F.scrie(ctx, [["gazele împing racheta în sus"]], XM, 156, { marime: 20, greutate: 700, align: "center", culoare: GRI });
      const ac = F.limita((u - 2.2) / 0.5);
      if (ac > 0) {
        ctx.globalAlpha = baza * ac;
        pastila(ctx, [["nu se echilibrează: racheta accelerează"]], XM, 612, { marime: 19, fond: TEAL });
        ctx.globalAlpha = baza;
      }
    }

    // ----- 3. ciocnirea a două bile: forțele apar și dispar împreună -----
    const R = 32, V = 92, TAU = 0.46, XA = 70, XB = 330, Y3 = 250;
    const TC = 0.6 + (XB - XA - 2 * R) / V;      // începutul contactului
    function bile(u) {
      // înainte de contact bila 1 vine spre bila 2; în contact viteza trece lin de la 1 la 2
      if (u < 0.6) return { x1: XA, x2: XB, f: 0 };
      if (u < TC) return { x1: XA + V * (u - 0.6), x2: XB, f: 0 };
      const x1c = XB - 2 * R;
      if (u < TC + TAU) {
        const q = (u - TC) / TAU;
        const i2 = (TAU / 2) * (q - Math.sin(PI * q) / PI);
        const i1 = TAU * q - i2;
        return { x1: x1c + V * i1, x2: XB + V * i2, f: Math.sin(PI * q) };
      }
      return { x1: x1c + (V * TAU) / 2, x2: XB + (V * TAU) / 2 + V * (u - TC - TAU), f: 0 };
    }
    function bila(ctx, x, y, rx, ry, c1, c2) {
      const g = ctx.createRadialGradient(x - rx * 0.35, y - ry * 0.4, 2, x, y, Math.max(rx, ry));
      g.addColorStop(0, c1); g.addColorStop(1, c2);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 2 * PI); ctx.fill();
    }

    function scena3(ctx, u, baza) {
      const b = bile(u);
      const rx = Math.min(R, (b.x2 - b.x1) / 2), ry = R * Math.sqrt(R / rx);
      ctx.fillStyle = SOL;
      ctx.fillRect(20, Y3 + R + 4, a.w - 40, 8);
      bila(ctx, b.x1, Y3 + R - ry, rx, ry, "#ffb4a3", "#e0503a");
      bila(ctx, b.x2, Y3 + R - ry, rx, ry, "#b6d3ff", "#3d78d8");
      F.scrie(ctx, [["1"]], b.x1, Y3 + 8, { marime: 22, greutate: 800, align: "center", culoare: "#fff" });
      F.scrie(ctx, [["2"]], b.x2, Y3 + 8, { marime: 22, greutate: 800, align: "center", culoare: "#fff" });
      if (b.f > 0.02) {
        const xc = (b.x1 + b.x2) / 2, LF = 70 * b.f, yf = Y3 - R - 26;
        punctat(ctx, xc, Y3 - R + 4, xc, yf + 6, "rgba(95,101,115,0.6)");
        vector(ctx, xc - 2, yf, xc - 2 - LF, yf, FORTA_INCHIS, 5, 14);
        vector(ctx, xc + 2, yf, xc + 2 + LF, yf, FORTA, 5, 14);
        F.scrie(ctx, vf("12"), xc - 44, yf - 16, { marime: 22, align: "center", culoare: FORTA_INCHIS });
        F.scrie(ctx, vf("21"), xc + 44, yf - 16, { marime: 22, align: "center", culoare: FORTA });
      }
      // graficul forțelor în timp (încetinit în jurul ciocnirii)
      const gx = 70, gw = 470, gy = 418, gh = 74;
      const t1 = TC - 0.7, t2 = TC + TAU + 0.9;
      const px = function (q) { return gx + ((q - t1) / (t2 - t1)) * gw; };
      F.sageata(ctx, gx, gy, gx + gw + 14, gy, { culoare: GRI, grosime: 2, cap: 9 });
      F.sageata(ctx, gx, gy + gh + 8, gx, gy - gh - 12, { culoare: GRI, grosime: 2, cap: 9 });
      F.scrie(ctx, [["F", "i"], ["x", "sub"]], gx - 24, gy - gh - 4, { marime: 20, align: "center", culoare: GRI });
      F.scrie(ctx, [["t", "i"]], gx + gw + 12, gy + 26, { marime: 20, align: "center", culoare: GRI });
      [TC, TC + TAU].forEach(function (q) { punctat(ctx, px(q), gy - gh - 6, px(q), gy + gh + 6, "rgba(95,101,115,0.5)", 1.5); });
      const tf = Math.min(u, t2);
      if (tf > t1) {
        [[1, FORTA], [-1, FORTA_INCHIS]].forEach(function (c) {
          ctx.strokeStyle = c[1];
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          for (let q = t1; q <= tf; q += 0.01) {
            const f = q > TC && q < TC + TAU ? Math.sin((PI * (q - TC)) / TAU) : 0;
            const yy = gy - c[0] * f * (gh - 6);
            if (q === t1) ctx.moveTo(px(q), yy); else ctx.lineTo(px(q), yy);
          }
          ctx.stroke();
        });
      }
      if (u > TC + TAU * 0.5) {
        F.scrie(ctx, [["F", "i"], ["21x", "sub"]], px(TC + TAU) + 10, gy - gh + 18, { marime: 19, culoare: FORTA });
        F.scrie(ctx, [["F", "i"], ["12x", "sub"]], px(TC + TAU) + 10, gy + gh - 8, { marime: 19, culoare: FORTA_INCHIS });
      }
      F.scrie(ctx, [["apar"]], px(TC), gy + gh + 30, { marime: 17, greutate: 700, align: "center", culoare: GRI });
      F.scrie(ctx, [["dispar"]], px(TC + TAU), gy + gh + 30, { marime: 17, greutate: 700, align: "center", culoare: GRI });
      F.scrie(ctx, [["Două bile se ciocnesc (încetinit)"]], XM, 132, { marime: 20, greutate: 700, align: "center", culoare: GRI });
    }

    return function (ctx, t) {
      const s = t % PER;
      const si = Math.min(2, Math.floor(s / DUR));
      const u = s - si * DUR;
      ctx.globalAlpha = estompare(u, DUR, 0.35);
      const baza = ctx.globalAlpha;
      const TITLURI = [
        [["1. Aceeași natură fizică"]],
        [["2. Se aplică la corpuri diferite"]],
        [["3. Apar simultan"]],
      ];
      F.scrie(ctx, TITLURI[si], XM, 92, { marime: 26, greutate: 800, align: "center", culoare: CERNEALA });
      if (si === 0) scena1(ctx, u, baza);
      else if (si === 1) scena2(ctx, u, baza);
      else scena3(ctx, u, baza);
      ctx.globalAlpha = baza;
      SCENE.forEach(function (n, i) {
        ctx.globalAlpha = baza * (i === si ? 1 : 0.5);
        pastila(ctx, [[n]], XM + (i - 1) * 196, 30,
          { marime: 17, pad: 14, fond: i === si ? TEAL : "#e4e7eb", culoare: i === si ? "#fff" : CERNEALA });
      });
      ctx.globalAlpha = 1;
    };
  });
})();
