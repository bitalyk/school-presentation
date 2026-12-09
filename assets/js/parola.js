/*
  Parola pentru barem / răspunsuri.
  Parola nu e scrisă aici în clar, ci doar „amprenta” ei (un număr calculat din ea).
  După o parolă corectă, nu mai e cerută din nou pînă la închiderea filei.
*/
(function () {
  "use strict";
  var AMPRENTA = 117022743;
  function amprenta(s) {
    var h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
    return h;
  }
  window.Parola = {
    // cere(ok): rulează ok() doar după parola corectă
    cere: function (ok) {
      try { if (sessionStorage.getItem("parola-raspunsuri") === "1") { ok(); return; } } catch (e) {}
      var p = window.prompt("Introduceți parola pentru răspunsuri:");
      if (p === null) return;
      if (amprenta(p.trim()) === AMPRENTA) {
        try { sessionStorage.setItem("parola-raspunsuri", "1"); } catch (e) {}
        ok();
      } else {
        window.alert("Parolă greșită.");
      }
    },
  };
})();
