# Tableaux de bord Inria DataLake — code source

Le même `index.html` sert les trois collections : la page reconnaît sa collection
depuis l'URL (`/agroeconum/`, `/interstices/`, `/pepr_santenum/`) et prend sa
couleur, son titre et son libellé dans la table `COLLECTIONS` de `src/dash.js`.

Version décomposée de `index.html` : un squelette, une feuille de styles, un script, la
géométrie des cartes et un petit script de construction. Le résultat est identique, octet
pour octet, à la page livrée, et le même fichier se dépose dans les trois dossiers.

Les données des trois collections n'ont pas le même format : l'export AureHAL d'AgroEconum
décrit une ligne par auteur et par entité, les deux autres un enregistrement par
publication. `normalize()` accepte les deux (`labs[]`/`cities[]`/`countries[]` ou
`lab`/`city`/`country` en code ISO). La carte « Accès ouvert » s'affiche quand la source
porte `openAccess`, celle du « Rattachement Inria » quand elle porte `inria`.

## Où déposer ces fichiers dans le dépôt

| Fichier | Destination |
| --- | --- |
| `index.html` (la version construite) | `docs/agroeconum/index.html`, `docs/interstices/index.html` et `docs/pepr_santenum/index.html` — les trois sont identiques |
| `data/publications.json` | `docs/agroeconum/data/publications.json` — écrasé seulement si tu régénères les données |
| tout le reste de ce dossier | `agroeconum-src/` à la racine du dépôt, **hors de `docs/`** |

`docs/` est le seul dossier publié par GitHub Pages : `agroeconum-src/` reste donc privé
de publication tout en étant versionné avec le reste du dépôt.

Ne pas toucher : les `banner.jpg`, les `404.html` et `docs/index.html`. La page lit
la bannière et le JSON en relatif, dans son propre dossier.

Les `assets/` (bundles React compilés) ne sont plus chargés par la nouvelle page. Ils
peuvent rester sans effet, ou être supprimés collection par collection.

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

## Couleurs par collection

| Collection | Primaire | Foncée (thème sombre) | Profonde | Fond doux |
| --- | --- | --- | --- | --- |
| agroeconum | `#3e9fb5` | `#96d3ed` | `#126c81` | `#eaf4f7` |
| interstices | `#1d9e75` | `#5dcaa5` | `#085041` | `#e1f5ee` |
| pepr_santenum | `#185fa5` | `#4fa3e8` | `#0c447c` | `#e6f1fb` |

