# Récapitulatif de passation — site Citoyens de la Terre

*Mis à jour le 15 décembre 2026.*

Ce fichier dit où en est le site, comment on travaille dessus et ce qu'il reste à faire.
Pour le détail technique (organisation des fichiers, couleurs, CMS), voir le [`README.md`](README.md).

---

## 1. Liens utiles

| Quoi | Où |
|---|---|
| Site en ligne | https://tabguy.github.io/RSE/ |
| Code source | https://github.com/TABguy/RSE (branche `main`) |
| Maquette Figma | https://www.figma.com/design/A9b58DO1EcNNbitn39s0bh/RSE |
| CMS (édition sans code) | https://app.pagescms.org, repo **TABguy/RSE** |
| Compte rendu de la réunion avec l'association | réunion du 26/11/2026 |

⚠️ Deux anciennes versions ne doivent plus servir de référence :
- le fork **ana-ju.github.io/RSE**, qui ne se met plus à jour ;
- la première démo sur claude.ai, avec l'ancienne palette verte.

---

## 2. Comment ça marche

- **Site statique** : HTML, CSS et JavaScript, sans framework ni étape de compilation. Pour le voir en local, ouvrir `index.html`. Les blocs alimentés par `data/*.json` (agenda, actualités, carte) ne se chargent qu'avec un petit serveur local, par exemple `python3 -m http.server`.
- **Mise en ligne automatique** : GitHub Pages publie la branche `main`. Chaque modification fusionnée est en ligne en 1 à 2 minutes.
- **Façon de travailler** : une branche par sujet, puis une Pull Request vers `main`, fusionnée depuis GitHub. Toutes les PR de #1 à #9 sont fusionnées et aucune n'est ouverte.
- **CMS (Pages CMS)** : l'association modifie trois fichiers de `data/` sans toucher au code. La configuration est dans `.pages.yml`.
  - `data/evenements.json` : agenda de l'accueil et événements de la page Actualités.
  - `data/actualites.json` : section « Les dernières nouvelles » de l'accueil (les 4 plus récentes) et rubriques de la page Actualités.
  - `data/points.json` : points de la carte des actions, avec une bulle au clic.
- **Feuille de style** : `assets/css/style.css`.
  - Les couleurs sont des variables par rôle (`--bg`, `--text`, `--accent`…), et les classes portent le nom de leur rôle, pas de leur couleur.
  - **Après toute modification du CSS**, changer la version `?v=2026-12-09b` dans les 7 pages HTML. Sinon, les navigateurs gardent l'ancienne feuille en cache.
- **Icônes** : leur couleur est écrite directement dans chaque fichier SVG (`assets/icons/`).

---

## 3. Ce qui est fait

### Base du site
- **7 pages** reprises de la maquette Figma : Accueil, L'asso, Actions, Actus, Contact, Adhérer, Éco-conception.
- **Mobile** : site responsive, avec menu repliable.
- **Palette** : celle du Figma (sable, crème, bleus, corail), avec le logo officiel de l'association.
- **Formulaires** (contact, adhésion, procuration AG) :
  - les champs sont vérifiés avant l'envoi ;
  - la confirmation ne s'affiche **qu'après une vraie réponse du serveur**, donc jamais de faux succès ;
  - tant qu'aucun service d'envoi n'est branché, le formulaire annonce qu'il est inactif et donne l'e-mail et le téléphone.
- **Page Contact** : le téléphone et l'e-mail sont de vrais liens `tel:` et `mailto:`, avec un bouton « Copier » à côté.
- **Page Éco-conception et carte des actions** (ajoutées par Ana) : la carte, en Leaflet, ne se charge qu'au clic.

### Points du compte rendu du 26/11 déjà traités
| Demande | État |
|---|---|
| En-tête qui ressort mieux | ✅ Fond bleu encre, page active en azur et soulignée. Contrastes vérifiés : 13:1 pour le menu, 6,9:1 pour la page active. PR #9 |
| Accueil : 3 ou 4 dernières actualités | ✅ Section « Les dernières nouvelles », juste avant « Notre méthode », gérée dans le CMS. PR #5 et #6 |
| Éco-conception : valoriser le partenariat étudiant | ✅ Encart « Le partenariat » avec le logo Télécom SudParis, sans présentation individuelle de l'équipe. PR #7 et #8 |
| Carte : résumé | 🟡 Partiel : chaque point affiche une bulle au clic (nom, lieu, résumé). Reste à confirmer avec l'asso ce qu'elle voulait (voir §4) |

---

## 4. Ce qu'il reste à faire

