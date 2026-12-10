# Tableau de bord AgroEconum — code source

Version décomposée du fichier `docs/agroeconum/index.html` : un squelette, une feuille de
styles, un script et un petit script de construction. Le résultat est identique, octet pour
octet, à la page livrée.

## Où déposer ces fichiers dans le dépôt

Deux fichiers de l'arborescence publiée sont concernés :

| Fichier | Destination |
| --- | --- |
| `index.html` (la version construite) | `docs/agroeconum/index.html` — écrase l'ancien |
| `data/publications.json` | `docs/agroeconum/data/publications.json` — écrase l'ancien |
| tout le reste de ce dossier | `agroeconum-src/` à la racine du dépôt, **hors de `docs/`** |

`docs/` est le seul dossier publié par GitHub Pages : `agroeconum-src/` reste donc privé
de publication tout en étant versionné avec le reste du dépôt.

Ne pas toucher : `docs/agroeconum/banner.jpg`, `docs/agroeconum/404.html` et
`docs/index.html`. La page lit la bannière et le JSON en relatif.

`docs/agroeconum/assets/` (le bundle React compilé) n'est plus chargé par la nouvelle page.
Il peut rester sans effet, ou être supprimé.

## D'où viennent les données

`data/publications.json` n'est plus un export direct : il est produit à partir du fichier
Excel AureHAL (`publicationsAgroeconum_2022_2027.xlsx`) par le convertisseur
`tools/xlsx_to_json.py`.

```
publications.xlsx  ──►  tools/xlsx_to_json.py  ──►  data/publications.json  ──►  index.html
```

L'Excel contient une ligne par (publication, auteur, entité) ; le convertisseur regroupe
par `halID` et produit une ligne par publication :

```json
{
  "halId": "hal-04337044", "year": "2022", "docType": "COMM",
  "authors": ["Gondret, Florence", "..."],
  "labs": ["PEGASE", "MoSAR"],          // entités de type laboratory
  "orgs": ["INRAE", "Université de Bordeaux"],
  "cities": ["Rennes", "Palaiseau"],    // déduites du code postal des adresses
  "countries": ["France", "Italy"],     // Nom_Pays
  "domains": ["Life Sciences [q-bio]"], // racine du domaine HAL
  "keywords": ["agroecology", "..."],
  "inria": true, "centre": "Inria Univ. Bordeaux"
}
```

Régénérer après une nouvelle extraction :

```
python3 tools/xlsx_to_json.py publications.xlsx data/publications.json
```

Les villes absentes de `src/geo.json` n'apparaissent pas sur la carte et sont listées sous
la carte. Pour en ajouter, compléter `cities` dans `src/geo.json` (nom, x, y dans le
repère 560 × 560 de la carte).

## Construire

```
python3 build.py                                # écrit ./index.html
python3 build.py ../docs/agroeconum/index.html  # écrit directement au bon endroit
```

## Où modifier quoi

`src/dash.js` (607 lignes) :

| Zone | Ligne | Rôle |
| --- | --- | --- |
| `COLLECTIONS` | 5 | titre, surtitre, couleurs par collection |
| `CITY_FIX` | 25 | correction des noms de villes |
| `DOMAINS` / `DOMAIN()` | 39-53 | domaines HAL anglais → libellés français |
| `DOCTYPES` | 54 | codes HAL → libellés |
| `ORGS` / `shortOrg()` | 61 | abréviation des noms d'organismes |
| `RAMP` | 70 | gamme de teintes des graphiques |
| `GEO` | 71 | contour de la France et coordonnées des villes (`__GEO__`) |
| `state`, `matches()` | 112-131 | filtres actifs et application aux publications |
| `buildFacets()` | 132 | construction des cinq filtres |
| `hbars`, `columns`, `donut`, `cloud` | 211-269 | les quatre briques de graphique |
| `headLine()` | 271 | phrase de synthèse sous le titre |
| `render()` | 284 | tous les indicateurs et graphiques |
| `buildMap()` / `buildNet()` | 377 / 410 | carte et réseau |
| `applyTheme()` | 513 | bascule clair/sombre (`agroeconum-theme`) |
| `normalize()` | 545 | lecture d'un enregistrement JSON |
| `boot()` | 563 | chargement et démarrage |

`src/dash.css` (327 lignes) : jetons de couleur et de typographie lignes 5 à 68
(`--brand`, `--brand-dark`, `--ramp-1` à `--ramp-8`, thèmes clair et sombre), puis mise en
page (barre supérieure, filtres, cartes, graphiques).

`src/index.html` : le squelette, avec `<style>__CSS__</style>` et `<script>__JS__</script>`.

## Ajouter un graphique

1. dans `src/index.html`, ajouter une `<section class="card w6">` avec un titre et un
   conteneur `<div class="hbars" id="chartX"></div>` ;
2. dans `src/dash.js`, écrire `function renderX(rows) { hbars($('chartX'), …); }` ;
3. appeler `renderX(rows)` dans `render()`.

Les briques disponibles : `hbars(el, [{label, v}])`, `columns(el, [{label, v, partial}])`,
`donut(el, legendEl, [{label, v, color}], centre, légende)`, `cloud(el, [{label, v}])`.

## Conventions

- `rows` est un tableau de publications filtrées, chaque champ multivalué étant un tableau.
- `countBy(rows, (r) => r.labs)` compte une publication une seule fois par valeur : les
  parts par pays, ville ou laboratoire ne s'additionnent donc pas à 100 %.
- `esc()` avant toute injection de texte dans le HTML, `fmt()` pour les nombres.
- Palette : `#3e9fb5` (primaire), `#126c81` (foncée), `#96d3ed` (claire), neutres
  `#f4f5f6`, `#e6e6e6`, `#4f4f4f`.
