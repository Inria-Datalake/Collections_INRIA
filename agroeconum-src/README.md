# Tableau de bord AgroEconum — code source

Version décomposée du fichier `docs/agroeconum/index.html` : un squelette, une feuille de
styles, un script et un petit script de construction. Le résultat est identique, octet pour
octet, à la page livrée.

## Où déposer ces fichiers dans le dépôt

Un seul fichier remplace quelque chose dans l'arborescence publiée :

| Fichier | Destination |
| --- | --- |
| `index.html` (la version construite) | `docs/agroeconum/index.html` — écrase l'ancien |
| tout le reste de ce dossier | `agroeconum-src/` à la racine du dépôt, **hors de `docs/`** |

`docs/` est le seul dossier publié par GitHub Pages : `agroeconum-src/` reste donc privé
de publication tout en étant versionné avec le reste du dépôt. Si tu préfères ne rien
ajouter au dépôt, garde simplement ce dossier en local, hors de GitHub.

Ne pas toucher : `docs/agroeconum/banner.jpg`, `docs/agroeconum/data/publications.json`,
`docs/agroeconum/404.html` et `docs/index.html`. La page lit les deux premiers tels quels.

`docs/agroeconum/assets/` (le bundle React compilé : `inria-agroeconum-app.js`,
`inria-index.css`, `inria-index.es.js`, `inria-html2canvas.esm.js`,
`inria-jspdf.es.min.js`, `inria-purify.es.js`) n'est plus chargé par la nouvelle page.
Il peut rester sans effet, ou être supprimé : il n'appartient qu'à `agroeconum`, les deux
autres collections ont le leur.

## Construire

```
python3 build.py                              # écrit ./index.html
python3 build.py ../docs/agroeconum/index.html  # écrit directement au bon endroit
```

## Arborescence

```
agroeconum-src/
├── build.py              assemble index.html (aucune dépendance)
├── src/
│   ├── index.html        squelette de la page, avec __CSS__ et __JS__ à remplacer
│   ├── dash.css          327 lignes : variables, mise en page, cartes, graphiques
│   ├── dash.js           599 lignes : données, filtres, calculs, rendu SVG
│   └── geo.json          contour de la France + coordonnées des 36 villes
├── data/publications.json   les 268 dépôts (inchangé, produit par prepare_data.ipynb)
└── banner.jpg
```

Aucun build de données : la page lit `data/publications.json` à l'ouverture, il suffit de
régénérer ce fichier pour que tous les chiffres suivent.

## Où modifier quoi

**Couleurs** — `src/dash.css`, lignes 5 à 68.
`--brand: #3e9fb5` et `--brand-dark: #96d3ed` portent la charte ; `--ramp-1` à `--ramp-8`
sont la gamme utilisée par les camemberts, le nuage de mots et la carte. Les blocs
`[data-theme="light"]` et `[data-theme="dark"]` définissent les neutres et les contrastes.

**Titres et libellés de collection** — `src/dash.js` ligne 5 (`COLLECTIONS`), plus le
`<h1 id="title">` et l'`<span id="eyebrow">` du squelette. La phrase de synthèse se calcule
dans `headLine()` (ligne 266) : elle suit les filtres.

**Filtres** — l'état est ligne 104, les listes sont construites dans `buildFacets()`
(ligne 124) ; chaque facette est déclarée par un appel `facet(...)` avec sa clé, ses valeurs
et l'option de recherche. `matches()` (ligne 113) applique le ET entre facettes et le OU
à l'intérieur d'une facette.

**Normalisation des données** — `CITY_FIX` (25) recolle les fragments d'adresse,
`DOMAINS` (39) ramène `1.sdv.sa` à sa racine `sdv`, `DOCTYPES` (46) traduit les codes HAL,
`ORGS` (53) abrège les grands organismes, `COUNTRY_NAMES` (ligne 138) traduit les pays.

**Graphiques** — quatre briques réutilisables dans `dash.js` : `hbars()` (204) barres
horizontales, `columns()` (216) colonnes annuelles, `donut()` (228) anneau + légende,
`cloud()` (251) nuage de mots. Tout est assemblé dans `render()` (277), qui recalcule
l'ensemble à chaque changement de filtre.

**Carte** — `buildMap()` (370) place `geo.json` sur un fond dessiné à la main : `outline`
est le tracé de la France, `cities` la liste `[nom, x, y]` dans un repère 560 × 560. Pour
ajouter une ville, ajouter une ligne dans `geo.json` et sa correspondance dans `CITY_FIX`.

**Réseau** — `buildNet()` (403) construit les co-signatures des auteurs filtrés, garde les
38 premiers et dispose les nœuds par simulation de forces.

**Thème** — `applyTheme()` (506) pose `data-theme` sur `<html>` et retient le choix dans
`localStorage['agroeconum-theme']`. Le clair est le défaut ; sans choix enregistré, la page
ignore la préférence système.

**Vues** — `showView()` (497) bascule entre `Vue d'ensemble` et `Carte & réseau` ;
l'ancre `#carte` ouvre directement la seconde.

## Ajouter un graphique

1. Dans `src/index.html`, dupliquer une `<section class="card w6">` avec un titre et un
   conteneur vide, par exemple `<div class="hbars" id="chartPays2"></div>`.
2. Dans `dash.js`, écrire la fonction de rendu :

   ```js
   function renderPays2(rows) {
     const items = countBy(rows, (r) => COUNTRY(r.country))
       .sort((a, b) => b[1] - a[1])
       .map(([label, v]) => ({ label, v }));
     hbars($('chartPays2'), items, {});
   }
   ```

3. L'appeler à la fin de `render()` : `renderPays2(rows);`.

## Conventions utiles

`rows` est le tableau filtré d'objets normalisés : `year`, `type`, `lab`, `city`, `country`,
`org`, `authors[]`, `domains[]`, `keywords[]`, `openAccess`. Les aides `countBy()`,
`uniq()`, `fmt()`, `pct1()` et `esc()` sont définies lignes 67 à 86 ; `esc()` est
obligatoire pour tout texte inséré dans le HTML.

## Charte

Primaire `#3e9fb5`, primaire foncée `#126c81`, primaire claire `#96d3ed` ; neutres
`#f4f5f6`, `#e6e6e6`, `#4f4f4f`. Le mode sombre reprend `#96d3ed` comme accent pour
rester lisible sur fond `#0e1416`.