AgroEconum garde la charte du PEPR, les deux autres reprennent les teintes du portail
(vert d'eau pour Interstices, bleu pour Santé Numérique). Les gammes `--ramp-1` à
`--ramp-8` suivent la même famille.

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

## Ce que fait la page (retours du comité éditorial)

- Trois vues : **Vue d'ensemble**, **Carte & réseau**, **Données** (`#donnees`).
- Vue Données : une ligne par dépôt HAL, cases à cocher, colonnes nommées selon la
  nomenclature HAL, bouton « Afficher 200 lignes de plus ».
- Exports : **CSV** (séparateur `;`, BOM UTF-8), **Excel** (`.xlsx` réel, écrit sans
  dépendance), **PDF** (feuille d'impression dédiée avec en-tête daté), **PNG** par
  graphique (bouton dans la barre de chaque carte).
- Un clic sur un mot-clé filtre le tableau sur ce mot-clé.
- Période par défaut : les deux dernières années, en écartant une année de tête très
  incomplète (2027 avec trois dépôts). « Tout effacer » revient au périmètre complet.
- Top 10 laboratoires, libellés exacts des types de documents HAL, carte « Pays
  partenaires » supprimée (doublon avec la carte du monde).
- La marque en haut à gauche renvoie vers la collection sur HAL.

## Limites connues

- Les « mentions détectées » (affiliations repérées dans les fichiers et rattachées à
  leur code RNSR/ROR) ne sont pas encore exposées : il faut ajouter les colonnes
  `RNSR`, `ror_id` et `has_researchteam_in_halID` de l'export Excel au JSON, puis une
  carte dédiée.
- L'export PNG dessine les graphiques en SVG puis les rasterise : les polices
  personnalisées ne sont pas embarquées, le rendu utilise la police système.

## Retours de décembre 2026

- Intitulé borné à l'année en cours (2022–2026) même si quelques dépôts sont datés 2027.
- Date d'extraction en pied de page, lue dans `docs/<collection>/dashboard.json`
  (`{"extracted": "2026-12-10"}`) ; `tools/xlsx_to_json.py` la réécrit à chaque
  régénération des données.
- « Accueil » ramène au début du tableau de bord (filtres et vue réinitialisés) ; le
  portail des collections est lié en pied de page.
- Lien de marque corrigé : `https://hal.science/AGROECONUM` (idem INTERSTICES,
  PEPR_SANTENUM), défini par `halUrl` dans `COLLECTIONS`.
- Tous les types de documents sont affichés (anneau jusqu'à quatre, barres au-delà) et
  `UNDEFINED` s'affiche « Preprint ».
- Carte « Villes des organismes » : la ville vient du champ ville de l'adresse de la
  structure dans l'export AureHAL, pas de l'adresse des auteurs.
- « Organismes » ajoute Inria depuis la mention « Inria : oui », absente du champ
  organismes de l'export.
- Filtres Organisme, Ville et Domaine ajoutés ; Équipe de recherche et Projet ANR
  apparaissent automatiquement dès que les données portent les champs `teams` et
  `projects` (listes de chaînes par publication).
- Un clic sur n'importe quel élément de graphique (année, type, organisme, laboratoire,
  ville, domaine, pays, mot-clé) applique ce filtre et ouvre la vue Données.

## Réseau de co-signature (décembre 2026)

- Carte en pleine largeur, 46 auteurs co-signataires, zone de dessin 1100 × 700.
- Couleur de chaque cercle = laboratoire dominant de l'auteur (cinq premiers laboratoires
  de la collection, plus « autre laboratoire »), avec légende sous le graphique.
- Taille des cercles = nombre de co-signatures cumulées.
- Au survol : nom, nombre de publications, laboratoires, et jusqu'à huit identifiants HAL
  cliquables (`https://hal.science/<identifiant>`), suivis du reste à consulter.
- L'infobulle reste ouverte quand on la survole, ce qui permet de cliquer les liens.

## Trois niveaux d'affiliation (décembre 2026)

La nouvelle extraction AureHAL fournit trois niveaux, plus les acronymes d'équipes :

| Champ JSON | Colonne Excel | Usage |
|---|---|---|
| `institutions` | Institutions | filtre Institution, carte Institutions |
| `labs` | Laboratoires | filtre Laboratoire, carte Laboratoires |
| `teams` | Equipes de recherche | filtre Équipe, carte Équipes de recherche |
| `teamAcronyms` | Acronymes équipes | information (colonne du tableau) |
| `anr` | Projets ANR | filtre Projet ANR (masqué si vide) |
| `european` | Projets Européens | conservé pour la suite |
| `countries` | Code_Pays | carte du monde, filtre Pays (libellés français) |

Les valeurs sont séparées par `;` (des virgules existent à l'intérieur des noms).

`tools/xlsx_to_json.py` accepte les deux formats : l'export AureHAL brut (une ligne par
publication x auteur x entité, avec `relations` : les parents sont remontés et les villes
déduites de l'adresse) et l'Excel déjà agrégé du notebook.

Commande, depuis `agroeconum-src/` :

    python3 tools/xlsx_to_json.py ../mon_export.xlsx ../docs/agroeconum/data/publications.json

La carte « Villes des organismes » et la carte de France se masquent d'elles-mêmes si la
source ne contient aucune ville (cas de l'Excel agrégé qui n'a plus de colonne adresse).

## Sigles des institutions

`ORG_SHORT` (dans `src/dash.js`) traduit les noms officiels en sigles pour le filtre
Institution et la carte Institutions : INRAE, Inria, Cirad, CEA, Inserm, INSA Rennes,
INSA Lyon, IRD, Cnam, CNES, Oniris, Grenoble INP, Toulouse INP, Lyon 1, Lyon 2, UBS,
UPVD, EPITA, VetAgro Sup, Bordeaux Sciences Agro, ENSEIRB-MATMECA, CIHEAM-IAMM...
Le nom complet reste dans l'infobulle du filtre. Une institution inconnue dont le nom
dépasse 40 caractères et finit par un sigle entre parenthèses est réduite à ce sigle.
Pour en ajouter une, une ligne dans `ORG_SHORT`.
