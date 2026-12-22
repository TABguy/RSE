/* =========================================================
   Citoyens de la Terre — interactions du site
   Aucun framework, aucune dépendance.
   ========================================================= */
(function () {
  "use strict";

  /* ---------- Menu mobile ---------- */
  var burger = document.getElementById("burger");
  var nav = document.getElementById("nav");
  if (burger && nav) {
    burger.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  /* ---------- Message temporaire (toast) ---------- */
  var toastEl = document.getElementById("toast");
  var toastTimer;
  function toast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("show");
    }, 2600);
  }

  /* ---------- Clics : liens à brancher, copie, formules ---------- */
  document.addEventListener("click", function (e) {
    // Liens pas encore branchés (Facebook, HelloAsso, PDF, vidéos…)
    var pending = e.target.closest("[data-toast]");
    if (pending) {
      e.preventDefault();
      toast(pending.getAttribute("data-toast"));
      return;
    }

    // Téléphone / e-mail : bouton « Copier » séparé du lien tel:/mailto:
    // (le lien garde son comportement normal : appeler ou écrire)
    var copy = e.target.closest("button[data-copy]");
    if (copy) {
      var value = copy.getAttribute("data-copy");
      if (navigator.clipboard) {
        navigator.clipboard.writeText(value).then(
          function () { toast("Copié : " + value); },
          function () { toast(value); }
        );
      } else {
        toast(value);
      }
      return;
    }

    // Page Adhérer : choisir une formule pré-remplit le formulaire
    var formule = e.target.closest("[data-formule]");
    if (formule) {
      document.querySelectorAll("[data-formule]").forEach(function (f) {
        f.classList.remove("sel");
      });
      formule.classList.add("sel");
      var select = document.getElementById("qualite");
      if (select) select.selectedIndex = Number(formule.getAttribute("data-formule"));
      var demande = document.getElementById("demande");
      if (demande) demande.scrollIntoView({ behavior: "smooth" });
      toast("Formule « " + formule.querySelector(".k").textContent + " » sélectionnée");
    }
  });

  /* ---------- Page Actus : rubrique active ---------- */
  var rubriques = document.getElementById("rubriques");
  if (rubriques) {
    rubriques.addEventListener("click", function (e) {
      var chip = e.target.closest(".chip");
      if (!chip) return;
      rubriques.querySelectorAll(".chip").forEach(function (c) {
        c.classList.toggle("on", c === chip);
      });
    });
  }

  /* ---------- Page Actions : agrandir une carte photo au-dessus des autres ---------- */
  var photoGrid = document.getElementById("photo-grid");
  if (photoGrid) {
    var photoCards = photoGrid.querySelectorAll(".photo-card");

    function fermerPhotos() {
      photoGrid.classList.remove("has-open");
      photoCards.forEach(function (c) {
        c.classList.remove("is-open");
        c.setAttribute("aria-expanded", "false");
      });
    }

    function ouvrirPhoto(card) {
      var dejaOuverte = card.classList.contains("is-open");
      fermerPhotos();
      if (dejaOuverte) return;
      photoGrid.classList.add("has-open");
      card.classList.add("is-open");
      card.setAttribute("aria-expanded", "true");
      var section = document.getElementById("en-images") || photoGrid;
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    photoGrid.addEventListener("click", function (e) {
      if (e.target.closest(".photo-jump")) return;
      if (e.target.closest(".photo-close")) {
        e.stopPropagation();
        fermerPhotos();
        return;
      }
      var card = e.target.closest(".photo-card");
      if (!card || card.classList.contains("is-open")) return;
      ouvrirPhoto(card);
    });

    photoGrid.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        fermerPhotos();
        return;
      }
      if ((e.key === "Enter" || e.key === " ") && e.target.classList.contains("photo-card")) {
        e.preventDefault();
        ouvrirPhoto(e.target);
      }
    });
  }

  /* ---------- Formulaires ---------- */
  // Chaque formulaire envoie ses données à l'adresse indiquée dans son
  // attribut data-endpoint (par exemple une adresse Formspree :
  // https://formspree.io/f/xxxxxxx). Le message de confirmation ne
  // s'affiche que si le serveur répond que l'envoi a réussi.
  // Tant que data-endpoint est vide, le formulaire annonce qu'il n'est
  // pas encore actif et n'affiche jamais de faux succès.
  var CONTACT = "contact@citoyensdelaterre.org ou au 06 61 77 29 00";

  function statut(form, texte, type) {
    var el = form.querySelector(".form-status");
    if (!el) {
      el = document.createElement("p");
      el.className = "form-status";
      el.setAttribute("role", "status");
      form.insertBefore(el, form.firstChild);
    }
    el.className = "form-status " + (type || "info");
    el.textContent = texte;
    return el;
  }

  document.querySelectorAll("form[data-form]").forEach(function (form) {
    form.setAttribute("novalidate", "");
    var endpoint = (form.getAttribute("data-endpoint") || "").trim();
    var bouton = form.querySelector('button[type="submit"]');

    if (!endpoint) {
      statut(
        form,
        "Ce formulaire n'est pas encore actif : rien ne sera envoyé. Pour nous joindre, écris-nous à " +
          CONTACT + ".",
        "info"
      );
    }

    form.addEventListener("input", function (e) {
      var field = e.target.closest(".field");
      if (field && e.target.checkValidity()) field.classList.remove("invalid");
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var firstInvalid = null;
      form.querySelectorAll("input, select, textarea").forEach(function (input) {
        var valid = input.checkValidity();
        var field = input.closest(".field");
        if (field) field.classList.toggle("invalid", !valid);
        if (!valid && !firstInvalid) firstInvalid = input;
      });
      if (firstInvalid) {
        firstInvalid.focus();
        toast("Merci de compléter les champs obligatoires");
        return;
      }

      // Pas encore branché : on le dit clairement et on garde la saisie.
      if (!endpoint) {
        statut(
          form,
          "Envoi impossible : ce formulaire n'est pas encore actif, ta demande n'a pas été envoyée. " +
            "Écris-nous à " + CONTACT + ".",
          "error"
        ).scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }

      var libelle = bouton ? bouton.textContent : "";
      if (bouton) {
        bouton.disabled = true;
        bouton.textContent = "Envoi en cours…";
      }
      fetch(endpoint, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      })
        .then(function (r) {
          if (!r.ok) throw new Error(r.status);
          var height = Math.min(form.offsetHeight, 420);
          form.innerHTML =
            '<div class="success" style="min-height:' + height + 'px;justify-content:center">' +
            '<div class="check"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#13294b" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></div>' +
            "<h3></h3><p class=\"note\" style=\"font-size:16px\"></p></div>";
          form.querySelector("h3").textContent = form.getAttribute("data-ok");
          form.querySelector(".success p").textContent = form.getAttribute("data-ok-text");
        })
        .catch(function () {
          if (bouton) {
            bouton.disabled = false;
            bouton.textContent = libelle;
          }
          statut(
            form,
            "L'envoi a échoué, ta demande n'a pas été transmise. Réessaie dans un instant ou écris-nous à " +
              CONTACT + ".",
            "error"
          ).scrollIntoView({ behavior: "smooth", block: "center" });
        });
    });
  });
})();
