/* Figurile pentru evaluarea sumativă „Reflexia și refracția luminii”, clasa a 9-a. */
(function () {
  "use strict";

  const F = window.Fizica;
  const $ = function (id) { return document.getElementById(id); };
  const CERNEALA = "#1f2430";
  const GRI = "#5f6573";
  const RAZA = "#e0452b";
  const NORMALA = "#8a919c";

  function text(ctx, s, x, y, o) {
    o = o || {};
    F.scrie(ctx, [[s]], x, y, { marime: o.marime || 22, greutate: o.greutate || 700, align: o.align || "center", culoare: o.culoare || GRI });
  }

  function linie(ctx, x1, y1, x2, y2, c, g, punctat) {
    ctx.save();
    if (punctat) ctx.setLineDash([10, 8]);
    ctx.strokeStyle = c;
    ctx.lineWidth = g;
    ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.restore();
  }

  // raza cu o săgeată la mijloc
  function raza(ctx, x1, y1, x2, y2) {
    linie(ctx, x1, y1, x2, y2, RAZA, 4);
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    const d = Math.hypot(x2 - x1, y2 - y1);
    F.sageata(ctx, mx - (x2 - x1) / d * 14, my - (y2 - y1) / d * 14, mx + (x2 - x1) / d * 14, my + (y2 - y1) / d * 14,
      { culoare: RAZA, grosime: 4, cap: 20 });
  }

  // ---- Itemul 2: sursa întinsă, corpul opac, ecranul cu umbra și penumbra
  Deck.animatie($("f-umbra"), function () {
    const XE = 500;
    const S1 = [60, 200], S2 = [60, 260], B1 = [250, 175], B2 = [250, 285];
    const pe = function (A, B) { return A[1] + (B[1] - A[1]) * (XE - A[0]) / (B[0] - A[0]); };
    return function (ctx, t) {
      const u1 = pe(S1, B1), u2 = pe(S2, B2), p1 = pe(S2, B1), p2 = pe(S1, B2);
      // penumbra și umbra pe ecran
      ctx.fillStyle = "rgba(60,64,72,0.28)";
      ctx.fillRect(XE - 4, p1, 18, p2 - p1);
      ctx.fillStyle = "rgba(30,32,38,0.92)";
      ctx.fillRect(XE - 4, u1, 18, u2 - u1);
      // razele
      [[S1, B1, u1], [S2, B2, u2], [S2, B1, p1], [S1, B2, p2]].forEach(function (r, i) {
        linie(ctx, r[0][0], r[0][1], XE, r[2], i < 2 ? "rgba(224,69,43,0.85)" : "rgba(224,150,43,0.85)", 2.5);
      });
      // ecranul
      ctx.fillStyle = "#cfd4db";
      ctx.fillRect(XE + 14, 30, 12, 400);
      // sursa de lumină
      const g = ctx.createRadialGradient(60, 230, 4, 60, 230, 70);
      g.addColorStop(0, "rgba(255,230,140," + (0.9 + 0.1 * Math.sin(t * 3)) + ")");
      g.addColorStop(1, "rgba(255,230,140,0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(60, 230, 70, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffcf4a";
      ctx.beginPath(); ctx.arc(60, 230, 32, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#d9a420"; ctx.lineWidth = 3; ctx.stroke();
      // corpul opac
      const gb = ctx.createRadialGradient(232, 212, 8, 250, 230, 56);
      gb.addColorStop(0, "#8b929d");
      gb.addColorStop(1, "#3b3f47");
      ctx.fillStyle = gb;
      ctx.beginPath(); ctx.arc(250, 230, 55, 0, Math.PI * 2); ctx.fill();
      // etichetele
      text(ctx, "sursa de lumină", 88, 330, { marime: 20 });
      text(ctx, "corp opac", 250, 330, { marime: 20 });
      text(ctx, "ecran", XE + 20, 456, { marime: 20 });
      text(ctx, "umbră", XE - 16, (u1 + u2) / 2 + 7, { marime: 20, align: "right", culoare: CERNEALA, greutate: 800 });
      text(ctx, "penumbră", XE - 16, (p1 + u1) / 2 + 7, { marime: 18, align: "right" });
      text(ctx, "penumbră", XE - 16, (u2 + p2) / 2 + 7, { marime: 18, align: "right" });
    };
  });

  // ---- Itemul 6: oglinda plană, unghiul de 80° dintre raze
  Deck.animatie($("f-oglinda"), function () {
    const O = [280, 340], L = 270, A = 40 * Math.PI / 180;
    return function (ctx) {
      // oglinda cu hașuri
      ctx.fillStyle = "#cfe0f0";
      ctx.fillRect(50, O[1], 460, 12);
      ctx.strokeStyle = "#7d8794"; ctx.lineWidth = 2;
      for (let x = 60; x < 510; x += 22) { ctx.beginPath(); ctx.moveTo(x, O[1] + 12); ctx.lineTo(x - 16, O[1] + 32); ctx.stroke(); }
      linie(ctx, 50, O[1], 510, O[1], "#4d6a86", 4);
      text(ctx, "oglindă", 470, O[1] + 60, { marime: 20 });
      // normala
      linie(ctx, O[0], O[1], O[0], 50, NORMALA, 2.5, true);
      text(ctx, "N", O[0], 40, { marime: 22, culoare: GRI });
      // razele
      const I = [O[0] - L * Math.sin(A), O[1] - L * Math.cos(A)];
      const R = [O[0] + L * Math.sin(A), O[1] - L * Math.cos(A)];
      raza(ctx, I[0], I[1], O[0], O[1]);
      raza(ctx, O[0], O[1], R[0], R[1]);
      // arcul de 80° dintre raze
      ctx.strokeStyle = CERNEALA; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(O[0], O[1], 92, -Math.PI / 2 - A, -Math.PI / 2 + A); ctx.stroke();
      F.scrie(ctx, [["80°"]], O[0], O[1] - 104, { marime: 30, greutate: 800, align: "center", culoare: CERNEALA });
      text(ctx, "raza incidentă", I[0] - 6, I[1] - 16, { marime: 20 });
      text(ctx, "raza reflectată", R[0] + 6, R[1] - 16, { marime: 20 });
    };
  });

  // ---- Itemul 9: raza trece din aer în apă
  Deck.animatie($("f-apa"), function () {
    const O = [280, 220], L = 230, A = 50 * Math.PI / 180;
    return function (ctx, t) {
      ctx.fillStyle = "#f4f7fb";
      ctx.fillRect(20, 10, 520, O[1] - 10);
      ctx.fillStyle = "rgba(70,140,220,0.28)";
      ctx.fillRect(20, O[1], 520, 230);
      linie(ctx, 20, O[1], 540, O[1], "#4d6a86", 3);
      text(ctx, "aer", 60, 50, { marime: 26, culoare: CERNEALA });
      text(ctx, "apă", 60, 430, { marime: 26, culoare: "#1f5fb8" });
      linie(ctx, O[0], 20, O[0], 440, NORMALA, 2.5, true);
      raza(ctx, O[0] - L * Math.sin(A), O[1] - L * Math.cos(A), O[0], O[1]);
      // unghiul de incidență
      ctx.strokeStyle = CERNEALA; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(O[0], O[1], 70, -Math.PI / 2 - A, -Math.PI / 2); ctx.stroke();
      F.scrie(ctx, [["i", "i"]], O[0] - 34, O[1] - 80, { marime: 28, align: "center", culoare: CERNEALA });
      // raza refractată: necunoscută
      F.scrie(ctx, [["?"]], O[0] + 60, O[1] + 120, { marime: 64 + 4 * Math.sin(t * 3), greutate: 800, align: "center", culoare: "#c2185b" });
    };
  });
})();
