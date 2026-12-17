/* Animațiile pentru tema 2.5 „Transformări reciproce ale lucrului și căldurii. Mașini termice” (clasa a 8-a). */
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

  // =====================================================================
  //  Piese noi pentru tema 2.5
  // =====================================================================
  const PI = Math.PI;
  const METAL = "#9aa3ad";
  const METAL_I = "#6f7883";
  const APA = "rgba(90, 160, 230, 0.45)";
  const LUCRU = "#2e9e5b";          // lucrul mecanic, verde
  const it = function (l, ind) { return ind ? [[l, "i"], [ind, "sub"]] : [[l, "i"]]; };
  const cat = function () { return Array.prototype.concat.apply([], arguments); };

  function linie(ctx, x1, y1, x2, y2, c, g, punctat) {
    ctx.save();
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
    ctx.strokeStyle = c || GRI; ctx.lineWidth = g || 2;
    if (punctat) ctx.setLineDash(punctat);
    ctx.stroke();
    ctx.restore();
  }

  function punct(ctx, x, y, c, r) {
    ctx.fillStyle = c || CERNEALA;
    ctx.beginPath(); ctx.arc(x, y, r || 5, 0, 2 * PI); ctx.fill();
  }

  // strălucirea unui loc încălzit (f = 0…1)
  function strai(ctx, x, y, R, f) {
    if (f < 0.02) return;
    const g = ctx.createRadialGradient(x, y, 2, x, y, R);
    g.addColorStop(0, "rgba(255, 90, 30, " + 0.75 * f + ")");
    g.addColorStop(0.5, "rgba(255, 150, 40, " + 0.35 * f + ")");
    g.addColorStop(1, "rgba(255, 150, 40, 0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, R, 0, 2 * PI); ctx.fill();
  }

  // valuri de căldură care urcă dintr-un loc încălzit
  function valuri(ctx, x, y, f, t, n) {
    if (f < 0.1) return;
    for (let i = 0; i < (n || 3); i++) {
      const u = (t * 0.7 + i / (n || 3)) % 1;
      ctx.globalAlpha = f * (1 - u) * 0.9;
      unda(ctx, x + (i - 1) * 16, y - 10 - u * 50, -PI / 2, 34, t * 6 + i, CALDURA, 3, 4);
    }
    ctx.globalAlpha = 1;
  }

  // vas calorimetric (vedere în secțiune): x = stânga, y = sus, w, h; nivel = înălțimea apei
  function calorimetru(ctx, x, y, w, h, nivel, culoareApa) {
    F.rotunjit(ctx, x - 16, y - 10, w + 32, h + 26, 18);
    ctx.fillStyle = "#e9edf2"; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = "#a9b1bb"; ctx.stroke();
    ctx.fillStyle = culoareApa || APA;
    ctx.fillRect(x, y + h - nivel, w, nivel);
    ctx.save();
    contur(ctx, x, y, w, y + h, 10);
    ctx.lineWidth = 3; ctx.strokeStyle = "#7d8792"; ctx.stroke();
    ctx.restore();
    // capacul
    ctx.fillStyle = "#c9ced6";
    F.rotunjit(ctx, x - 22, y - 24, w + 44, 16, 6); ctx.fill();
  }

  // ---------- motorul în patru timpi ----------
  const TIMPI = ["I. Admisia", "II. Compresiunea", "III. Aprinderea și expansiunea", "IV. Evacuarea"];
  const B = 80, CL = 28, RM = 72, LB = 180, HP = 56, CY = CL + 28 + RM + LB;

  function geomMotor(phi) {
    const th = phi * PI;
    const pin = CY - (RM * Math.cos(th) + Math.sqrt(LB * LB - RM * RM * Math.sin(th) * Math.sin(th)));
    return { th: th, pin: pin, top: pin - 28, cx: RM * Math.sin(th), cy: CY - RM * Math.cos(th) };
  }

  // phi = 0…4 (timpul curent + fracțiunea parcursă)
  function motor(ctx, cx, top, k, phi, t, etichete) {
    phi = ((phi % 4) + 4) % 4;
    const timp = Math.floor(phi), fr = phi - timp;
    const g = geomMotor(phi);
    ctx.save();
    ctx.translate(cx, top);
    ctx.scale(k, k);

    // culoarea gazului
    let gaz, port1 = "rgba(150, 200, 235, 0.55)", port2 = "rgba(150, 150, 150, 0.25)";
    if (timp === 0) gaz = "rgba(150, 200, 235, 0.55)";
    else if (timp === 1) gaz = "rgba(" + Math.round(150 + 80 * fr) + ", " + Math.round(200 - 40 * fr) + ", " + Math.round(235 - 120 * fr) + ", 0.6)";
    else if (timp === 2) gaz = fr < 0.12 ? "rgba(255, 230, 120, 0.95)" : "rgba(240, " + Math.round(110 + 60 * fr) + ", 50, " + (0.8 - 0.3 * fr) + ")";
    else gaz = "rgba(140, 140, 140, " + (0.55 - 0.3 * fr) + ")";
    if (timp === 3) port2 = "rgba(140, 140, 140, 0.55)";

    // chiulasa (blocul de sus) și canalele de admisie și evacuare
    ctx.fillStyle = METAL;
    ctx.fillRect(-B - 16, -76, 2 * B + 32, 76);
    ctx.fillStyle = METAL_I;
    ctx.fillRect(-160, -54, 70, 38); ctx.fillRect(90, -54, 70, 38);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-72, -46, 40, 46); ctx.fillRect(-160, -46, 128, 22);
    ctx.fillRect(32, -46, 40, 46); ctx.fillRect(32, -46, 128, 22);
    ctx.fillStyle = port1;
    ctx.fillRect(-72, -46, 40, 46); ctx.fillRect(-160, -46, 128, 22);
    ctx.fillStyle = port2;
    ctx.fillRect(32, -46, 40, 46); ctx.fillRect(32, -46, 128, 22);
    // pereții cilindrului
    const fund = CL + 2 * RM + HP + 12;
    ctx.fillStyle = METAL;
    ctx.fillRect(-B - 16, 0, 16, fund);
    ctx.fillRect(B, 0, 16, fund);
    // gazul din cilindru
    ctx.fillStyle = gaz;
    ctx.fillRect(-B, 0, 2 * B, g.top);
    if (timp === 2 && fr < 0.3) strai(ctx, 0, g.top * 0.4, 120, 1 - fr / 0.3);
    // moleculele
    const viteza = [3, 4 + 6 * fr, 12 - 6 * fr, 4][timp];
    for (let i = 0; i < 22; i++) {
      const x = -B + 9 + rnd(i) * (2 * B - 18) + Math.sin(t * viteza + i * 2.1) * 4;
      const y = 7 + rnd(i + 40) * Math.max(4, g.top - 14) + Math.cos(t * viteza * 1.3 + i) * 3;
      ctx.fillStyle = timp === 3 ? "rgba(90, 90, 90, 0.7)" : timp >= 2 ? "rgba(200, 60, 20, 0.75)" : "rgba(40, 110, 190, 0.7)";
      ctx.beginPath(); ctx.arc(x, y, 4, 0, 2 * PI); ctx.fill();
    }
    // curgerea prin canale
    if (timp === 0 || timp === 3) {
      const sgn = timp === 0 ? 1 : -1, xc = timp === 0 ? -52 : 52;
      for (let j = 0; j < 4; j++) {
        const u = (t * 0.9 + j / 4) % 1;
        const x = timp === 0 ? -150 + u * 98 : 52 + u * 98;
        ctx.fillStyle = timp === 0 ? "rgba(40, 110, 190, 0.8)" : "rgba(90, 90, 90, 0.8)";
        ctx.beginPath(); ctx.arc(x, -35, 4, 0, 2 * PI); ctx.fill();
        ctx.beginPath(); ctx.arc(xc, -40 + ((timp === 0 ? u : 1 - u) * 46), 4, 0, 2 * PI); ctx.fill();
      }
      if (timp === 3) {
        for (let j = 0; j < 3; j++) {
          const u = (t * 0.6 + j / 3) % 1;
          ctx.fillStyle = "rgba(150, 150, 150, " + 0.5 * (1 - u) + ")";
          ctx.beginPath(); ctx.arc(160 + u * 40, -36 - u * 30, 8 + u * 14, 0, 2 * PI); ctx.fill();
        }
      }
      void sgn;
    }
    // supapele
    const ridA = timp === 0 ? 16 * Math.sin(fr * PI) : 0;
    const ridB = timp === 3 ? 16 * Math.sin(fr * PI) : 0;
    [[-52, ridA], [52, ridB]].forEach(function (v) {
      ctx.fillStyle = "#5d6670";
      ctx.fillRect(v[0] - 4, -96 + v[1], 8, 92);
      F.rotunjit(ctx, v[0] - 22, -7 + v[1], 44, 8, 3);
      ctx.fill();
    });
    // bujia
    ctx.fillStyle = "#f3f1ea";
    F.rotunjit(ctx, -10, -112, 20, 44, 5); ctx.fill();
    ctx.fillStyle = "#c2a35a";
    ctx.fillRect(-7, -70, 14, 66);
    ctx.fillStyle = "#5d6670";
    ctx.fillRect(-2, -6, 4, 7);
    if (timp === 2 && fr < 0.1) {
      ctx.save();
      ctx.translate(0, 6);
      ctx.fillStyle = "#fff36a";
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const r = i % 2 ? 6 : 18 + 6 * Math.sin(t * 40);
        ctx.lineTo(r * Math.cos((i * PI) / 8), r * Math.sin((i * PI) / 8));
      }
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    // carterul și manivela
    ctx.save();
    ctx.beginPath(); ctx.arc(0, CY, RM + 26, 0, 2 * PI);
    ctx.fillStyle = "#eef1f4"; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = "#b4bcc6"; ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.translate(0, CY);
    ctx.rotate(g.th);
    ctx.fillStyle = "#c6ccd4";
    ctx.beginPath(); ctx.arc(0, 0, 30, 0, 2 * PI); ctx.fill();
    ctx.fillRect(-14, -RM, 28, RM);
    ctx.beginPath(); ctx.arc(0, -RM, 16, 0, 2 * PI); ctx.fill();
    ctx.restore();
    // biela
    ctx.save();
    ctx.lineCap = "round";
    ctx.strokeStyle = "#7d8590"; ctx.lineWidth = 16;
    ctx.beginPath(); ctx.moveTo(g.cx, g.cy); ctx.lineTo(0, g.pin); ctx.stroke();
    ctx.restore();
    punct(ctx, g.cx, g.cy, "#4b525b", 7);
    punct(ctx, 0, CY, "#4b525b", 9);
    // pistonul
    const gp = ctx.createLinearGradient(-B, 0, B, 0);
    gp.addColorStop(0, "#8d96a1"); gp.addColorStop(0.5, "#d4d9df"); gp.addColorStop(1, "#8d96a1");
    ctx.fillStyle = gp;
    ctx.fillRect(-B + 2, g.top, 2 * B - 4, HP);
    ctx.strokeStyle = "#6f7883"; ctx.lineWidth = 2;
    [10, 18].forEach(function (d) { ctx.beginPath(); ctx.moveTo(-B + 2, g.top + d); ctx.lineTo(B - 2, g.top + d); ctx.stroke(); });
    punct(ctx, 0, g.pin, "#4b525b", 7);
    // sensul mișcării pistonului
    const jos = timp === 0 || timp === 2;
    F.sageata(ctx, B + 46, jos ? 70 : 190, B + 46, jos ? 190 : 70, { culoare: timp === 2 ? LUCRU : GRI, grosime: 5, cap: 16 });
    if (timp === 2) F.scrie(ctx, it("L"), B + 66, 138, { marime: 30, culoare: LUCRU });

    if (etichete) {
      const et = function (s, x, y, al) { F.scrie(ctx, [[s]], x, y, { marime: 17, greutate: 700, align: al || "left", culoare: GRI }); };
      et("A", -60, -126, "center"); et("B", 52, -126, "center");
      et("supapa de", -150, -94, "center"); et("admisie", -150, -76, "center");
      et("supapa de", 150, -94, "center"); et("evacuare", 150, -76, "center");
      et("bujia", 18, -100);
      et("pistonul", -B - 24, g.top + 34, "right");
      et("biela", RM + 34, CY - 72, "left");
      et("manivela", -RM - 34, CY + 6, "right");
    }
    ctx.restore();
    return timp;
  }

  // =====================================================================
  //  1. Titlu: motorul în patru timpi
  // =====================================================================
  Deck.animatie($("a-titlu"), function (a) {
    return function (ctx, t) {
      const phi = t * 0.5;
      const timp = motor(ctx, 270, 170, 0.92, phi, t, false);
      text(ctx, TIMPI[timp], 270, 40, { marime: 22, culoare: CERNEALA, greutate: 800 });
    };
  });

  // =====================================================================
  //  2. Două calorimetre: transfer de căldură / lucru mecanic
  // =====================================================================
  Deck.animatie($("a-calorimetre"), function (a) {
    const PER = 11;
    return function (ctx, t) {
      const s = t % PER;
      ctx.globalAlpha = estompare(s, PER);
      const baza = ctx.globalAlpha;
      const inc = neted((s - 2) / 6);          // încălzirea apei: 20 → 24 °C
      const temp = 20 + 4 * inc;
      const yv = 190, hv = 270, wv = 190;
      [[50, 0], [380, 1]].forEach(function (v) {
        const x = v[0];
        calorimetru(ctx, x, yv, wv, hv, 200, "rgba(" + Math.round(90 + 120 * inc) + ", " + Math.round(160 - 40 * inc) + ", " + Math.round(230 - 120 * inc) + ", 0.45)");
        F.termometru(ctx, x + wv - 30, yv - 70, 300, (temp - 0) / 40, { latime: 14 });
        text(ctx, F.numar(temp, 1) + " °C", x + wv - 30, yv - 82, { marime: 18, culoare: ROSU, greutate: 800 });
        if (v[1] === 0) {
          // corpul cald coboară în apă
          const yc = yv - 60 + 260 * neted((s - 0.4) / 1.4);
          const fc = 1 - 0.6 * inc;
          ctx.fillStyle = culoare(0.55 + 0.4 * fc);
          F.rotunjit(ctx, x + 40, Math.min(yc, yv + 200), 60, 46, 8); ctx.fill();
          linie(ctx, x + 70, yv - 90, x + 70, Math.min(yc, yv + 200), "#8f97a3", 2);
          if (s > 2 && s < 8) {
            [-1, 1].forEach(function (d) {
              ctx.globalAlpha = baza * 0.8;
              F.sageata(ctx, x + 70 + d * 34, yv + 222, x + 70 + d * 74, yv + 222, { culoare: CALDURA, grosime: 4, cap: 12 });
              ctx.globalAlpha = baza;
            });
            F.scrie(ctx, it("Q"), x + 70, yv + 190, { marime: 24, align: "center", culoare: CALDURA });
          }
          text(ctx, "corpul la 30 °C", x + 70, yv - 100, { marime: 16 });
        } else {
          // paletele rotite de o manivelă
          const w = s > 1.4 && s < 8.4 ? 1 : 0;
          const ang = t * 6 * w;
          linie(ctx, x + 70, yv - 70, x + 70, yv + 210, "#6f7883", 6);
          for (let i = 0; i < 3; i++) {
            const c = Math.cos(ang + (i * PI) / 3);
            ctx.fillStyle = "#8d96a1";
            ctx.fillRect(x + 70, yv + 120 + i * 30, c * 50, 12);
          }
          // manivela
          const mx = x + 70, my = yv - 70;
          linie(ctx, mx, my, mx + 40 * Math.cos(ang), my + 14 * Math.sin(ang), "#4b525b", 6);
          punct(ctx, mx + 40 * Math.cos(ang), my + 14 * Math.sin(ang), "#c95a1c", 8);
          text(ctx, "paletele rotite", x + 70, yv - 100, { marime: 16 });
          if (w) F.scrie(ctx, it("L"), x + 130, yv + 150, { marime: 28, align: "center", culoare: LUCRU });
        }
      });
      text(ctx, "Fig. 2 — transfer de căldură", 50 + wv / 2, 520, { marime: 18, culoare: CALDURA, greutate: 800 });
      text(ctx, "Fig. 3 — lucru mecanic", 380 + wv / 2, 520, { marime: 18, culoare: LUCRU, greutate: 800 });
      text(ctx, "apa din ambele vase se încălzește: energia ei internă crește", a.w / 2, 572, { marime: 18, culoare: CERNEALA, greutate: 700 });
      ctx.globalAlpha = 1;
    };
  });

  // =====================================================================
  //  3. Motorul electric rotește paletele: L = P·τ = c·m·Δt
  // =====================================================================
  (function () {
    const c = $("a-palete");
    if (!c) return;
    const C = 4200, M = 0.2, VITEZA = 5;          // 1 s pe ecran = 5 s în experiment
    const st = { merge: false, tau: 0, L: 0, P: 100, ang: 0 };
    const bStart = $("palete-start"), bReset = $("palete-reset"), inP = $("palete-p"), outP = $("palete-p-val");
    function arata() {
      bStart.textContent = st.merge ? "⏸ Oprește motorul" : "▶ Pornește motorul";
      outP.textContent = st.P + " W";
    }
    bStart.addEventListener("click", function () { st.merge = !st.merge; if (st.tau >= 120) { st.tau = 0; st.L = 0; } arata(); bStart.blur(); });
    bReset.addEventListener("click", function () { st.merge = false; st.tau = 0; st.L = 0; arata(); bReset.blur(); });
    inP.addEventListener("input", function () { st.P = +inP.value; arata(); });

    Deck.animatie(c, function (a) { return {
      reset: function () { st.merge = false; st.tau = 0; st.L = 0; arata(); },
      draw: function (ctx, t, dt) {
        if (st.merge) {
          const d = dt * VITEZA;
          st.tau += d; st.L += st.P * d;
          st.ang += dt * st.P * 0.08;
          if (st.tau >= 120) { st.tau = 120; st.merge = false; arata(); }
        }
        const dT = st.L / (C * M), temp = 20 + dT;
        const x = 60, y = 200, w = 240, h = 260;
        const f = F.limita(dT / 25);
        calorimetru(ctx, x, y, w, h, 210, "rgba(" + Math.round(90 + 140 * f) + ", " + Math.round(160 - 60 * f) + ", " + Math.round(230 - 150 * f) + ", 0.45)");
        // motorul și axul cu palete
        const mx = x + 90;
        F.rotunjit(ctx, mx - 60, 62, 120, 86, 14);
        ctx.fillStyle = "#3d6fc4"; ctx.fill();
        text(ctx, "motor", mx, 98, { marime: 18, culoare: "#fff", greutate: 800 });
        text(ctx, st.P + " W", mx, 126, { marime: 20, culoare: "#ffe08a", greutate: 800 });
        linie(ctx, mx, 148, mx, y + 230, "#6f7883", 7);
        for (let i = 0; i < 3; i++) {
          const cc = Math.cos(st.ang + i * 1.1);
          ctx.fillStyle = "#8d96a1";
          ctx.fillRect(mx, y + 110 + i * 38, cc * 80, 14);
        }
        if (st.merge) {
          for (let i = 0; i < 6; i++) {
            const u = (t * 1.3 + i / 6) % 1;
            ctx.fillStyle = "rgba(255,255,255," + 0.6 * (1 - u) + ")";
            ctx.beginPath(); ctx.arc(mx + Math.sin(i * 2.3 + t * 3) * 70, y + 240 - u * 150, 3 + 2 * u, 0, 2 * PI); ctx.fill();
          }
        }
        F.termometru(ctx, x + w - 34, y - 80, 320, temp / 50, { latime: 14 });
        text(ctx, F.numar(temp, 1) + " °C", x + w - 34, y - 92, { marime: 19, culoare: ROSU, greutate: 800 });

        // datele
        const tx = 360;
        const rand = function (parti, y0, col, g) { F.scrie(ctx, parti, tx, y0, { marime: 20, greutate: g || 600, culoare: col || CERNEALA }); };
        rand([["apă: "]].concat(it("m"), [[" = 0,2 kg"]]), 210);
        rand(cat(it("c"), [[" = 4200 J/(kg·°C)"]]), 244);
        rand(cat(it("τ"), [[" = " + Math.round(st.tau) + " s"]]), 300, GRI, 700);
        rand(cat(it("L"), [[" = "]], it("P"), [[" · "]], it("τ"), [[" = " + Math.round(st.L) + " J"]]), 342, LUCRU, 800);
        rand(cat([["Δ"]], it("t"), [[" = "]], it("L"), [[" / ("]], it("c"), [[" · "]], it("m"), [[")"]]), 384, CERNEALA, 600);
        rand(cat([["Δ"]], it("t"), [[" = " + F.numar(dT, 1) + " °C"]]), 418, ROSU, 800);
        text(ctx, "(timpul experimentului curge de 5 ori mai repede)", a.w / 2, 524, { marime: 15, greutate: 600 });
        text(ctx, "lucrul motorului → energia internă a apei", a.w / 2, 30, { marime: 20, culoare: CERNEALA, greutate: 800 });
      },
    }; });
    arata();
  })();

  // =====================================================================
  //  4. Exemple: lucrul mecanic încălzește corpurile
  // =====================================================================
  (function () {
    const c = $("a-exemple");
    if (!c) return;
    const st = { i: 0, tc: 0 };
    c.addEventListener("click", function () { st.i = (st.i + 1) % 5; st.tc = 0; });
    const PIELE_D = "#e7b58c";

    function palma(ctx, x, y, w, h, rot) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
      ctx.fillStyle = PIELE;
      F.rotunjit(ctx, -w / 2, -h / 2, w, h, 26); ctx.fill();
      ctx.strokeStyle = PIELE_C; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
    }

    const EX = [
      { titlu: "Frecăm palmele", nota: "frecarea: lucrul mecanic → energia internă a palmelor",
        desen: function (ctx, t, f) {
          const d = Math.sin(t * 9) * 26;
          palma(ctx, 320 - d, 250, 120, 210, -0.05);
          strai(ctx, 320, 290, 110, f);
          palma(ctx, 320 + d, 300, 120, 210, 0.05);
          valuri(ctx, 320, 180, f, t);
          F.sageata(ctx, 160, 430, 230, 430, { culoare: LUCRU, grosime: 4, cap: 12 });
          F.sageata(ctx, 480, 430, 410, 430, { culoare: LUCRU, grosime: 4, cap: 12 });
        } },
      { titlu: "Tăiem o bară de metal cu fierăstrăul", nota: "pânza și bara se încălzesc la locul tăieturii",
        desen: function (ctx, t, f) {
          ctx.fillStyle = "#8d96a1"; ctx.fillRect(80, 330, 480, 60);
          const d = Math.sin(t * 6) * 60;
          ctx.fillStyle = "#c9ced6"; ctx.fillRect(170 + d, 270, 300, 50);
          ctx.fillStyle = "#6f7883";
          for (let k = 0; k < 30; k++) { ctx.beginPath(); ctx.moveTo(170 + d + k * 10, 320); ctx.lineTo(175 + d + k * 10, 332); ctx.lineTo(180 + d + k * 10, 320); ctx.fill(); }
          ctx.fillStyle = "#a0522d"; F.rotunjit(ctx, 470 + d, 250, 70, 90, 16); ctx.fill();
          strai(ctx, 320, 330, 90, f);
          valuri(ctx, 320, 260, f, t);
        } },
      { titlu: "Automobilul frânează brusc", nota: "anvelopele și frânele se încălzesc foarte mult",
        desen: function (ctx, t, f, s) {
          const v0 = 260, dec = 140, ts = v0 / dec;
          const tt = Math.min(s, ts);
          const x = 40 + v0 * tt - 0.5 * dec * tt * tt;
          ctx.fillStyle = "#3f444c"; ctx.fillRect(0, 392, 640, 60);
          if (s > 0.2) { ctx.fillStyle = "rgba(20,20,20,0.6)"; ctx.fillRect(130, 388, Math.max(0, x + 60 - 130), 6); ctx.fillRect(Math.min(270, x + 200), 388, Math.max(0, x + 200 - 270), 6); }
          ctx.fillStyle = "#d9452b";
          F.rotunjit(ctx, x, 300, 260, 70, 18); ctx.fill();
          F.rotunjit(ctx, x + 50, 250, 150, 60, 20); ctx.fill();
          ctx.fillStyle = "#cfe6ff"; F.rotunjit(ctx, x + 66, 262, 56, 38, 8); ctx.fill(); F.rotunjit(ctx, x + 130, 262, 56, 38, 8); ctx.fill();
          [x + 60, x + 200].forEach(function (wx) {
            strai(ctx, wx, 375, 60, f);
            punct(ctx, wx, 372, "#22262c", 28);
            punct(ctx, wx, 372, "#9aa3ad", 11);
          });
          valuri(ctx, x + 130, 360, f, t);
        } },
      { titlu: "Îndoim repede o sârmă", nota: "locul îndoirii se încălzește",
        desen: function (ctx, t, f) {
          const a = Math.sin(t * 7) * 0.6;
          ctx.strokeStyle = "#b87333"; ctx.lineWidth = 9; ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(110, 300); ctx.lineTo(320, 300);
          ctx.lineTo(320 + 210 * Math.cos(a), 300 + 210 * Math.sin(a)); ctx.stroke();
          strai(ctx, 320, 300, 70, f);
          valuri(ctx, 320, 260, f, t);
          ctx.fillStyle = "#6f7883"; F.rotunjit(ctx, 80, 270, 60, 60, 10); ctx.fill();
        } },
      { titlu: "Cuțitul: ascuțit sau ținut deasupra flăcării", nota: "același rezultat, două moduri: lucru mecanic / transfer de căldură",
        desen: function (ctx, t, f) {
          // stânga: pe piatra de ascuțit
          ctx.fillStyle = "#8a8f7a"; F.rotunjit(ctx, 50, 340, 230, 40, 8); ctx.fill();
          const d = Math.sin(t * 6) * 40;
          ctx.save(); ctx.translate(165 + d, 330); ctx.rotate(-0.15);
          ctx.fillStyle = "#d4d9df"; ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(60, -6); ctx.lineTo(70, 0); ctx.lineTo(-70, 8); ctx.fill();
          ctx.fillStyle = "#6b3f1e"; F.rotunjit(ctx, -130, -6, 64, 18, 6); ctx.fill();
          ctx.restore();
          strai(ctx, 190 + d, 336, 60, f);
          text(ctx, "lucru mecanic", 165, 430, { marime: 18, culoare: LUCRU, greutate: 800 });
          // dreapta: deasupra flăcării
          spirtiera(ctx, 470, 430, 1.2, t, 1);
          ctx.save(); ctx.translate(470, 300);
          ctx.fillStyle = "#d4d9df"; ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(60, -6); ctx.lineTo(70, 0); ctx.lineTo(-70, 8); ctx.fill();
          ctx.fillStyle = "#6b3f1e"; F.rotunjit(ctx, -130, -6, 64, 18, 6); ctx.fill();
          ctx.restore();
          strai(ctx, 470, 304, 60, f);
          text(ctx, "transfer de căldură", 470, 470, { marime: 18, culoare: CALDURA, greutate: 800 });
          linie(ctx, 320, 150, 320, 470, "rgba(95,101,115,0.35)", 2, [6, 6]);
        } },
    ];

    Deck.animatie(c, function (a) { return {
      reset: function () { st.i = 0; st.tc = 0; },
      draw: function (ctx, t, dt) {
        st.tc += dt;
        const e = EX[st.i];
        const f = F.limita(st.tc / 4);
        ctx.globalAlpha = F.limita(st.tc / 0.35);
        e.desen(ctx, t, f, st.tc);
        text(ctx, (st.i + 1) + " / 5 · " + e.titlu, a.w / 2, 40, { marime: 22, culoare: CERNEALA, greutate: 800 });
        pastila(ctx, [[e.nota]], a.w / 2, 520, { marime: 18, fond: st.i === 4 ? "#5f6573" : LUCRU });
        ctx.globalAlpha = 1;
      },
    }; });
  })();

  // =====================================================================
  //  5. Tubul cu eter: frecarea încălzește eterul, vaporii aruncă dopul
  // =====================================================================
  Deck.animatie($("a-tub"), function (a) {
    const PER = 12, TX = 300, TSUS = 170, TJOS = 470, TW = 60;
    return function (ctx, t) {
      const s = t % PER;
      ctx.globalAlpha = estompare(s, PER);
      const baza = ctx.globalAlpha;
      const frec = s > 0.6 && s < 6.6;
      const f = F.limita((s - 0.6) / 5);                  // încălzirea
      const zbor = Math.max(0, s - 6.6);                  // dopul zboară
      // stativul
      ctx.fillStyle = "#6f7883";
      ctx.fillRect(110, 140, 14, 400);
      F.rotunjit(ctx, 70, 530, 260, 18, 6); ctx.fill();
      ctx.fillRect(124, 400, TX - TW / 2 - 124, 12);
      // tubul (secțiune), alamă
      ctx.fillStyle = "rgba(205, 160, 70, 0.35)";
      ctx.fillRect(TX - TW / 2, TSUS, TW, TJOS - TSUS);
      strai(ctx, TX, 330, 110, f);
      // eterul și vaporii
      const nivel = 70 * (1 - 0.5 * neted((s - 4) / 2.6));
      ctx.fillStyle = "rgba(120, 200, 220, 0.75)";
      ctx.fillRect(TX - TW / 2 + 5, TJOS - nivel, TW - 10, nivel - 5);
      if (f > 0.55) {
        for (let i = 0; i < 10; i++) {
          const u = (t * 1.4 + rnd(i)) % 1;
          ctx.fillStyle = "rgba(255,255,255,0.8)";
          ctx.beginPath(); ctx.arc(TX - 20 + rnd(i + 5) * 40, TJOS - 10 - u * (nivel - 10), 3, 0, 2 * PI); ctx.fill();
        }
      }
      const nv = Math.round(30 * neted((s - 3) / 3.5));
      for (let i = 0; i < nv; i++) {
        const x = TX - 22 + rnd(i + 70) * 44 + Math.sin(t * 10 + i) * 4;
        const y = TSUS + 12 + rnd(i + 90) * (TJOS - nivel - TSUS - 20) + Math.cos(t * 9 + i) * 4;
        ctx.fillStyle = "rgba(60, 140, 170, 0.75)";
        ctx.beginPath(); ctx.arc(x, y, 4, 0, 2 * PI); ctx.fill();
      }
      ctx.lineWidth = 4; ctx.strokeStyle = "#b8862b";
      ctx.beginPath(); ctx.moveTo(TX - TW / 2, TSUS); ctx.lineTo(TX - TW / 2, TJOS); ctx.lineTo(TX + TW / 2, TJOS); ctx.lineTo(TX + TW / 2, TSUS); ctx.stroke();
      // sfoara înfășurată și trasă
      const d = frec ? Math.sin(t * 10) * 50 : 0;
      ctx.strokeStyle = "#c9a26b"; ctx.lineWidth = 6;
      for (let k = 0; k < 3; k++) {
        ctx.beginPath(); ctx.ellipse(TX, 300 + k * 14, TW / 2 + 4, 6, 0, 0, 2 * PI); ctx.stroke();
      }
      linie(ctx, TX - TW / 2 - 4, 300, 160 + d, 280, "#c9a26b", 6);
      linie(ctx, TX + TW / 2 + 4, 328, 470 + d, 350, "#c9a26b", 6);
      if (frec) {
        const sens = Math.cos(t * 10) > 0 ? 1 : -1;      // sensul în care e trasă sfoara acum
        F.sageata(ctx, 300 - sens * 40, 236, 300 + sens * 40, 236, { culoare: LUCRU, grosime: 4, cap: 12 });
        F.scrie(ctx, [["trageți sfoara"]], 300, 218, { marime: 15, greutate: 700, align: "center", culoare: LUCRU });
      }
      // dopul
      const yd = TSUS - 30 - (zbor > 0 ? 420 * zbor - 260 * zbor * zbor * 0 : 0);
      const xd = TX + 120 * zbor;
      ctx.save(); ctx.translate(xd, yd); ctx.rotate(zbor * 6);
      ctx.fillStyle = "#8a5a2b";
      ctx.beginPath(); ctx.moveTo(-26, -14); ctx.lineTo(26, -14); ctx.lineTo(20, 30); ctx.lineTo(-20, 30); ctx.closePath(); ctx.fill();
      ctx.restore();
      if (zbor > 0) {
        for (let i = 0; i < 6; i++) {
          const u = F.limita(zbor / 1.5);
          ctx.fillStyle = "rgba(230, 240, 245, " + 0.8 * (1 - u) + ")";
          ctx.beginPath(); ctx.arc(TX + (i - 2.5) * 16 * (1 + u), TSUS - 20 - u * 80 - rnd(i) * 30, 14 + 20 * u, 0, 2 * PI); ctx.fill();
        }
      }
      // mesajul etapei
      let m, col;
      if (s < 3.5) { m = "1. frecarea: lucrul mecanic → energia internă"; col = LUCRU; }
      else if (s < 6.6) { m = "2. eterul fierbe, presiunea vaporilor crește"; col = CALDURA; }
      else { m = "3. vaporii aruncă dopul: energia internă → lucru mecanic"; col = "#3d6fc4"; }
      pastila(ctx, [[m]], a.w / 2, 572, { marime: 17, fond: col });
      text(ctx, "Fig. 4", 30, 40, { marime: 17, align: "left", greutate: 600 });
      ctx.globalAlpha = baza;
      ctx.globalAlpha = 1;
    };
  });

  // =====================================================================
  //  6. Gazul împinge pistonul și se răcește (fig. 5)
  // =====================================================================
  (function () {
    const c = $("a-piston");
    if (!c) return;
    const X0 = 150, W = 220, JOS = 470, SUS0 = 300, SUS1 = 130, HP = 40;
    const gaz = new F.Particule({ x: X0, y: SUS0, w: W, h: JOS - SUS0, n: 26, r: 8, viteza: 170 });
    const st = { elib: false, te: 0, auto: true, ta: 0 };
    const bE = $("piston-elibereaza"), bR = $("piston-reset");
    function reset() { st.elib = false; st.te = 0; }
    bE.addEventListener("click", function () { st.auto = false; st.elib = true; bE.blur(); });
    bR.addEventListener("click", function () { st.auto = false; reset(); bR.blur(); });

    Deck.animatie(c, function (a) { return {
      reset: function () { st.auto = true; st.ta = 0; reset(); },
      draw: function (ctx, t, dt) {
        if (st.auto) {
          st.ta += dt;
          const s = st.ta % 9;
          if (s < dt) reset();
          if (s > 2) st.elib = true;
        }
        if (st.elib) st.te += dt;
        const u = neted(st.te / 3);
        const ySus = SUS0 + (SUS1 - SUS0) * u;                // fața de jos a pistonului
        const V = (JOS - ySus) / (JOS - SUS0);
        const viteza = Math.pow(V, -1 / 3);                    // răcirea la dilatare
        gaz.y0 = ySus; gaz.h = JOS - ySus;
        gaz.pas(dt, viteza);
        const T = viteza * viteza;                              // temperatura relativă
        // cilindrul
        ctx.fillStyle = "rgba(220, 70, 44, " + 0.12 * T + ")";
        ctx.fillRect(X0, ySus, W, JOS - ySus);
        gaz.deseneaza(ctx, culoare(0.25 + 0.65 * (T - 0.4) / 0.6));
        ctx.fillStyle = METAL;
        ctx.fillRect(X0 - 16, 90, 16, JOS - 90 + 16);
        ctx.fillRect(X0 + W, 90, 16, JOS - 90 + 16);
        ctx.fillRect(X0 - 16, JOS, W + 32, 16);
        // opritoarele
        if (!st.elib) {
          ctx.fillStyle = "#d9452b";
          ctx.fillRect(X0 - 30, SUS0 - HP - 14, 40, 12);
          ctx.fillRect(X0 + W - 10, SUS0 - HP - 14, 40, 12);
        }
        // pistonul cu greutatea
        const gp = ctx.createLinearGradient(X0, 0, X0 + W, 0);
        gp.addColorStop(0, "#8d96a1"); gp.addColorStop(0.5, "#d4d9df"); gp.addColorStop(1, "#8d96a1");
        ctx.fillStyle = gp;
        ctx.fillRect(X0 + 2, ySus - HP, W - 4, HP);
        ctx.fillStyle = "#4b525b";
        F.rotunjit(ctx, X0 + 60, ySus - HP - 60, 100, 60, 8); ctx.fill();
        text(ctx, "greutate", X0 + 110, ySus - HP - 24, { marime: 16, culoare: "#fff" });
        // forța gazului și deplasarea
        F.sageata(ctx, X0 + W / 2, ySus + 60, X0 + W / 2, ySus + 4, { culoare: "#3d6fc4", grosime: 5, cap: 15 });
        F.scrie(ctx, [["F", "v"]], X0 + W / 2 + 14, ySus + 44, { marime: 26, culoare: "#3d6fc4" });
        if (u > 0.02) {
          F.sageata(ctx, X0 + W + 50, SUS0 - HP / 2, X0 + W + 50, ySus - HP / 2, { culoare: LUCRU, grosime: 4, cap: 13 });
          F.scrie(ctx, it("d"), X0 + W + 64, (SUS0 + ySus) / 2 - HP / 2 + 8, { marime: 26, culoare: LUCRU });
        }
        // termometrul gazului
        F.termometru(ctx, 500, 160, 300, 0.25 + 0.6 * T, { latime: 14 });
        text(ctx, "temperatura gazului", 500, 500, { marime: 15 });
        text(ctx, "Fig. 5", 30, 40, { marime: 17, align: "left", greutate: 600 });
        const mes = !st.elib ? "pistonul este ținut de opritoare; gazul este cald"
          : u < 1 ? "gazul se dilată, împinge pistonul: efectuează lucru mecanic"
            : "gazul a efectuat lucru mecanic și s-a răcit: energia lui internă a scăzut";
        pastila(ctx, [[mes]], a.w / 2, 536, { marime: 16, fond: !st.elib ? GRI : u < 1 ? LUCRU : "#3d6fc4" });
      },
    }; });
  })();

  // =====================================================================
  //  7. Mașina cu aburi
  // =====================================================================
  Deck.animatie($("a-abur"), function (a) {
    return function (ctx, t) {
      const th = t * 2.2;
      // cazanul pe foc
      const cx = 150, cy = 300;
      foc(ctx, cx, 450, 130, 90, t, 1);
      ctx.fillStyle = "#4b525b"; ctx.fillRect(cx - 100, 450, 200, 14);
      F.rotunjit(ctx, cx - 100, cy - 70, 200, 150, 40);
      ctx.fillStyle = "#b3532c"; ctx.fill();
      ctx.fillStyle = "rgba(90, 160, 230, 0.55)";
      ctx.fillRect(cx - 86, cy + 10, 172, 56);
      for (let i = 0; i < 8; i++) {
        const u = (t * 1.2 + rnd(i)) % 1;
        ctx.fillStyle = "rgba(255,255,255,0.8)";
        ctx.beginPath(); ctx.arc(cx - 70 + rnd(i + 3) * 140, cy + 60 - u * 50, 3, 0, 2 * PI); ctx.fill();
      }
      text(ctx, "cazanul", cx, cy - 84, { marime: 17 });
      // țeava de abur
      ctx.strokeStyle = "#8d96a1"; ctx.lineWidth = 14;
      ctx.beginPath(); ctx.moveTo(cx + 60, cy - 70); ctx.lineTo(cx + 60, cy - 120); ctx.lineTo(330, cy - 120); ctx.lineTo(330, 230); ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const u = (t * 0.8 + i / 6) % 1;
        const L = 50 + 120 + 50;
        const p = u * L;
        let x, y;
        if (p < 50) { x = cx + 60; y = cy - 70 - p; } else if (p < 170) { x = cx + 60 + (p - 50) * (330 - cx - 60) / 120; y = cy - 120; } else { x = 330; y = cy - 120 + (p - 170) * (230 - cy + 120) / 50; }
        ctx.fillStyle = "rgba(255,255,255,0.9)";
        ctx.beginPath(); ctx.arc(x, y, 4, 0, 2 * PI); ctx.fill();
      }
      text(ctx, "aburi", 250, cy - 134, { marime: 17, culoare: "#3d6fc4" });
      // cilindrul orizontal cu piston
      const R = 46, Lb = 150, wx = 560, wy = 310;
      const pinX = wx - (R * Math.cos(th) + Math.sqrt(Lb * Lb - R * R * Math.sin(th) * Math.sin(th)));
      const px = pinX - 120;                        // pistonul e legat cu o tijă
      ctx.fillStyle = "rgba(230, 240, 250, 0.9)";
      ctx.fillRect(280, 240, 150, 120);
      ctx.fillStyle = "rgba(200, 220, 240, 0.9)";
      ctx.fillRect(280, 246, px - 280, 108);
      ctx.strokeStyle = METAL_I; ctx.lineWidth = 6;
      ctx.strokeRect(280, 240, 150, 120);
      ctx.fillStyle = "#8d96a1"; ctx.fillRect(px, 248, 24, 104);
      linie(ctx, px + 24, 300, pinX, 300, "#6f7883", 9);
      // biela și roata
      const crX = wx - R * Math.cos(th), crY = 300 - R * Math.sin(th);
      ctx.save();
      ctx.translate(wx, 300); ctx.rotate(-th);
      ctx.strokeStyle = "#4b525b"; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(0, 0, 90, 0, 2 * PI); ctx.stroke();
      for (let k = 0; k < 6; k++) { ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(90 * Math.cos(k * PI / 3), 90 * Math.sin(k * PI / 3)); ctx.stroke(); }
      ctx.restore();
      linie(ctx, pinX, 300, crX, crY, "#7d8590", 9);
      punct(ctx, crX, crY, "#c95a1c", 8);
      punct(ctx, wx, 300, "#4b525b", 10);
      text(ctx, "cilindrul cu piston", 355, 390, { marime: 17 });
      text(ctx, "roata", wx, 420, { marime: 17 });
      // aburul evacuat
      for (let i = 0; i < 3; i++) {
        const u = (t * 0.5 + i / 3) % 1;
        ctx.fillStyle = "rgba(200, 205, 212, " + 0.6 * (1 - u) + ")";
        ctx.beginPath(); ctx.arc(420 + u * 20, 230 - u * 110, 10 + 18 * u, 0, 2 * PI); ctx.fill();
      }
      text(ctx, "Mașina cu aburi", a.w / 2, 36, { marime: 22, culoare: CERNEALA, greutate: 800 });
      pastila(ctx, [["căldura "]].concat(it("Q"), [[" → energia internă a aburilor → lucrul mecanic "]], it("L")), a.w / 2, 520, { marime: 17, fond: PORTOCALIU });
    };
  });

  // =====================================================================
  //  8. Motorul în patru timpi (fig. 6)
  // =====================================================================
  (function () {
    const c = $("a-motor");
    if (!c) return;
    const butoane = Array.prototype.slice.call(document.querySelectorAll("[data-timp]"));
    const bAuto = $("motor-auto");
    const st = { phi: 0, auto: true, sel: 0, s: 0 };
    butoane.forEach(function (b) {
      b.addEventListener("click", function () { st.auto = false; st.sel = +b.dataset.timp; st.s = 0; b.blur(); });
    });
    bAuto.addEventListener("click", function () { st.auto = true; bAuto.blur(); });
    const DESCR = [
      "pistonul coboară, supapa A e deschisă: intră amestecul",
      "pistonul urcă, supapele sunt închise: amestecul se comprimă",
      "scânteia aprinde amestecul, gazele împing pistonul: lucru mecanic",
      "pistonul urcă, supapa B e deschisă: gazele ies afară",
    ];
    Deck.animatie(c, function (a) { return {
      reset: function () { st.auto = true; st.phi = 0; },
      draw: function (ctx, t, dt) {
        if (st.auto) st.phi = (st.phi + dt * 0.42) % 4;
        else {
          st.s += dt;
          if (st.s > 3.6) st.s = 0;
          st.phi = st.sel + Math.min(0.999, F.limita((st.s - 0.3) / 2.4));
        }
        const timp = motor(ctx, 280, 222, 0.9, st.phi, t, true);
        text(ctx, TIMPI[timp], a.w / 2, 36, { marime: 24, culoare: timp === 2 ? LUCRU : CERNEALA, greutate: 800 });
        text(ctx, DESCR[timp], a.w / 2, 66, { marime: 16, greutate: 600 });
        text(ctx, "Fig. 6", 20, 36, { marime: 16, align: "left", greutate: 600 });
        butoane.forEach(function (b) { b.classList.toggle("activ", +b.dataset.timp === timp); });
        bAuto.classList.toggle("activ", st.auto);
      },
    }; });
  })();

  // =====================================================================
  //  9. Lanțul transformărilor într-un motor termic
  // =====================================================================
  Deck.animatie($("a-lant"), function (a) {
    const PASI = [
      { t: [["combustibilul arde"]], c: PORTOCALIU },
      { t: [["se degajă căldura "]].concat(it("Q")), c: CALDURA },
      { t: [["crește energia internă a gazului"]], c: ROSU },
      { t: [["gazul împinge pistonul: lucrul "]].concat(it("L")), c: LUCRU },
      { t: [["se rotește arborele, roțile"]], c: "#3d6fc4" },
    ];
    return function (ctx, t) {
      const x = 20, w = 330, h = 62, gap = 44;
      PASI.forEach(function (p, i) {
        const y = 40 + i * (h + gap);
        const act = Math.floor(t * 0.8) % PASI.length === i;
        F.rotunjit(ctx, x, y, w, h, 16);
        ctx.fillStyle = act ? p.c : "#ffffff"; ctx.fill();
        ctx.lineWidth = 3; ctx.strokeStyle = p.c; ctx.stroke();
        F.scrie(ctx, p.t, x + w / 2, y + h / 2 + 7, { marime: 18, greutate: 800, align: "center", culoare: act ? "#ffffff" : p.c });
        if (i < PASI.length - 1) {
          F.sageata(ctx, x + w / 2, y + h + 6, x + w / 2, y + h + gap - 6, { culoare: GRI, grosime: 4, cap: 13 });
          const u = (t * 1.2 + i * 0.2) % 1;
          punct(ctx, x + w / 2, y + h + 6 + u * (gap - 12), p.c, 5);
        }
      });
      motor(ctx, 490, 210, 0.5, t * 0.5, t, false);
      text(ctx, "motorul cu ardere internă", 490, 560, { marime: 16 });
    };
  });
})();
