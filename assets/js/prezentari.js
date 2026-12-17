/*
  Lista prezentărilor, pe clase.

  Pentru a adăuga o prezentare:
    1. Pune fișierul în folderul potrivit: prezentari/clasa-8/, prezentari/clasa-9/ sau prezentari/clasa-10/
       (sau folosește o adresă web, de ex. un link Google Slides).
    2. Adaugă un obiect în lista clasei de mai jos, de exemplu:

    {
      titlu: "Mișcarea rectilinie uniformă",
      capitol: "Mecanică",                                // opțional — grupează prezentările pe capitole
      descriere: "Viteza, legea mișcării, grafice.",      // opțional
      link: "prezentari/clasa-9/miscarea-uniforma.pdf",   // fișier local sau adresă web
      data: "2026-11-24",                                 // opțional, format AAAA-LL-ZZ
      tip: "Test"                                         // opțional — eticheta cardului (altfel se deduce din link)
    },

  Fără „link”, prezentarea apare ca „În pregătire”.
*/
window.PREZENTARI = {
  "8": [
    {
      titlu: "2.1. Structura substanței. Mișcarea moleculelor. Echilibrul termic",
      capitol: "Capitolul 2. Fenomene termice",
      descriere: "Starea termică și temperatura, echilibrul termic și procesul termic, scările de temperatură, încălzirea și răcirea, energia internă, cantitatea de căldură.",
      link: "prezentari/clasa-8/2-1-structura-substantei/index.html",
      data: "2026-11-24"
    },
    {
      titlu: "2.2. Căldura specifică. Capacitatea termică",
      capitol: "Capitolul 2. Fenomene termice",
      descriere: "Trei experimente: Δt depinde de căldura primită, de masă și de substanță; căldura specifică, formula Q = c·m·Δt, capacitatea termică C = c·m.",
      link: "prezentari/clasa-8/2-2-caldura-specifica/index.html",
      data: "2026-11-24"
    },
    {
      titlu: "2.3. Călduri latente",
      capitol: "Capitolul 2. Fenomene termice",
      descriere: "Topirea gheții cu graficul t(τ), rețeaua cristalină care se distruge și se refă, Q = λt·m și tabelul căldurilor latente, evaporarea alcoolului, fierberea apei și condensarea — cu animații.",
      link: "prezentari/clasa-8/2-3-calduri-latente/index.html",
      data: "2026-11-26"
    },
    {
      titlu: "2.4. Producerea căldurii. Combustibili. Puterea calorică",
      capitol: "Capitolul 2. Fenomene termice",
      descriere: "Arderea (C + O₂ → CO₂ + căldură), combustibilii, puterea calorică q = Q/m cu tabelul, trei situații din viață, bara cu chibrituri (conducția), mâna deasupra flăcării, retorta cu KMnO₄ (convecția) și Soarele (radiația) — cu animații.",
      link: "prezentari/clasa-8/2-4-producerea-caldurii/index.html",
      data: "2026-12-04"
    },
    {
      titlu: "2.5. Transformări reciproce ale lucrului și căldurii. Mașini termice",
      capitol: "Capitolul 2. Fenomene termice",
      descriere: "Calorimetrul cu palete (L = Q), exemple de transformări, tubul cu eter, gazul care împinge pistonul, mașina cu aburi și motorul cu ardere internă în patru timpi — cu animații.",
      link: "prezentari/clasa-8/2-5-lucru-caldura-masini-termice/index.html",
      data: "2026-12-17"
    },
    {
      titlu: "Test. Fenomene termice (o pagină)",
      capitol: "Capitolul 2. Fenomene termice",
      descriere: "Test grilă pe un singur ecran 16:9, temele 2.1–2.3: 14 itemi (8 × 1 p și 6 × 2 p = 20 de puncte) — noțiuni, unități, definiții: temperatura, energia internă, cantitatea de căldură, căldura specifică, capacitatea termică, topirea, vaporizarea. Butonul (sau tasta R) arată răspunsurile.",
      link: "prezentari/clasa-8/test-fenomene-termice/index.html",
      data: "2026-12-09",
      tip: "Test"
    },
  ],
  "9": [
    {
      titlu: "§ 6. Instrumente optice",
      capitol: "Capitolul 1. Optica geometrică",
      descriere: "Lupa, aparatul fotografic, microscopul, luneta și aparatul de proiecție — cu desene interactive: trageți de obiect și imaginea se construiește singură.",
      link: "prezentari/clasa-9/1-6-instrumente-optice/index.html",
      data: "2026-11-24"
    },
    {
      titlu: "Evaluare sumativă. Reflexia și refracția luminii (o pagină)",
      capitol: "Capitolul 1. Optica geometrică",
      descriere: "Mini test pe un singur ecran 16:9: 10 itemi cu alegere multiplă, câte 1 punct — surse de lumină, umbra, viteza luminii, reflexia, oglinda plană, refracția, indicele de refracție. Butonul (sau tasta R) arată răspunsurile.",
      link: "prezentari/clasa-9/evaluare-reflexia-refractia/index.html",
      data: "2026-12-09",
      tip: "Test"
    },
    {
      titlu: "§ 1. Legea atracției universale",
      capitol: "Capitolul 2. Interacțiuni prin cîmpuri",
      descriere: "Forța gravitațională, formula legii cu exemple calculate (de la două bile pînă la Soare și Pămînt) și caracteristicile forțelor gravitaționale — cu animații și cursoare pentru mase și distanță.",
      link: "prezentari/clasa-9/2-1-legea-atractiei-universale/index.html",
      data: "2026-11-26"
    },
    {
      titlu: "§ 2. Sistemul solar",
      capitol: "Capitolul 2. Interacțiuni prin cîmpuri",
      descriere: "Planetele în mișcare, desenul ilustrativ comparat cu mărimile și distanțele reale, fișe pentru fiecare planetă, sateliții, planetele pitice, asteroizii, cometele și meteorii.",
      link: "prezentari/clasa-9/2-2-sistemul-solar/index.html",
      data: "2026-11-26"
    },
    {
      titlu: "§ 3. Cîmpul gravitațional",
      capitol: "Capitolul 2. Interacțiuni prin cîmpuri",
      descriere: "După proiectarea de lungă durată (lecția „Cîmpul gravitațional, liniile de forță, intensitatea cîmpului”): cîmpul ca formă a materiei, intensitatea g = F/m cu un corp de probă care se trage cu mouse-ul, liniile de cîmp (vectori, linii, lîngă suprafață), g pe Pămînt, Lună și Marte, g la înălțimea h, masa inertă și gravitațională, cîmpul Pămînt–Lună — cu animații.",
      link: "prezentari/clasa-9/2-3-campul-gravitational/index.html",
      data: "2026-12-17"
    },
  ],
  "10": [
    {
      titlu: "1.7. e) Mișcarea corpului pe verticală",
      capitol: "Capitolul 1",
      descriere: "Bila și pana în aer și în vid; corpul aruncat vertical în sus cu graficele v(t) și y(t); cum se obțin formulele (1.39) și (1.40) din legile vectoriale.",
      link: "prezentari/clasa-10/1-7-miscarea-pe-verticala/index.html",
      data: "2026-11-26"
    },
    {
      titlu: "1.8. Mișcarea curbilinie",
      capitol: "Capitolul 1",
      descriere: "Mișcarea circulară uniformă: viteza tangentă, perioada și frecvența, viteza liniară, accelerația centripetă și viteza unghiulară — cu animații.",
      link: "prezentari/clasa-10/1-8-miscarea-curbilinie/index.html",
      data: "2026-11-26"
    },
    {
      titlu: "Evaluare sumativă nr. 1",
      capitol: "Capitolul 1",
      descriere: "4 probleme (2 + 2 + 3 + 3 = 10 puncte): viteza medie, accelerația, aruncarea pe verticală, viteza unghiulară. Foaie gata de tipărit A4 și barem de corectare.",
      link: "prezentari/clasa-10/evaluare-sumativa-1/index.html",
      data: "2026-11-26",
      tip: "Test"
    },
    {
      titlu: "Evaluare sumativă nr. 1 (ecran 16:9)",
      capitol: "Capitolul 1",
      descriere: "Aceleași 4 probleme (2 + 2 + 3 + 3 = 10 puncte) pe un singur ecran 16:9, pentru proiector sau tablă interactivă. Butonul (tasta R) arată răspunsurile, butonul Barem (tasta B) deschide etapele rezolvării — ambele cu parolă.",
      link: "prezentari/clasa-10/evaluare-sumativa-1-ecran/index.html",
      data: "2026-12-10",
      tip: "Test"
    },
    {
      titlu: "2.1. Principiul inerției. Sisteme de referință inerțiale",
      capitol: "Unitatea II. Dinamica",
      descriere: "Bila pe lână, carton și sticlă, concluzia lui Galilei cu căruciorul, firul tăiat, inerția, principiul inerției și discul rotitor: sistem inerțial și neinerțial — cu animații.",
      link: "prezentari/clasa-10/2-1-principiul-inertiei/index.html",
      data: "2026-11-26"
    },
    {
      titlu: "2.2. Principiul fundamental al dinamicii",
      capitol: "Unitatea II. Dinamica",
      descriere: "Masa (cărucioarele cu magneți, m₁/m₂ = a₂/a₁, aditivitatea), forța și dinamometrul, experimentul cu scripetele (a ~ F, a ~ 1/m), ma⃗ = F⃗, newtonul și rezultanta forțelor — cu animații.",
      link: "prezentari/clasa-10/2-2-principiul-fundamental/index.html",
      data: "2026-11-26"
    },
    {
      titlu: "2.3. Principiul acțiunii și reacțiunii",
      capitol: "Unitatea II. Dinamica",
      descriere: "De la m₁a₁ = m₂a₂ la F⃗₁₂ = –F⃗₂₁ (cărucioarele cu magneți), corpul pe burete: acțiunea și reacțiunea, proprietățile forțelor de interacțiune și cele trei principii ale dinamicii — cu animații.",
      link: "prezentari/clasa-10/2-3-actiune-reactiune/index.html",
      data: "2026-12-10"
    },
    {
      titlu: "2.4. Atracția universală",
      capitol: "Unitatea II. Dinamica",
      descriere: "Luna „cade” spre Pământ, legea atracției universale, constanta gravitațională (Cavendish), câmpul gravitațional și intensitatea lui, accelerația g la înălțimea h, sateliții artificiali — cu animații.",
      link: "prezentari/clasa-10/2-4-atractia-universala/index.html",
      data: "2026-12-10"
    },
    {
      titlu: "Evaluare sumativă nr. 2. Dinamica (profil umanist, test grilă)",
      capitol: "Unitatea II. Dinamica",
      descriere: "Test grilă pe un singur ecran 16:9, după proiectarea de lungă durată (clasa a X-a, profil umanist): 14 itemi, 8 × 1 p + 6 × 2 p = 20 de puncte — unități de măsură, legea lui Hooke, forța de frecare, cele trei principii ale dinamicii, atracția universală și două calcule simple. Răspunsurile (tasta R) și baremul cu scara de notare (tasta B) se deschid cu parolă.",
      link: "prezentari/clasa-10/test-dinamica-umanist/index.html",
      data: "2026-12-17",
      tip: "Test"
    },
    {
      titlu: "Lucrarea de laborator nr. 5. Determinarea masei unui corp cu ajutorul unui resort",
      capitol: "Lucrări de laborator (simulări)",
      descriere: "Simulare interactivă: corpurile se atârnă de resort cu mouse-ul sau cu degetul, alungirea se citește la lupă; fiecare valoare trecută în tabel are o eroare întâmplătoare de 1–5 %, ca la un elev real (paralaxa, resortul care încă oscilează). Simularea dă doar datele (m₀, x₀, x) în tabelul măsurărilor; masa și erorile le calculează elevii în caiet. Masa reală apare la buton, pentru verificare.",
      link: "prezentari/clasa-10/laborator-5-masa-resort/index.html",
      data: "2026-12-10",
      tip: "Simulare"
    },
    {
      titlu: "Lucrarea de laborator nr. 7. Studiul legilor frecării și determinarea coeficientului de frecare la alunecare",
      capitol: "Lucrări de laborator (simulări)",
      descriere: "Simulare interactivă în 2 slide-uri: corpul tras pe masă cu dinamometrul (cu mase marcate de 100 g) și planul înclinat, ridicat încet, ciocănind ușor, până când corpul alunecă uniform. H, L și indicațiile dinamometrului se trec în tabel cu o eroare întâmplătoare de 1–5 % pentru trei suprafețe; μ, valorile medii și erorile le calculează elevii în caiet. Valorile reale apar la buton, pentru verificare.",
      link: "prezentari/clasa-10/laborator-7-frecare/index.html",
      data: "2026-12-10",
      tip: "Simulare"
    },
    {
      titlu: "Teză semestrială — semestrul I",
      capitol: "Teze semestriale (profil real)",
      descriere: "Două variante, câte 8 itemi (30 de puncte, 90 de minute) după modelul testelor „Profil real” din manual: completare, corespondență, A/F, graficele mișcării, probleme de cinematică și dinamică. Foi A4 (câte 2 pagini pe variantă), barem și scara de notare.",
      link: "prezentari/clasa-10/teza-semestrul-1/index.html",
      data: "2026-12-03",
      tip: "Teză"
    },
  ],
};
