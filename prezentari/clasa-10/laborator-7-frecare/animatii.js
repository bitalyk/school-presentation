/* Simulările pentru lucrarea de laborator nr. 7 „Studiul legilor frecării și determinarea coeficientului
   de frecare la alunecare” (clasa a 10-a).
   1) corpul tras pe masă cu un dinamometru (mâna nu trage perfect uniform);
   2) planul înclinat: scândura se ridică încet, ciocănind ușor; H și L se măsoară cu o mică eroare. */
(function () {
  "use strict";

  const F = window.Fizica;
  const $ = function (id) { return document.getElementById(id); };
  const CERNEALA = "#1f2430";
  const GRI = "#5f6573";
  const TEAL = "#0f8a79";
  const ROSU = "#e0314b";
  const FORTA = "#2f7fd6";
  const FRECARE = "#e07a1f";
  const VITEZA = "#2e9e5b";
  const GREUTATE = "#7a4fc4";
  const SANS = "'Fizica Sans', system-ui, sans-serif";
  const G = 9.8;

  function gauss() {
    let u = 0;
    while (!u) u = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random());
  }
  function medie(a) { return a.reduce(function (s, v) { return s + v; }, 0) / a.length; }
  function aleator(a, b) { return a + Math.random() * (b - a); }
  function text(ctx, t, x, y, o) {
    o = o || {};
    ctx.font = (o.greutate || 600) + " " + (o.marime || 16) + "px " + SANS;
    ctx.fillStyle = o.culoare || CERNEALA;
    ctx.textAlign = o.align || "left";
    ctx.textBaseline = o.baza || "alphabetic";
    ctx.fillText(t, x, y);
  }
  function eticheta(ctx, t, x, y, culoare) {
    ctx.font = "700 17px " + SANS;
    const w = ctx.measureText(t).width + 24;
    ctx.fillStyle = culoare;
    F.rotunjit(ctx, x - w / 2, y - 15, w, 30, 15);
    ctx.fill();
    text(ctx, t, x, y + 1, { culoare: "#fff", align: "center", baza: "middle", greutate: 700, marime: 17 });
  }
  function lemn(ctx, x, y, w, h, c1, c2) {
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, c1); g.addColorStop(1, c2);
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = "rgba(120,70,20,0.18)";
    ctx.lineWidth = 1.2;
    for (let i = 1; i < 4; i++) {
      const yy = y + (h * i) / 4;
      ctx.beginPath();
      ctx.moveTo(x + 4, yy);
      ctx.bezierCurveTo(x + w * 0.3, yy - 3, x + w * 0.6, yy + 3, x + w - 4, yy - 1);
      ctx.stroke();
    }
  }
  function masaDeLucru(ctx, sus, w, h) {
    lemn(ctx, 0, sus, w, h - sus, "#e8d0a4", "#d7b886");
    ctx.fillStyle = "#c9a56f";
    ctx.fillRect(0, sus, w, 4);
  }
  function corpMarcat(ctx, x, y, w, h) {
    const g = ctx.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, "#a77d22"); g.addColorStop(0.45, "#f3d47c"); g.addColorStop(1, "#9c741c");
    ctx.fillStyle = g;
    F.rotunjit(ctx, x, y, w, h, 5);
    ctx.fill();
    text(ctx, "100 g", x + w / 2, y + h / 2 + 1, { marime: 12, greutate: 700, culoare: "#5c4310", align: "center", baza: "middle" });
  }

  // coeficienții „adevărați” — noi la fiecare deschidere a paginii
  const MU_LEMN = aleator(0.3, 0.36);
  const MU_ABRAZIV = aleator(0.5, 0.58);

  // =====================================================================
  //  1. Corpul tras pe masă cu dinamometrul
  // =====================================================================
  (function () {
    const W = 920, H = 600;
    const SUS = 430;            // fața mesei
    const P = 600;              // pixeli pe metru
    const BW = 190, BH = 84;    // corpul de lemn
    const M_CORP = 0.12;        // kg
    const KD = 10;              // N/m — resortul dinamometrului (60 px pe 1 N)
    const PXN = P / KD;         // px de alungire pentru 1 N
    const D0 = 360;             // distanța cârlig–inel când resortul nu e întins
    const LUNG = 300;           // carcasa dinamometrului
    const MU = MU_LEMN, MU_S = MU_LEMN * 1.2;
    const START = 120;
    const SA = 90;              // px pe 1 N pentru săgețile forțelor

    const st = {
      xb: START, v: 0,          // corpul (px, m/s)
      xh: START + BW + D0,      // inelul tras de mână (px)
      vh: 0,
      n: 0,                     // corpuri de 100 g puse deasupra
      auto: false, tAuto: 0,
      mana: null,               // tragerea cu mouse-ul
      istoric: [],              // indicațiile din ultima secundă de mișcare
      F: 0, Fafis: 0,
      note: [null, null, null, null],
    };
    const masa = function () { return M_CORP + 0.1 * st.n; };

    function pas(dt, t) {
      const n = 10, h = dt / n;
      const m = masa(), N = m * G;
      const c = 2 * 0.8 * Math.sqrt(KD * m);
      for (let i = 0; i < n; i++) {
        if (st.auto) {
          st.tAuto += h;
          const u = st.tAuto;
          st.vh = 0.05 * (1 + 0.2 * Math.sin(2 * Math.PI * 0.55 * u) + 0.12 * Math.sin(2 * Math.PI * 1.7 * u + 1.3));
          st.xh += st.vh * P * h;
        }
        const e = (st.xh - st.xb - BW - D0) / P;          // m
        const Fr = KD * e + c * (st.vh - st.v);
        st.F = KD * e;
        if (st.v <= 0) {
          st.v = 0;
          if (Fr > MU_S * N) st.v = 1e-4;
        }
        if (st.v > 0) {
          st.v += ((Fr - MU * N) / m) * h;
          if (st.v < 0) st.v = 0;
          st.xb += st.v * P * h;
        }
      }
      if (!st.auto && !st.mana) st.vh *= Math.exp(-dt * 8);
      // capătul mesei
      if (st.xh > W - 30) { st.xh = W - 30; if (st.auto) oprire("Capătul mesei — apăsați „Înapoi la start”."); }
      st.Fafis += (st.F - st.Fafis) * (1 - Math.exp(-dt * 12));
      if (st.v > 0.01) { st.istoric.push([t, st.F]); }
      while (st.istoric.length && st.istoric[0][0] < t - 1.2) st.istoric.shift();
    }

    function sageataEt(ctx, x1, y1, x2, y2, culoare, parti, ex, ey) {
      F.sageata(ctx, x1, y1, x2, y2, { culoare: culoare, grosime: 4, cap: 14 });
      F.scrie(ctx, parti, ex, ey, { marime: 22, align: "center", culoare: culoare });
    }

    function deseneaza(ctx, t) {
      masaDeLucru(ctx, SUS, W, H);
      const xb = st.xb, yb = SUS - BH;
      // corpul și masele de deasupra
      lemn(ctx, xb, yb, BW, BH, "#e2a868", "#c98a47");
      ctx.strokeStyle = "#a86f33"; ctx.lineWidth = 2; ctx.strokeRect(xb, yb, BW, BH);
      for (let i = 0; i < st.n; i++) corpMarcat(ctx, xb + BW / 2 - 32, yb - 37 * (i + 1), 64, 36);
      // cârligul, tija și carcasa dinamometrului
      const yh = SUS - BH / 2;
      const xc = xb + BW;
      ctx.strokeStyle = "#475161"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(xc + 7, yh, 7, 0, 2 * Math.PI); ctx.stroke();
      const xH0 = st.xh - LUNG;                         // capătul din stânga al carcasei
      ctx.beginPath(); ctx.moveTo(xc + 12, yh); ctx.lineTo(xH0 + 30, yh); ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = TEAL; ctx.lineWidth = 2.5;
      F.rotunjit(ctx, xH0, yh - 22, LUNG, 44, 11); ctx.fill(); ctx.stroke();
      // scala: 0 N în dreapta, valorile cresc spre stânga (tija iese din carcasă)
      const x0N = xH0 + LUNG - 46;
      ctx.strokeStyle = "#3b3f46"; ctx.fillStyle = "#3b3f46";
      for (let k = 0; k <= 40; k++) {
        const x = x0N - (k / 10) * PXN;
        if (x < xH0 + 8) break;
        const l = k % 10 === 0 ? 15 : k % 5 === 0 ? 11 : 6;
        ctx.lineWidth = k % 10 === 0 ? 2 : 1.2;
        ctx.beginPath(); ctx.moveTo(x, yh - 21); ctx.lineTo(x, yh - 21 + l); ctx.stroke();
        if (k % 10 === 0) text(ctx, String(k / 10), x, yh + 12, { marime: 16, greutate: 700, align: "center", baza: "middle", culoare: "#3b3f46" });
      }
      text(ctx, "N", xH0 + LUNG - 20, yh + 12, { marime: 16, greutate: 700, align: "center", baza: "middle", culoare: "#3b3f46" });
      // resortul din carcasă și acul
      const xa = x0N - st.F * PXN;
      ctx.strokeStyle = "#8b929e"; ctx.lineWidth = 1.6;
      ctx.beginPath();
      const sp = 9, x1 = xa, x2 = xH0 + LUNG - 10;
      for (let i = 0; i <= sp * 10; i++) {
        const u = i / (sp * 10);
        ctx.lineTo(x1 + (x2 - x1) * u, yh - 4 + 5 * Math.sin(u * sp * 2 * Math.PI));
      }
      ctx.stroke();
      ctx.strokeStyle = ROSU; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(xa, yh - 21); ctx.lineTo(xa, yh + 2); ctx.stroke();
      // inelul de care trage mâna
      ctx.strokeStyle = TEAL; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(st.xh + 18, yh, 16, 0, 2 * Math.PI); ctx.stroke();
      if (!st.auto && !st.mana && st.xb < START + 4) {
        text(ctx, "trageți de inel →", st.xh - 20, yh + 58, { marime: 17, culoare: GRI, align: "center" });
      }

      // forțele
      const N = masa() * G;
      const miscare = st.v > 0.002;
      const Ffr = miscare ? MU * N : Math.min(Math.max(st.F, 0), MU_S * N);
      if (st.F > 0.02) sageataEt(ctx, xc + 2, yh - 40, xc + 2 + st.F * SA, yh - 40, FORTA, [["F", "v"]], xc + 14 + st.F * SA, yh - 54);
      if (Ffr > 0.02) {
        const xm = xb + BW / 2;
        F.sageata(ctx, xm, SUS - 1, xm - Ffr * SA, SUS - 1, { culoare: FRECARE, grosime: 5, cap: 15 });
        F.scrie(ctx, [["F", "v"], ["fr", "sub"]], xm - (Ffr * SA) / 2, SUS + 40, { marime: 24, align: "center", culoare: FRECARE });
      }
      if (miscare) {
        const yv = yb - 37 * st.n - 26;
        sageataEt(ctx, xb + BW / 2 - 40, yv, xb + BW / 2 + 30 + st.v * 500, yv, VITEZA, [["v", "v"]], xb + BW / 2 + 50 + st.v * 500, yv - 8);
      }
      // indicația, citită ca de un elev (cu două zecimale)
      const xi = Math.min(Math.max(xH0 + LUNG / 2, 200), W - 190);
      const fondI = "#ffffff";
      ctx.fillStyle = fondI; ctx.strokeStyle = "#cfd6dc"; ctx.lineWidth = 2;
      F.rotunjit(ctx, xi - 170, 40, 340, 64, 16); ctx.fill(); ctx.stroke();
      F.scrie(ctx, [["Dinamometrul: "], ["F", "i"], [" = " + F.numar(Math.max(0, st.Fafis), 2) + " N"]], xi, 82, { marime: 27, align: "center" });
      text(ctx, miscare ? "corpul se mișcă" : "corpul stă", xi, 134, { marime: 18, culoare: miscare ? VITEZA : GRI, align: "center" });
    }

    // ---------- interacțiune ----------
    const canvas = $("sim-orizontal");
    canvas.classList.add("interactiv");
    function poz(e) {
      const r = canvas.getBoundingClientRect();
      return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H];
    }
    const peInel = function (p) { return Math.hypot(p[0] - st.xh - 18, p[1] - (SUS - BH / 2)) < 38; };
    canvas.addEventListener("pointerdown", function (e) {
      const p = poz(e);
      if (!peInel(p)) return;
      st.auto = false; butonAuto();
      st.mana = { dx: st.xh - p[0], x: st.xh, t: performance.now() };
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* evenimente sintetice */ }
      canvas.classList.add("trage");
      e.preventDefault();
    });
    canvas.addEventListener("pointermove", function (e) {
      const p = poz(e);
      if (!st.mana) { canvas.classList.toggle("prinde", peInel(p)); return; }
      const x = F.limita(p[0] + st.mana.dx, st.xb + BW + D0 - 2, W - 30);
      const acum = performance.now();
      const dt = Math.max(1, acum - st.mana.t) / 1000;
      st.vh = st.vh * 0.6 + (((x - st.xh) / P) / dt) * 0.4;
      st.xh = x;
      st.mana.t = acum;
    });
    function gata() { if (st.mana) { st.mana = null; canvas.classList.remove("trage"); } }
    canvas.addEventListener("pointerup", gata);
    canvas.addEventListener("pointercancel", gata);

    // ---------- butoane și tabel ----------
    const mesaj = $("mesaj-1");
    function scrieMesaj(t) { mesaj.textContent = t; }
    function oprire(t) { st.auto = false; st.vh = 0; butonAuto(); if (t) scrieMesaj(t); }
    function butonAuto() { $("trage-uniform").textContent = st.auto ? "Oprește" : "Trage uniform"; }
    function tabel(nou) {
      let h = "<tr><th>Masele puse pe corp</th>";
      for (let i = 0; i < 4; i++) h += "<th" + (i === st.n ? ' class="coloana-activa"' : "") + ">" + (i === 0 ? "—" : i * 100 + " g") + "</th>";
      h += "</tr><tr><th>Indicația <i>F</i>, N</th>";
      for (let i = 0; i < 4; i++) h += "<td" + (nou === i ? ' class="nou"' : "") + ">" + (st.note[i] === null ? "" : F.numar(st.note[i], 2)) + "</td>";
      $("tabel-1").innerHTML = h + "</tr>";
    }
    $("trage-uniform").addEventListener("click", function () {
      this.blur();
      if (st.auto) { oprire(); return; }
      if (st.xh > W - 40) { scrieMesaj("Corpul a ajuns la capătul mesei — apăsați „Înapoi la start”."); return; }
      st.auto = true; st.tAuto = 0; butonAuto(); scrieMesaj("");
    });
    $("inapoi").addEventListener("click", function () {
      this.blur();
      oprire();
      st.xb = START; st.v = 0; st.xh = START + BW + D0; st.istoric = [];
      scrieMesaj("");
    });
    function schimbaMase(d) {
      const n = F.limita(st.n + d, 0, 3);
      if (n === st.n) return;
      st.n = n;
      st.istoric = [];
      tabel();
      scrieMesaj(n ? "Pe corp: " + n * 100 + " g. Trageți din nou uniform și notați indicația." : "Corpul fără mase marcate.");
    }
    $("pune-masa").addEventListener("click", function () { this.blur(); schimbaMase(1); });
    $("ia-masa").addEventListener("click", function () { this.blur(); schimbaMase(-1); });
    $("noteaza").addEventListener("click", function () {
      this.blur();
      if (st.istoric.length < 20) { scrieMesaj("Mai întâi trageți corpul uniform, apoi notați indicația dinamometrului."); return; }
      // valoarea medie din ultima secundă, citită la jumătate de diviziune (0,05 N)
      const v = Math.round(medie(st.istoric.map(function (p) { return p[1]; })) * 20) / 20;
      st.note[st.n] = v;
      tabel(st.n);
      scrieMesaj("Notat: F = " + F.numar(v, 2) + " N" + (st.n ? " (cu " + st.n * 100 + " g pe corp)." : " (corpul singur)."));
    });
    $("concluzie").addEventListener("click", function () {
      this.blur();
      const da = document.body.classList.toggle("cu-concluzie");
      this.textContent = da ? "Ascunde răspunsurile" : "Arată răspunsurile";
    });
    tabel();

    Deck.animatie(canvas, function () {
      return function (ctx, t, dt) { pas(dt, t); deseneaza(ctx, t); };
    });
  })();

  // =====================================================================
  //  2. Planul înclinat
  // =====================================================================
  (function () {
    const W = 860, H = 712;
    const SUS = 596;            // fața mesei
    const HX = 58;              // capătul de jos al scândurii (sprijinit pe masă)
    const S = 700;              // pixeli pe metru
    const LS = 1.0;             // lungimea scândurii, m
    const GROS = 16;            // grosimea scândurii, px
    const HMAX = 0.62;          // m
    const S0 = 0.66;            // unde e pus corpul (m de la capătul de jos)
    const SMIN = 0.045;         // opritorul
    const V_LENT = 0.035;       // m/s — alunecarea lentă, uniformă, când ciocănim
    const SIG = 0.0012;         // m — eroarea de citire a riglei
    const SUPR = [
      { nume: "lemn-lemn (S₁)", et: "lemn-lemn (S<sub>1</sub>)", mu: MU_LEMN, h: 44, abraziv: false },
      { nume: "lemn-lemn (S₂ < S₁)", et: "lemn-lemn (S<sub>2</sub>&lt;S<sub>1</sub>)", mu: MU_LEMN, h: 80, abraziv: false },
      { nume: "lemn-hârtie abrazivă", et: "lemn-alt tip de suprafață (hârtie abrazivă)", mu: MU_ABRAZIV, h: 44, abraziv: true },
    ];
    const BW = 112;

    const st = {
      Hm: 0,                    // înălțimea capătului ridicat, m
      s: S0, v: 0,
      sup: 0,
      ciocan: true,
      delta: 0,                 // cât de devreme / târziu „vede” elevul că pornește corpul
      pornit: false, misca: false, jos: false, acc: 0,
      ridica: 0,                // +1 / −1 cât timp e ținut apăsat un buton
      coboaraTot: false,
      mana: null,
      masura: null,             // { H, L }
      date: [[], [], []],
      real: false,
    };
    function delta() { st.delta = gauss() * 0.035; }
    delta();

    function unghi() { return Math.asin(F.limita(st.Hm / LS, 0, 0.99)); }
    function pas(dt) {
      if (st.ridica) st.Hm = F.limita(st.Hm + st.ridica * (st.ridica > 0 ? 0.03 : 0.1) * dt, 0, HMAX);
      if (st.coboaraTot) { st.Hm = Math.max(0, st.Hm - 0.35 * dt); if (st.Hm === 0) st.coboaraTot = false; }
      const sup = SUPR[st.sup];
      const a = unghi(), tg = Math.tan(a);
      const prag = st.ciocan ? sup.mu * (1 + st.delta) : sup.mu * 1.35 * (1 + st.delta / 2);
      const n = 8, h = dt / n;
      st.acc = G * (Math.sin(a) - sup.mu * Math.cos(a));
      for (let i = 0; i < n; i++) {
        if (!st.misca && !st.jos && tg >= prag) { st.misca = true; st.pornit = true; }
        if (!st.misca) break;
        if (st.ciocan && tg >= prag) st.v = Math.max(st.v + st.acc * h, V_LENT);
        else st.v += st.acc * h;
        if (st.v <= 0) { st.v = 0; st.misca = false; break; }
        st.s -= st.v * h;
        if (st.s <= SMIN) { st.s = SMIN; st.v = 0; st.misca = false; st.jos = true; break; }
      }
    }

    // ---------- desen ----------
    function geom() {
      const a = unghi();
      const u = [Math.cos(a), -Math.sin(a)];
      const nr = [-Math.sin(a), -Math.cos(a)];
      return { a: a, u: u, n: nr, P0: [HX, SUS] };
    }
    function pe(gm, s, d) { return [gm.P0[0] + gm.u[0] * s * S + gm.n[0] * d, gm.P0[1] + gm.u[1] * s * S + gm.n[1] * d]; }

    function deseneaza(ctx, t) {
      masaDeLucru(ctx, SUS, W, H);
      const gm = geom();
      const tremur = st.ciocan && st.Hm > 0.01 && (t % 0.4) < 0.06 ? 0.8 : 0;
      ctx.save();
      ctx.translate(0, -tremur);

      // scândura
      ctx.save();
      ctx.translate(HX, SUS);
      ctx.rotate(-gm.a);
      lemn(ctx, 0, -GROS, LS * S, GROS, "#d8ac6c", "#b9874a");
      ctx.strokeStyle = "#9c6d35"; ctx.lineWidth = 1.5; ctx.strokeRect(0, -GROS, LS * S, GROS);
      // opritorul de la capătul de jos
      ctx.fillStyle = "#5b616e";
      ctx.fillRect(0, -GROS - 14, SMIN * S - 4, 14);
      // corpul
      const sup = SUPR[st.sup];
      const x = st.s * S;
      lemn(ctx, x, -GROS - sup.h, BW, sup.h, "#e9b97a", "#cf9555");
      ctx.strokeStyle = "#a86f33"; ctx.lineWidth = 2; ctx.strokeRect(x, -GROS - sup.h, BW, sup.h);
      if (sup.abraziv) {
        ctx.fillStyle = "#4a4237";
        ctx.fillRect(x, -GROS - 7, BW, 7);
        ctx.fillStyle = "#9b8f7d";
        for (let i = 0; i < 26; i++) ctx.fillRect(x + 3 + ((i * 37) % (BW - 6)), -GROS - 6 + ((i * 3) % 5), 2, 2);
      }
      ctx.restore();

      // forțele pe corp (ca în figura din caiet); ascunse când corpul a ajuns la opritor
      const c = pe(gm, st.s + BW / 2 / S, GROS + sup.h / 2);
      if (!st.jos) {
      const Lg = 74;
      F.sageata(ctx, c[0], c[1], c[0], c[1] + Lg, { culoare: GREUTATE, grosime: 4, cap: 13 });
      F.scrie(ctx, [["G", "v"]], c[0] + 18, c[1] + Lg + 4, { marime: 22, culoare: GREUTATE });
      const Ln = Lg * Math.cos(gm.a);
      F.sageata(ctx, c[0], c[1], c[0] + gm.n[0] * Ln, c[1] + gm.n[1] * Ln, { culoare: FORTA, grosime: 4, cap: 13 });
      F.scrie(ctx, [["N", "v"]], c[0] + gm.n[0] * Ln - 10, c[1] + gm.n[1] * Ln - 10, { marime: 22, culoare: FORTA, align: "right" });
      if (st.Hm > 0.005) {
        const Lf = Math.min(Lg * Math.sin(gm.a), Lg * sup.mu * Math.cos(gm.a));
        const b = pe(gm, st.s + BW / S + 0.004, GROS + 3);
        F.sageata(ctx, b[0], b[1], b[0] + gm.u[0] * Lf, b[1] + gm.u[1] * Lf, { culoare: FRECARE, grosime: 4, cap: 13 });
        F.scrie(ctx, [["F", "v"], ["fr", "sub"]], b[0] + gm.u[0] * Lf + gm.n[0] * 30 + 6, b[1] + gm.u[1] * Lf + gm.n[1] * 30, { marime: 22, culoare: FRECARE });
      }
      }

      // mânerul de la capătul ridicat
      const capS = pe(gm, LS, GROS / 2);
      ctx.fillStyle = TEAL;
      ctx.beginPath(); ctx.arc(capS[0] + 8, capS[1], 17, 0, 2 * Math.PI); ctx.fill();
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(capS[0] + 2, capS[1] - 4); ctx.lineTo(capS[0] + 8, capS[1] - 10); ctx.lineTo(capS[0] + 14, capS[1] - 4);
      ctx.moveTo(capS[0] + 2, capS[1] + 4); ctx.lineTo(capS[0] + 8, capS[1] + 10); ctx.lineTo(capS[0] + 14, capS[1] + 4);
      ctx.stroke();
      ctx.restore();

      // ciocănitul: mici „toc” sub scândură
      if (st.ciocan && st.Hm > 0.01) {
        const p = pe(gm, 0.42, 0);
        const f = (t % 0.4) / 0.4;
        ctx.strokeStyle = "rgba(95,101,115," + (1 - f).toFixed(2) + ")";
        ctx.lineWidth = 2;
        for (let i = 1; i <= 2; i++) {
          ctx.beginPath(); ctx.arc(p[0], p[1] + 6, 8 + i * 7 + f * 8, 0.25 * Math.PI, 0.75 * Math.PI); ctx.stroke();
        }
        text(ctx, "ciocănind ușor", p[0], p[1] + 44, { marime: 15, culoare: GRI, align: "center" });
      }

      // cotele H și L
      const E = pe(gm, LS, 0);
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = "#8a919c"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(E[0], E[1]); ctx.lineTo(E[0] + 46, E[1]); ctx.moveTo(E[0], E[1]); ctx.lineTo(E[0], SUS); ctx.stroke();
      ctx.setLineDash([]);
      if (st.Hm > 0.03) {
        const xH = E[0] + 36;
        F.sageata(ctx, xH, SUS - 2, xH, E[1] + 2, { culoare: CERNEALA, grosime: 2, cap: 10 });
        F.sageata(ctx, xH, E[1] + 2, xH, SUS - 2, { culoare: CERNEALA, grosime: 2, cap: 10 });
        F.scrie(ctx, [["H", "i"]], xH + 10, (SUS + E[1]) / 2 + 8, { marime: 24 });
        if (st.masura) text(ctx, F.numar(st.masura.H, 3) + " m", xH + 10, (SUS + E[1]) / 2 + 36, { marime: 18, greutate: 700, culoare: ROSU });
      }
      const yL = SUS + 40;
      F.sageata(ctx, HX + 2, yL, E[0] - 2, yL, { culoare: CERNEALA, grosime: 2, cap: 10 });
      F.sageata(ctx, E[0] - 2, yL, HX + 2, yL, { culoare: CERNEALA, grosime: 2, cap: 10 });
      F.scrie(ctx, [["L", "i"]], (HX + E[0]) / 2, yL - 8, { marime: 24, align: "center" });
      if (st.masura) text(ctx, F.numar(st.masura.L, 3) + " m", (HX + E[0]) / 2, yL + 28, { marime: 18, greutate: 700, culoare: ROSU, align: "center" });
      // unghiul α
      if (gm.a > 0.03) {
        ctx.strokeStyle = CERNEALA; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(HX, SUS, 70, -gm.a, 0); ctx.stroke();
        F.scrie(ctx, [["α", "i"]], HX + 82, SUS - 8 - 30 * Math.sin(gm.a / 2), { marime: 22 });
      }

      // starea corpului
      let stare, cul;
      if (st.jos) { stare = "corpul a ajuns jos"; cul = GRI; }
      else if (!st.misca) { stare = st.Hm < 0.005 ? "scândura e orizontală" : "corpul stă"; cul = GRI; }
      else if (st.acc > 0.12) { stare = "corpul alunecă accelerat"; cul = "#c2410c"; }
      else { stare = "corpul alunecă uniform"; cul = VITEZA; }
      eticheta(ctx, stare, 150, 34, cul);
      text(ctx, SUPR[st.sup].nume, 150, 74, { marime: 17, culoare: GRI, align: "center" });
      if (st.real) {
        text(ctx, "μ adevărat: lemn-lemn " + F.numar(MU_LEMN, 3) + ", hârtie abrazivă " + F.numar(MU_ABRAZIV, 3), W - 20, 34, { marime: 16, greutate: 700, culoare: ROSU, align: "right" });
      }
    }

    // ---------- interacțiune ----------
    const canvas = $("sim-plan");
    canvas.classList.add("interactiv");
    function poz(e) {
      const r = canvas.getBoundingClientRect();
      return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H];
    }
    function peManer(p) {
      const c = pe(geom(), LS, GROS / 2);
      return Math.hypot(p[0] - c[0] - 8, p[1] - c[1]) < 36;
    }
    canvas.addEventListener("pointerdown", function (e) {
      const p = poz(e);
      if (!peManer(p)) return;
      st.mana = { dy: p[1] - (SUS - st.Hm * S) };
      st.coboaraTot = false;
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* evenimente sintetice */ }
      canvas.classList.add("trage");
      e.preventDefault();
    });
    canvas.addEventListener("pointermove", function (e) {
      const p = poz(e);
      if (!st.mana) { canvas.classList.toggle("prinde", peManer(p)); return; }
      st.Hm = F.limita((SUS - (p[1] - st.mana.dy)) / S, 0, HMAX);
    });
    function gata() { if (st.mana) { st.mana = null; canvas.classList.remove("trage"); } }
    canvas.addEventListener("pointerup", gata);
    canvas.addEventListener("pointercancel", gata);

    function tine(id, sens) {
      const b = $(id);
      const porneste = function (e) { e.preventDefault(); st.ridica = sens; st.coboaraTot = false; b.classList.add("activ"); };
      const opreste = function () { if (st.ridica === sens) st.ridica = 0; b.classList.remove("activ"); };
      b.addEventListener("pointerdown", porneste);
      ["pointerup", "pointerleave", "pointercancel"].forEach(function (ev) { b.addEventListener(ev, opreste); });
      b.addEventListener("click", function () { this.blur(); });
    }
    tine("ridica", 1);
    tine("coboara", -1);

    // ---------- tabel ----------
    const mesaj = $("mesaj-2");
    function scrieMesaj(t, atentie) { mesaj.textContent = t; mesaj.classList.toggle("atentie", !!atentie); }
    function calc(rand) {
      const mu = rand.map(function (r) { return r.H / r.L; });
      if (!mu.length) return null;
      const med = medie(mu);
      const dmu = mu.map(function (v) { return Math.abs(v - med); });
      const dmed = medie(dmu);
      return { mu: mu, med: med, dmu: dmu, dmed: dmed, eps: dmed / med };
    }
    function tabel(nou) {
      let h = '<colgroup><col style="width: 25%">' + '<col style="width: 10.7%">'.repeat(7) + "</colgroup>" +
        "<thead><tr><th>tipul suprafețelor în contact</th><th><i>H</i>, m</th><th><i>L</i>, m</th><th><i>μ</i></th>" +
        "<th><i>μ</i><sub>med</sub></th><th>Δ<i>μ</i></th><th>Δ<i>μ</i><sub>med</sub></th><th><i>ε</i><sub><i>μ</i> med</sub></th></tr></thead><tbody>";
      const rez = [];
      SUPR.forEach(function (sup, gi) {
        const d = st.date[gi], c = calc(d);
        for (let r = 0; r < 3; r++) {
          const x = d[r];
          const nouCl = nou && nou[0] === gi && nou[1] === r ? ' class="nou"' : "";
          h += "<tr" + (gi === st.sup ? ' class="grup-activ"' : "") + ">";
          if (r === 0) h += '<td class="eticheta" rowspan="3">' + sup.et + "</td>";
          h += "<td" + nouCl + ">" + (x ? F.numar(x.H, 3) : "") + "</td><td" + nouCl + ">" + (x ? F.numar(x.L, 3) : "") + "</td>";
          h += '<td class="calc">' + (x ? F.numar(c.mu[r], 3) : "") + "</td>";
          if (r === 0) h += '<td class="calc" rowspan="3">' + (c ? F.numar(c.med, 3) : "") + "</td>";
          h += '<td class="calc">' + (x ? F.numar(c.dmu[r], 3) : "") + "</td>";
          if (r === 0) {
            h += '<td class="calc" rowspan="3">' + (c ? F.numar(c.dmed, 3) : "") + "</td>";
            h += '<td class="calc" rowspan="3">' + (c ? F.numar(c.eps * 100, 1) + " %" : "") + "</td>";
          }
          h += "</tr>";
        }
        if (c) rez.push('<span class="nw">' + sup.et + ": <i>μ</i> = (" + F.numar(c.med, 3) + " ± " + F.numar(c.dmed, 3) + "), <i>ε</i> = " + F.numar(c.eps * 100, 1) + " %</span>");
      });
      $("tabel-2").innerHTML = h + "</tbody>";
      $("rezultat-2").innerHTML = rez.length ? "Rezultatul final: " + rez.join("; ") : "&nbsp;";
    }

    function dinNou(t) {
      st.coboaraTot = true;
      st.s = S0; st.v = 0;
      st.pornit = false; st.misca = false; st.jos = false;
      st.masura = null;
      delta();
      scrieMesaj(t || "");
    }

    $("masoara").addEventListener("click", function () {
      this.blur();
      if (!st.pornit) {
        scrieMesaj("Corpul încă nu a pornit — ridicați scândura încet, până când corpul începe să alunece.", true);
        return;
      }
      const a = unghi();
      const Hm = Math.round((LS * Math.sin(a) + gauss() * SIG) * 1000) / 1000;
      const Lm = Math.round((LS * Math.cos(a) + gauss() * SIG) * 1000) / 1000;
      st.masura = { H: Hm, L: Lm };
      const d = st.date[st.sup];
      if (d.length >= 3) {
        scrieMesaj("Pentru această suprafață sunt deja 3 măsurări. Alegeți altă suprafață sau „Șterge tabelul”.", true);
        return;
      }
      d.push({ H: Hm, L: Lm });
      tabel([st.sup, d.length - 1]);
      scrieMesaj("H = " + F.numar(Hm, 3) + " m, L = " + F.numar(Lm, 3) + " m — trecute în tabel. Apăsați „Din nou”." +
        (st.misca && st.acc > 0.12 ? " (Atenție: corpul aluneca accelerat — scândura a fost ridicată prea mult.)" : ""),
        st.misca && st.acc > 0.12);
    });
    $("din-nou").addEventListener("click", function () { this.blur(); dinNou(); });
    $("ciocaneste").addEventListener("click", function () {
      this.blur();
      st.ciocan = !st.ciocan;
      this.classList.toggle("activ", st.ciocan);
      this.textContent = "Ciocănește ușor: " + (st.ciocan ? "da" : "nu");
      scrieMesaj(st.ciocan ? "" : "Fără ciocănit, corpul pornește mai târziu și apoi alunecă accelerat (frecarea de repaus este mai mare).");
    });
    document.querySelectorAll("#suprafete .buton-mic").forEach(function (b) {
      b.addEventListener("click", function () {
        this.blur();
        st.sup = +b.dataset.s;
        document.querySelectorAll("#suprafete .buton-mic").forEach(function (x) { x.classList.toggle("activ", x === b); });
        tabel();
        dinNou("Corpul a fost așezat pe fața: " + SUPR[st.sup].nume + ".");
      });
    });
    $("calcule").addEventListener("click", function () {
      this.blur();
      const da = document.body.classList.toggle("cu-calcule");
      this.textContent = da ? "Ascunde calculele" : "Arată calculele";
    });
    $("sterge").addEventListener("click", function () {
      this.blur();
      st.date = [[], [], []];
      tabel();
      dinNou("Tabelul a fost golit.");
    });
    $("valori-reale").addEventListener("click", function () {
      this.blur();
      st.real = !st.real;
      this.textContent = st.real ? "Ascunde valorile reale" : "Valorile reale";
    });
    tabel();

    Deck.animatie(canvas, function () {
      return function (ctx, t, dt) { pas(dt); deseneaza(ctx, t); };
    });
  })();
})();
