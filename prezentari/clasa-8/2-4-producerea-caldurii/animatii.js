/* Animațiile pentru tema 2.4 „Producerea căldurii. Combustibili. Puterea calorică”. */
(function () {
  "use strict";

  const F = window.Fizica;
  const $ = function (id) { return document.getElementById(id); };
  const CERNEALA = "#1f2430";
  const GRI = "#5f6573";
  const PORTOCALIU = "#c95a1c";
  const LINIE = "#e6ddd0";
  const ALBASTRU = "#2a74d6";
  const MOV = "#8a4fc0";
  const ROSU = "#d9452b";
  const CALDURA = "#e0702f";
  const PIELE = "#f1c7a2";
  const PIELE_C = "#c58b62";

  const culoare = function (f, alfa) { return F.culoareTemp(f, alfa); };
  const estompare = function (s, per) { return F.limita(Math.min(s / 0.4, (per - s) / 0.4)); };
  const neted = function (x) { x = F.limita(x); return x * x * (3 - 2 * x); };
  // „aleator” dar mereu același pentru același i
  const rnd = function (i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  // =====================================================================
  //  Piese comune
  // =====================================================================

  // o limbă de flacără cu baza în (cx, baza), lățimea w, înălțimea h
  function limba(ctx, cx, baza, w, h, t, faza, c1, c2) {
    const hh = h * (0.86 + 0.14 * Math.sin(t * 9 + faza) + 0.06 * Math.sin(t * 17.3 + faza * 2));
    const vx = cx + w * 0.28 * Math.sin(t * 5.3 + faza);
    const gr = ctx.createLinearGradient(0, baza, 0, baza - hh);
    gr.addColorStop(0, c1);
    gr.addColorStop(1, c2);
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.moveTo(cx - w / 2, baza);
    ctx.quadraticCurveTo(cx - w * 0.62, baza - hh * 0.55, vx, baza - hh);
    ctx.quadraticCurveTo(cx + w * 0.62, baza - hh * 0.55, cx + w / 2, baza);
    ctx.quadraticCurveTo(cx, baza + w * 0.22, cx - w / 2, baza);
    ctx.fill();
  }

  // un foc întreg: mai multe limbi portocalii și un miez galben
  function foc(ctx, cx, baza, w, h, t, intensitate, raza) {
    intensitate = intensitate === undefined ? 1 : intensitate;
    raza = raza || 1.6;
    if (intensitate < 0.02) return;
    const H = h * intensitate;
    const lumina = ctx.createRadialGradient(cx, baza - H * 0.4, 4, cx, baza - H * 0.4, w * raza);
    lumina.addColorStop(0, "rgba(255,170,60," + 0.35 * intensitate + ")");
    lumina.addColorStop(1, "rgba(255,170,60,0)");
    ctx.fillStyle = lumina;
    ctx.beginPath();
    ctx.arc(cx, baza - H * 0.4, w * raza, 0, Math.PI * 2);
    ctx.fill();
    const n = 5;
    for (let i = 0; i < n; i++) {
      const u = (i / (n - 1) - 0.5) * 2;
      limba(ctx, cx + u * w * 0.32, baza, w * 0.42, H * (0.62 + 0.38 * (1 - Math.abs(u))), t, i * 1.7,
        "rgba(240,90,30,0.95)", "rgba(255,60,20,0.15)");
    }
    limba(ctx, cx, baza, w * 0.5, H * 0.62, t, 9.1, "rgba(255,210,70,0.98)", "rgba(255,150,40,0.35)");
    limba(ctx, cx, baza, w * 0.26, H * 0.34, t, 4.4, "rgba(255,250,210,0.95)", "rgba(255,220,120,0.4)");
  }

  // scântei care urcă din foc
  function scantei(ctx, cx, baza, w, h, t, n) {
    for (let i = 0; i < n; i++) {
      const u = (t * (0.35 + rnd(i) * 0.3) + rnd(i + 50)) % 1;
      const x = cx + (rnd(i + 9) - 0.5) * w * 0.6 + Math.sin(t * 2 + i) * 14 * u;
      const y = baza - h * 0.45 - u * h * 1.5;
      ctx.fillStyle = "rgba(255," + Math.round(150 + 80 * (1 - u)) + ",60," + (1 - u) * 0.9 + ")";
      ctx.beginPath();
      ctx.arc(x, y, 2.6 * (1 - u) + 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // linii ondulate (căldura care pleacă); de la (x,y) în direcția ang, lungime L
  function unda(ctx, x, y, ang, L, faza, culo, gros, amp) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.strokeStyle = culo;
    ctx.lineWidth = gros || 3;
    ctx.lineCap = "round";
    ctx.beginPath();
    for (let s = 0; s <= L; s += 3) {
      const yy = Math.sin(s * 0.16 - faza) * (amp || 6);
      if (s === 0) ctx.moveTo(s, yy); else ctx.lineTo(s, yy);
    }
    ctx.stroke();
    ctx.restore();
  }

  function contur(ctx, x, sus, w, jos, r) {
    ctx.beginPath();
    ctx.moveTo(x, sus);
    ctx.lineTo(x, jos - r);
    ctx.arcTo(x, jos, x + r, jos, r);
    ctx.lineTo(x + w - r, jos);
    ctx.arcTo(x + w, jos, x + w, jos - r, r);
    ctx.lineTo(x + w, sus);
  }

  // spirtiera stă pe masă (yMasa); k = mărimea; flacara = 0 (stinsă) … 1 (aprinsă)
  function spirtiera(ctx, cx, yMasa, k, t, flacara) {
    ctx.fillStyle = "rgba(120,170,220,0.35)";
    F.rotunjit(ctx, cx - 40 * k, yMasa - 38 * k, 80 * k, 38 * k, 12 * k);
    ctx.fill();
    ctx.strokeStyle = "#8f97a3";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = "#b7bec8";
    ctx.fillRect(cx - 12 * k, yMasa - 50 * k, 24 * k, 13 * k);
    ctx.fillStyle = "#4a4a4a";
    ctx.fillRect(cx - 3 * k, yMasa - 58 * k, 6 * k, 9 * k);
    if (flacara < 0.02) return;
    const baza = yMasa - 58 * k;
    const h = (34 + 4 * Math.sin(t * 13) + 2 * Math.sin(t * 7.3)) * k * flacara;
    const vx = cx + 3 * k * Math.sin(t * 5.1);
    const gr = ctx.createLinearGradient(0, baza, 0, baza - h);
    gr.addColorStop(0, "#ffb02e");
    gr.addColorStop(1, "rgba(255,90,30,0.85)");
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.moveTo(cx - 11 * k, baza);
    ctx.quadraticCurveTo(cx - 14 * k, baza - 26 * k * flacara, vx, baza - h);
    ctx.quadraticCurveTo(cx + 14 * k, baza - 26 * k * flacara, cx + 11 * k, baza);
    ctx.quadraticCurveTo(cx, baza + 6 * k, cx - 11 * k, baza);
    ctx.fill();
    ctx.fillStyle = "rgba(70,130,255,0.75)";
    ctx.beginPath();
    ctx.ellipse(cx, baza - 6 * k, 4.5 * k, 8 * k * flacara, 0, 0, Math.PI * 2);
    ctx.fill();
    return baza - h;
  }

  function sageataQ(ctx, x, yJos, ySus, alfa, marime) {
    if (alfa < 0.02) return;
    const a0 = ctx.globalAlpha;
    ctx.globalAlpha = a0 * alfa;
    F.sageata(ctx, x, yJos, x, ySus, { culoare: CALDURA, grosime: 4, cap: 14 });
    F.scrie(ctx, [["Q", "i"]], x + 8, (yJos + ySus) / 2 + 8, { marime: marime || 24, culoare: CALDURA });
    ctx.globalAlpha = a0;
  }

  function masa(ctx, x1, x2, y) {
    ctx.fillStyle = LINIE;
    ctx.fillRect(x1, y, x2 - x1, 6);
  }

  // etichetă rotunjită („pastilă”) centrată în (x, y)
  function pastila(ctx, parti, x, y, o) {
    o = o || {};
    const m = o.marime || 22;
    const lat = F.scrie(ctx, parti, -9999, -9999, { marime: m, greutate: 700 }) + 2 * (o.pad || 16);
    const h = m * 1.75;
    F.rotunjit(ctx, x - lat / 2, y - h / 2, lat, h, h / 2);
    ctx.fillStyle = o.fond || PORTOCALIU;
    ctx.fill();
    F.scrie(ctx, parti, x, y + m * 0.36, { marime: m, greutate: 700, align: "center", culoare: o.culoare || "#ffffff" });
  }

  function text(ctx, s, x, y, o) {
    o = o || {};
    F.scrie(ctx, [[s]], x, y, { marime: o.marime || 18, greutate: o.greutate || 700, align: o.align || "center", culoare: o.culoare || GRI });
  }

  // mâna văzută din lateral: palma în jos (rot = 0) sau verticală (rot = ±π/2); (x, y) = mijlocul palmei
  function mana(ctx, x, y, rot, k) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(k, k);
    ctx.fillStyle = PIELE;
    ctx.strokeStyle = PIELE_C;
    ctx.lineWidth = 2;
    ctx.lineJoin = "round";
    // antebrațul (în stânga) și mâneca
    ctx.fillStyle = "#6f8fb5";
    F.rotunjit(ctx, -190, -22, 90, 44, 10);
    ctx.fill();
    ctx.fillStyle = PIELE;
    ctx.beginPath();
    ctx.moveTo(-104, -18);
    ctx.lineTo(-40, -16);
    ctx.quadraticCurveTo(-10, -20, 30, -18);
    ctx.lineTo(96, -14);
    ctx.quadraticCurveTo(112, -10, 110, -3);
    ctx.quadraticCurveTo(108, 3, 96, 3);
    ctx.lineTo(40, 4);
    ctx.quadraticCurveTo(20, 16, -10, 18);
    ctx.lineTo(-104, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // degetele (linii)
    ctx.strokeStyle = "rgba(197,139,98,0.7)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(40, -6); ctx.lineTo(92, -6);
    ctx.moveTo(36, -12); ctx.lineTo(70, -12);
    ctx.stroke();
    // degetul mare
    ctx.fillStyle = PIELE;
    ctx.strokeStyle = PIELE_C;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, 12);
    ctx.quadraticCurveTo(24, 30, 50, 22);
    ctx.quadraticCurveTo(58, 16, 48, 12);
    ctx.quadraticCurveTo(26, 10, 14, 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // atom cu literă
  function atom(ctx, x, y, r, c, lit) {
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.25, c);
    g.addColorStop(1, c);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.25)";
    ctx.lineWidth = 2;
    ctx.stroke();
    if (lit) text(ctx, lit, x, y + r * 0.34, { marime: Math.round(r * 0.9), greutate: 800, culoare: "#ffffff" });
  }

  // =====================================================================
  //  1. Titlu: focul de tabără radiază căldură
  // =====================================================================
  Deck.animatie($("a-titlu"), function () {
    return function (ctx, t) {
      const cx = 280, baza = 420;
      // undele de căldură în jurul focului
      for (let i = 0; i < 6; i++) {
        const ang = -Math.PI / 2 + (i - 2.5) * 0.42;
        const a = 0.55 + 0.35 * Math.sin(t * 2 + i);
        unda(ctx, cx + Math.cos(ang) * 150, baza - 90 + Math.sin(ang) * 150, ang, 70, t * 6 + i, "rgba(224,112,47," + a * 0.7 + ")", 3, 5);
      }
      // bușteni
      ctx.save();
      ctx.translate(cx, baza + 18);
      [[-0.32, "#8a5a33"], [0.32, "#7a4e2b"], [0.04, "#946139"]].forEach(function (b) {
        ctx.save();
        ctx.rotate(b[0]);
        ctx.fillStyle = b[1];
        F.rotunjit(ctx, -130, -16, 260, 32, 16);
        ctx.fill();
        ctx.fillStyle = "#d9b07c";
        ctx.beginPath();
        ctx.ellipse(130, 0, 8, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      ctx.restore();
      // pietrele
      for (let i = 0; i < 9; i++) {
        const u = i / 8;
        ctx.fillStyle = i % 2 ? "#9aa1ab" : "#b5bbc4";
        ctx.beginPath();
        ctx.ellipse(cx - 190 + u * 380, baza + 56 + Math.sin(u * Math.PI) * 10, 26, 16, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      foc(ctx, cx, baza + 4, 190, 250, t, 1);
      scantei(ctx, cx, baza, 190, 250, t, 18);
    };
  });

  // =====================================================================
  //  2. Arderea: C + O2 → CO2 + căldură
  // =====================================================================
  Deck.animatie($("a-ardere"), function () {
    const PER = 7;
    const CX = 300, CY = 250, RC = 42, RO = 34, D = 70;
    return function (ctx, t) {
      const s = t % PER;
      ctx.globalAlpha = estompare(s, PER);
      const baza = ctx.globalAlpha;

      F.cutie(ctx, 10, 10, 580, 440, { fond: "#fffdf9" });
      // apropierea moleculei O2 (0 … 2,2 s)
      const vin = neted(s / 2.2);
      const leg = neted((s - 2.2) / 0.5); // rearanjarea
      const sus = neted((s - 3.8) / 2.4); // CO2 se ridică
      const yMol = CY - sus * 120;
      const ox = CX + 260 - vin * (260 - D);
      // poziția atomilor de oxigen: întâi pereche verticală la dreapta, apoi O–C–O
      const o1 = { x: ox + (CX - D - ox) * leg, y: CY - 34 * (1 - leg) };
      const o2 = { x: ox + (CX + D - ox) * leg, y: CY + 34 * (1 - leg) };
      o1.y += yMol - CY; o2.y += yMol - CY;
      const c = { x: CX, y: yMol };

      // fulgerul la formarea legăturii și căldura degajată
      const fl = F.limita((s - 2.5) / 0.3) * F.limita((4.2 - s) / 1.2);
      if (fl > 0) {
        const g = ctx.createRadialGradient(CX, CY, 10, CX, CY, 190);
        g.addColorStop(0, "rgba(255,190,80," + 0.75 * fl + ")");
        g.addColorStop(1, "rgba(255,190,80,0)");
        ctx.fillStyle = g;
        ctx.fillRect(20, 20, 560, 420);
      }
      if (s > 2.6) {
        const u = F.limita((s - 2.6) / 3.6);
        for (let i = 0; i < 8; i++) {
          const ang = (i / 8) * Math.PI * 2 + 0.2;
          const r0 = 90 + u * 90;
          ctx.globalAlpha = baza * (1 - u);
          unda(ctx, CX + Math.cos(ang) * r0, CY + Math.sin(ang) * r0, ang, 50, t * 8, CALDURA, 3.5, 5);
        }
        ctx.globalAlpha = baza * neted((s - 2.8) / 0.4) * (1 - neted((s - 5.6) / 0.6));
        pastila(ctx, [["căldură"]], CX, 418, { fond: CALDURA, marime: 22 });
        ctx.globalAlpha = baza;
      }

      // legăturile
      if (leg > 0.5) {
        ctx.strokeStyle = "rgba(60,60,60,0.55)";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(o1.x, o1.y); ctx.lineTo(c.x, c.y); ctx.lineTo(o2.x, o2.y);
        ctx.stroke();
      } else {
        ctx.strokeStyle = "rgba(60,60,60,0.55)";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(o1.x, o1.y); ctx.lineTo(o2.x, o2.y);
        ctx.stroke();
      }
      atom(ctx, c.x, c.y, RC, "#3d4350", "C");
      atom(ctx, o1.x, o1.y, RO, "#d9452b", "O");
      atom(ctx, o2.x, o2.y, RO, "#d9452b", "O");

      // etichetele
      if (s < 2.4) {
        text(ctx, "atom de carbon", CX, CY + 80, { marime: 19 });
        ctx.globalAlpha = baza * F.limita(1 - (s - 1.4) / 0.6);
        text(ctx, "molecula de oxigen din aer", Math.min(ox, 450), CY + 80 + 30, { marime: 19, culoare: ROSU });
        ctx.globalAlpha = baza;
      } else if (s > 3.2) {
        ctx.globalAlpha = baza * neted((s - 3.2) / 0.5);
        text(ctx, "molecula de bioxid de carbon", CX, yMol + 72, { marime: 19, culoare: CERNEALA });
        ctx.globalAlpha = baza;
      }

      // ecuația
      const yE = 510;
      F.scrie(ctx, [["C"], ["  +  O"], ["2", "sub"], ["  →  CO"], ["2", "sub"], ["  +  căldură"]], 300, yE,
        { marime: 34, greutate: 800, align: "center", culoare: CERNEALA });
      ctx.globalAlpha = 1;
    };
  });

  // =====================================================================
  //  3. Combustibilii: aragazul cu gaz, focul de lemne, lampa cu petrol
  // =====================================================================
  Deck.animatie($("a-combustibili"), function () {
    function arzator(ctx, cx, cy, t) {
      // grătarul
      ctx.strokeStyle = "#3b3f47";
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx - 110, cy - 20); ctx.lineTo(cx + 110, cy - 20);
      ctx.moveTo(cx - 70, cy - 46); ctx.lineTo(cx - 30, cy + 26);
      ctx.moveTo(cx + 70, cy - 46); ctx.lineTo(cx + 30, cy + 26);
      ctx.stroke();
      // arzătorul
      ctx.fillStyle = "#8d949e";
      ctx.beginPath(); ctx.ellipse(cx, cy + 6, 62, 20, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#5a606a";
      ctx.beginPath(); ctx.ellipse(cx, cy, 52, 15, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#2c3038";
      ctx.beginPath(); ctx.ellipse(cx, cy - 2, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
      // flăcările albastre: întâi cele din spate, apoi cele din față
      const N = 16;
      [true, false].forEach(function (spate) {
        for (let i = 0; i < N; i++) {
          const a = (i / N) * Math.PI * 2;
          if ((Math.sin(a) < 0) !== spate) continue;
          const x = cx + Math.cos(a) * 50, y = cy + Math.sin(a) * 14;
          limba(ctx, x, y, 10, 30 + 6 * Math.sin(a * 3 + t * 5), t, i * 1.3, "rgba(60,110,255,0.95)", "rgba(120,170,255,0.25)");
        }
      });
    }

    function lampa(ctx, cx, jos, t) {
      // lumina
      const g = ctx.createRadialGradient(cx, jos - 150, 6, cx, jos - 150, 120);
      g.addColorStop(0, "rgba(255,210,110,0.6)");
      g.addColorStop(1, "rgba(255,210,110,0)");
      ctx.fillStyle = g;
      ctx.fillRect(cx - 130, jos - 280, 260, 260);
      // piciorul și rezervorul cu petrol
      ctx.fillStyle = "#b08a4a";
      F.rotunjit(ctx, cx - 40, jos - 12, 80, 12, 5); ctx.fill();
      ctx.fillRect(cx - 8, jos - 40, 16, 30);
      ctx.fillStyle = "rgba(170,200,230,0.45)";
      ctx.strokeStyle = "#8f97a3";
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(cx, jos - 72, 50, 34, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "rgba(225,170,70,0.65)";
      ctx.beginPath(); ctx.ellipse(cx, jos - 62, 44, 22, 0, 0, Math.PI); ctx.fill();
      // arzătorul
      ctx.fillStyle = "#b08a4a";
      ctx.fillRect(cx - 22, jos - 116, 44, 12);
      // sticla (cilindrul)
      ctx.fillStyle = "rgba(220,235,250,0.35)";
      ctx.beginPath();
      ctx.moveTo(cx - 20, jos - 116);
      ctx.bezierCurveTo(cx - 44, jos - 140, cx - 44, jos - 180, cx - 16, jos - 200);
      ctx.lineTo(cx - 16, jos - 250);
      ctx.lineTo(cx + 16, jos - 250);
      ctx.lineTo(cx + 16, jos - 200);
      ctx.bezierCurveTo(cx + 44, jos - 180, cx + 44, jos - 140, cx + 20, jos - 116);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      limba(ctx, cx, jos - 120, 16, 48, t, 0, "rgba(255,170,40,0.98)", "rgba(255,230,140,0.7)");
      limba(ctx, cx, jos - 120, 8, 24, t, 2, "rgba(255,250,220,0.95)", "rgba(255,240,180,0.5)");
    }

    return function (ctx, t) {
      const CARD = [[10, 10, 520, 196], [10, 222, 520, 196], [10, 434, 520, 196]];
      CARD.forEach(function (c) { F.cutie(ctx, c[0], c[1], c[2], c[3], { fond: "#fffdf9" }); });

      const clip = function (i) { ctx.save(); F.rotunjit(ctx, CARD[i][0], CARD[i][1], CARD[i][2], CARD[i][3], 14); ctx.clip(); };
      // 1) gaze naturale
      clip(0);
      arzator(ctx, 150, 122, t);
      ctx.restore();
      text(ctx, "Gazele naturale", 400, 92, { marime: 24, culoare: ALBASTRU, greutate: 800 });
      text(ctx, "(metan)", 400, 122, { marime: 20 });
      text(ctx, "aragazul", 400, 152, { marime: 18 });

      // 2) lemnul
      clip(1);
      ctx.save();
      ctx.translate(150, 376);
      [[-0.25, "#8a5a33"], [0.25, "#7a4e2b"]].forEach(function (b) {
        ctx.save(); ctx.rotate(b[0]);
        ctx.fillStyle = b[1];
        F.rotunjit(ctx, -80, -10, 160, 20, 10); ctx.fill();
        ctx.restore();
      });
      ctx.restore();
      foc(ctx, 150, 372, 110, 120, t, 1);
      scantei(ctx, 150, 372, 110, 120, t, 8);
      ctx.restore();
      text(ctx, "Lemnul", 400, 304, { marime: 24, culoare: PORTOCALIU, greutate: 800 });
      text(ctx, "primul combustibil", 400, 334, { marime: 18 });
      text(ctx, "regenerabil", 400, 358, { marime: 18 });

      // 3) petrolul lampant
      clip(2);
      ctx.translate(150, 446);
      ctx.scale(0.68, 0.68);
      lampa(ctx, 0, 262, t);
      ctx.restore();
      text(ctx, "Petrolul lampant", 400, 514, { marime: 24, culoare: "#a8741a", greutate: 800 });
      text(ctx, "lampa cu petrol", 400, 544, { marime: 18 });
    };
  });

  // =====================================================================
  //  4. Puterea calorică: 1 kg de lemn uscat și 1 kg de benzină
  // =====================================================================
  Deck.animatie($("a-putere"), function () {
    const PER = 9;
    const F2 = [
      { nume: "1 kg de lemn uscat", q: 1.0, c: "#8a5a33", x: 160 },
      { nume: "1 kg de benzină", q: 4.6, c: "#c99a1e", x: 460 },
    ];
    const Y0 = 272, HMAX = 190;
    return function (ctx, t) {
      const s = t % PER;
      ctx.globalAlpha = estompare(s, PER);
      const baza = ctx.globalAlpha;
      const u = neted((s - 0.8) / 4.5); // cât s-a ars
      text(ctx, "Se ard complet mase egale:", 310, 26, { marime: 20, culoare: CERNEALA });

      F2.forEach(function (c, i) {
        // coloana de căldură degajată, în spate
        const h = HMAX * (c.q / 4.6) * u;
        const lat = 120;
        ctx.fillStyle = "rgba(224,112,47,0.16)";
        F.rotunjit(ctx, c.x - lat / 2, Y0 - HMAX, lat, HMAX, 10); ctx.fill();
        if (h > 1) {
          const g = ctx.createLinearGradient(0, Y0, 0, Y0 - HMAX);
          g.addColorStop(0, "rgba(224,112,47,0.85)");
          g.addColorStop(1, "rgba(217,69,43,0.85)");
          ctx.fillStyle = g;
          F.rotunjit(ctx, c.x - lat / 2, Y0 - h, lat, h, 10); ctx.fill();
        }
        // combustibilul care se consumă, cu flacăra lui
        const rest = 1 - u;
        if (c.q < 2) {
          ctx.fillStyle = c.c;
          for (let k = 0; k < 3; k++) {
            const w = 70 * rest + 8;
            F.rotunjit(ctx, c.x - w / 2, Y0 + 8 + k * 0, w, 14, 7);
          }
          ctx.fill();
        } else {
          ctx.fillStyle = "rgba(201,154,30,0.35)";
          ctx.strokeStyle = "#8f97a3";
          ctx.lineWidth = 2;
          F.rotunjit(ctx, c.x - 42, Y0 + 4, 84, 26, 6); ctx.stroke();
          ctx.fillRect(c.x - 40, Y0 + 28 - 22 * rest, 80, 22 * rest);
        }
        const ard = F.limita((s - 0.6) / 0.3) * F.limita((5.6 - s) / 0.5);
        foc(ctx, c.x, Y0 + 6, 70, 54, t + i, ard);
        text(ctx, c.nume, c.x, Y0 + 62, { marime: 19, culoare: CERNEALA });
        if (u > 0.18) {
          ctx.globalAlpha = baza * F.limita((u - 0.18) * 5);
          F.scrie(ctx, [["Q", "i"], [" = " + F.numar(c.q * u, 1) + "·10"], ["7", "sup"], [" J"]], c.x, Y0 - h - 14,
            { marime: 22, greutate: 800, align: "center", culoare: ROSU });
          ctx.globalAlpha = baza;
        }
      });
      if (s > 5.6) {
        ctx.globalAlpha = baza * neted((s - 5.6) / 0.5);
        pastila(ctx, [["Benzina degajă de 4,6 ori mai multă căldură"]], 310, 376, { marime: 19, pad: 18 });
      }
      ctx.globalAlpha = 1;
    };
  });

  // =====================================================================
  //  5. Analizează situațiile: a) fierarul, b) caloriferul, c) reflectorul
  // =====================================================================
  Deck.animatie($("a-situatii"), function () {
    const PW = 456, PH = 400, GAP = 26;
    const PX = [0, PW + GAP, 2 * (PW + GAP)];
    const PER = 12;
    const NUME = [
      ["conducție termică", "căldura trece prin metal, de la capătul fierbinte la mână"],
      ["convecție", "aerul cald urcă, cel rece coboară"],
      ["radiație", "căldura ajunge la noi prin raze"],
    ];
    const CUL = [ROSU, ALBASTRU, MOV];

    // a) bara înroșită pe nicovală, ținută cu mâna
    function fierar(ctx, t, s) {
      // nicovala
      ctx.fillStyle = "#4b515b";
      ctx.beginPath();
      ctx.moveTo(110, 250); ctx.lineTo(330, 250); ctx.quadraticCurveTo(380, 250, 400, 232);
      ctx.lineTo(330, 236); ctx.lineTo(320, 284); ctx.lineTo(130, 284); ctx.lineTo(120, 266); ctx.closePath();
      ctx.fill();
      ctx.fillRect(170, 284, 120, 50);
      ctx.fillRect(140, 334, 180, 20);
      // bara: fierbinte la stânga (pe nicovală), mâna la dreapta
      const front = F.limita(((s % PER) - 0.5) / 7);
      const X1 = 120, X2 = 430;
      for (let x = X1; x < X2; x += 4) {
        const d = (x - X1) / (X2 - X1);
        const T = F.limita(1.1 - d * 1.6 / Math.max(0.12, front + 0.1));
        ctx.fillStyle = T > 0.75 ? "rgba(255," + Math.round(120 + 100 * (T - 0.75) * 4) + ",40,1)" : culoare(0.45 + T * 0.7);
        if (T < 0.02) ctx.fillStyle = "#7c838e";
        ctx.fillRect(x, 238, 5, 12);
      }
      // ciocanul care lovește
      const lov = Math.abs(Math.sin(t * 2.6));
      ctx.save();
      ctx.translate(180, 228 - lov * 70);
      ctx.rotate(-0.3 * lov);
      ctx.fillStyle = "#8a5a33";
      ctx.fillRect(-4, -110, 10, 110);
      ctx.fillStyle = "#3b3f47";
      F.rotunjit(ctx, -28, -10, 56, 22, 4); ctx.fill();
      ctx.restore();
      // mănușa care ține bara
      ctx.fillStyle = "#c9b28d";
      F.rotunjit(ctx, 400, 224, 54, 40, 14); ctx.fill();
      ctx.fillStyle = "#b39d78";
      F.rotunjit(ctx, 440, 230, 16, 60, 6); ctx.fill();
      // săgețile Q de-a lungul barei
      for (let i = 0; i < 3; i++) {
        const u = ((t * 0.5 + i / 3) % 1);
        const x = 160 + u * 210;
        ctx.globalAlpha *= 0.9;
        F.sageata(ctx, x, 214, x + 34, 214, { culoare: CALDURA, grosime: 3, cap: 10 });
        ctx.globalAlpha /= 0.9;
      }
    }

    // b) caloriferul sub fereastră și curenții de aer
    const BUCLA = [[90, 300], [90, 120], [200, 60], [360, 60], [420, 130], [420, 300], [330, 350], [160, 350]];
    function punctBucla(u) {
      const n = BUCLA.length;
      const f = (u % 1) * n, i = Math.floor(f), r = f - i;
      const a = BUCLA[i], b = BUCLA[(i + 1) % n];
      return { x: a[0] + (b[0] - a[0]) * r, y: a[1] + (b[1] - a[1]) * r, i: i };
    }
    function calorifer(ctx, t) {
      // peretele și fereastra
      ctx.fillStyle = "#e8eef5";
      F.rotunjit(ctx, 40, 30, 120, 110, 6); ctx.fill();
      ctx.strokeStyle = "#a9b4c2"; ctx.lineWidth = 4;
      ctx.strokeRect(40, 30, 120, 110);
      ctx.beginPath(); ctx.moveTo(100, 30); ctx.lineTo(100, 140); ctx.stroke();
      // caloriferul
      for (let i = 0; i < 9; i++) {
        ctx.fillStyle = i % 2 ? "#f3f3f1" : "#e3e3df";
        F.rotunjit(ctx, 40 + i * 12, 250, 12, 110, 4); ctx.fill();
      }
      ctx.strokeStyle = "#b9bcc2"; ctx.lineWidth = 2;
      F.rotunjit(ctx, 40, 250, 108, 110, 6); ctx.stroke();
      ctx.fillStyle = "rgba(217,69,43,0.12)";
      F.rotunjit(ctx, 40, 250, 108, 110, 6); ctx.fill();
      // planta
      ctx.fillStyle = "#b5714a";
      ctx.fillRect(360, 320, 46, 40);
      ctx.fillStyle = "#4f8a4a";
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.ellipse(383 + Math.cos(i) * 18, 300 - i * 8, 10, 22, i - 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      // particulele de aer care circulă
      for (let i = 0; i < 26; i++) {
        const u = (t * 0.07 + i / 26) % 1;
        const p = punctBucla(u);
        // calde după calorifer, se răcesc pe drum
        const T = u < 0.12 ? 0.3 + u / 0.12 * 0.7 : 1 - F.limita((u - 0.12) / 0.6);
        ctx.fillStyle = culoare(T, 0.9);
        ctx.beginPath(); ctx.arc(p.x, p.y, 6, 0, Math.PI * 2); ctx.fill();
      }
      // săgețile curentului
      [[0.06, ROSU], [0.31, "#b0505b"], [0.6, MOV], [0.85, ALBASTRU]].forEach(function (a) {
        const p = punctBucla(a[0]), q = punctBucla(a[0] + 0.035);
        F.sageata(ctx, p.x, p.y, q.x, q.y, { culoare: a[1], grosime: 4, cap: 16 });
      });
    }

    // c) reflectorul (radiatorul cu reflector)
    function reflector(ctx, t) {
      const cx = 120, cy = 200;
      // piciorul
      ctx.fillStyle = "#3b3f47";
      ctx.fillRect(cx - 6, cy + 80, 12, 80);
      F.rotunjit(ctx, cx - 50, cy + 156, 100, 14, 6); ctx.fill();
      // undele (razele)
      for (let i = 0; i < 5; i++) {
        const ang = (i - 2) * 0.22;
        for (let k = 0; k < 3; k++) {
          const u = (t * 0.45 + k / 3) % 1;
          const r = 70 + u * 230;
          ctx.globalAlpha *= (1 - u);
          unda(ctx, cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, ang, 46, t * 8, "rgba(217,69,43,0.9)", 3, 5);
          ctx.globalAlpha /= (1 - u) || 1;
        }
      }
      // bolul reflectorului
      const g = ctx.createRadialGradient(cx + 20, cy, 6, cx + 20, cy, 92);
      g.addColorStop(0, "#fff6d8");
      g.addColorStop(0.35, "#ffbf66");
      g.addColorStop(1, "#b7bec8");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(cx, cy, 36, 92, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#6a717c"; ctx.lineWidth = 6;
      ctx.stroke();
      ctx.fillStyle = "#e0452b";
      ctx.beginPath(); ctx.ellipse(cx + 8, cy, 8, 22, 0, 0, Math.PI * 2); ctx.fill();
      // omul care se încălzește: o mână la dreapta
      mana(ctx, 410, 200, Math.PI, 0.55);
    }

    return function (ctx, t) {
      const s = t % PER;
      const DES = [fierar, calorifer, reflector];
      ["a", "b", "c"].forEach(function (lit, i) {
        ctx.save();
        ctx.translate(PX[i] + 2, 2);
        F.cutie(ctx, 0, 0, PW - 4, PH - 4, { fond: "#fffdf9" });
        ctx.save();
        F.rotunjit(ctx, 0, 0, PW - 4, PH - 4, 14);
        ctx.clip();
        DES[i](ctx, t, s);
        ctx.restore();
        text(ctx, lit + ")", 26, 34, { marime: 24, culoare: CERNEALA, greutate: 800 });
        // numele modului de transfer apare după câteva secunde
        const ap = neted((s - 3 - i * 0.6) / 0.6);
        if (ap > 0) {
          ctx.globalAlpha = ap;
          pastila(ctx, [[NUME[i][0]]], (PW - 4) / 2, 378 - 26, { fond: CUL[i], marime: 21 });
          ctx.globalAlpha = 1;
        }
        ctx.restore();
      });
      text(ctx, "Fig. 1", 6, 426, { marime: 18, align: "left", culoare: GRI });
    };
  });

  // =====================================================================
  //  6. Experimentul nr. 1: bara metalică și chibriturile lipite cu ceară
  // =====================================================================
  Deck.animatie($("a-conductie"), function () {
    const STAND_X = 80, BARA_Y = 200, X1 = 70, X2 = 560, MASA_Y = 452;
    const FLACARA_X = 530;
    const CHIBRIT = [{ x: 200, n: "1" }, { x: 290, n: "2" }, { x: 380, n: "3" }];
    const V = 26; // px/s, viteza „frontului” de căldură
    const PER = 25;
    // temperatura relativă a barei în punctul x la momentul tau
    function T(x, tau) {
      const d = FLACARA_X - x;
      return F.limita(1 - (d - tau * V) / 120) * F.limita(1 - Math.max(0, d) / 520 * 0.5);
    }
    return function (ctx, t) {
      const s = t % PER;
      ctx.globalAlpha = estompare(s, PER);
      const baza = ctx.globalAlpha;
      const tau = F.limita(s - 0.8, 0, 20);
      const fl = F.limita((s - 0.4) / 0.4) * F.limita((PER - 0.6 - s) / 0.4);

      // stativul
      masa(ctx, 10, 670, MASA_Y);
      ctx.fillStyle = "#6a717c";
      F.rotunjit(ctx, STAND_X - 60, MASA_Y - 14, 140, 14, 6); ctx.fill();
      ctx.fillRect(STAND_X - 5, 40, 10, MASA_Y - 50);
      ctx.fillStyle = "#3b3f47";
      F.rotunjit(ctx, STAND_X - 16, BARA_Y - 14, 32, 28, 6); ctx.fill();
      ctx.beginPath(); ctx.arc(STAND_X - 22, BARA_Y, 8, 0, Math.PI * 2); ctx.fill();

      // bara, colorată după temperatură
      for (let x = X1; x < X2; x += 3) {
        const Tx = T(x, tau);
        ctx.fillStyle = Tx < 0.03 ? "#8d949e" : culoare(0.1 + Tx * 0.9);
        ctx.fillRect(x, BARA_Y - 6, 4, 12);
      }
      ctx.strokeStyle = "rgba(0,0,0,0.25)"; ctx.lineWidth = 1.5;
      ctx.strokeRect(X1, BARA_Y - 6, X2 - X1, 12);

      // chibriturile
      const timpi = [];
      CHIBRIT.forEach(function (c, i) {
        // cade când ceara ajunge la ~ 0,55
        let tc = null;
        for (let q = 0; q <= 20; q += 0.05) { if (T(c.x, q) > 0.55) { tc = q; break; } }
        timpi.push(tc);
        const caz = tc !== null && tau > tc ? F.limita((tau - tc) / 0.6) : 0;
        const y = BARA_Y + 8 + caz * caz * (MASA_Y - 12 - BARA_Y - 8);
        const rot = caz * (i % 2 ? 1.45 : -1.45);
        // ceara
        if (caz === 0) {
          ctx.fillStyle = "rgba(240,220,150," + (1 - F.limita((T(c.x, tau) - 0.3) / 0.25) * 0.6) + ")";
          ctx.beginPath(); ctx.ellipse(c.x, BARA_Y + 8, 9, 6, 0, 0, Math.PI * 2); ctx.fill();
        }
        ctx.save();
        ctx.translate(c.x, y);
        ctx.rotate(rot);
        ctx.fillStyle = "#e9cf9d";
        ctx.fillRect(-3, 0, 6, 64);
        ctx.fillStyle = "#c8342a";
        ctx.beginPath(); ctx.ellipse(0, 66, 5, 8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        text(ctx, c.n, c.x, BARA_Y - 18, { marime: 20, culoare: CERNEALA, greutate: 800 });
      });

      // spirtiera sub capătul liber
      // suportul de lemn pe care stă spirtiera, ca flacăra să ajungă la bară
      const SUP = 132;
      ctx.fillStyle = "#c49a6c";
      F.rotunjit(ctx, FLACARA_X - 62, MASA_Y - SUP, 124, SUP, 6); ctx.fill();
      ctx.strokeStyle = "#a57c50"; ctx.lineWidth = 2; ctx.stroke();
      spirtiera(ctx, FLACARA_X, MASA_Y - SUP, 1.25, t, fl);
      // Q de-a lungul barei, spre stativ
      if (tau > 0.5) {
        for (let i = 0; i < 3; i++) {
          const u = (t * 0.4 + i / 3) % 1;
          const x = FLACARA_X - 30 - u * 300;
          ctx.globalAlpha = baza * Math.sin(u * Math.PI) * 0.9;
          F.sageata(ctx, x, BARA_Y - 44, x - 36, BARA_Y - 44, { culoare: CALDURA, grosime: 3, cap: 11 });
        }
        ctx.globalAlpha = baza;
        F.scrie(ctx, [["Q", "i"]], 290, BARA_Y - 58, { marime: 22, align: "center", culoare: CALDURA });
      }

      // cronometrul
      F.cutie(ctx, 440, 14, 220, 136, { fond: "#ffffff" });
      F.scrie(ctx, [["τ", "i"], [" = " + F.numar(tau * 3, 0) + " s"]], 550, 60, { marime: 26, greutate: 800, align: "center", culoare: CERNEALA });
      for (let i = 2; i >= 0; i--) {
        const k = 2 - i;
        const tc = timpi[i];
        const cazut = tc !== null && tau > tc;
        F.scrie(ctx, [["chibritul " + CHIBRIT[i].n + ": " + (cazut ? F.numar(tc * 3, 0) + " s" : "…")]], 550, 90 + k * 22,
          { marime: 17, greutate: cazut ? 800 : 600, align: "center", culoare: cazut ? ROSU : GRI });
      }

      // lupa: particulele barei, oscilând tot mai tare spre capătul încălzit
      const LY = 545;
      F.cutie(ctx, 10, 492, 660, 118, { fond: "#fffdf9" });
      text(ctx, "Particulele barei (mărit):", 22, 516, { marime: 16, align: "left" });
      for (let i = 0; i < 16; i++) {
        const xr = X1 + ((i + 0.5) / 16) * (X2 - X1);
        const Tx = T(xr, tau);
        const amp = 1.5 + Tx * 9;
        const x = 40 + i * 39 + Math.sin(t * 23 + i * 1.7) * amp;
        const y = LY + 22 + Math.cos(t * 19 + i * 2.3) * amp * 0.7;
        if (i < 15) {
          ctx.strokeStyle = "rgba(95,101,115,0.35)"; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(40 + (i + 1) * 39, LY + 22); ctx.stroke();
        }
        ctx.fillStyle = Tx < 0.03 ? "#8d949e" : culoare(0.1 + Tx * 0.9);
        ctx.beginPath(); ctx.arc(x, y, 12, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
  });

  // =====================================================================
  //  7. Experimentul nr. 2: mâna deasupra flăcării și mâna la dreapta
  // =====================================================================
  Deck.animatie($("a-aer"), function () {
    const CX = 230, MASA_Y = 560;
    const N = 40;
    return function (ctx, t) {
      masa(ctx, 10, 610, MASA_Y);
      // aerul încălzit urcă (curentul de convecție)
      for (let i = 0; i < N; i++) {
        const u = (t * (0.22 + rnd(i) * 0.1) + rnd(i + 3)) % 1;
        const y = 470 - u * 330;
        const w = 14 + u * 70;
        const x = CX + (rnd(i + 7) - 0.5) * w + Math.sin(t * 2 + i) * 5;
        ctx.fillStyle = culoare(1 - u * 0.55, 0.9 * (1 - u * 0.5));
        ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
      }
      // aerul rece care vine din lateral, spre flacără
      for (let i = 0; i < 10; i++) {
        const u = (t * 0.2 + i / 10) % 1;
        const lat = i % 2 ? 1 : -1;
        const x = CX + lat * (150 - u * 120);
        const y = 486 - Math.sin(u * 1.3) * 10;
        ctx.fillStyle = culoare(0.05, 0.6 * Math.sin(u * Math.PI));
        ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
      }
      spirtiera(ctx, CX, MASA_Y, 1.35, t, 1);
      F.sageata(ctx, CX + 110, 420, CX + 110, 200, { culoare: CALDURA, grosime: 4, cap: 16 });
      F.sageata(ctx, CX + 122, 420, CX + 122, 200, { culoare: CALDURA, grosime: 4, cap: 16 });

      // mâna de sus: deasupra flăcării
      mana(ctx, CX - 30, 120, 0, 0.9);
      // mâna din dreapta, la aceeași distanță de flacără
      mana(ctx, 520, 460, Math.PI, 0.72);
      // radiația slabă spre mâna din dreapta
      for (let k = 0; k < 2; k++) {
        const u = (t * 0.5 + k / 2) % 1;
        ctx.globalAlpha = 1 - u;
        unda(ctx, CX + 40 + u * 120, 470, 0, 34, t * 8, "rgba(217,69,43,0.6)", 2.5, 4);
        ctx.globalAlpha = 1;
      }

      // impresiile
      pastila(ctx, [["foarte cald!"]], CX - 20, 40, { fond: ROSU, marime: 22 });
      pastila(ctx, [["abia cald"]], 500, 380, { fond: "#b07a95", marime: 20 });
      text(ctx, "aerul cald urcă", CX + 140, 312, { marime: 18, culoare: CALDURA, align: "left" });
      text(ctx, "Fig. 3", 590, 600, { marime: 16, align: "right" });
    };
  });

  // =====================================================================
  //  8. Experimentul nr. 3: retorta cu apă și cristalul de KMnO4
  // =====================================================================
  Deck.animatie($("a-convectie"), function () {
    const CX = 270, CY = 340, R = 140, NIV = 268, MASA_Y = 620, PLACA = 488;
    const PER = 22;
    // bucla dreaptă (cea stângă e oglindită)
    const P = [[0, 470], [0, 410], [4, 340], [10, NIV + 22], [60, NIV + 26], [104, 300], [120, 360], [98, 420], [56, 456], [14, 470]];
    const L = [];
    let tot = 0;
    for (let i = 0; i < P.length - 1; i++) {
      const d = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]);
      L.push(d); tot += d;
    }
    function pe(u) {
      let d = (u % 1) * tot;
      for (let i = 0; i < L.length; i++) {
        if (d <= L[i]) {
          const r = d / L[i];
          return { x: P[i][0] + (P[i + 1][0] - P[i][0]) * r, y: P[i][1] + (P[i + 1][1] - P[i][1]) * r };
        }
        d -= L[i];
      }
      return { x: P[0][0], y: P[0][1] };
    }
    return function (ctx, t) {
      const s = t % PER;
      ctx.globalAlpha = estompare(s, PER);
      const baza = ctx.globalAlpha;
      const inc = F.limita((s - 1) / 18); // cât de mult s-a încălzit apa

      // trepiedul și spirtiera
      masa(ctx, 10, 570, MASA_Y);
      ctx.strokeStyle = "#8a919c"; ctx.lineWidth = 5; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(CX - 130, PLACA + 4); ctx.lineTo(CX - 160, MASA_Y);
      ctx.moveTo(CX + 130, PLACA + 4); ctx.lineTo(CX + 160, MASA_Y);
      ctx.stroke();
      ctx.fillStyle = "#9aa1ab";
      ctx.fillRect(CX - 150, PLACA, 300, 7);
      spirtiera(ctx, CX, MASA_Y, 1.2, t, F.limita((s - 0.3) / 0.4) * F.limita((PER - 0.6 - s) / 0.4));
      sageataQ(ctx, CX + 190, MASA_Y - 20, PLACA + 20, 1, 26);

      // apa
      ctx.save();
      ctx.beginPath(); ctx.arc(CX, CY, R - 3, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = culoare(0.15 + inc * 0.5, 0.18);
      ctx.fillRect(CX - R, NIV, 2 * R, 2 * R);
      // colorantul: particule care pleacă de la cristal și urmează curenții
      const n = Math.floor(F.limita((s - 2) / 12) * 140);
      for (let i = 0; i < n; i++) {
        const nascut = 2 + (i / 140) * 12;
        const varsta = s - nascut;
        const u = varsta * 0.1 * (0.8 + rnd(i) * 0.4);
        const p = pe(u);
        const lat = i % 2 ? 1 : -1;
        const j = (rnd(i + 11) - 0.5) * 18 * Math.min(1, u * 3);
        const x = CX + lat * (p.x + j);
        const y = p.y + (rnd(i + 5) - 0.5) * 14 * Math.min(1, u * 3);
        ctx.fillStyle = "rgba(150,40,140," + (0.32 * F.limita(varsta * 2)) + ")";
        ctx.beginPath(); ctx.arc(x, y, 7 + Math.min(6, u * 10), 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      // cristalul
      ctx.fillStyle = "#4a1250";
      ctx.beginPath(); ctx.moveTo(CX - 9, 472); ctx.lineTo(CX, 460); ctx.lineTo(CX + 10, 472); ctx.lineTo(CX, 478); ctx.closePath(); ctx.fill();

      // săgețile curenților
      if (s > 5) {
        ctx.globalAlpha = baza * neted((s - 5) / 1);
        [[0.08, 0.16], [0.42, 0.5], [0.66, 0.74]].forEach(function (a) {
          [1, -1].forEach(function (lat) {
            const p = pe(a[0]), q = pe(a[1]);
            F.sageata(ctx, CX + lat * p.x, p.y, CX + lat * q.x, q.y, { culoare: a[0] < 0.3 ? ROSU : ALBASTRU, grosime: 3.5, cap: 13 });
          });
        });
        ctx.globalAlpha = baza;
      }

      // balonul de sticlă
      ctx.strokeStyle = "#8d96a3"; ctx.lineWidth = 3.5; ctx.lineJoin = "round";
      ctx.beginPath();
      const a = Math.asin(34 / R);
      ctx.moveTo(CX - 34, 60);
      ctx.lineTo(CX - 34, CY - R * Math.cos(a));
      ctx.arc(CX, CY, R, -Math.PI / 2 - a, -Math.PI / 2 + a, true);
      ctx.lineTo(CX + 34, 60);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(CX - 44, 56); ctx.lineTo(CX - 34, 64); ctx.moveTo(CX + 44, 56); ctx.lineTo(CX + 34, 64);
      ctx.stroke();
      // termometrul
      F.termometru(ctx, CX - 20, 26, 290, 0.2 + inc * 0.6, { latime: 14, gradatii: true });
      F.scrie(ctx, [["t", "i"], ["°"]], CX + 50, 54, { marime: 22, culoare: CERNEALA });
      F.sageata(ctx, CX + 40, 70, CX + 40, 30, { culoare: CERNEALA, grosime: 2.5, cap: 10 });

      // explicațiile
      if (s > 5) {
        ctx.globalAlpha = baza * neted((s - 5) / 1);
        text(ctx, "apa caldă urcă", 470, 200, { marime: 18, culoare: ROSU });
        text(ctx, "apa rece coboară", 470, 226, { marime: 18, culoare: ALBASTRU });
        ctx.globalAlpha = baza;
      }
      text(ctx, "KMnO₄", CX - 120, 530, { marime: 17, culoare: MOV });
      ctx.strokeStyle = "#8a919c"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(CX - 92, 520); ctx.lineTo(CX - 12, 472); ctx.stroke();
      text(ctx, "Fig. 4", 570, 600, { marime: 16, align: "right" });
      ctx.globalAlpha = 1;
    };
  });

  // =====================================================================
  //  9. Radiația: de la Soare la Pământ prin vid
  // =====================================================================
  Deck.animatie($("a-radiatie"), function () {
    const STELE = [];
    for (let i = 0; i < 70; i++) STELE.push([rnd(i) * 600 + 10, rnd(i + 100) * 400 + 10, rnd(i + 200)]);
    return function (ctx, t) {
      // spațiul
      F.rotunjit(ctx, 0, 0, 620, 420, 16);
      ctx.fillStyle = "#121722";
      ctx.fill();
      ctx.save();
      F.rotunjit(ctx, 0, 0, 620, 420, 16);
      ctx.clip();
      STELE.forEach(function (st, i) {
        ctx.fillStyle = "rgba(255,255,255," + (0.3 + 0.5 * Math.abs(Math.sin(t * (0.5 + st[2]) + i))) + ")";
        ctx.fillRect(st[0], st[1], 2, 2);
      });
      // Soarele
      const SX = 20, SY = 210;
      const g = ctx.createRadialGradient(SX, SY, 20, SX, SY, 240);
      g.addColorStop(0, "rgba(255,250,220,1)");
      g.addColorStop(0.45, "rgba(255,210,110,0.95)");
      g.addColorStop(0.6, "rgba(255,160,60,0.45)");
      g.addColorStop(1, "rgba(255,140,40,0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(SX, SY, 240, 0, Math.PI * 2); ctx.fill();
      // undele care pleacă spre Pământ
      const EX = 500, EY = 210;
      for (let i = 0; i < 5; i++) {
        const dy = (i - 2) * 34;
        for (let k = 0; k < 2; k++) {
          const u = (t * 0.3 + k / 2 + i * 0.13) % 1;
          const x = 140 + u * (EX - 200);
          ctx.globalAlpha = Math.sin(u * Math.PI);
          unda(ctx, x, SY + dy * (1 - u * 0.6), Math.atan2(-dy * 0.6, EX - 200), 70, t * 9, "rgba(255,190,90,0.95)", 3, 6);
        }
      }
      ctx.globalAlpha = 1;
      // Pământul
      const RE = 56;
      const ge = ctx.createRadialGradient(EX - 20, EY - 16, 6, EX, EY, RE);
      ge.addColorStop(0, "#7fb4ff");
      ge.addColorStop(1, "#1f5fb8");
      ctx.fillStyle = ge;
      ctx.beginPath(); ctx.arc(EX, EY, RE, 0, Math.PI * 2); ctx.fill();
      // continentele care se rotesc
      ctx.save();
      ctx.beginPath(); ctx.arc(EX, EY, RE, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = "#4f9a52";
      for (let i = 0; i < 4; i++) {
        const x = EX - RE + ((t * 12 + i * 40) % (2 * RE + 60)) - 30;
        ctx.beginPath(); ctx.ellipse(x, EY - 20 + i * 14 * (i % 2 ? 1 : -0.6), 16, 10 + i * 2, i, 0, Math.PI * 2); ctx.fill();
      }
      // partea de noapte
      ctx.fillStyle = "rgba(5,10,25,0.55)";
      ctx.beginPath(); ctx.arc(EX + 24, EY, RE, 0, Math.PI * 2); ctx.rect(EX + RE + 40, EY - RE - 10, -2 * RE - 80, 2 * RE + 20); ctx.fill("evenodd");
      ctx.restore();
      ctx.restore();

      text(ctx, "Soarele", 70, 400, { marime: 20, culoare: "#ffd27a" });
      text(ctx, "Pământul", EX, EY + RE + 32, { marime: 20, culoare: "#9cc4ff" });
      text(ctx, "vid", 330, 60, { marime: 26, culoare: "#d8dce4", greutate: 800 });
      text(ctx, "(aproape nu există substanță)", 330, 88, { marime: 16, culoare: "#a6adba" });
      text(ctx, "Fig. 5", 610, 450, { marime: 16, align: "right" });
      pastila(ctx, [["căldura vine prin "], ["radiație"]], 310, 500, { fond: MOV, marime: 22 });
    };
  });

  // =====================================================================
  //  10. Rezumat: oala cu apă pe foc — toate trei moduri deodată
  // =====================================================================
  Deck.animatie($("a-rezumat"), function () {
    const CX = 290, FUND = 380, MARG = 130, SUS = 210, NIV = 236;
    return function (ctx, t) {
      // lumina focului
      ctx.fillStyle = "#3b3f47";
      F.rotunjit(ctx, CX - 170, FUND + 70, 340, 20, 8); ctx.fill();
      foc(ctx, CX, FUND + 70, 200, 90, t, 1, 1.05);

      // apa în oală, cu curenții de convecție
      ctx.save();
      F.rotunjit(ctx, CX - MARG + 6, NIV, 2 * MARG - 12, FUND - NIV - 6, 10); ctx.clip();
      ctx.fillStyle = "rgba(42,116,214,0.18)";
      ctx.fillRect(CX - MARG, NIV, 2 * MARG, FUND - NIV);
      for (let i = 0; i < 30; i++) {
        const lat = i % 2 ? 1 : -1;
        const u = (t * 0.12 + i / 30) % 1;
        // bucla: urcă pe mijloc, coboară pe margini
        const ang = u * Math.PI * 2;
        const x = CX + lat * (60 - Math.cos(ang) * 48);
        const y = (NIV + FUND) / 2 - Math.sin(ang) * 54;
        ctx.fillStyle = culoare(0.5 - Math.cos(ang) * 0.45, 0.85);
        ctx.beginPath(); ctx.arc(x, y, 5.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      // oala
      ctx.strokeStyle = "#5d636d"; ctx.lineWidth = 7; ctx.lineJoin = "round";
      contur(ctx, CX - MARG, SUS, 2 * MARG, FUND, 14);
      ctx.stroke();
      // fundul încins
      ctx.strokeStyle = "rgba(217,69,43," + (0.6 + 0.3 * Math.sin(t * 4)) + ")";
      ctx.beginPath(); ctx.moveTo(CX - MARG + 14, FUND); ctx.lineTo(CX + MARG - 14, FUND); ctx.stroke();

      // lingura de metal din oală, înroșită de jos în sus
      ctx.save();
      ctx.translate(CX + 70, FUND - 30);
      ctx.rotate(0.38);
      for (let k = 0; k < 40; k++) {
        const u = k / 40;
        const T = F.limita(1 - u * 1.1 + 0.25 * Math.sin(t * 1.5));
        ctx.fillStyle = culoare(0.2 + T * 0.75);
        ctx.fillRect(-4, -u * 250 - 7, 8, 7);
      }
      ctx.restore();

      // mâna din stânga simte radiația focului
      mana(ctx, 100, 430, 0, 0.5);
      for (let k = 0; k < 2; k++) {
        const u = (t * 0.5 + k / 2) % 1;
        ctx.globalAlpha = 1 - u;
        unda(ctx, CX - 100 - u * 20, 432, Math.PI, 30, t * 8, "rgba(138,79,192,0.9)", 3, 4);
        ctx.globalAlpha = 1;
      }

      // etichetele
      F.sageata(ctx, 484, 80, CX + 168, 134, { culoare: ROSU, grosime: 2.5, cap: 10 });
      pastila(ctx, [["conducție"]], 548, 72, { fond: ROSU, marime: 20 });
      text(ctx, "lingura se încălzește", 556, 112, { marime: 16 });
      F.sageata(ctx, 470, 290, CX + 70, 300, { culoare: ALBASTRU, grosime: 2.5, cap: 10 });
      pastila(ctx, [["convecție"]], 540, 290, { fond: ALBASTRU, marime: 20 });
      text(ctx, "curenții de apă", 540, 330, { marime: 16 });
      pastila(ctx, [["radiație"]], 110, 520, { fond: MOV, marime: 20 });
      text(ctx, "mâna simte căldura", 110, 560, { marime: 16 });
    };
  });
})();
