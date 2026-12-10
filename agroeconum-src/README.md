# Tableau de bord AgroEconum — code source

Version décomposée de `docs/agroeconum/index.html` : un squelette, une feuille de styles,
un script, la géométrie des cartes et un petit script de construction. Le résultat est
identique, octet pour octet, à la page livrée.

## Où déposer ces fichiers dans le dépôt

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

## Arborescence

```
agroeconum-src/
├── build.py              assemble index.html
├── src/
│   ├── index.html        squelette (__CSS__ et __JS__)
│   ├── dash.css          352 lignes : couleurs, mise en page, cartes
│   ├── dash.js           681 lignes : données, filtres, calculs, SVG
│   └── geo.json          contour France, 94 villes, carte du monde
├── tools/
│   ├── xlsx_to_json.py   Excel AureHAL → data/publications.json
│   └── build_world.py    Natural Earth 110m → carte du monde dans geo.json
├── data/publications.json
├── banner.jpg
├── index.html            la version construite
└── README.md
```

## D'où viennent les données

`data/publications.json` est produit à partir de l'export Excel AureHAL
(`publicationsAgroeconum_2022_2027.xlsx`), une ligne par publication × auteur × entité.
Le convertisseur regroupe ces lignes en une entrée par `halID` :

```json
{
  "halId": "hal-04337044", "year": "2022", "docType": "COMM",
  "authors": ["Gondret, Florence", "..."],
  "labs": ["PEGASE", "..."], "orgs": ["INRAE", "..."],
  "cities": ["Rennes", "..."], "countries": ["France", "..."],
  "domains": ["Life Sciences [q-bio]", "..."], "keywords": ["..."],
  "inria": false, "centre": ""
}
```

Les champs `labs`, `orgs`, `cities`, `countries`, `domains` et `keywords` sont des
tableaux : une publication peut avoir plusieurs laboratoires, villes ou pays, donc les
parts par pays ou par ville ne s'additionnent pas à 100 %. La source n'a ni titre ni
statut d'accès ouvert, d'où l'absence de dédoublonnage et de KPI « accès ouvert ».

Les villes sont déduites des adresses de laboratoires (code postal + nom), puis
harmonisées par `CITY_CASE` dans le convertisseur.

## Construire

```
python3 build.py                                 # écrit ./index.html
python3 build.py ../docs/agroeconum/index.html   # écrit directement au bon endroit
```

Régénérer les données puis la page :

```
python3 tools/xlsx_to_json.py publications.xlsx data/publications.json
python3 tools/build_world.py ne_110m_admin_0_countries.geojson
python3 build.py ../docs/agroeconum/index.html
```

`build_world.py` n'est à relancer que si les pays changent : il recalcule le contour du
monde et les barycentres, et les écrit dans `src/geo.json` (clé `world`).

## Où modifier quoi

`src/dash.js` (681 lignes) :

| Zone | Ligne | Rôle |
| --- | --- | --- |
| `COLLECTIONS` | 5 | titre, surtitre, couleurs par collection |
| `CITY_FIX` | 25 | correction des noms de villes |
| `DOMAINS` / `DOMAIN()` | 39-53 | domaines HAL anglais → libellés français |
| `DOCTYPES` | 54 | codes HAL → libellés |
| `ORGS` / `shortOrg()` | 61 | abréviation des noms d'organismes |
| `RAMP` | 70 | gamme de teintes des graphiques |
| `GEO` | 71 | cartes et coordonnées (`__GEO__`) |
| `tipShow()` / `bindTips()` | 112-138 | infobulle au survol des points |
| `state`, `matches()` | 141-159 | filtres actifs et application |
| `buildFacets()` | 161 | construction des cinq filtres |
| `hbars`, `columns`, `donut`, `cloud` | 240-298 | les quatre briques de graphique |
| `headLine()` | 300 | phrase de synthèse sous le titre |
| `render()` | 313 | tous les indicateurs et graphiques |
| `buildMap()` | 407 | carte de France |
| `buildWorld()` | 440 | carte du monde |
| `buildNet()` | 480 | réseau de co-signature |
| `applyTheme()` | 583 | bascule clair/sombre (`agroeconum-theme`) |
| `normalize()` | 619 | lecture d'un enregistrement JSON |
| `boot()` | 637 | chargement et démarrage |

`src/dash.css` (352 lignes) : jetons de couleur et de typographie lignes 5 à 68
(`--brand`, `--brand-dark`, `--ramp-1` à `--ramp-8`, thèmes clair et sombre), mise en page,
puis styles de l'infobulle (`.tip`) et de la carte du monde (`.world-svg`).

`src/index.html` : le squelette, avec `<style>__CSS__</style>` et `<script>__JS__</script>`.

## Ajouter un graphique

1. Dans `src/index.html`, ajouter une `<section class="card">` avec un titre et un
   `<div id="chartX"></div>`.
2. Dans `src/dash.js`, écrire `function renderX(rows) { hbars($('chartX'), ...); }`.
3. Appeler `renderX(rows)` dans `render()`.

Les briques disponibles : `hbars(el, [{label, v}])` pour des barres horizontales,
`columns(el, [{label, v, partial}])` pour des colonnes, `donut(el, legendEl, items, valeur,
libellé)` pour un anneau, `cloud(el, items)` pour un nuage de mots.

## Cartes et infobulles

Les trois cartes de la vue « Carte & réseau » sont reconstruites à chaque changement de
filtre. Chaque point porte un attribut `data-tip` et la délégation `bindTips()` affiche
l'infobulle : c'est le même mécanisme pour les villes, les pays et les auteurs.

La carte du monde est un fond Natural Earth 110m simplifié (Douglas-Peucker, seuil 0,55 px
sur 720 × 340), projeté en équirectangulaire et stocké dans `geo.json` sous `world.land`.
Les pays sans barycentre connu (Maurice, par exemple) sont listés sous la carte.
