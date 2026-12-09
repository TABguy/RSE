/* =========================================================
   Actualités gérées depuis le CMS (data/actualites.json).
   - Accueil : les 4 dernières nouvelles (toutes rubriques).
   - Page Actualités : chaque rubrique (Rencontres, En Provence,
     Citoyenneté · Jeunesse, En Méditerranée) est remplie avec
     ses articles, du plus récent au plus ancien.
   Si le fichier ne peut pas être lu (site ouvert en double-clic,
   hors ligne…), le contenu écrit dans le HTML reste affiché.
   ========================================================= */
(function () {
  "use strict";

  var accueil = document.getElementById("dernieres-actus");
  var listes = {
    rencontres: document.getElementById("news"),
    provence: document.getElementById("provence-list"),
    jeunesse: document.getElementById("jeunesse-list"),
    mediterranee: document.getElementById("med-list"),
  };
  if (!accueil && !listes.rencontres && !listes.provence) return;

  // Libellé et section de la page Actualités pour chaque rubrique
  var RUBRIQUES = {
    rencontres: { label: "Rencontres", ancre: "rencontres" },
    provence: { label: "En Provence", ancre: "provence" },
    jeunesse: { label: "Citoyenneté · Jeunesse", ancre: "jeunesse" },
    mediterranee: { label: "En Méditerranée", ancre: "med" },
  };
  var MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet",
              "août", "septembre", "octobre", "novembre", "décembre"];

  // Le texte saisi dans le CMS est toujours échappé avant affichage.
  function esc(t) {
    return String(t == null ? "" : t)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function lienSur(u) {
    // liens http(s) ou pages du site uniquement
    u = String(u || "").trim();
    if (/^https?:\/\//i.test(u)) return u;
    if (/^[\w./#-]+$/.test(u)) return u;
    return "";
  }
  function lireDate(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || "");
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  }
  function dateLongue(d) {
    return d.getDate() + (d.getDate() === 1 ? "er" : "") + " " + MOIS[d.getMonth()] + " " + d.getFullYear();
  }
  function rubrique(a) {
    return RUBRIQUES[a.rubrique] ? a.rubrique : "rencontres";
  }

  function carteAccueil(a) {
    var r = RUBRIQUES[rubrique(a)];
    var lien = lienSur(a.lien) || "actus.html#" + r.ancre;
    var externe = /^https?:/i.test(lien);
    return '<a class="card c-white actu" href="' + esc(lien) + '"' +
      (externe ? ' target="_blank" rel="noopener"' : "") + ">" +
      '<span class="tag">' + esc(r.label) + "</span>" +
      '<div class="date mt16">' + dateLongue(a._d) + "</div>" +
      '<h3 class="mt8 fs-21">' + esc(a.titre) + "</h3>" +
      (a.resume ? '<p class="txt mt8 actu-resume">' + esc(a.resume) + "</p>" : "") +
      '<span class="actu-lire">Lire →</span>' +
      "</a>";
  }

  function lienArticle(a) {
    var lien = lienSur(a.lien);
    if (!lien) return "";
    var externe = /^https?:/i.test(lien);
    return '<a class="u mt8 d-block fw-700" href="' + esc(lien) + '"' +
      (externe ? ' target="_blank" rel="noopener"' : "") + ">En savoir plus →</a>";
  }

  // Une présentation par rubrique, identique au contenu d'origine de la page
  var CLASSE_CARTE = { provence: "c-white", jeunesse: "c-strong", mediterranee: "c-soft" };
  function article(a, rub) {
    if (rub === "rencontres") {
      return '<div class="news-row"><div class="d">' + dateLongue(a._d) + "</div><div>" +
        "<h3>" + esc(a.titre) + "</h3>" +
        (a.resume ? "<p>" + esc(a.resume) + "</p>" : "") + lienArticle(a) + "</div></div>";
    }
    return '<article class="card ' + CLASSE_CARTE[rub] + '">' +
      '<div class="date">' + dateLongue(a._d) + "</div>" +
      '<h3 class="mt8 fs-21">' + esc(a.titre) + "</h3>" +
      (a.resume ? '<p class="txt mt8">' + esc(a.resume) + "</p>" : "") +
      lienArticle(a) + "</article>";
  }

  fetch("data/actualites.json", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (liste) {
      var actus = (liste || [])
        .map(function (a) { a._d = lireDate(a.date); return a; })
        .filter(function (a) { return a._d && a.titre; })
        .sort(function (a, b) { return b._d - a._d; });

      if (accueil) {
        var max = Number(accueil.getAttribute("data-limit")) || 4;
        if (actus.length) accueil.innerHTML = actus.slice(0, max).map(carteAccueil).join("");
      }

      Object.keys(listes).forEach(function (rub) {
        var el = listes[rub];
        if (!el) return;
        var items = actus.filter(function (a) { return rubrique(a) === rub; });
        if (items.length) el.innerHTML = items.map(function (a) { return article(a, rub); }).join("");
      });
    })
    .catch(function () { /* on garde le contenu statique */ });
})();
