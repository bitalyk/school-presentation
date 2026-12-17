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
      ctx.save();
      ctx.globalAlpha *= f * (1 - u) * 0.9;
      unda(ctx, x + (i - 1) * 16, y - 10 - u * 50, -PI / 2, 34, t * 6 + i, CALDURA, 3, 4);
      ctx.restore();
    }
  }

  // vas calorimetric (vedere în secțiune): x = stânga, y = sus, w, h; nivel = înălțimea apei
  function calorimetru(ctx, x, y, w, h, nivel, culoareApa) {
    // vasul exterior, din metal lustruit
    const ge = ctx.createLinearGradient(x - 20, 0, x + w + 20, 0);
    ge.addColorStop(0, "#c3cad3"); ge.addColorStop(0.22, "#f4f6f9"); ge.addColorStop(0.6, "#dde2e8"); ge.addColorStop(1, "#a7afb9");
    F.rotunjit(ctx, x - 20, y - 8, w + 40, h + 30, 18);
    ctx.fillStyle = ge; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = "#98a1ac"; ctx.stroke();
    // stratul de aer dintre vase
    F.rotunjit(ctx, x - 10, y - 2, w + 20, h + 16, 12);
    ctx.fillStyle = "#f6f8fa"; ctx.fill();
    // suporturile izolatoare de plută
    ctx.fillStyle = "#c19a6b";
    ctx.fillRect(x + 22, y + h + 2, 26, 11); ctx.fillRect(x + w - 48, y + h + 2, 26, 11);
    // apa, cu suprafața și un reflex
    ctx.fillStyle = culoareApa || APA;
    ctx.fillRect(x, y + h - nivel, w, nivel);
    ctx.fillStyle = "rgba(255,255,255,0.5)"; ctx.fillRect(x, y + h - nivel, w, 3);
    ctx.fillStyle = "rgba(255,255,255,0.18)"; ctx.fillRect(x + 8, y + h - nivel + 8, 10, nivel - 18);
    // vasul interior
    ctx.save();
    contur(ctx, x, y, w, y + h, 10);
    ctx.lineWidth = 4; ctx.strokeStyle = "#8a939e"; ctx.stroke();
    ctx.restore();
    // capacul izolator
    const gc = ctx.createLinearGradient(0, y - 26, 0, y - 8);
    gc.addColorStop(0, "#e4e8ec"); gc.addColorStop(1, "#a9b1bb");
    ctx.fillStyle = gc;
    F.rotunjit(ctx, x - 26, y - 26, w + 52, 18, 6); ctx.fill();
    ctx.strokeStyle = "#8f98a3"; ctx.lineWidth = 1.5; ctx.stroke();
  }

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
    const gch = ctx.createLinearGradient(0, -76, 0, 0);
    gch.addColorStop(0, "#c3cad2"); gch.addColorStop(1, "#8d96a1");
    ctx.fillStyle = gch;
    ctx.fillRect(-B - 16, -76, 2 * B + 32, 76);
    ctx.fillStyle = "#4b525b";
    [-B - 6, -B + 14, B - 14, B + 6].forEach(function (bx) { ctx.fillRect(bx - 5, -84, 10, 9); });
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
    // aripioarele de răcire
    ctx.fillStyle = "#b4bcc6";
    for (let yy = 8; yy < fund - 12; yy += 20) { ctx.fillRect(-B - 30, yy, 14, 9); ctx.fillRect(B + 16, yy, 14, 9); }
    [[-B - 16], [B]].forEach(function (p) {
      const gw = ctx.createLinearGradient(p[0], 0, p[0] + 16, 0);
      gw.addColorStop(0, "#7f8892"); gw.addColorStop(0.5, "#c9ced6"); gw.addColorStop(1, "#7f8892");
      ctx.fillStyle = gw; ctx.fillRect(p[0], 0, 16, fund);
    });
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
      // arcul supapei
      const y0 = -76, y1 = -92 + v[1];
      ctx.strokeStyle = "#3f454d"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(v[0], y0);
      for (let k = 1; k <= 8; k++) ctx.lineTo(v[0] + (k === 8 ? 0 : k % 2 ? 9 : -9), y0 + (y1 - y0) * k / 8);
      ctx.stroke();
      ctx.fillStyle = "#3f454d"; ctx.fillRect(v[0] - 11, y1 - 3, 22, 4);
    });
    // bujia
    ctx.fillStyle = "#f3f1ea";
    F.rotunjit(ctx, -10, -112, 20, 44, 5); ctx.fill();
    ctx.fillStyle = "#c2a35a";
    ctx.fillRect(-7, -70, 14, 66);
    ctx.fillStyle = "#7d8590"; ctx.fillRect(-12, -84, 24, 11);
    ctx.strokeStyle = "rgba(160,150,130,0.6)"; ctx.lineWidth = 1.5;
    [-106, -99, -92].forEach(function (yy) { ctx.beginPath(); ctx.moveTo(-10, yy); ctx.lineTo(10, yy); ctx.stroke(); });
    ctx.fillStyle = "#5d6670"; ctx.fillRect(-4, -119, 8, 8);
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
    const gk = ctx.createRadialGradient(-30, CY - 30, 10, 0, CY, RM + 26);
    gk.addColorStop(0, "#f7f9fb"); gk.addColorStop(1, "#dfe4ea");
    ctx.fillStyle = gk; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = "#b4bcc6"; ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.translate(0, CY);
    ctx.rotate(g.th);
    ctx.fillStyle = "#a9b1bb";                       // contragreutatea
    ctx.beginPath(); ctx.arc(0, 0, 54, 0.15, PI - 0.15); ctx.closePath(); ctx.fill();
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
      et("pistonul", -B - 38, g.top + 34, "right");
      et("biela", RM + 42, CY - 72, "left");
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
          const yb = Math.min(yc, yv + 200);
          linie(ctx, x + 70, yv - 90, x + 70, yb - 12, "#8f97a3", 2);
          ctx.strokeStyle = "#8f97a3"; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(x + 70, yb - 6, 6, 0, 2 * PI); ctx.stroke();
          ctx.fillStyle = culoare(0.55 + 0.4 * fc);
          F.rotunjit(ctx, x + 40, yb, 60, 46, 8); ctx.fill();
          ctx.fillStyle = "rgba(255,255,255,0.32)"; ctx.fillRect(x + 48, yb + 6, 8, 34);
          ctx.fillStyle = "rgba(0,0,0,0.14)"; ctx.fillRect(x + 86, yb + 4, 9, 38);
          ctx.fillStyle = "rgba(255,255,255,0.25)"; ctx.fillRect(x + 42, yb + 2, 56, 4);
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
          for (let i = 0; i < 3; i++) palete(ctx, x + 70, yv + 126 + i * 30, 52, 12, ang + i * 0.6, 2, false);
          linie(ctx, x + 70, yv - 70, x + 70, yv + 214, "#6f7883", 6);
          for (let i = 0; i < 3; i++) palete(ctx, x + 70, yv + 126 + i * 30, 52, 12, ang + i * 0.6, 2, true);
          // manivela cu mâner de lemn
          const mx = x + 70, my = yv - 70;
          const kx = mx + 40 * Math.cos(ang), ky = my + 14 * Math.sin(ang);
          linie(ctx, mx, my, kx, ky, "#4b525b", 6);
          ctx.fillStyle = "#9c6b3e"; F.rotunjit(ctx, kx - 6, ky - 30, 12, 30, 5); ctx.fill();
          ctx.fillStyle = "rgba(255,255,255,0.25)"; ctx.fillRect(kx - 3, ky - 26, 3, 22);
          punct(ctx, mx, my, "#4b525b", 7);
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
        // stativul care ține motorul
        ctx.fillStyle = "#6f7883"; ctx.fillRect(14, 40, 10, 452);
        F.rotunjit(ctx, 2, 488, 60, 12, 4); ctx.fill();
        ctx.fillRect(24, 96, mx - 58 - 24, 10);
        ctx.fillStyle = "#4b525b"; F.rotunjit(ctx, 8, 88, 22, 26, 4); ctx.fill();
        // corpul motorului (cilindru cu nervuri de răcire)
        const gm = ctx.createLinearGradient(mx - 58, 0, mx + 58, 0);
        gm.addColorStop(0, "#22457d"); gm.addColorStop(0.35, "#5b8fdc"); gm.addColorStop(0.6, "#3d6fc4"); gm.addColorStop(1, "#1f3f73");
        ctx.fillStyle = gm; F.rotunjit(ctx, mx - 58, 56, 116, 96, 10); ctx.fill();
        ctx.fillStyle = "rgba(0,0,0,0.16)";
        for (let yy = 62; yy < 148; yy += 9) ctx.fillRect(mx - 58, yy, 116, 3);
        ctx.fillStyle = "#9aa3ad"; F.rotunjit(ctx, mx - 48, 44, 96, 16, 6); ctx.fill();
        ctx.fillStyle = "#6f7883"; for (let k = -3; k <= 3; k++) ctx.fillRect(mx + k * 12 - 3, 48, 6, 8);
        ctx.fillStyle = "#8d96a1"; ctx.fillRect(mx - 50, 150, 100, 10);
        // cutia de borne și cablul cu ștecher
        ctx.fillStyle = "#2a4f8e"; F.rotunjit(ctx, mx - 76, 112, 20, 30, 4); ctx.fill();
        ctx.strokeStyle = "#2f343a"; ctx.lineWidth = 5; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(mx - 72, 142); ctx.bezierCurveTo(mx - 72, 175, mx - 100, 160, mx - 104, 190); ctx.stroke();
        ctx.fillStyle = "#2f343a"; F.rotunjit(ctx, mx - 115, 190, 22, 20, 4); ctx.fill();
        ctx.fillStyle = "#c9ced6"; ctx.fillRect(mx - 110, 210, 3, 9); ctx.fillRect(mx - 101, 210, 3, 9);
        // plăcuța cu puterea
        ctx.fillStyle = "#eef1f4"; F.rotunjit(ctx, mx - 40, 74, 80, 58, 6); ctx.fill();
        text(ctx, "motor", mx, 98, { marime: 16, culoare: CERNEALA, greutate: 800 });
        text(ctx, st.P + " W", mx, 124, { marime: 19, culoare: ROSU, greutate: 800 });
        // cuplajul, axul și paletele în perspectivă
        ctx.fillStyle = "#c9ced6"; ctx.fillRect(mx - 10, 160, 20, 22);
        ctx.fillStyle = "#d9452b"; ctx.fillRect(mx + 8 * Math.sin(st.ang) - 2, 160, 4, 22);
        const niv = [y + 118, y + 158, y + 198];
        niv.forEach(function (yy, i) { palete(ctx, mx, yy, 80, 14, st.ang + i * 0.8, 2, false); });
        linie(ctx, mx, 182, mx, y + 230, "#6f7883", 7);
        niv.forEach(function (yy, i) { palete(ctx, mx, yy, 80, 14, st.ang + i * 0.8, 2, true); });
        if (st.merge) {
          ctx.strokeStyle = "rgba(255,255,255,0.45)"; ctx.lineWidth = 2;
          for (let i = 0; i < 3; i++) {
            const a0 = st.ang * 0.7 + i * 2;
            ctx.beginPath(); ctx.ellipse(mx, y + 138 + i * 40, 92, 9, 0, a0, a0 + 1.4); ctx.stroke();
          }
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
  //  Desene comune: mâini, metal încălzit, termometru mic, palete, fum
  // =====================================================================
  const PIELE_D = "#e3ad85";
  const MANECA = "#3d6fb8", MANECA_D = "#2f5894";

  // culoarea unui metal încălzit: gri → roșu-portocaliu
  function metalCald(f, baza) {
    const b = baza || [154, 163, 173];
    const r = [235, 96, 40];
    f = F.limita(f);
    return "rgb(" + Math.round(b[0] + (r[0] - b[0]) * f) + "," + Math.round(b[1] + (r[1] - b[1]) * f) + "," + Math.round(b[2] + (r[2] - b[2]) * f) + ")";
  }

  // termometru mic cu valoarea temperaturii
  function termo(ctx, x, y, h, t0, t1, f, eticheta) {
    const tC = t0 + (t1 - t0) * f;
    F.termometru(ctx, x, y, h, tC / 100, { latime: 14 });
    text(ctx, Math.round(tC) + " °C", x, y + h + 24, { marime: 17, culoare: tC > t0 + 3 ? CALDURA : GRI, greutate: 800 });
    if (eticheta) text(ctx, eticheta, x, y - 12, { marime: 14, greutate: 700 });
  }

  // deget: trapez cu vârful rotunjit, de la baza (bx, by), înclinat cu „ang” față de verticală
  function capsula(ctx, bx, by, len, w0, w1, ang) {
    ctx.save(); ctx.translate(bx, by); ctx.rotate(ang);
    ctx.beginPath(); ctx.moveTo(-w0 / 2, 4); ctx.lineTo(-w1 / 2, -len + w1 / 2);
    ctx.arc(0, -len + w1 / 2, w1 / 2, PI, 0); ctx.lineTo(w0 / 2, 4); ctx.closePath();
    ctx.restore();
  }

  // dosul mâinii drepte, degetele în sus, degetul mare în stânga
  // [x baza, y baza, lungimea, lățimea, înclinarea]: arătătorul, mijlociul, inelarul, degetul mic
  const DEGETE = [[-29, -38, 74, 21, -0.06], [-9, -42, 84, 22, -0.015], [11, -40, 78, 21, 0.04], [29, -31, 60, 18, 0.12]];
  function mana(ctx, x, y, k, o) {
    o = o || {};
    const piele = o.umbra ? "#d9a27d" : PIELE;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.lineWidth = 1.8 / k; ctx.strokeStyle = PIELE_C;
    // încheietura și mâneca
    ctx.fillStyle = piele;
    ctx.beginPath(); ctx.moveTo(-27, 50); ctx.lineTo(-29, 104); ctx.lineTo(29, 104); ctx.lineTo(27, 50); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#f4f1ea"; F.rotunjit(ctx, -36, 86, 72, 14, 5); ctx.fill();
    ctx.fillStyle = o.umbra ? MANECA_D : MANECA; F.rotunjit(ctx, -40, 98, 80, 100, 10); ctx.fill();
    // degetul mare: pornește de jos, de lângă încheietură, și se îndreaptă în afară
    ctx.fillStyle = piele;
    capsula(ctx, -30, 40, 72, 30, 19, -0.42); ctx.fill(); ctx.stroke();
    // celelalte patru degete
    DEGETE.forEach(function (d) { capsula(ctx, d[0], d[1], d[2], d[3], d[3] * 0.82, d[4]); ctx.fill(); ctx.stroke(); });
    // dosul palmei (mai lat sus, la articulații, mai îngust spre încheietură)
    ctx.beginPath();
    ctx.moveTo(-40, -32); ctx.quadraticCurveTo(-10, -46, 20, -42); ctx.quadraticCurveTo(36, -36, 39, -24);
    ctx.quadraticCurveTo(42, 18, 28, 58); ctx.lineTo(-26, 58); ctx.quadraticCurveTo(-36, 30, -38, 6); ctx.quadraticCurveTo(-42, -14, -40, -32);
    ctx.fill();
    ctx.beginPath(); ctx.moveTo(39, -24); ctx.quadraticCurveTo(42, 18, 28, 58); ctx.stroke();
    if (!o.umbra) {
      DEGETE.forEach(function (d) {
        ctx.save(); ctx.translate(d[0], d[1]); ctx.rotate(d[4]);
        const w = d[3] * 0.82;
        ctx.fillStyle = "rgba(255,236,225,0.95)"; F.rotunjit(ctx, -w * 0.33, -d[2] + 3, w * 0.66, d[2] * 0.2, w * 0.3); ctx.fill();
        ctx.lineWidth = 1.2 / k; ctx.strokeStyle = "rgba(197,139,98,0.7)"; ctx.stroke();
        [0.4, 0.68].forEach(function (q) { ctx.beginPath(); ctx.moveTo(-w * 0.3, -d[2] * q); ctx.quadraticCurveTo(0, -d[2] * q - 4, w * 0.3, -d[2] * q); ctx.stroke(); });
        ctx.restore();
        // articulația și tendonul spre încheietură
        ctx.fillStyle = "rgba(225,150,120,0.35)"; ctx.beginPath(); ctx.ellipse(d[0] + 1, d[1] + 4, d[3] * 0.34, 5, 0, 0, 2 * PI); ctx.fill();
        ctx.strokeStyle = "rgba(197,139,98,0.3)"; ctx.lineWidth = 2 / k;
        ctx.beginPath(); ctx.moveTo(d[0], d[1] + 12); ctx.quadraticCurveTo(d[0] * 0.6, 24, d[0] * 0.3, 54); ctx.stroke();
      });
      ctx.save(); ctx.translate(-30, 40); ctx.rotate(-0.42);
      ctx.fillStyle = "rgba(255,236,225,0.95)"; F.rotunjit(ctx, -6, -68, 12, 15, 5); ctx.fill();
      ctx.strokeStyle = "rgba(197,139,98,0.7)"; ctx.lineWidth = 1.2 / k; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-8, -40); ctx.quadraticCurveTo(0, -44, 8, -40); ctx.stroke();
      ctx.restore();
    }
    if (o.f > 0.02) {
      const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 80);
      g.addColorStop(0, "rgba(235,90,60," + 0.35 * o.f + ")"); g.addColorStop(1, "rgba(235,90,60,0)");
      ctx.fillStyle = g; ctx.fillRect(-80, -120, 160, 180);
    }
    ctx.restore();
  }

  // pumn strâns pe un mâner care trece prin (x, y) de-a lungul axei x locale.
  // Unealta lucrează spre +x: acolo e arătătorul; degetul mic e spre -x, unde iese antebrațul.
  // Degetele înfășoară mânerul pe partea +y, degetul mare vine de la încheietură peste arătător.
  // brat = direcția antebrațului (local); oglinda = true întoarce pumnul (unealta lucrează spre -x)
  function pumn(ctx, x, y, k, rot, brat, oglinda) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(oglinda ? -k : k, k);
    const lw = 1.8 / k;
    ctx.lineWidth = lw; ctx.strokeStyle = PIELE_C;
    // antebrațul cu mâneca: pornește din podul palmei, de lângă degetul mic
    ctx.save(); ctx.translate(-22, -4); ctx.rotate(brat === undefined ? PI - 0.35 : brat);
    ctx.fillStyle = PIELE;
    ctx.beginPath(); ctx.moveTo(0, -17); ctx.lineTo(52, -19); ctx.lineTo(52, 19); ctx.lineTo(0, 17); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#f4f1ea"; F.rotunjit(ctx, 44, -22, 10, 44, 4); ctx.fill();
    ctx.fillStyle = MANECA; F.rotunjit(ctx, 52, -25, 80, 50, 8); ctx.fill();
    ctx.restore();
    // dosul mâinii, cu articulațiile deasupra mânerului
    ctx.fillStyle = PIELE_D;
    ctx.beginPath(); ctx.moveTo(-34, 2); ctx.quadraticCurveTo(-36, -26, -14, -30); ctx.lineTo(24, -26);
    ctx.quadraticCurveTo(34, -20, 32, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    // cele patru degete îndoite pe mâner: degetul mic (−x) e cel mai mic, arătătorul (+x) e lângă unealtă
    [[-31, 13, 24], [-18, 15, 30], [-3, 16, 32], [13, 16, 30]].forEach(function (d) {
      ctx.fillStyle = PIELE; ctx.strokeStyle = PIELE_C; ctx.lineWidth = lw;
      F.rotunjit(ctx, d[0], -10, d[1], d[2], 7); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "rgba(197,139,98,0.7)";
      ctx.beginPath(); ctx.moveTo(d[0] + 3, 5); ctx.quadraticCurveTo(d[0] + d[1] / 2, 8, d[0] + d[1] - 3, 5); ctx.stroke();
    });
    // degetul mare: de la încheietură, culcat peste arătător
    ctx.fillStyle = PIELE; ctx.strokeStyle = PIELE_C; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.moveTo(-26, -26); ctx.quadraticCurveTo(-2, -34, 20, -20); ctx.quadraticCurveTo(30, -13, 24, -6);
    ctx.quadraticCurveTo(4, -6, -24, -10); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "rgba(255,236,225,0.95)"; ctx.beginPath(); ctx.ellipse(21, -14, 5, 4, -0.5, 0, 2 * PI); ctx.fill();
    ctx.strokeStyle = "rgba(197,139,98,0.7)"; ctx.beginPath(); ctx.moveTo(2, -27); ctx.quadraticCurveTo(5, -19, 2, -10); ctx.stroke();
    ctx.restore();
  }

  // fum / abur gri care urcă
  function fum(ctx, x, y, t, f, n, spate) {
    if (f < 0.05) return;
    for (let i = 0; i < n; i++) {
      const u = (t * 0.8 + i / n) % 1;
      ctx.fillStyle = "rgba(170,170,175," + 0.45 * f * (1 - u) + ")";
      ctx.beginPath(); ctx.arc(x - u * (spate || 0) + Math.sin(i * 2 + t) * 6, y - u * 70, 8 + u * 22, 0, 2 * PI); ctx.fill();
    }
  }

  // palete văzute din lateral (în perspectivă); fata = true desenează doar paletele din față
  function palete(ctx, cx, y, R, hb, ang, n, fata) {
    for (let i = 0; i < n; i++) {
      const q = ang + i * 2 * PI / n;
      if ((Math.sin(q) >= 0) !== fata) continue;
      const xe = R * Math.cos(q);
      ctx.fillStyle = fata ? "#bcc4cd" : "#7c858f";
      ctx.fillRect(Math.min(cx, cx + xe), y - hb / 2, Math.abs(xe), hb);
      ctx.strokeStyle = "#5f6670"; ctx.lineWidth = 1.5;
      ctx.strokeRect(Math.min(cx, cx + xe), y - hb / 2, Math.abs(xe), hb);
    }
  }

  // =====================================================================
  //  4. Exemple: lucrul mecanic încălzește corpurile
  // =====================================================================
  (function () {
    const c = $("a-exemple");
    if (!c) return;
    const st = { i: 0, tc: 0 };
    c.addEventListener("click", function () { st.i = (st.i + 1) % 5; st.tc = 0; });
    const EX = [
      { titlu: "Frecăm palmele", nota: "frecarea: lucrul mecanic → energia internă a palmelor",
        desen: function (ctx, t, f) {
          const d = Math.sin(t * 9) * 22;
          strai(ctx, 280, 250, 120, f * 0.45);
          // palmele lipite: în spate mâna stângă, în față dosul mâinii drepte
          mana(ctx, 290, 292 - d, 1.15, { umbra: true });
          mana(ctx, 280, 300 + d, 1.15, { f: f });
          // săgețile mișcării
          F.sageata(ctx, 120, 300, 120, 220, { culoare: LUCRU, grosime: 4, cap: 12 });
          F.sageata(ctx, 120, 300, 120, 380, { culoare: LUCRU, grosime: 4, cap: 12 });
          F.sageata(ctx, 440, 300, 440, 220, { culoare: LUCRU, grosime: 4, cap: 12 });
          F.sageata(ctx, 440, 300, 440, 380, { culoare: LUCRU, grosime: 4, cap: 12 });
          text(ctx, "frecare", 120, 410, { marime: 15, culoare: LUCRU });
          text(ctx, "frecare", 440, 410, { marime: 15, culoare: LUCRU });
          valuri(ctx, 280, 150, f, t);
          termo(ctx, 590, 130, 240, 30, 37, f, "palmele");
        } },
      { titlu: "Tăiem o bară de metal cu fierăstrăul", nota: "pânza și bara se încălzesc la locul tăieturii",
        desen: function (ctx, t, f) {
          const CX = 340;
          // bancul de lucru
          ctx.fillStyle = "#b98552"; ctx.fillRect(20, 420, 540, 26);
          ctx.fillStyle = "#9c6b3e"; ctx.fillRect(20, 446, 540, 10);
          ctx.strokeStyle = "rgba(110,70,35,0.35)"; ctx.lineWidth = 1.5;
          for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(20, 426 + i * 3.5); ctx.bezierCurveTo(200, 422 + i * 4, 380, 432 + i * 3, 560, 426 + i * 3.5); ctx.stroke(); }
          ctx.fillStyle = "#7b532e"; ctx.fillRect(50, 456, 26, 40); ctx.fillRect(504, 456, 26, 40);
          // menghina
          ctx.fillStyle = "#3f6f8f"; F.rotunjit(ctx, 90, 360, 150, 60, 6); ctx.fill();
          ctx.fillStyle = "#335c77"; ctx.fillRect(90, 404, 150, 16);
          ctx.fillStyle = "#4b81a6"; ctx.fillRect(104, 300, 40, 66); ctx.fillRect(188, 300, 40, 66);
          ctx.fillStyle = "#5c636c"; ctx.fillRect(140, 300, 8, 40); ctx.fillRect(184, 300, 8, 40);   // fălcile
          ctx.fillStyle = "#c9ced6"; ctx.fillRect(40, 383, 56, 7);                                     // șurubul
          ctx.fillStyle = "#4a4f57"; punct(ctx, 40, 386, "#4a4f57", 9);
          ctx.fillRect(34, 350, 10, 72);
          // bara (cu reflexe)
          const tai = 14 + 20 * f;                 // adâncimea tăieturii
          const gb = ctx.createLinearGradient(0, 306, 0, 338);
          gb.addColorStop(0, "#c4cad2"); gb.addColorStop(0.35, "#eef1f4"); gb.addColorStop(1, "#7f8892");
          ctx.fillStyle = gb; ctx.fillRect(140, 306, 380, 32);
          ctx.fillStyle = "#6f7883"; ctx.beginPath(); ctx.ellipse(520, 322, 6, 16, 0, 0, 2 * PI); ctx.fill();
          ctx.fillStyle = metalCald(f); ctx.fillRect(CX - 2, 306, 4, tai);
          strai(ctx, CX, 310, 70, f);
          // pilitura care cade
          for (let i = 0; i < 10; i++) {
            const u = (t * 1.3 + i / 10) % 1;
            punct(ctx, CX + (rnd(i) - 0.5) * 30 + u * 8, 340 + u * 76, "rgba(110,118,128," + (1 - u) + ")", 2);
          }
          ctx.fillStyle = "rgba(110,118,128,0.8)"; ctx.beginPath(); ctx.ellipse(CX + 4, 419, 26, 4, 0, PI, 2 * PI); ctx.fill();
          // fierăstrăul
          const d = Math.sin(t * 6) * 55;
          const yb = 306 + tai - 22;               // pânza
          const x1 = CX - 170 + d, x2 = CX + 130 + d;
          ctx.fillStyle = "#dfe3e8"; ctx.fillRect(x1, yb, x2 - x1, 20);
          ctx.fillStyle = "#8a929c";
          for (let x = x1; x < x2; x += 8) { ctx.beginPath(); ctx.moveTo(x, yb + 20); ctx.lineTo(x + 4, yb + 26); ctx.lineTo(x + 8, yb + 20); ctx.fill(); }
          ctx.strokeStyle = "#c0392b"; ctx.lineWidth = 9; ctx.lineJoin = "round";
          ctx.beginPath(); ctx.moveTo(x1 + 6, yb + 8); ctx.lineTo(x1 + 6, yb - 120); ctx.lineTo(x2 - 4, yb - 120); ctx.lineTo(x2 - 4, yb + 8); ctx.stroke();
          ctx.fillStyle = "#4a4f57"; punct(ctx, x1 + 6, yb + 10, "#4a4f57", 6); punct(ctx, x2 - 4, yb + 10, "#4a4f57", 6);
          ctx.fillStyle = "#c9ced6"; ctx.fillRect(x1 - 18, yb + 4, 20, 8);                         // piulița fluture
          // mânerul
          ctx.fillStyle = "#9c6b3e"; F.rotunjit(ctx, x2 - 6, yb - 2, 78, 22, 10); ctx.fill();
          ctx.fillStyle = "rgba(255,255,255,0.22)"; ctx.fillRect(x2, yb + 1, 66, 4);
          pumn(ctx, x2 + 38, yb + 9, 0.6, 0, PI - 0.45, true);
          valuri(ctx, CX, 270, f, t);
          termo(ctx, 600, 130, 220, 20, 65, f, "pânza");
        } },
      { titlu: "Automobilul frânează brusc", nota: "anvelopele și discurile de frână se încălzesc foarte mult",
        desen: function (ctx, t, f, s) {
          const v0 = 280, dec = 170, ts = v0 / dec;
          const tt = Math.min(s, ts);
          const dist = v0 * tt - 0.5 * dec * tt * tt;
          const x = -20 + dist;
          const fr = F.limita(s / ts);
          // drumul
          ctx.fillStyle = "#c8d9c0"; ctx.fillRect(0, 372, 640, 22);
          ctx.fillStyle = "#4a4f57"; ctx.fillRect(0, 394, 640, 90);
          ctx.fillStyle = "#d9dde2"; ctx.fillRect(0, 392, 640, 5);
          ctx.fillStyle = "#f2f2f2"; for (let k = 0; k < 7; k++) ctx.fillRect(10 + k * 100, 450, 56, 6);
          // urmele frânării
          const xs = -20 + 40;
          if (dist > 40) {
            ctx.fillStyle = "rgba(15,15,15,0.55)";
            [70, 235].forEach(function (o) { ctx.fillRect(xs + o, 400, Math.max(0, x + o - xs - o), 7); });
          }
          // umbra
          ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.beginPath(); ctx.ellipse(x + 152, 402, 150, 7, 0, 0, 2 * PI); ctx.fill();
          // caroseria
          ctx.fillStyle = "#d9452b";
          ctx.beginPath();
          ctx.moveTo(x + 6, 370); ctx.lineTo(x + 4, 324); ctx.quadraticCurveTo(x + 6, 306, x + 26, 304);
          ctx.lineTo(x + 78, 300); ctx.lineTo(x + 104, 258); ctx.quadraticCurveTo(x + 112, 248, x + 128, 248);
          ctx.lineTo(x + 192, 248); ctx.quadraticCurveTo(x + 206, 249, x + 216, 260); ctx.lineTo(x + 244, 298);
          ctx.lineTo(x + 284, 306); ctx.quadraticCurveTo(x + 302, 312, x + 300, 336); ctx.lineTo(x + 298, 370);
          ctx.lineTo(x + 277, 370); ctx.arc(x + 235, 368, 40, -0.05, PI + 0.05, true);
          ctx.lineTo(x + 112, 370); ctx.arc(x + 70, 368, 40, -0.05, PI + 0.05, true);
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = "rgba(255,255,255,0.18)"; ctx.fillRect(x + 10, 318, 284, 6);            // reflex
          ctx.fillStyle = "#b5371f"; ctx.fillRect(x + 6, 352, 292, 6);                           // pragul
          // geamurile
          ctx.fillStyle = "#bfdcf5";
          ctx.beginPath(); ctx.moveTo(x + 108, 262); ctx.quadraticCurveTo(x + 114, 256, x + 126, 256); ctx.lineTo(x + 152, 256); ctx.lineTo(x + 152, 296); ctx.lineTo(x + 90, 298); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.moveTo(x + 160, 256); ctx.lineTo(x + 192, 256); ctx.quadraticCurveTo(x + 202, 257, x + 208, 264); ctx.lineTo(x + 232, 296); ctx.lineTo(x + 160, 296); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(x + 118, 288); ctx.lineTo(x + 134, 262); ctx.moveTo(x + 176, 288); ctx.lineTo(x + 192, 262); ctx.stroke();
          // ușile, mânerele, oglinda
          ctx.strokeStyle = "#a8321c"; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(x + 156, 300); ctx.lineTo(x + 156, 350); ctx.moveTo(x + 92, 302); ctx.lineTo(x + 100, 350); ctx.moveTo(x + 234, 302); ctx.lineTo(x + 226, 350); ctx.stroke();
          ctx.fillStyle = "#8f2a17"; ctx.fillRect(x + 130, 312, 16, 4); ctx.fillRect(x + 200, 312, 16, 4);
          ctx.fillStyle = "#b5371f"; F.rotunjit(ctx, x + 228, 288, 16, 10, 4); ctx.fill();
          // farul și stopul (se aprinde la frânare)
          ctx.fillStyle = "#fff3b0"; F.rotunjit(ctx, x + 286, 316, 12, 14, 4); ctx.fill();
          const frana = s < ts + 0.6;
          if (frana) strai(ctx, x + 10, 322, 34, 1);
          ctx.fillStyle = frana ? "#ff2a1a" : "#8f1d12"; F.rotunjit(ctx, x + 4, 314, 10, 16, 3); ctx.fill();
          ctx.fillStyle = "#3a3f46"; ctx.fillRect(x + 2, 356, 14, 10); ctx.fillRect(x + 288, 356, 14, 10);  // barele de protecție
          // roțile
          [70, 235].forEach(function (o) {
            const wx = x + o, wy = 368;
            ctx.fillStyle = "#1e2126"; ctx.beginPath(); ctx.arc(wx, wy, 32, 0, 2 * PI); ctx.fill();
            strai(ctx, wx, wy + 26, 40, f * fr);
            ctx.strokeStyle = "rgba(255,255,255,0.12)"; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(wx, wy, 27, 0, 2 * PI); ctx.stroke();
            ctx.fillStyle = "#c9ced6"; ctx.beginPath(); ctx.arc(wx, wy, 19, 0, 2 * PI); ctx.fill();
            // discul de frână (se înroșește)
            ctx.strokeStyle = metalCald(fr * 0.95, [120, 126, 134]); ctx.lineWidth = 5;
            ctx.beginPath(); ctx.arc(wx, wy, 13, 0, 2 * PI); ctx.stroke();
            const unghi = dist / 32;
            ctx.strokeStyle = "#8a929c"; ctx.lineWidth = 4;
            for (let k = 0; k < 5; k++) {
              const a = unghi + k * 2 * PI / 5;
              ctx.beginPath(); ctx.moveTo(wx + 5 * Math.cos(a), wy + 5 * Math.sin(a)); ctx.lineTo(wx + 18 * Math.cos(a), wy + 18 * Math.sin(a)); ctx.stroke();
            }
            punct(ctx, wx, wy, "#5f6670", 5);
            if (s < ts) fum(ctx, wx - 20, wy + 24, t, 0.4 + 0.6 * fr, 5, 60);
          });
          if (s > ts) fum(ctx, x + 70, 392, t, Math.max(0, 1 - (s - ts) / 3), 4, 0);
          termo(ctx, 605, 110, 200, 20, 90, fr, "anvelopa");
        } },
      { titlu: "Îndoim repede o sârmă", nota: "locul îndoirii se încălzește",
        desen: function (ctx, t, f) {
          const BX = 180, BY = 300, L = 120;
          const a = Math.sin(t * 7) * 0.65;
          // bancul și menghina
          ctx.fillStyle = "#b98552"; ctx.fillRect(20, 420, 540, 26);
          ctx.fillStyle = "#9c6b3e"; ctx.fillRect(20, 446, 540, 10);
          ctx.fillStyle = "#3f6f8f"; F.rotunjit(ctx, 90, 360, 180, 60, 6); ctx.fill();
          ctx.fillStyle = "#335c77"; ctx.fillRect(90, 404, 180, 16);
          ctx.fillStyle = "#4b81a6"; ctx.fillRect(110, BY, 60, 64); ctx.fillRect(190, BY, 60, 64);
          ctx.fillStyle = "#5c636c"; ctx.fillRect(166, BY + 2, 8, 52); ctx.fillRect(186, BY + 2, 8, 52);
          ctx.fillStyle = "#c9ced6"; ctx.fillRect(40, 383, 56, 7); ctx.fillStyle = "#4a4f57"; ctx.fillRect(34, 350, 10, 72);
          // sârma de cupru: prinsă în menghină, îndoită ba într-o parte, ba în alta
          ctx.lineCap = "round"; ctx.strokeStyle = "#b87333"; ctx.lineWidth = 9;
          ctx.beginPath(); ctx.moveTo(BX, 352); ctx.lineTo(BX, BY); ctx.stroke();
          const ex = BX + L * Math.sin(a), ey = BY - L * Math.cos(a);
          const g = ctx.createLinearGradient(BX, BY, ex, ey);
          g.addColorStop(0, metalCald(f, [184, 115, 51])); g.addColorStop(0.4, "#b87333"); g.addColorStop(1, "#b87333");
          ctx.strokeStyle = g;
          ctx.beginPath(); ctx.moveTo(BX, BY); ctx.lineTo(ex, ey); ctx.stroke();
          ctx.strokeStyle = "rgba(255,220,180,0.6)"; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(BX - 2, BY - 6); ctx.lineTo(BX - 2 + (L - 20) * Math.sin(a), BY - 6 - (L - 20) * Math.cos(a)); ctx.stroke();
          strai(ctx, BX, BY, 60, f);
          // cleștele care prinde capătul sârmei, ținut în pumn
          ctx.save(); ctx.translate(ex, ey); ctx.rotate(a);
          ctx.fillStyle = "#6f7883"; ctx.beginPath(); ctx.moveTo(-6, 12); ctx.lineTo(-11, -12); ctx.lineTo(0, -18); ctx.lineTo(11, -12); ctx.lineTo(6, 12); ctx.closePath(); ctx.fill();
          punct(ctx, 0, -20, "#4a4f57", 6);
          ctx.fillStyle = "#d9452b";
          ctx.beginPath(); ctx.moveTo(-4, -22); ctx.quadraticCurveTo(-18, -60, -15, -100); ctx.lineTo(-5, -100); ctx.quadraticCurveTo(-8, -60, 2, -24); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.moveTo(4, -22); ctx.quadraticCurveTo(18, -60, 15, -100); ctx.lineTo(5, -100); ctx.quadraticCurveTo(8, -60, -2, -24); ctx.closePath(); ctx.fill();
          ctx.restore();
          pumn(ctx, ex + 72 * Math.sin(a), ey - 72 * Math.cos(a), 0.62, a + PI / 2, PI - 0.5);
          // mișcarea ba într-o parte, ba în alta
          ctx.strokeStyle = LUCRU; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(BX, BY, 236, -PI / 2 - 0.5, -PI / 2 + 0.5); ctx.stroke();
          F.sageata(ctx, BX + 236 * Math.sin(0.42), BY - 236 * Math.cos(0.42), BX + 236 * Math.sin(0.56), BY - 236 * Math.cos(0.56), { culoare: LUCRU, grosime: 4, cap: 12 });
          F.sageata(ctx, BX - 236 * Math.sin(0.42), BY - 236 * Math.cos(0.42), BX - 236 * Math.sin(0.56), BY - 236 * Math.cos(0.56), { culoare: LUCRU, grosime: 4, cap: 12 });
          valuri(ctx, BX + 20, BY - 20, f, t);
          text(ctx, "locul îndoirii", 330, BY + 28, { marime: 16, culoare: CALDURA, align: "left" });
          linie(ctx, 326, BY + 22, BX + 10, BY + 2, CALDURA, 2, [4, 4]);
          termo(ctx, 595, 130, 220, 20, 70, f, "sârma");
        } },
      { titlu: "Cuțitul: ascuțit sau ținut deasupra flăcării", nota: "același rezultat, două moduri: lucru mecanic / transfer de căldură",
        desen: function (ctx, t, f) {
          function cutit(x, y, rot, fc, varf) {
            ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
            // lama
            const g = ctx.createLinearGradient(-60, 0, 80, 0);
            g.addColorStop(0, "#d4d9df"); g.addColorStop(varf ? 0.55 : 0.2, "#d4d9df"); g.addColorStop(1, metalCald(fc, [212, 217, 223]));
            ctx.fillStyle = g;
            ctx.beginPath(); ctx.moveTo(-62, -12); ctx.lineTo(50, -12); ctx.quadraticCurveTo(76, -8, 86, 4); ctx.lineTo(-62, 10); ctx.closePath(); ctx.fill();
            ctx.fillStyle = "rgba(255,255,255,0.65)"; ctx.fillRect(-58, -8, 100, 3);      // reflex
            ctx.strokeStyle = "#8a929c"; ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.moveTo(-62, 4); ctx.lineTo(80, 2); ctx.stroke();        // muchia ascuțită
            // mânerul cu nituri
            ctx.fillStyle = "#c9ced6"; ctx.fillRect(-70, -12, 8, 22);
            ctx.fillStyle = "#6b3f1e"; F.rotunjit(ctx, -134, -13, 66, 24, 8); ctx.fill();
            ctx.strokeStyle = "rgba(60,30,10,0.4)"; ctx.beginPath(); ctx.moveTo(-128, -4); ctx.quadraticCurveTo(-100, 0, -74, -6); ctx.stroke();
            punct(ctx, -118, -1, "#d4d9df", 3); punct(ctx, -86, -1, "#d4d9df", 3);
            ctx.restore();
          }
          // stânga: pe piatra de ascuțit
          ctx.fillStyle = "#7b532e"; F.rotunjit(ctx, 30, 378, 250, 26, 6); ctx.fill();
          ctx.fillStyle = "#8f9481"; ctx.fillRect(44, 350, 222, 16);
          ctx.fillStyle = "#b5745a"; ctx.fillRect(44, 364, 222, 14);
          for (let i = 0; i < 40; i++) punct(ctx, 48 + rnd(i) * 214, 352 + rnd(i + 3) * 24, "rgba(60,60,50,0.25)", 1.2);
          const d = Math.sin(t * 6) * 45;
          cutit(160 + d, 334, -0.12, f, false);
          pumn(ctx, 54 + d, 341, 0.55, -0.12, PI - 0.25);
          strai(ctx, 190 + d, 348, 50, f);
          for (let i = 0; i < 6; i++) {                       // pulberea de pe piatră
            const u = (t * 1.8 + i / 6) % 1;
            punct(ctx, 236 + d * 0.3 + u * 30, 352 - Math.sin(u * PI) * 16, "rgba(120,120,110," + (1 - u) + ")", 2);
          }
          valuri(ctx, 190 + d, 320, f, t);
          text(ctx, "lucru mecanic", 155, 440, { marime: 18, culoare: LUCRU, greutate: 800 });
          F.termometru(ctx, 60, 96, 130, (20 + 40 * f) / 100, { latime: 12 });
          text(ctx, Math.round(20 + 40 * f) + " °C", 100, 200, { marime: 15, culoare: f > 0.1 ? CALDURA : GRI, greutate: 800, align: "left" });
          // dreapta: deasupra flăcării
          masa(ctx, 360, 590, 430);
          const vf = spirtiera(ctx, 522, 430, 1.2, t, 1);
          cutit(474, 330, 0, f, true);
          pumn(ctx, 382, 330, 0.55, 0, PI - 0.9);
          strai(ctx, 544, 334, 50, f);
          F.sageata(ctx, 522, vf - 4, 522, 348, { culoare: CALDURA, grosime: 3, cap: 10 });
          valuri(ctx, 548, 310, f, t);
          text(ctx, "transfer de căldură", 470, 470, { marime: 18, culoare: CALDURA, greutate: 800 });
          F.termometru(ctx, 600, 96, 130, (20 + 40 * f) / 100, { latime: 12 });
          text(ctx, Math.round(20 + 40 * f) + " °C", 586, 200, { marime: 15, culoare: f > 0.1 ? CALDURA : GRI, greutate: 800, align: "right" });
          linie(ctx, 320, 110, 320, 470, "rgba(95,101,115,0.35)", 2, [6, 6]);
        } },
    ];

    Deck.animatie(c, function (a) { return {
      reset: function () { st.i = 0; st.tc = 0; },
      draw: function (ctx, t, dt) {
        st.tc += dt;
        const e = EX[st.i];
        const f = F.limita(st.tc / 4);
        const al = F.limita(st.tc / 0.35);
        ctx.save(); ctx.globalAlpha = al;
        e.desen(ctx, t, f, st.tc);
        ctx.restore();
        ctx.save(); ctx.globalAlpha = al;
        text(ctx, (st.i + 1) + " / 5 · " + e.titlu, a.w / 2, 40, { marime: 22, culoare: CERNEALA, greutate: 800 });
        pastila(ctx, [[e.nota]], a.w / 2, 526, { marime: 17, fond: st.i === 4 ? "#5f6573" : LUCRU });
        ctx.restore();
      },
    }; });
  })();

  // =====================================================================
  //  5. Tubul cu eter: frecarea încălzește eterul, vaporii aruncă dopul
  // =====================================================================
  Deck.animatie($("a-tub"), function (a) {
    const PER = 12, TX = 300, TSUS = 170, TJOS = 470, TW = 60, P = 7;
    return function (ctx, t) {
      const s = t % PER;
      ctx.globalAlpha = estompare(s, PER);
      const frec = s > 0.6 && s < 6.6;
      const f = F.limita((s - 0.6) / 5);                  // încălzirea
      const zbor = Math.max(0, s - 6.6);                  // dopul zboară
      // stativul: talpa, tija, mufa cu șurub, brațul și clema
      const gt = ctx.createLinearGradient(0, 528, 0, 550);
      gt.addColorStop(0, "#7d8692"); gt.addColorStop(1, "#4f565f");
      ctx.fillStyle = gt; F.rotunjit(ctx, 60, 528, 280, 22, 6); ctx.fill();
      ctx.fillStyle = "#3f454d"; ctx.fillRect(72, 548, 30, 8); ctx.fillRect(298, 548, 30, 8);
      const gr = ctx.createLinearGradient(108, 0, 124, 0);
      gr.addColorStop(0, "#7f8892"); gr.addColorStop(0.4, "#e3e7eb"); gr.addColorStop(1, "#6f7883");
      ctx.fillStyle = gr; ctx.fillRect(108, 120, 16, 410);
      punct(ctx, 116, 120, "#7f8892", 8);
      ctx.fillStyle = "#4b525b"; F.rotunjit(ctx, 98, 386, 36, 36, 5); ctx.fill();
      ctx.fillStyle = "#2f343a"; ctx.fillRect(78, 399, 20, 8); F.rotunjit(ctx, 66, 392, 14, 22, 4); ctx.fill();
      const gb = ctx.createLinearGradient(0, 398, 0, 410);
      gb.addColorStop(0, "#c9ced6"); gb.addColorStop(1, "#7f8892");
      ctx.fillStyle = gb; ctx.fillRect(134, 398, TX - TW / 2 - P - 18 - 134, 12);
      ctx.fillStyle = "#4b525b"; F.rotunjit(ctx, TX - TW / 2 - P - 18, 386, TW + 2 * P + 36, 36, 8); ctx.fill();
      ctx.fillStyle = "#c19a6b"; ctx.fillRect(TX - TW / 2 - P - 6, 390, TW + 2 * P + 12, 28);
      // tubul de alamă (în secțiune)
      ctx.fillStyle = "rgba(250, 238, 210, 0.95)";
      ctx.fillRect(TX - TW / 2, TSUS, TW, TJOS - TSUS);
      strai(ctx, TX, 330, 110, f);
      // eterul și vaporii
      const nivel = 70 * (1 - 0.5 * neted((s - 4) / 2.6));
      ctx.fillStyle = "rgba(120, 200, 220, 0.75)";
      ctx.fillRect(TX - TW / 2, TJOS - nivel, TW, nivel);
      ctx.fillStyle = "rgba(255,255,255,0.5)"; ctx.fillRect(TX - TW / 2, TJOS - nivel, TW, 3);
      if (f > 0.55) {
        for (let i = 0; i < 10; i++) {
          const u = (t * 1.4 + rnd(i)) % 1;
          ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(TX - 20 + rnd(i + 5) * 40, TJOS - 6 - u * (nivel - 10), 2.5 + u * 2, 0, 2 * PI); ctx.stroke();
        }
      }
      const nv = Math.round(30 * neted((s - 3) / 3.5));
      for (let i = 0; i < nv; i++) {
        const x = TX - 22 + rnd(i + 70) * 44 + Math.sin(t * 10 + i) * 4;
        const y = TSUS + 12 + rnd(i + 90) * (TJOS - nivel - TSUS - 20) + Math.cos(t * 9 + i) * 4;
        punct(ctx, x, y, "rgba(60, 140, 170, 0.75)", 4);
      }
      const ga = ctx.createLinearGradient(TX - TW / 2 - P, 0, TX + TW / 2 + P, 0);
      ga.addColorStop(0, "#8a6a22"); ga.addColorStop(0.08, "#e9c76a"); ga.addColorStop(0.15, "#b8862b");
      ga.addColorStop(0.85, "#b8862b"); ga.addColorStop(0.93, "#e9c76a"); ga.addColorStop(1, "#8a6a22");
      ctx.fillStyle = ga;
      ctx.fillRect(TX - TW / 2 - P, TSUS, P, TJOS - TSUS);
      ctx.fillRect(TX + TW / 2, TSUS, P, TJOS - TSUS);
      F.rotunjit(ctx, TX - TW / 2 - P, TJOS - 2, TW + 2 * P, P + 6, 5); ctx.fill();
      // sfoara înfășurată (răsucită), ale cărei capete sunt trase de mâini
      const d = frec ? Math.sin(t * 10) * 46 : 0;
      const sfoara = function (x1, y1, x2, y2) {
        linie(ctx, x1, y1, x2, y2, "#c9a26b", 6);
        linie(ctx, x1, y1, x2, y2, "#9c7a45", 6, [3, 5]);
      };
      for (let k = 0; k < 3; k++) {
        ctx.strokeStyle = "#c9a26b"; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.ellipse(TX, 300 + k * 14, TW / 2 + P + 3, 6, 0, 0, PI); ctx.stroke();
        ctx.save(); ctx.setLineDash([3, 5]); ctx.strokeStyle = "#9c7a45";
        ctx.beginPath(); ctx.ellipse(TX, 300 + k * 14, TW / 2 + P + 3, 6, 0, 0, PI); ctx.stroke(); ctx.restore();
      }
      sfoara(TX - TW / 2 - P - 3, 300, 190 + d, 282);
      sfoara(TX + TW / 2 + P + 3, 328, 440 + d, 346);
      pumn(ctx, 190 + d, 282, 0.55, 0.08, PI - 0.3);
      pumn(ctx, 440 + d, 346, 0.55, 0.08, PI - 0.3, true);
      if (frec) {
        const sens = Math.cos(t * 10) > 0 ? 1 : -1;      // sensul în care e trasă sfoara acum
        F.sageata(ctx, 300 - sens * 40, 236, 300 + sens * 40, 236, { culoare: LUCRU, grosime: 4, cap: 12 });
        F.scrie(ctx, [["trageți sfoara"]], 300, 218, { marime: 15, greutate: 700, align: "center", culoare: LUCRU });
      }
      // dopul de cauciuc
      const yd = TSUS - 30 - (zbor > 0 ? 420 * zbor : 0);
      const xd = TX + 120 * zbor;
      ctx.save(); ctx.translate(xd, yd); ctx.rotate(zbor * 6);
      const gd = ctx.createLinearGradient(-28, 0, 28, 0);
      gd.addColorStop(0, "#5a2f22"); gd.addColorStop(0.35, "#a0583f"); gd.addColorStop(1, "#4a261b");
      ctx.fillStyle = gd;
      ctx.beginPath(); ctx.moveTo(-28, -14); ctx.lineTo(28, -14); ctx.lineTo(TW / 2 - 2, 30); ctx.lineTo(-TW / 2 + 2, 30); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#b8694d"; ctx.beginPath(); ctx.ellipse(0, -14, 28, 6, 0, 0, 2 * PI); ctx.fill();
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
        // pereții cilindrului, în secțiune (hașurați)
        [X0 - 16, X0 + W].forEach(function (x0) {
          const gw = ctx.createLinearGradient(x0, 0, x0 + 16, 0);
          gw.addColorStop(0, "#7f8892"); gw.addColorStop(0.5, "#c9ced6"); gw.addColorStop(1, "#7f8892");
          ctx.fillStyle = gw; ctx.fillRect(x0, 90, 16, JOS - 90 + 16);
        });
        ctx.fillStyle = "#9aa3ad"; ctx.fillRect(X0 - 16, JOS, W + 32, 16);
        ctx.save();
        ctx.beginPath(); ctx.rect(X0 - 16, 90, 16, JOS - 74); ctx.rect(X0 + W, 90, 16, JOS - 74); ctx.rect(X0 - 16, JOS, W + 32, 16); ctx.clip();
        ctx.strokeStyle = "rgba(60,66,74,0.35)"; ctx.lineWidth = 1.5;
        for (let k = -420; k < 300; k += 11) { ctx.beginPath(); ctx.moveTo(X0 + k, JOS + 20); ctx.lineTo(X0 + k + 440, JOS + 20 - 440); ctx.stroke(); }
        ctx.restore();
        ctx.fillStyle = "#6f7883"; ctx.fillRect(X0 - 26, 82, 26, 10); ctx.fillRect(X0 + W, 82, 26, 10);
        // opritoarele (prinse cu șuruburi); la eliberare sunt trase în afară
        const opr = st.elib ? 22 : 0;
        ctx.fillStyle = "#d9452b";
        F.rotunjit(ctx, X0 - 36 - opr, SUS0 - HP - 16, 48, 13, 3); ctx.fill();
        F.rotunjit(ctx, X0 + W - 12 + opr, SUS0 - HP - 16, 48, 13, 3); ctx.fill();
        punct(ctx, X0 - 26 - opr, SUS0 - HP - 9.5, "#7a1f12", 3); punct(ctx, X0 + W + 26 + opr, SUS0 - HP - 9.5, "#7a1f12", 3);
        // manometrul: presiunea scade când gazul se dilată și se răcește
        const pr = T / V;
        ctx.fillStyle = "#8d96a1"; ctx.fillRect(100, 432, X0 - 16 - 100, 10);
        punct(ctx, 66, 437, "#4b525b", 40);
        punct(ctx, 66, 437, "#fbfaf6", 34);
        ctx.strokeStyle = "#5f6670"; ctx.lineWidth = 2;
        for (let k = 0; k <= 8; k++) {
          const q = PI * 0.75 + k * PI * 1.5 / 8;
          ctx.beginPath(); ctx.moveTo(66 + 26 * Math.cos(q), 437 + 26 * Math.sin(q)); ctx.lineTo(66 + 32 * Math.cos(q), 437 + 32 * Math.sin(q)); ctx.stroke();
        }
        const qa = PI * 0.75 + PI * 1.5 * F.limita(pr / 1.25);
        linie(ctx, 66, 437, 66 + 26 * Math.cos(qa), 437 + 26 * Math.sin(qa), ROSU, 3);
        punct(ctx, 66, 437, "#3f454d", 5);
        text(ctx, "manometrul", 66, 500, { marime: 14 });
        // pistonul cu greutatea
        const gp = ctx.createLinearGradient(X0, 0, X0 + W, 0);
        gp.addColorStop(0, "#8d96a1"); gp.addColorStop(0.5, "#d4d9df"); gp.addColorStop(1, "#8d96a1");
        ctx.fillStyle = gp;
        ctx.fillRect(X0 + 2, ySus - HP, W - 4, HP);
        ctx.fillStyle = "#4b525b"; ctx.fillRect(X0 + 2, ySus - HP + 9, W - 4, 3); ctx.fillRect(X0 + 2, ySus - HP + 18, W - 4, 3);
        // greutatea de fontă, cu mâner
        const gx = X0 + 60, gy = ySus - HP - 62;
        const gg = ctx.createLinearGradient(gx, 0, gx + 100, 0);
        gg.addColorStop(0, "#2e3238"); gg.addColorStop(0.35, "#6b727b"); gg.addColorStop(1, "#2a2e33");
        ctx.fillStyle = gg;
        ctx.beginPath(); ctx.moveTo(gx, gy + 62); ctx.lineTo(gx + 100, gy + 62); ctx.lineTo(gx + 86, gy + 12); ctx.lineTo(gx + 14, gy + 12); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "#2e3238"; ctx.lineWidth = 8;
        ctx.beginPath(); ctx.arc(gx + 50, gy + 12, 16, PI, 2 * PI); ctx.stroke();
        text(ctx, "5 kg", gx + 50, gy + 46, { marime: 17, culoare: "#fff" });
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
    const R = 40, LB = 130, WX = 572, WY = 300, ROD = 124, RV = 78;
    function nituri(ctx, x, y1, y2, pas) { for (let y = y1; y <= y2; y += pas) punct(ctx, x, y, "rgba(60,25,10,0.55)", 2.4); }
    return function (ctx, t) {
      const th = t * 2.0;
      const sn = Math.sin(th), cs = Math.cos(th);
      const cxX = WX + R * cs - Math.sqrt(LB * LB - R * R * sn * sn);   // capul de cruce
      const pinX = WX + R * cs, pinY = WY + R * sn;                       // butonul manivelei
      const pX = cxX - ROD;                                               // mijlocul pistonului
      const spreDreapta = sn < 0;

      // podeaua
      ctx.fillStyle = "#d8cfc0"; ctx.fillRect(0, 470, 660, 8);

      // focarul de cărămidă cu foc
      ctx.fillStyle = "#b5523a"; ctx.fillRect(40, 388, 200, 82);
      ctx.strokeStyle = "#ead9c6"; ctx.lineWidth = 2;
      for (let r = 0; r < 6; r++) {
        const y = 388 + r * 14;
        ctx.beginPath(); ctx.moveTo(40, y); ctx.lineTo(240, y); ctx.stroke();
        for (let x = 40 + (r % 2 ? 20 : 0); x < 240; x += 40) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 14); ctx.stroke(); }
      }
      ctx.fillStyle = "#2a1a14"; F.rotunjit(ctx, 86, 404, 108, 60, 10); ctx.fill();
      ctx.save(); F.rotunjit(ctx, 86, 404, 108, 60, 10); ctx.clip();
      strai(ctx, 140, 462, 70, 1);
      foc(ctx, 140, 462, 90, 70, t, 1);
      for (let i = 0; i < 9; i++) { ctx.fillStyle = i % 2 ? "#3a2a22" : "#1c1410"; ctx.beginPath(); ctx.arc(98 + i * 11, 460 - (i % 3) * 3, 7, 0, 2 * PI); ctx.fill(); }
      ctx.restore();
      text(ctx, "focarul", 140, 401, { marime: 13, culoare: "#fff" });

      // coșul cu fum
      ctx.fillStyle = "#3f454d"; ctx.fillRect(58, 128, 22, 108); ctx.fillRect(52, 120, 34, 10);
      for (let i = 0; i < 5; i++) {
        const u = (t * 0.35 + i / 5) % 1;
        ctx.fillStyle = "rgba(80,80,85," + 0.45 * (1 - u) + ")";
        ctx.beginPath(); ctx.arc(69 + u * 30 + Math.sin(t + i) * 5, 112 - u * 70, 8 + u * 18, 0, 2 * PI); ctx.fill();
      }
      text(ctx, "coșul", 92, 150, { marime: 14, align: "left" });

      // cazanul (cilindru orizontal, nituit) cu fereastră în secțiune
      const gcz = ctx.createLinearGradient(0, 232, 0, 390);
      gcz.addColorStop(0, "#9b4528"); gcz.addColorStop(0.3, "#d27a4f"); gcz.addColorStop(1, "#7a321b");
      F.rotunjit(ctx, 34, 232, 212, 158, 50); ctx.fillStyle = gcz; ctx.fill();
      [74, 140, 206].forEach(function (x) {
        ctx.fillStyle = "rgba(90,35,15,0.45)"; ctx.fillRect(x - 5, 233, 10, 156);
        nituri(ctx, x, 244, 380, 14);
      });
      // domul și manometrul
      ctx.fillStyle = "#a94d2c"; F.rotunjit(ctx, 168, 206, 44, 34, 14); ctx.fill();
      ctx.fillStyle = "#6f7883"; ctx.fillRect(108, 214, 5, 20);
      ctx.fillStyle = "#f4f1ea"; ctx.beginPath(); ctx.arc(110, 204, 14, 0, 2 * PI); ctx.fill();
      ctx.strokeStyle = "#4b525b"; ctx.lineWidth = 3; ctx.stroke();
      const ac = -PI * 0.2 + 0.12 * Math.sin(t * 3);
      linie(ctx, 110, 204, 110 + 10 * Math.cos(ac), 204 + 10 * Math.sin(ac), ROSU, 2);
      // fereastra: apa care fierbe și aburii de deasupra
      ctx.save(); F.rotunjit(ctx, 60, 262, 160, 108, 14); ctx.clip();
      ctx.fillStyle = "#eef2f6"; ctx.fillRect(60, 262, 160, 108);
      ctx.fillStyle = "rgba(90,160,230,0.75)"; ctx.fillRect(60, 318, 160, 52);
      for (let i = 0; i < 12; i++) {
        const u = (t * 1.1 + rnd(i)) % 1;
        ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(66 + rnd(i + 3) * 148, 366 - u * 50, 2.5 + u * 2, 0, 2 * PI); ctx.stroke();
      }
      for (let i = 0; i < 14; i++) {
        const x = 66 + rnd(i + 20) * 148 + Math.sin(t * 6 + i) * 6, y = 270 + rnd(i + 40) * 42 + Math.cos(t * 5 + i) * 4;
        punct(ctx, x, y, "rgba(120,140,160,0.7)", 3);
      }
      ctx.restore();
      ctx.strokeStyle = "#5a2614"; ctx.lineWidth = 4; F.rotunjit(ctx, 60, 262, 160, 108, 14); ctx.stroke();
      text(ctx, "cazanul", 140, 254, { marime: 14, culoare: "#fff" });
      text(ctx, "aburi", 140, 300, { marime: 13, culoare: "#3d6fc4" });
      text(ctx, "apă", 140, 352, { marime: 13, culoare: "#fff" });

      // conducta de abur cu robinet
      ctx.strokeStyle = "#8d96a1"; ctx.lineWidth = 12; ctx.lineJoin = "round";
      ctx.beginPath(); ctx.moveTo(190, 208); ctx.lineTo(190, 172); ctx.lineTo(330, 172); ctx.lineTo(330, 214); ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.45)"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(187, 206); ctx.lineTo(187, 169); ctx.lineTo(327, 169); ctx.stroke();
      for (let i = 0; i < 7; i++) {
        const p = ((t * 0.9 + i / 7) % 1) * 218, x = p < 36 ? 190 : p < 176 ? 190 + (p - 36) : 330, y = p < 36 ? 208 - p : p < 176 ? 172 : 172 + (p - 176);
        punct(ctx, x, y, "rgba(255,255,255,0.95)", 3.2);
      }
      ctx.strokeStyle = "#c0392b"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(262, 158, 11, 0, 2 * PI); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(251, 158); ctx.lineTo(273, 158); ctx.moveTo(262, 147); ctx.lineTo(262, 169); ctx.stroke();
      ctx.fillStyle = "#6f7883"; ctx.fillRect(258, 166, 8, 6);
      text(ctx, "aburi", 262, 138, { marime: 15, culoare: "#3d6fc4" });

      // cilindrul: sertarul de distribuție, corpul, camerele
      const gm = ctx.createLinearGradient(0, 212, 0, 246);
      gm.addColorStop(0, "#c9ced6"); gm.addColorStop(1, "#8d96a1");
      ctx.fillStyle = gm; F.rotunjit(ctx, 284, 212, 102, 36, 6); ctx.fill();
      ctx.fillStyle = "#4b525b"; ctx.fillRect(362, 140, 10, 74);                       // țeava de evacuare
      const gc = ctx.createLinearGradient(0, 246, 0, 356);
      gc.addColorStop(0, "#b4bcc6"); gc.addColorStop(0.4, "#e6e9ed"); gc.addColorStop(1, "#7f8892");
      ctx.fillStyle = gc; F.rotunjit(ctx, 260, 246, 140, 110, 8); ctx.fill();
      ctx.fillStyle = "#6f7883"; ctx.fillRect(254, 250, 8, 102);
      [258, 276, 296, 316, 334, 350].forEach(function (y, i) { if (i) punct(ctx, 258, y - 26, "#3f454d", 2.5); });
      // interiorul (secțiune)
      const st = spreDreapta ? ["#cfe0f5", "#f3f5f7"] : ["#f3f5f7", "#cfe0f5"];
      ctx.fillStyle = st[0]; ctx.fillRect(270, 258, pX - 8 - 270, 84);
      ctx.fillStyle = st[1]; ctx.fillRect(pX + 8, 258, 390 - pX - 8, 84);
      // moleculele aburului: dese și rapide în camera cu abur proaspăt
      for (let i = 0; i < 26; i++) {
        const stg = i < 13;
        const plin = stg === spreDreapta;
        if (!plin && i % 3) continue;
        const x0 = stg ? 272 : pX + 10, x1 = stg ? pX - 10 : 388;
        const v = plin ? 14 : 5;
        const x = x0 + (x1 - x0) * (0.5 + 0.45 * Math.sin(t * v * (0.6 + rnd(i)) + i * 3));
        const y = 262 + 76 * (0.5 + 0.45 * Math.cos(t * v * (0.5 + rnd(i + 9)) + i));
        punct(ctx, x, y, plin ? "rgba(60,120,200,0.8)" : "rgba(140,150,160,0.6)", 3);
      }
      // canalele de admisie
      ctx.fillStyle = spreDreapta ? "#cfe0f5" : "#e3e7eb"; ctx.fillRect(282, 244, 10, 16);
      ctx.fillStyle = spreDreapta ? "#e3e7eb" : "#cfe0f5"; ctx.fillRect(368, 244, 10, 16);
      // pistonul cu segmenți
      const gp = ctx.createLinearGradient(pX - 8, 0, pX + 8, 0);
      gp.addColorStop(0, "#7f8892"); gp.addColorStop(0.5, "#dfe3e8"); gp.addColorStop(1, "#7f8892");
      ctx.fillStyle = gp; ctx.fillRect(pX - 8, 258, 16, 84);
      ctx.fillStyle = "#4b525b"; ctx.fillRect(pX - 5, 258, 2, 84); ctx.fillRect(pX + 3, 258, 2, 84);
      const fx = spreDreapta ? 1 : -1;
      F.sageata(ctx, pX - fx * 26, 286, pX + fx * 2, 286, { culoare: LUCRU, grosime: 3, cap: 9 });
      text(ctx, "cilindrul", 330, 376, { marime: 15 });
      // garnitura, ghidajele, tija și capul de cruce
      ctx.fillStyle = "#4b525b"; ctx.fillRect(398, 288, 10, 24);
      ctx.fillStyle = "#9aa3ad"; ctx.fillRect(408, 282, 96, 5); ctx.fillRect(408, 313, 96, 5);
      ctx.fillStyle = "#e1e5ea"; ctx.fillRect(pX + 8, 296, cxX - pX - 8, 8);
      ctx.fillStyle = "#4b525b"; F.rotunjit(ctx, cxX - 10, 287, 20, 26, 3); ctx.fill();
      // suportul roții
      ctx.fillStyle = "#5b636c";
      ctx.beginPath(); ctx.moveTo(WX - 22, WY); ctx.lineTo(WX - 52, 470); ctx.lineTo(WX + 52, 470); ctx.lineTo(WX + 22, WY); ctx.closePath(); ctx.fill();
      // volantul: obada, spițele (se rotesc la fel ca manivela)
      ctx.save(); ctx.translate(WX, WY); ctx.rotate(th);
      ctx.strokeStyle = "#3d434b"; ctx.lineWidth = 14;
      ctx.beginPath(); ctx.arc(0, 0, RV, 0, 2 * PI); ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.25)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, RV - 4, 0, 2 * PI); ctx.stroke();
      ctx.strokeStyle = "#4b525b"; ctx.lineWidth = 6;
      for (let k = 0; k < 6; k++) { const q = k * PI / 3 + PI / 6; ctx.beginPath(); ctx.moveTo(14 * Math.cos(q), 14 * Math.sin(q)); ctx.lineTo((RV - 6) * Math.cos(q), (RV - 6) * Math.sin(q)); ctx.stroke(); }
      // brațul manivelei
      ctx.strokeStyle = "#8d96a1"; ctx.lineWidth = 16; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(R, 0); ctx.stroke();
      ctx.restore();
      punct(ctx, WX, WY, "#2f343a", 14); punct(ctx, WX, WY, "#8d96a1", 6);
      // biela
      ctx.save(); ctx.lineCap = "round"; ctx.strokeStyle = "#6f7883"; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(cxX, 300); ctx.lineTo(pinX, pinY); ctx.stroke(); ctx.restore();
      punct(ctx, cxX, 300, "#2f343a", 5);
      punct(ctx, pinX, pinY, "#c95a1c", 7);
      // sensul de rotație
      ctx.strokeStyle = "#3d6fc4"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(WX, WY, 94, -PI * 0.9, -PI * 0.64); ctx.stroke();
      F.sageata(ctx, WX + 94 * Math.cos(-PI * 0.66), WY + 94 * Math.sin(-PI * 0.66), WX + 94 * Math.cos(-PI * 0.6), WY + 94 * Math.sin(-PI * 0.6), { culoare: "#3d6fc4", grosime: 3, cap: 11 });
      text(ctx, "roata (volantul)", WX + 20, 196, { marime: 15 });
      // aburul evacuat, în pufuri
      const fz = (th / PI) % 1;
      for (let i = 0; i < 3; i++) {
        const u = (fz + i / 3) % 1;
        ctx.fillStyle = "rgba(205,210,216," + 0.75 * (1 - u) + ")";
        ctx.beginPath(); ctx.arc(367 + u * 24, 134 - u * 80, 8 + 18 * u, 0, 2 * PI); ctx.fill();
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
  function iconita(ctx, i, x, y, c, t) {
    ctx.save();
    if (i === 0) {
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.moveTo(x, y - 18 - 2 * Math.sin(t * 9)); ctx.quadraticCurveTo(x + 14, y - 2, x + 9, y + 12);
      ctx.quadraticCurveTo(x, y + 18, x - 9, y + 12); ctx.quadraticCurveTo(x - 14, y - 2, x, y - 18 - 2 * Math.sin(t * 9)); ctx.fill();
      ctx.globalAlpha *= 0.5; ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.ellipse(x, y + 6, 4, 7, 0, 0, 2 * PI); ctx.fill();
    } else if (i === 1) {
      for (let k = -1; k <= 1; k++) unda(ctx, x + k * 10, y + 14, -PI / 2, 28, t * 6 + k, c, 3, 3);
    } else if (i === 2) {
      ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.strokeRect(x - 15, y - 15, 30, 30);
      for (let k = 0; k < 5; k++) punct(ctx, x - 8 + rnd(k) * 16 + Math.sin(t * 12 + k) * 3, y - 8 + rnd(k + 7) * 16 + Math.cos(t * 11 + k) * 3, c, 3);
    } else if (i === 3) {
      ctx.strokeStyle = c; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x - 13, y - 18); ctx.lineTo(x - 13, y + 18); ctx.moveTo(x + 13, y - 18); ctx.lineTo(x + 13, y + 18); ctx.stroke();
      const yp = y + 4 * Math.sin(t * 4);
      ctx.fillStyle = c; ctx.fillRect(x - 11, yp - 4, 22, 9);
      ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, yp + 5); ctx.lineTo(x, y + 18); ctx.stroke();
    } else {
      ctx.strokeStyle = c; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, y, 15, 0, 2 * PI); ctx.stroke();
      ctx.lineWidth = 2;
      for (let k = 0; k < 5; k++) { const q = t * 2 + k * 2 * PI / 5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 14 * Math.cos(q), y + 14 * Math.sin(q)); ctx.stroke(); }
    }
    ctx.restore();
  }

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
        F.scrie(ctx, p.t, x + w / 2 + 22, y + h / 2 + 7, { marime: 17, greutate: 800, align: "center", culoare: act ? "#ffffff" : p.c });
        iconita(ctx, i, x + 34, y + h / 2, act ? "#ffffff" : p.c, t);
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
