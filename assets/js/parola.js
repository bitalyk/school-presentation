/*
  Parola pentru barem / răspunsuri.
  Parola nu e scrisă aici în clar, ci doar „amprenta” ei (un număr calculat din ea).
  Parola se cere pe fiecare pagină de test: după o parolă corectă nu mai e cerută
  doar pe aceeași pagină, pînă la reîncărcare. Nimic nu se păstrează în browser,
  ca deschiderea unui test să nu le deblocheze și pe celelalte.
*/
(function () {
  "use strict";
  var AMPRENTA = 117022743;
  function amprenta(s) {
    var h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
    return h;
  }
  var deblocat = false; // doar pentru pagina deschisă acum
  // ștergem marcajul vechi, care deschidea toate testele din aceeași filă
  try { sessionStorage.removeItem("parola-raspunsuri"); } catch (e) {}
  window.Parola = {
    // cere(ok): rulează ok() doar după parola corectă
    cere: function (ok) {
      if (deblocat) { ok(); return; }
      var p = window.prompt("Introduceți parola pentru răspunsuri:");
      if (p === null) return;
      if (amprenta(p.trim()) === AMPRENTA) {
        deblocat = true;
        ok();
      } else {
        window.alert("Parolă greșită.");
      }
    },
  };
})();