### A. Demandes du compte rendu (26/11/2026)
1. **Version anglaise** : rien n'est commencé. Il faut décider avec l'asso s'il faut traduire tout le site ou seulement les pages principales, puis ajouter un sélecteur FR / EN dans l'en-tête et les balises `hreflang`.
2. **Réseaux sociaux** : il faut ajouter les logos et les liens Facebook, LinkedIn et Instagram, dans l'en-tête ou le pied de page. **Demander les adresses exactes à l'asso.** Pour l'instant, les liens Facebook affichent seulement « Lien Facebook à ajouter » (7 endroits).
3. **Résumé sur la carte** : il faut préciser avec l'asso si elle veut un résumé général au-dessus de la carte, une bulle au survol plutôt qu'au clic, ou autre chose. Il n'y a que 4 points pour l'instant.
4. **Pages modifiables** : il faut définir avec l'asso ce qui doit encore passer dans le CMS, par exemple l'équipe, les partenaires, les chiffres clés ou les textes de présentation.
5. **Photos** :
   - fixer le nombre maximum (environ 5 à 6, notamment pour le conseil d'administration) ;
   - choisir la fourchette A ou B du rapport EcoIndex ;
   - définir les formats (WebP, taille maximale en pixels, poids maximal).

   Aujourd'hui, la page L'asso affiche 8 cartes d'équipe avec « Photo à insérer » : c'est à mettre en cohérence avec ce plafond.
6. **Hébergement** : le site est actuellement sur GitHub Pages. Le compte rendu prévoit de garder **OVH** pour l'instant, en envisageant **Infomaniak** ou un autre hébergeur plus écologique. À décider, de même que le nom de domaine. Comme le site est statique, le déplacer revient simplement à copier les fichiers.
7. **Figma** : la maquette n'a pas été mise à jour avec l'en-tête bleu encre, la section actualités ni l'encart partenariat. Il faut l'aligner sur le site.

### B. Éléments à brancher ou à fournir
- **Formulaires** : créer un formulaire sur un service d'envoi, par exemple Formspree, et coller son adresse dans l'attribut `data-endpoint` de chaque `<form>` (`contact.html`, `adherer.html`, `asso.html`). Tous sont vides pour l'instant.
- **Liens externes** :
  - Facebook ;
  - HelloAsso (inscriptions à l'agenda et page Actus) ;
  - espace de paiement de l'adhésion ;
  - aremdt.org ;
  - plein écran de la carte.
- **Médias** :
  - vidéo de présentation (L'asso) ;
  - vidéo du projet trame verte et bleue (Actions) ;
  - plan d'accès (Contact).

  Tous doivent rester chargés au clic, par souci d'éco-conception.
- **PDF à déposer dans `docs/`** : le bulletin d'adhésion et la charte AREMDT.
- **Images** : logos des partenaires (32 cases « Logo n » sur L'asso, dossier `assets/img/partenaires/`) et photos de l'équipe (`assets/img/equipe/`). Chaque dossier contient un `LISEZ-MOI.txt` qui explique quoi faire.
- **Pages légales** : mentions légales, politique de confidentialité, plan du site.
- Tout ce qui n'est pas branché affiche un petit message au clic, grâce à l'attribut `data-toast` dans le HTML. Rechercher `data-toast` permet de tout retrouver.

### C. Contenu à nettoyer dans le CMS
- **Agenda (`data/evenements.json`)** : supprimer les événements de test, notamment « Assemblée mensuelle… » (lieu « Test Lieu ») et « Ceci est un test ». Vérifier aussi « Apero Citoyen » et « Colaboration to locals ». Un événement a encore un lien d'inscription vers l'ancien site ana-ju.github.io.
- **Actualités (`data/actualites.json`)** : le plus récent des 26 articles date d'avril 2025. Il faut en ajouter de récents pour que l'accueil donne une image vivante de l'asso.
- **Pied de page de Contact** : supprimer les mentions héritées d'un modèle, qui ne concernent pas une association (« Exempt de TVA… micro-entreprise », « Garantie légale », « Rétractation du contrat »).

---

## 5. Points de vigilance
- **Pages CMS doit être relié à TABguy/RSE.** Sinon, les modifications partent sur l'ancien fork et n'apparaissent pas en ligne.
- **Ne jamais afficher de confirmation d'envoi factice** dans les formulaires (retour de relecture du 08/12).
- **Éco-conception** : les six pages mesurées dans le rapport EcoIndex sont notées A. Avant d'ajouter une image, une vidéo ou un script, vérifier le poids et préférer le chargement au clic. Les images vont en WebP, à la taille d'affichage.
- **Accessibilité** : garder des contrastes d'au moins 4,5:1 pour le texte, et des libellés reliés aux champs de formulaire.
- **Ton du site** : le texte est écrit à la première personne, avec « on » et le tutoiement du visiteur. Les nouveaux paragraphes doivent garder ce ton et ne pas répéter ce qui est déjà dit sur la page.

---

## 6. Historique des Pull Requests
| PR | Contenu |
|---|---|
| #1 | Modifications d'Ana via Pages CMS (fork) |
| #2 | Nouvelle palette (sable, crème, bleus) et logo officiel |
| #3 | Page éco-conception et carte des actions (Ana) |
| #4 | Retours de relecture : formulaires sans faux succès, liens `tel:`/`mailto:`, carte |
| #5 | Section « Les dernières nouvelles » sur l'accueil (CMS) |
| #6 | Actualités déplacées juste avant « Notre méthode » |
| #7 | Encart « Le partenariat » avec Télécom SudParis (éco-conception) |
| #8 | Feuille de style versionnée (`?v=`) contre le cache |
| #9 | En-tête bleu encre |
