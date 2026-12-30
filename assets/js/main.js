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
    function fermerPhotos() {
      photoGrid.classList.remove("has-open");
      photoGrid.querySelectorAll(".photo-card").forEach(function (c) {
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
    var bouton = form.querySelector('button[type="submit"]');

    if (!(form.getAttribute("data-endpoint") || "").trim()) {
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
      var endpoint = (form.getAttribute("data-endpoint") || "").trim();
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

  /* =========================================================
     CMS (Pages CMS) : hydratation des grandes pages et des
     coordonnées globales depuis data/*.json.
     Éco-conception & sécurité :
     - 0 librairie externe, échappement systématique (esc / textContent) ;
     - les vidéos restent chargées uniquement au clic (youtube-nocookie) ;
     - si le JSON n'est pas accessible (double-clic hors ligne),
       le HTML statique d'origine reste intact.
     ========================================================= */
  function esc(t) {
    return String(t == null ? "" : t)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
  function escBr(t) {
    return esc(t).replace(/\r?\n/g, "<br />");
  }
  function texte(el, val) {
    if (el && typeof val === "string" && val !== "") el.textContent = val;
  }
  function cheminRelatif(u) {
    u = String(u || "").trim().replace(/^\/+/, "");
    if (/^https?:\/\//i.test(u)) return u;
    if (/^[\w./#-]+$/.test(u) && u.indexOf("..") === -1) return u;
    return "";
  }
  function lienExterne(u) {
    u = String(u || "").trim();
    return /^https?:\/\//i.test(u) ? u : "";
  }
  function youtubeId(u) {
    var m = /(?:youtube(?:-nocookie)?\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/.exec(
      String(u || "")
    );
    return m ? m[1] : "";
  }
  function brancherVideoAuClic(el, url, titre) {
    var ext = lienExterne(url);
    if (!el || !ext) return;
    el.removeAttribute("data-toast");
    el.addEventListener("click", function (e) {
      e.preventDefault();
      var yid = youtubeId(ext);
      if (yid && el.classList.contains("video")) {
        var iframe = document.createElement("iframe");
        iframe.className = "video-embed mt40";
        iframe.src = "https://www.youtube-nocookie.com/embed/" + yid + "?autoplay=1";
        iframe.title = titre || "Vidéo Citoyens de la Terre";
        iframe.allow = "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture";
        iframe.allowFullscreen = true;
        el.replaceWith(iframe);
      } else {
        window.open(ext, "_blank", "noopener");
      }
    });
  }
  function activerLien(el, url, estTelechargement) {
    var cible = cheminRelatif(url);
    if (!el || !cible) return;
    el.removeAttribute("data-toast");
    el.setAttribute("href", cible);
    if (/^https?:\/\//i.test(cible)) {
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener");
    } else if (estTelechargement) {
      el.setAttribute("target", "_blank");
    }
  }

  var pageCourante = document.body.getAttribute("data-page") || "";

  /* ---------- 1. Coordonnées globales, réseaux sociaux & endpoints formulaires ---------- */
  fetch("data/contact.json", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (c) {
      var coord = c.coordonnees || {};
      var rs = c.reseaux_sociaux || {};
      var forms = c.formulaires || {};

      if (coord.email && coord.telephone_affiche) {
        CONTACT = coord.email + " ou au " + coord.telephone_affiche;
      }

      // Pied de page complet (.ftr sur Accueil et Éco-conception)
      var ftrCols = document.querySelectorAll(".ftr .ftr-grid > div");
      if (ftrCols.length >= 2) {
        if (coord.adresse_ligne1 || coord.adresse_ligne2) {
          var pAdr = ftrCols[0].querySelector("p.txt");
          if (pAdr) pAdr.innerHTML = esc(coord.adresse_ligne1) + "<br />" + esc(coord.adresse_ligne2);
        }
        if (coord.telephone_affiche || coord.email) {
          var pContact = ftrCols[1].querySelector("p.txt");
          if (pContact) pContact.innerHTML = esc(coord.telephone_affiche) + "<br />" + esc(coord.email);
        }
      }

      // Pied de page compact (.ftr-s sur les autres pages)
      var ftrCompact = document.querySelector(".ftr-s p.fw-700 span.txt");
      if (ftrCompact && coord.adresse_ligne1 && coord.telephone_affiche && coord.email) {
        ftrCompact.textContent =
          " · " + coord.adresse_ligne1 + ", " + coord.adresse_ligne2 +
          " · " + coord.telephone_affiche + " · " + coord.email;
      }

      // Réseaux sociaux (Facebook, LinkedIn, Instagram)
      var fb = lienExterne(rs.facebook);
      var li = lienExterne(rs.linkedin);
      var ig = lienExterne(rs.instagram);
      if (fb) {
        document.querySelectorAll('a[data-toast*="Facebook"]').forEach(function (a) {
          activerLien(a, fb);
        });
        var fbCard = document.querySelector('.link-card[data-toast*="Facebook"]');
        if (fbCard) {
          fbCard.removeAttribute("data-toast");
          fbCard.addEventListener("click", function () {
            window.open(fb, "_blank", "noopener");
          });
        }
      }
      function ajouterReseau(conteneur, classe, nom, url) {
        if (!conteneur || !url) return;
        var a = document.createElement("a");
        if (classe) a.className = classe;
        a.href = url;
        a.target = "_blank";
        a.rel = "noopener";
        a.textContent = nom;
        conteneur.appendChild(a);
      }
      if (ftrCols.length >= 3) {
        ajouterReseau(ftrCols[2], "u accent mt12 ib fw-700 d-block", "LinkedIn →", li);
        ajouterReseau(ftrCols[2], "u accent mt8 ib fw-700 d-block", "Instagram →", ig);
      }
      var legalCompact = document.querySelector(".ftr-s .legal");
      if (legalCompact) {
        ajouterReseau(legalCompact, "", "LinkedIn", li);
        ajouterReseau(legalCompact, "", "Instagram", ig);
      }

      // Activation dynamique des formulaires si un endpoint (ex. Formspree) est saisi dans le CMS
      var epMap = {
        contact: forms.endpoint_contact,
        adherer: forms.endpoint_adhesion,
        asso: forms.endpoint_procuration,
      };
      var ep = lienExterne(epMap[pageCourante]);
      if (ep) {
        var formPage = document.querySelector("form[data-form]");
        if (formPage) {
          formPage.setAttribute("data-endpoint", ep);
          var bandeauInfo = formPage.querySelector(".form-status.info");
          if (bandeauInfo) bandeauInfo.remove();
        }
      }

      // Page Contact
      if (pageCourante === "contact") {
        var pc = c.page_contact || {};
        var colG = document.querySelector(".contact-grid > div");
        if (colG) {
          texte(colG.querySelector(".eyebrow"), pc.surtitre);
          texte(colG.querySelector("h1"), pc.titre);
          texte(colG.querySelector("p.txt"), pc.intro);
        }
        var telLink = document.querySelector('a[href^="tel:"]');
        if (telLink && coord.telephone_affiche) {
          telLink.textContent = coord.telephone_affiche;
          if (coord.telephone_lien) telLink.href = "tel:" + coord.telephone_lien.replace(/\s+/g, "");
          var telCopy = telLink.parentElement && telLink.parentElement.querySelector("button[data-copy]");
          if (telCopy) {
            telCopy.setAttribute("data-copy", coord.telephone_affiche);
            telCopy.setAttribute("aria-label", "Copier " + coord.telephone_affiche);
          }
        }
        var mailLink = document.querySelector('a[href^="mailto:"]');
        if (mailLink && coord.email) {
          mailLink.textContent = coord.email;
          mailLink.href = "mailto:" + coord.email;
          var mailCopy = mailLink.parentElement && mailLink.parentElement.querySelector("button[data-copy]");
          if (mailCopy) {
            mailCopy.setAttribute("data-copy", coord.email);
            mailCopy.setAttribute("aria-label", "Copier " + coord.email);
          }
        }
        var adrSpan = document.querySelector(".contact-grid .info span.fw-400");
        if (adrSpan && coord.adresse_ligne1) {
          adrSpan.textContent = coord.adresse_ligne1 + (coord.adresse_ligne2 ? ", " + coord.adresse_ligne2 : "");
        }
      }
    })
    .catch(function () { /* on garde les coordonnées statiques */ });

  /* ---------- 2. Hydratation de la page courante ---------- */
  var FICHIERS_PAGES = {
    accueil: "data/page-accueil.json",
    asso: "data/page-asso.json",
    actions: "data/page-actions.json",
    adherer: "data/page-adherer.json",
  };

  if (FICHIERS_PAGES[pageCourante]) {
    fetch(FICHIERS_PAGES[pageCourante], { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) {
        if (pageCourante === "accueil") hydraterAccueil(d);
        else if (pageCourante === "asso") hydraterAsso(d);
        else if (pageCourante === "actions") hydraterActions(d);
        else if (pageCourante === "adherer") hydraterAdherer(d);
      })
      .catch(function () { /* on garde le contenu statique */ });
  }

  function hydraterAccueil(d) {
    var h = d.hero || {};
    var hero = document.querySelector(".hero");
    if (hero) {
      texte(hero.querySelector(".hero-pill"), h.pastille);
      var h1 = hero.querySelector(".h-hero");
      if (h1 && h.titre_ligne1) {
        h1.innerHTML = esc(h.titre_ligne1) +
          (h.titre_accent ? '<br /><span class="accent">' + esc(h.titre_accent) + "</span>" : "");
      }
      texte(hero.querySelector(".lead"), h.intro);
      texte(hero.querySelector(".btn-accent"), h.bouton_principal);
      texte(hero.querySelector(".btn-ghost"), h.bouton_secondaire);

      var combatsEl = hero.querySelector(".combats");
      if (combatsEl && Array.isArray(d.combats) && d.combats.length) {
        var stylesCombats = ["c-accent2 rot-n3", "c-accent rot-2", "c-soft rot-n1"];
        combatsEl.innerHTML = d.combats.map(function (cb, i) {
          return '<div class="combat ' + stylesCombats[i % 3] + '">' +
            '<div class="k">' + esc(cb.surtitre) + "</div>" +
            '<div class="v">' + escBr(cb.titre) + "</div></div>";
        }).join("");
      }
    }

    var statsEl = document.querySelector(".stats .g4");
    if (statsEl && Array.isArray(d.chiffres) && d.chiffres.length) {
      statsEl.innerHTML = d.chiffres.map(function (ch) {
        return '<div><div class="v">' + esc(ch.valeur) + '</div><div class="l">' + esc(ch.legende) + "</div></div>";
      }).join("");
    }

    var m = d.methode || {};
    var secMethode = document.querySelectorAll("main > .on-soft.sec")[0];
    if (secMethode) {
      texte(secMethode.querySelector(".eyebrow"), m.surtitre);
      texte(secMethode.querySelector(".h2"), m.titre);
      texte(secMethode.querySelector(".wrap > p.txt"), m.intro);
      var gMethode = secMethode.querySelector(".g3");
      if (gMethode && Array.isArray(m.profils) && m.profils.length) {
        gMethode.innerHTML = m.profils.map(function (p) {
          var ic = cheminRelatif(p.icone);
          return '<div class="card c-white p-32">' +
            (ic ? '<img alt="" class="ic" height="40" src="' + esc(ic) + '" width="40" />' : "") +
            '<h3 class="mt24 fs-28">' + esc(p.titre) + "</h3>" +
            '<p class="txt mt8">' + esc(p.texte) + "</p></div>";
        }).join("");
      }
    }

    var t = d.terrain || {};
    var fig = document.querySelector(".home-photo");
    var secTerrain = fig && fig.closest(".sec");
    if (secTerrain) {
      texte(secTerrain.querySelector(".eyebrow"), t.surtitre);
      texte(secTerrain.querySelector(".h2"), t.titre);
      var imgT = fig.querySelector("img");
      var phSrc = cheminRelatif(t.photo);
      if (imgT && phSrc) imgT.src = phSrc;
      if (imgT && t.photo_alt) imgT.alt = t.photo_alt;
      var capSpan = fig.querySelector("figcaption span");
      if (capSpan && (t.photo_lieu || t.photo_legende)) {
        capSpan.innerHTML =
          (t.photo_lieu ? '<b class="ink">' + esc(t.photo_lieu) + "</b>" : "") +
          (t.photo_lieu && t.photo_legende ? " — " : "") +
          esc(t.photo_legende || "");
      }
      var bcards = secTerrain.querySelectorAll(".bcard");
      if (Array.isArray(t.volets)) {
        t.volets.forEach(function (v, idx) {
          var bc = bcards[idx];
          if (!bc) return;
          texte(bc.querySelector(".tag"), v.badge);
          texte(bc.querySelector("h3"), v.titre);
          texte(bc.querySelector("p"), v.texte);
          var lnk = cheminRelatif(v.lien);
          if (lnk) bc.setAttribute("href", lnk);
        });
      }
    }

    var cta = d.adhesion_cta || {};
    var join = document.querySelector(".join");
    if (join) {
      var jh2 = join.querySelector("h2");
      if (jh2 && cta.titre) jh2.innerHTML = escBr(cta.titre);
      texte(join.querySelector("p"), cta.texte);
      texte(join.querySelector("a.btn"), cta.bouton);
    }
  }

  function hydraterAsso(d) {
    var intro = d.intro || {};
    var top = document.querySelector("main > .wrap.sec-sm");
    if (top) {
      texte(top.querySelector(".eyebrow"), intro.surtitre);
      texte(top.querySelector(".h-page"), intro.titre);
      texte(top.querySelector(".lead"), intro.texte);
      var pillsRow = top.querySelector(".row");
      if (pillsRow && Array.isArray(intro.pastilles) && intro.pastilles.length) {
        pillsRow.innerHTML = intro.pastilles.map(function (p) {
          return '<span class="pill">' + esc(p) + "</span>";
        }).join("");
      }
    }

    var val = d.valeurs || {};
    var secVal = document.querySelector("main > .on-soft.py-88");
    if (secVal) {
      texte(secVal.querySelector(".h2s"), val.titre);
      texte(secVal.querySelector(".wrap > div > p.txt"), val.texte);
      var colVal = secVal.querySelector(".flex.col");
      if (colVal && Array.isArray(val.cartes) && val.cartes.length) {
        colVal.innerHTML = val.cartes.map(function (c) {
          return '<div class="card c-white r-20"><h3>' + esc(c.titre) +
            '</h3><p class="txt mt8">' + esc(c.texte) + "</p></div>";
        }).join("");
      }
    }

    var hist = d.histoire || {};
    var secHist = document.getElementById("histoire");
    if (secHist) {
      texte(secHist.querySelector(".eyebrow"), hist.surtitre);
      texte(secHist.querySelector(".h2s"), hist.titre);
      var tl = secHist.querySelector(".mt32");
      if (tl && Array.isArray(hist.etapes) && hist.etapes.length) {
        tl.innerHTML = hist.etapes.map(function (et) {
          return '<div class="timeline-row"><div class="y">' + esc(et.periode) +
            "</div><p>" + esc(et.texte) + "</p></div>";
        }).join("");
      }
      var vid = secHist.querySelector(".video");
      if (vid) {
        texte(vid.querySelector(".fw-800"), hist.video_titre);
        brancherVideoAuClic(vid, hist.video_url, hist.video_titre);
      }
    }

    var eq = d.equipe || {};
    var secEq = document.getElementById("equipe");
    if (secEq) {
      texte(secEq.querySelector(".eyebrow"), eq.surtitre);
      texte(secEq.querySelector(".h2s"), eq.titre);
      texte(secEq.querySelector(".wrap > p.txt"), eq.intro);
      var teamEl = document.getElementById("team");
      if (teamEl && Array.isArray(eq.membres) && eq.membres.length) {
        teamEl.innerHTML = eq.membres.map(function (m) {
          var ph = cheminRelatif(m.photo);
          var ini = m.initiales || (m.nom || "").split(/\s+/).map(function (w) { return w[0] || ""; }).join("").slice(0, 2).toUpperCase();
          var visuel = ph
            ? '<img class="ph" src="' + esc(ph) + '" alt="' + esc(m.nom) + '" width="400" height="400" loading="lazy" decoding="async" />'
            : '<div class="ph"><b>' + esc(ini) + "</b></div>";
          return '<div class="person">' + visuel +
            "<h3>" + esc(m.nom) + "</h3>" +
            (m.role ? '<div class="role">' + esc(m.role) + "</div>" : "") +
            (m.description ? '<p class="desc">' + esc(m.description) + "</p>" : "") +
            "</div>";
        }).join("");
      }
    }

    var part = d.partenaires || {};
    var secPart = document.getElementById("partenaires");
    if (secPart) {
      texte(secPart.querySelector(".eyebrow"), part.surtitre);
      texte(secPart.querySelector(".h2s"), part.titre);
      if (Array.isArray(part.groupes) && part.groupes.length) {
        secPart.querySelectorAll(".pgroup, .logos").forEach(function (n) { n.remove(); });
        part.groupes.forEach(function (g, idx) {
          var pg = document.createElement("div");
          pg.className = "pgroup " + (idx === 0 ? "mt40" : "mt48");
          pg.innerHTML = esc(g.titre) + (g.sous_titre ? " <span>· " + esc(g.sous_titre) + "</span>" : "");
          var lg = document.createElement("div");
          lg.className = "logos";
          var items = Array.isArray(g.liste) ? g.liste.filter(function (x) { return x && x.nom; }) : [];
          if (items.length) {
            lg.innerHTML = items.map(function (p) {
              var logo = cheminRelatif(p.logo);
              var url = lienExterne(p.lien);
              var contenu = logo
                ? '<img src="' + esc(logo) + '" alt="' + esc(p.nom) + '" loading="lazy" decoding="async" />'
                : esc(p.nom);
              return url
                ? '<a class="logo-box" href="' + esc(url) + '" target="_blank" rel="noopener" title="' + esc(p.nom) + '">' + contenu + "</a>"
                : '<div class="logo-box" title="' + esc(p.nom) + '">' + contenu + "</div>";
            }).join("");
          } else {
            var nb = Math.max(1, Math.min(40, Number(g.nombre_emplacements) || 6));
            var cases = [];
            for (var k = 1; k <= nb; k++) cases.push('<div class="logo-box">Logo ' + k + "</div>");
            lg.innerHTML = cases.join("");
          }
          secPart.appendChild(pg);
          secPart.appendChild(lg);
        });
      }
    }

    var proc = d.procuration || {};
    var secProc = document.getElementById("procuration");
    if (secProc) {
      var colProc = secProc.querySelector(".wrap > div");
      if (colProc) {
        texte(colProc.querySelector(".eyebrow"), proc.surtitre);
        texte(colProc.querySelector("h2"), proc.titre);
        texte(colProc.querySelector("p.txt"), proc.texte);
        texte(colProc.querySelector("p.note"), proc.mention_rgpd);
      }
    }
  }

  function hydraterActions(d) {
    var intro = d.intro || {};
    var top = document.querySelector("main > .wrap.sec-sm");
    if (top) {
      texte(top.querySelector(".eyebrow"), intro.surtitre);
      texte(top.querySelector(".h-page"), intro.titre);
      texte(top.querySelector(".lead"), intro.texte);
    }

    var imgSec = d.en_images || {};
    var gal = document.getElementById("en-images");
    if (gal) {
      texte(gal.querySelector(".eyebrow"), imgSec.surtitre);
      texte(gal.querySelector(".h2s"), imgSec.titre);
      var grid = document.getElementById("photo-grid");
      if (grid && Array.isArray(imgSec.cartes) && imgSec.cartes.length) {
        grid.classList.remove("has-open");
        grid.innerHTML = imgSec.cartes.map(function (c) {
          var src = cheminRelatif(c.image);
          var ancre = cheminRelatif(c.ancre) || "#formation";
          return '<article class="photo-card" tabindex="0" role="button" aria-expanded="false">' +
            (src ? '<img src="' + esc(src) + '" alt="' + esc(c.alt || c.titre) + '" width="680" height="425" loading="lazy" decoding="async" />' : "") +
            '<div class="photo-card-body">' +
            '<div class="photo-card-top">' +
            '<span class="tag' + (c.badge_accentue ? " strong" : "") + '">' + esc(c.theme) + "</span>" +
            '<button class="photo-close" type="button" aria-label="Fermer l\'aperçu">Fermer ×</button>' +
            "</div>" +
            "<h3>" + esc(c.titre) + "</h3>" +
            (c.resume ? '<p class="txt mt8 photo-resume">' + esc(c.resume) + "</p>" : "") +
            (c.detail ? '<p class="txt mt12 photo-more">' + esc(c.detail) + "</p>" : "") +
            '<a class="btn btn-md btn-strong mt24 photo-jump" href="' + esc(ancre) + '">Voir le volet détaillé ↓</a>' +
            "</div></article>";
        }).join("");
      }
    }

    var form = d.formation || {};
    var secForm = document.getElementById("formation");
    if (secForm) {
      texte(secForm.querySelector(".eyebrow"), form.surtitre);
      texte(secForm.querySelector(".h2"), form.titre);
      texte(secForm.querySelector(".block > p"), form.intro);
      var gForm = secForm.querySelector(".g3");
      if (gForm && Array.isArray(form.publics) && form.publics.length) {
        gForm.innerHTML = form.publics.map(function (p) {
          return '<div class="card c-strong"><h3 class="fs-24">' + esc(p.titre) +
            '</h3><p class="txt mt12">' + esc(p.texte) + "</p></div>";
        }).join("");
      }
    }

    var tr = d.trame || {};
    var secTr = document.getElementById("trame");
    if (secTr) {
      texte(secTr.querySelector(".eyebrow"), tr.surtitre);
      texte(secTr.querySelector(".h2"), tr.titre);
      texte(secTr.querySelector(".wrap > p.txt"), tr.intro);
      var gTr = secTr.querySelector(".g3");
      if (gTr && Array.isArray(tr.actions) && tr.actions.length) {
        gTr.innerHTML = tr.actions.map(function (a) {
          return '<div class="card c-white"><div class="date">' + esc(a.numero) +
            '</div><h3 class="mt8">' + esc(a.titre) +
            '</h3><p class="txt mt12">' + esc(a.texte) + "</p></div>";
        }).join("");
      }
      brancherVideoAuClic(secTr.querySelector(".btn-dash"), tr.video_url, tr.titre);
    }

    var acc = d.accompagnement || {};
    var secAcc = document.getElementById("accompagnement");
    if (secAcc) {
      texte(secAcc.querySelector(".eyebrow"), acc.surtitre);
      texte(secAcc.querySelector(".h2"), acc.titre);
      var listAcc = secAcc.querySelector(".flex.col");
      if (listAcc && Array.isArray(acc.projets) && acc.projets.length) {
        listAcc.innerHTML = acc.projets.map(function (p) {
          return '<div class="acc"><div><span class="period">' + esc(p.periode) +
            "</span><h3>" + esc(p.titre) + "</h3></div><p>" + esc(p.texte) + "</p></div>";
        }).join("");
      }
    }

    var med = d.mediterranee || {};
    var secMed = document.getElementById("mediterranee");
    if (secMed) {
      texte(secMed.querySelector(".eyebrow"), med.surtitre);
      texte(secMed.querySelector(".h2"), med.titre);
      var cartesMed = secMed.querySelectorAll(".wrap > .card.c-soft");
      if (cartesMed[0]) {
        texte(cartesMed[0].querySelector(".date"), med.cultivamed_surtitre);
        texte(cartesMed[0].querySelector("h3"), med.cultivamed_titre);
        texte(cartesMed[0].querySelector("p.txt"), med.cultivamed_texte);
      }
      if (cartesMed[1]) {
        texte(cartesMed[1].querySelector(".date"), med.aremdt_surtitre);
        texte(cartesMed[1].querySelector("h3"), med.aremdt_titre);
        texte(cartesMed[1].querySelector("p.txt"), med.aremdt_texte);
        var btns = cartesMed[1].querySelectorAll(".row a.btn");
        activerLien(btns[0], med.aremdt_site_url);
        activerLien(btns[1], med.charte_pdf, true);
      }
      if (cartesMed[2]) {
        texte(cartesMed[2].querySelector(".date"), med.taza_surtitre);
        texte(cartesMed[2].querySelector("h3"), med.taza_titre);
        texte(cartesMed[2].querySelector("p.txt"), med.taza_texte);
      }
    }
  }

  function hydraterAdherer(d) {
    var intro = d.intro || {};
    var top = document.querySelector("main > .wrap.sec-sm");
    if (top) {
      texte(top.querySelector(".eyebrow"), intro.surtitre);
      var h1 = top.querySelector(".h-page");
      if (h1 && intro.titre_ligne1) {
        h1.innerHTML = esc(intro.titre_ligne1) +
          (intro.titre_accent ? '<br /><span class="accent">' + esc(intro.titre_accent) + "</span>" : "");
      }
      texte(top.querySelector(".lead"), intro.texte);

      var gFormules = top.querySelector(".g3");
      if (gFormules && Array.isArray(d.formules) && d.formules.length) {
        var stylesF = ["c-accent", "c-soft", "c-accent2"];
        gFormules.innerHTML = d.formules.map(function (f, i) {
          var petitPrix = (f.tarif || "").length > 6 ? " sm" : "";
          return '<div class="formule ' + stylesF[i % 3] + '" data-formule="' + i + '">' +
            '<div class="k">' + esc(f.nom) + "</div>" +
            '<div class="p' + petitPrix + '">' + esc(f.tarif) + "</div>" +
            "<p>" + esc(f.description) + "</p></div>";
        }).join("");

        var sel = document.getElementById("qualite");
        if (sel) {
          sel.innerHTML = d.formules.map(function (f) {
            return "<option>" + esc(f.nom + " · " + f.tarif) + "</option>";
          }).join("");
        }
      }
    }

    var dem = document.getElementById("demande");
    if (dem) {
      var blocs = dem.querySelectorAll(".adh-grid > div:first-child .card");
      var paie = d.paiement || {};
      if (blocs[0]) {
        texte(blocs[0].querySelector("h3"), paie.titre);
        texte(blocs[0].querySelector("p.txt"), paie.texte);
        activerLien(blocs[0].querySelector("a"), paie.lien_paiement);
      }
      var bull = d.bulletin || {};
      if (blocs[1]) {
        texte(blocs[1].querySelector("h3"), bull.titre);
        texte(blocs[1].querySelector("p.txt"), bull.texte);
        var btnBull = blocs[1].querySelector("a");
        texte(btnBull, bull.libelle_bouton);
        activerLien(btnBull, bull.fichier_pdf, true);
      }
    }
  }
})();
