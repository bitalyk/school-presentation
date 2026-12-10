/* Simularea pentru lucrarea de laborator nr. 5 „Determinarea masei unui corp cu ajutorul unui resort” (clasa a 10-a).
   Corpurile se trag cu mouse-ul / degetul pe cârligul resortului (sau se atinge corpul o dată).
   Citirea alungirii are o eroare întâmplătoare (ochiul, paralaxa) și ține cont dacă resortul încă oscilează. */
(function () {
  "use strict";

  const F = window.Fizica;
  const $ = function (id) { return document.getElementById(id); };
  const CERNEALA = "#1f2430";
  const GRI = "#5f6573";
  const TEAL = "#0f8a79";
  const ROSU = "#e0314b";

  // ---------- fizica ----------
  const G = 9.8;
  const K = 19.6;           // N/m — constanta elastică a resortului (necunoscută elevilor)
  const M0 = 0.1;           // kg — corpul cu masa cunoscută
  const ZETA = 0.1;         // amortizarea oscilațiilor
  const SIGMA = 0.0009;     // m — abaterea tipică a unei citiri (ochiul nu e exact în dreptul acului)
  const RANDURI = 5;

  // ---------- geometria desenului (pixeli) ----------
  const W = 660, H = 716;
  const MASA = 662;                 // fața mesei
  const CM = 21;                    // 1 cm pe riglă = 21 px
  const PX = CM * 100;              // pixeli pe metru
  const CX = 286;                   // axa resortului
  const SUS = 88;                   // unde e prins resortul
  const L0 = 116;                   // lungimea resortului nedeformat
  const Y0 = SUS + L0 + 12;         // acul indicator când resortul e nedeformat (gradația 0)
  const RX = 350, RW = 50;          // rigla
  const RJOS = Y0 + 20 * CM + 12;   // capătul de jos al riglei
  const LX = 540, LR = 100;         // lupa

  function gauss() {
    let u = 0;
    while (!u) u = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random());
  }
  function masaNoua() { return (140 + Math.floor(Math.random() * 121)) / 1000; }
  function medie(a) { return a.reduce(function (s, v) { return s + v; }, 0) / a.length; }

  const corpuri = {
    m0: { w: 42, h: 58, acasa: 470, x: 470, y: MASA - 58 },
    m: { w: 74, h: 60, acasa: 586, x: 586, y: MASA - 60 },
  };
  const st = {
    mNec: masaNoua(),
    y: 0, v: 0,              // alungirea (m) și viteza capătului resortului
    agatat: null,            // "m0" | "m" | null
    trage: null,
    citire: null,            // { val, tip }
    randuri: [],
    real: false,
    lupaY: 260,
  };
  function golesteTabel() {
    st.randuri = [];
    for (let i = 0; i < RANDURI; i++) st.randuri.push({ x0: null, x: null });
  }
  golesteTabel();

  function masaAgatata() { return st.agatat === "m0" ? M0 : st.agatat === "m" ? st.mNec : 0; }
  function acY() { return Y0 + st.y * PX; }
  function carligY() { return acY() + 30; }

  // ---------- desen ----------
  function masaDeLucru(ctx) {
    ctx.fillStyle = "#e6cfa6";
    ctx.fillRect(0, MASA, W, H - MASA);
    ctx.fillStyle = "#d4b685";
    ctx.fillRect(0, MASA, W, 5);
  }

  function stativ(ctx) {
    ctx.fillStyle = "#4b5563";
    F.rotunjit(ctx, 36, MASA - 16, 176, 16, 5); ctx.fill();
    const gr = ctx.createLinearGradient(82, 0, 94, 0);
    gr.addColorStop(0, "#9aa1ad"); gr.addColorStop(0.5, "#e5e7eb"); gr.addColorStop(1, "#8b929e");
    ctx.fillStyle = gr;
    ctx.fillRect(82, 26, 12, MASA - 42);
    // brațul orizontal și mufa
    const gb = ctx.createLinearGradient(0, SUS - 18, 0, SUS - 8);
    gb.addColorStop(0, "#c9ced6"); gb.addColorStop(1, "#8b929e");
    ctx.fillStyle = gb;
    ctx.fillRect(88, SUS - 19, CX - 80, 10);
    ctx.fillStyle = "#374151";
    F.rotunjit(ctx, 72, SUS - 30, 32, 32, 5); ctx.fill();
    ctx.beginPath(); ctx.arc(64, SUS - 14, 7, 0, 2 * Math.PI); ctx.fill();
    // clema care ține resortul
    F.rotunjit(ctx, CX - 13, SUS - 24, 26, 20, 4); ctx.fill();
  }

  function rigla(ctx) {
    // suportul riglei
    ctx.fillStyle = "#4b5563";
    F.rotunjit(ctx, RX - 14, RJOS - 2, RW + 28, MASA - RJOS + 2, 4); ctx.fill();
    ctx.fillStyle = "#fbf3d3";
    ctx.strokeStyle = "#c9b98a";
    ctx.lineWidth = 1.5;
    ctx.fillRect(RX, Y0 - 18, RW, RJOS - Y0 + 18);
    ctx.strokeRect(RX, Y0 - 18, RW, RJOS - Y0 + 18);
    ctx.strokeStyle = "#3b3f46";
    for (let i = 0; i <= 200; i++) {
      const y = Y0 + (i * CM) / 10;
      const l = i % 10 === 0 ? 17 : i % 5 === 0 ? 12 : 7;
      ctx.lineWidth = i % 10 === 0 ? 1.6 : 1;
      ctx.beginPath(); ctx.moveTo(RX, y); ctx.lineTo(RX + l, y); ctx.stroke();
    }
    ctx.fillStyle = "#3b3f46";
    ctx.font = "600 13px " + "'Fizica Sans', system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (let c = 0; c <= 20; c++) ctx.fillText(String(c), RX + RW - 4, Y0 + c * CM);
    ctx.textAlign = "center";
    ctx.fillText("cm", RX + RW / 2, Y0 - 30);
  }

  // resort elicoidal: spirele se depărtează când resortul se alungește
  function resort(ctx, x, y1, y2) {
    const N = 15, R = 14, re = 5;
    const a = y1 + 6, b = y2 - 6;
    ctx.strokeStyle = "#475161";
    ctx.lineWidth = 2.6;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(x, y1);
    ctx.lineTo(x, a);
    const pasi = N * 28;
    for (let i = 0; i <= pasi; i++) {
      const u = i / pasi, th = u * N * 2 * Math.PI;
      ctx.lineTo(x + R * Math.sin(th), a + u * (b - a) + re * (1 - Math.cos(th)));
    }
    ctx.lineTo(x, y2);
    ctx.stroke();
  }

  function acSiCarlig(ctx) {
    const ya = acY(), yc = carligY();
    ctx.strokeStyle = "#475161";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(CX, ya - 8); ctx.lineTo(CX, yc);
    ctx.arc(CX + 7, yc, 7, Math.PI, Math.PI * 0.2, true);
    ctx.stroke();
    // acul indicator, până la riglă
    ctx.strokeStyle = CERNEALA;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(CX, ya); ctx.lineTo(RX - 2, ya); ctx.stroke();
    ctx.fillStyle = CERNEALA;
    ctx.beginPath(); ctx.moveTo(RX + 1, ya); ctx.lineTo(RX - 9, ya - 4); ctx.lineTo(RX - 9, ya + 4); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(CX, ya, 3.5, 0, 2 * Math.PI); ctx.fill();
  }

  function corp(ctx, id) {
    const c = corpuri[id];
    const x = c.x, y = c.y;
    ctx.save();
    // inelul de prindere
    ctx.strokeStyle = "#475161";
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 6); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y - 11, 5.5, 0, 2 * Math.PI); ctx.stroke();
    if (id === "m0") {
      const g = ctx.createLinearGradient(x - c.w / 2, 0, x + c.w / 2, 0);
      g.addColorStop(0, "#a77d22"); g.addColorStop(0.45, "#f3d47c"); g.addColorStop(1, "#9c741c");
      ctx.fillStyle = g;
      F.rotunjit(ctx, x - c.w / 2, y, c.w, c.h, 6); ctx.fill();
      ctx.fillStyle = "#5c4310";
      ctx.font = "700 13px 'Fizica Sans', system-ui, sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("100 g", x, y + c.h / 2);
    } else {
      const g = ctx.createLinearGradient(x - c.w / 2, 0, x + c.w / 2, 0);
      g.addColorStop(0, "#5d6b7c"); g.addColorStop(0.45, "#a9b7c6"); g.addColorStop(1, "#56636f");
      ctx.fillStyle = g;
      F.rotunjit(ctx, x - c.w / 2, y, c.w, c.h, 7); ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      if (st.real) {
        ctx.font = "700 15px 'Fizica Sans', system-ui, sans-serif";
        ctx.fillText(Math.round(st.mNec * 1000) + " g", x, y + c.h / 2);
      } else {
        F.scrie(ctx, [["m", "i"], [" = ?"]], x, y + c.h / 2 + 7, { marime: 19, align: "center", culoare: "#fff" });
      }
    }
    ctx.restore();
  }

  function lupa(ctx, t) {
    const ya = acY();
    st.lupaY += (F.limita(ya, 150, 470) - st.lupaY) * 0.12;
    const ly = st.lupaY;
    const MAG = 4;
    // fereastra de pe riglă și legătura cu lupa
    ctx.strokeStyle = "rgba(15,138,121,0.55)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(RX - 4, ya - 13, RW + 8, 26);
    ctx.beginPath();
    ctx.moveTo(RX + RW + 4, ya - 13); ctx.lineTo(LX - LR * 0.55, ly - LR * 0.83);
    ctx.moveTo(RX + RW + 4, ya + 13); ctx.lineTo(LX - LR * 0.55, ly + LR * 0.83);
    ctx.stroke();

    ctx.save();
    ctx.beginPath(); ctx.arc(LX, ly, LR, 0, 2 * Math.PI); ctx.clip();
    ctx.fillStyle = "#ffffff"; ctx.fillRect(LX - LR, ly - LR, 2 * LR, 2 * LR);
    const rx = LX - 30;                         // marginea riglei în lupă
    ctx.fillStyle = "#fbf3d3"; ctx.fillRect(rx, ly - LR, LR + 40, 2 * LR);
    ctx.strokeStyle = "#3b3f46";
    ctx.fillStyle = "#3b3f46";
    ctx.font = "700 22px 'Fizica Sans', system-ui, sans-serif";
    ctx.textAlign = "left"; ctx.textBaseline = "middle";
    const mmPx = (CM / 10) * MAG;
    const i0 = Math.floor((st.y * 1000) - LR / mmPx) - 1, i1 = Math.ceil((st.y * 1000) + LR / mmPx) + 1;
    for (let i = Math.max(-5, i0); i <= Math.min(205, i1); i++) {
      const y = ly + (i / 1000 - st.y) * PX * MAG;
      const l = i % 10 === 0 ? 46 : i % 5 === 0 ? 32 : 18;
      ctx.lineWidth = i % 10 === 0 ? 3 : 1.8;
      ctx.beginPath(); ctx.moveTo(rx, y); ctx.lineTo(rx + l, y); ctx.stroke();
      if (i % 10 === 0 && i >= 0 && i <= 200) ctx.fillText(String(i / 10), rx + 56, y);
    }
    // acul
    ctx.strokeStyle = CERNEALA; ctx.fillStyle = CERNEALA; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(LX - LR, ly); ctx.lineTo(rx - 6, ly); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(rx + 4, ly); ctx.lineTo(rx - 18, ly - 8); ctx.lineTo(rx - 18, ly + 8); ctx.closePath(); ctx.fill();
    // unde a citit „elevul”
    if (st.citire && st.citire.tip === st.agatat) {
      const yc = ly + (st.citire.val - st.y) * PX * MAG;
      ctx.strokeStyle = ROSU; ctx.lineWidth = 2.5; ctx.setLineDash([7, 5]);
      ctx.beginPath(); ctx.moveTo(rx - 4, yc); ctx.lineTo(LX + LR, yc); ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
    ctx.strokeStyle = TEAL; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(LX, ly, LR, 0, 2 * Math.PI); ctx.stroke();

    // sub lupă: starea resortului și ultima citire
    const yt = ly + LR + 32;
    const oscileaza = st.agatat && Math.abs(st.v) > 0.004;
    if (st.citire && st.citire.tip === st.agatat) {
      const mm = Math.round(st.citire.val * 1000);
      const nume = st.citire.tip === "m0" ? [["x", "i"], ["0", "sub"]] : [["x", "i"]];
      F.scrie(ctx, nume.concat([[" = " + mm + " mm = " + F.numar(mm / 1000, 3) + " m"]]), LX, yt, { marime: 21, align: "center", culoare: ROSU });
    }
    const stare = !st.agatat ? "" : oscileaza ? "resortul oscilează…" : "în echilibru";
    if (stare) {
      ctx.font = "600 16px 'Fizica Sans', system-ui, sans-serif";
      ctx.fillStyle = oscileaza ? "#c2410c" : GRI;
      ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
      ctx.fillText(stare, LX, ly - LR - 12);
    }
  }

  function indiciu(ctx) {
    if (st.agatat || st.trage) return;
    ctx.font = "600 16px 'Fizica Sans', system-ui, sans-serif";
    ctx.fillStyle = GRI;
    ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    ctx.fillText("trageți un corp", 536, MASA - 112);
    ctx.fillText("pe cârligul resortului ↖", 536, MASA - 90);
  }

  // ---------- mișcare ----------
  function pas(dt) {
    const M = masaAgatata();
    const n = 8, h = dt / n;
    for (let i = 0; i < n; i++) {
      let a;
      if (M > 0) {
        const w = Math.sqrt(K / M);
        a = -w * w * (st.y - (M * G) / K) - 2 * ZETA * w * st.v;
      } else {
        a = -900 * st.y - 60 * st.v;   // fără corp revine repede la 0
      }
      st.v += a * h;
      st.y += st.v * h;
    }
    // corpurile: agățat → urmează cârligul; liber → revine pe masă
    Object.keys(corpuri).forEach(function (id) {
      const c = corpuri[id];
      if (st.trage && st.trage.id === id) return;
      if (st.agatat === id) { c.x = CX + 6; c.y = carligY() + 16; return; }
      const tx = c.acasa, ty = MASA - c.h;
      const f = 1 - Math.exp(-dt * 10);
      c.x += (tx - c.x) * f;
      c.y += (ty - c.y) * f;
    });
  }

  function agata(id) {
    if (st.agatat === id) return;
    st.agatat = id;
    // corpul este lăsat liber de la poziția resortului nedeformat → oscilează
  }
  function desprinde() { st.agatat = null; }

  // ---------- interacțiune ----------
  const canvas = $("sim-resort");
  canvas.classList.add("interactiv");
  function poz(e) {
    const r = canvas.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H];
  }
  function lovit(p) {
    let gasit = null;
    ["m", "m0"].forEach(function (id) {
      const c = corpuri[id];
      if (p[0] > c.x - c.w / 2 - 8 && p[0] < c.x + c.w / 2 + 8 && p[1] > c.y - 20 && p[1] < c.y + c.h + 6) gasit = gasit || id;
    });
    return gasit;
  }
  canvas.addEventListener("pointerdown", function (e) {
    const p = poz(e);
    const id = lovit(p);
    if (!id) return;
    const c = corpuri[id];
    st.trage = { id: id, dx: c.x - p[0], dy: c.y - p[1], p0: p, mutat: false, eraAgatat: st.agatat === id };
    if (st.agatat === id) desprinde();
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* evenimente sintetice */ }
    canvas.classList.add("trage");
    e.preventDefault();
  });
  canvas.addEventListener("pointermove", function (e) {
    const p = poz(e);
    if (!st.trage) { canvas.classList.toggle("prinde", !!lovit(p)); return; }
    const c = corpuri[st.trage.id];
    if (Math.hypot(p[0] - st.trage.p0[0], p[1] - st.trage.p0[1]) > 6) st.trage.mutat = true;
    c.x = F.limita(p[0] + st.trage.dx, 30, W - 30);
    c.y = F.limita(p[1] + st.trage.dy, 20, MASA - c.h);
  });
  function gata() {
    if (!st.trage) return;
    const tr = st.trage, c = corpuri[tr.id];
    st.trage = null;
    canvas.classList.remove("trage");
    if (!tr.mutat) {
      // o atingere: corpul de pe masă se agață, corpul agățat se dă jos
      if (!tr.eraAgatat) agata(tr.id);
      return;
    }
    // lăsat lângă cârlig → se agață
    if (Math.hypot(c.x - CX, c.y - (carligY() + 16)) < 80) agata(tr.id);
  }
  canvas.addEventListener("pointerup", gata);
  canvas.addEventListener("pointercancel", gata);

  // ---------- tabelul ----------
  const tabel = $("tabel");
  const mesaj = $("mesaj");
  function scrieMesaj(t, atentie) { mesaj.textContent = t; mesaj.classList.toggle("atentie", !!atentie); }
  const nr = function (v, z) { return v === null || v === undefined ? "" : F.numar(v, z); };

  function calcule() {
    const ms = st.randuri.map(function (r) { return r.x0 !== null && r.x !== null ? (M0 * r.x) / r.x0 : null; });
    const bune = ms.filter(function (v) { return v !== null; });
    const med = bune.length ? medie(bune) : null;
    const dm = ms.map(function (v) { return v !== null ? Math.abs(v - med) : null; });
    const dmBune = dm.filter(function (v) { return v !== null; });
    const dmed = dmBune.length ? medie(dmBune) : null;
    return { ms: ms, med: med, dm: dm, dmed: dmed };
  }

  function deseneazaTabel(nou) {
    const c = calcule();
    let h = "<thead><tr><th>Nr.</th><th><i>m</i><sub>0</sub>, kg</th><th><i>x</i><sub>0</sub>, m</th><th><i>x</i>, m</th>" +
      "<th><i>m</i>, kg</th><th>Δ<i>m</i>, kg</th><th><i>ε<sub>m</sub></i></th></tr></thead><tbody>";
    st.randuri.forEach(function (r, i) {
      const cl = function (k) { return nou && nou.i === i && nou.k === k ? ' class="nou"' : ""; };
      h += "<tr><td>" + (i + 1) + ".</td>" +
        "<td" + cl("x0") + ">" + (r.x0 !== null ? "0,100" : "") + "</td>" +
        "<td" + cl("x0") + ">" + nr(r.x0, 3) + "</td>" +
        "<td" + cl("x") + ">" + nr(r.x, 3) + "</td>" +
        '<td class="calc">' + nr(c.ms[i], 3) + "</td>" +
        '<td class="calc">' + nr(c.dm[i], 3) + "</td>" +
        '<td class="calc">' + (c.dm[i] !== null ? F.numar((c.dm[i] / c.med) * 100, 1) + " %" : "") + "</td></tr>";
    });
    h += '<tr class="medii"><td colspan="4">V a l o r i &nbsp; m e d i i</td>' +
      '<td class="calc">' + nr(c.med, 3) + '</td><td class="calc">' + nr(c.dmed, 3) + '</td><td class="barat"></td></tr></tbody>';
    tabel.innerHTML = h;
    const rez = $("rezultat");
    if (c.med !== null) {
      rez.innerHTML = "Rezultatul final: <span class=\"nw\"><i>m</i> = (<i>m</i><sub>med</sub> ± Δ<i>m</i><sub>med</sub>) = (" +
        F.numar(c.med, 3) + " ± " + F.numar(c.dmed, 3) + ") kg</span>, &nbsp;<span class=\"nw\"><i>ε</i><sub>med</sub> = " +
        F.numar((c.dmed / c.med) * 100, 1) + " %</span>";
    } else rez.innerHTML = "&nbsp;";
  }

  $("citeste").addEventListener("click", function () {
    this.blur();
    if (!st.agatat) { scrieMesaj("Mai întâi atârnați un corp de resort."); return; }
    const val = Math.max(0, Math.round((st.y + gauss() * SIGMA) * 1000) / 1000);
    st.citire = { val: val, tip: st.agatat };
    const cheie = st.agatat === "m0" ? "x0" : "x";
    const i = st.randuri.findIndex(function (r) { return r[cheie] === null; });
    const oscileaza = Math.abs(st.v) > 0.004;
    if (i < 0) {
      scrieMesaj("Coloana „" + (cheie === "x0" ? "x₀" : "x") + "” este completă. Pentru o serie nouă apăsați „Șterge tabelul”.");
      return;
    }
    st.randuri[i][cheie] = val;
    deseneazaTabel({ i: i, k: cheie });
    if (oscileaza) scrieMesaj("Atenție: resortul încă oscila — citirea poate fi greșită. Așteptați să se oprească.", true);
    else scrieMesaj((cheie === "x0" ? "x₀" : "x") + " = " + F.numar(val, 3) + " m, trecut în rândul " + (i + 1) + ".");
  });
  $("calcule").addEventListener("click", function () {
    this.blur();
    const da = document.body.classList.toggle("cu-calcule");
    this.textContent = da ? "Ascunde calculele" : "Arată calculele";
  });
  $("sterge").addEventListener("click", function () {
    this.blur();
    golesteTabel();
    st.citire = null;
    deseneazaTabel();
    scrieMesaj("Tabelul a fost golit.");
  });
  $("alt-corp").addEventListener("click", function () {
    this.blur();
    st.mNec = masaNoua();
    st.real = false;
    $("masa-reala").textContent = "Masa reală";
    golesteTabel();
    st.citire = null;
    if (st.agatat === "m") desprinde();
    deseneazaTabel();
    scrieMesaj("Un alt corp cu masa necunoscută; tabelul a fost golit.");
  });
  $("masa-reala").addEventListener("click", function () {
    this.blur();
    st.real = !st.real;
    this.textContent = st.real ? "Ascunde masa reală" : "Masa reală";
    if (st.real) scrieMesaj("Masa reală a corpului: " + F.numar(st.mNec, 3) + " kg — comparați cu rezultatul obținut.");
    else scrieMesaj("");
  });
  deseneazaTabel();

  Deck.animatie(canvas, function () {
    return function (ctx, t, dt) {
      pas(dt);
      masaDeLucru(ctx);
      rigla(ctx);
      stativ(ctx);
      resort(ctx, CX, SUS - 4, acY() - 8);
      acSiCarlig(ctx);
      lupa(ctx, t);
      indiciu(ctx);
      // corpul tras e desenat deasupra
      const tras = st.trage ? st.trage.id : null;
      ["m0", "m"].forEach(function (id) { if (id !== tras) corp(ctx, id); });
      if (tras) corp(ctx, tras);
    };
  });
})();
