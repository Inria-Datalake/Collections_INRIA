'use strict';

/* ------------------------------------------------------------------ config */

const COLLECTIONS = {
  agroeconum: {
    eyebrow: 'Inria DataLake · HAL · collection Agroeconum',
    title: 'Agroécologie et numérique',
    collection: 'Agroeconum',
    brandName: 'AGROECONUM',
    accent: '#3e9fb5', glow: '#96d3ed', deep: '#126c81', soft: '#eaf4f7',
    halUrl: 'https://hal.science/AGROECONUM',
    ramp: ['#126c81', '#1f8098', '#2b92a9', '#3e9fb5', '#5fb3c6', '#7fc4d4', '#a0d5e1', '#c2e5ee']
  },
  interstices: {
    eyebrow: 'Inria DataLake · HAL · revue Interstices',
    title: 'Interstices',
    collection: 'Interstices',
    brandName: 'INTERSTICES',
    accent: '#1d9e75', glow: '#5dcaa5', deep: '#085041', soft: '#e1f5ee',
    halUrl: 'https://hal.science/INTERSTICES',
    ramp: ['#085041', '#0f6b53', '#15805f', '#1d9e75', '#3fb98d', '#5dcaa5', '#9fe1cb', '#e1f5ee']
  },
  pepr_santenum: {
    eyebrow: 'Inria DataLake · HAL · PEPR Santé Numérique',
    title: 'Santé numérique',
    collection: 'PEPR Santé Numérique',
    brandName: 'PEPR SANTÉ NUMÉRIQUE',
    accent: '#185fa5', glow: '#4fa3e8', deep: '#0c447c', soft: '#e6f1fb',
    halUrl: 'https://hal.science/PEPR_SANTENUM',
    ramp: ['#0c447c', '#12558f', '#185fa5', '#2b76bd', '#4fa3e8', '#7fc4f4', '#b5d4f4', '#e6f1fb']
  }
};

const CITY_FIX = {
  "Bâtiment Bois de l'Etang5 bd DescartesCh": "Champs-sur-Marne",
  "chemin de Borde-Rouge -Auzeville Tolosan": "Castanet-Tolosan",
  "avenue de la pomme de Pin - CS  Ardon - ": "Orléans",
  "Inovallée655 avenue de l'Europe38330 Mon": "Montbonnot-Saint-Martin",
  "Av. Blanco Encalada  Piso 7 Santiago de ": "Santiago",
  "Université de Picardie Jules Verne - 33 ": "Amiens",
  "RUE VOLTAIRE94270 LE KREMLIN-BICÊTREFRAN": "Le Kremlin-Bicêtre",
  "LUSIGNAN": "Lusignan', 'MONTFAVET CEDEX': 'Montfavet', 'VILLEJUIF': 'Villejuif",
  "PETIT BOURG": "Petit-Bourg', 'ANTONY': 'Antony', 'VILLEURBANNE CEDEX': 'Villeurbanne",
  "CASTANET-TOLOSAN CEDEX": "Castanet-Tolosan', 'Montferrier sur Lez': 'Montferrier-sur-Lez",
  "Castanet Tolosan": "Castanet-Tolosan",
  "Villeneuve d'Ascq Cédex": "Villeneuve-d'Ascq",
  "Saint Martin d'Hères": "Saint-Martin-d'Hères",
  "VILLEURBANNE CEDEX": "Villeurbanne",
  "CACHAN CEDEX": "Cachan",
  "VILLEFRANCHE SUR MER": "Villefranche-sur-Mer",
  "F- ORLEANS": "Orléans",
  "B7000 Mons": "Mons",
  "Université de Mons Place du parc 20  Mon": "Mons",
  "PAU CEDEX": "Pau",
  "Università di Torino": "Torino",
  "Illkirch CEDEX": "Illkirch-Graffenstaden",
  "Technopole Brest Iroise CS   BREST": "Brest",
  "Cité Descartes 19 rue Alfred Nobel  Marn": "Champs-sur-Marne",
  "rue Saint Leu -  AMIENS CEDEX 1": "Amiens",
  "PLOUZANÉ": "Plouzané",
  "N.Y.": "New York",
  "CH- Lausanne SWITZERLAND": "Lausanne",
  "CH- Lausanne Switzerland": "Lausanne",
  "Brown UniversityBox  164 Angell St.": "Providence",
  "L- Esch-sur-Alzette / L- Belvaux": "Esch-sur-Alzette",
  "bygning 3242800 Kgs. Lyngby": "Kongens Lyngby",
  "Bologna Italiy": "Bologna",
  "GIF-SUR-YVETTE": "Gif-sur-Yvette",
  "EVRY": "Évry-Courcouronnes",
  "Israel": "",
  "CA -": "",
  "info@eprep.org": "",
  "aleja Lotników 32/46": "",
  "Switzerland": "",
  "Batiment IIIA 6 Rue Léonard de Vinci - B": ""
};

const DOMAINS = {
  'Life Sciences [q-bio]': 'Sciences du vivant',
  'Computer Science [cs]': 'Informatique',
  'Environmental Sciences': 'Sciences de l’environnement',
  'Humanities and Social Sciences': 'Sciences humaines et sociales',
  'Mathematics [math]': 'Mathématiques',
  'Sciences of the Universe [physics]': 'Sciences de la Terre',
  'Statistics [stat]': 'Statistiques',
  'Engineering Sciences [physics]': 'Sciences pour l’ingénieur',
  'Physics [physics]': 'Physique',
  'Cognitive science': 'Sciences cognitives',
  'Chemical Sciences': 'Chimie',
  'Quantitative Finance [q-fin]': 'Finance quantitative'
};
// codes HAL (0.info, 1.info.info-ai…) et racines du nouvel export (Computer Science [cs])
const DOMAIN_FR = {
  info: 'Informatique', sdv: 'Sciences du vivant', sde: 'Sciences de l’environnement',
  shs: 'Sciences humaines et sociales', sdu: 'Sciences de la Terre', math: 'Mathématiques',
  stat: 'Statistiques', spi: 'Sciences pour l’ingénieur', phys: 'Physique', chim: 'Chimie',
  scco: 'Sciences cognitives', plan: 'Aménagement du territoire', ling: 'Linguistique',
  qfin: 'Finance quantitative', econ: 'Économie', educ: 'Éducation', droit: 'Droit'
};
function DOMAIN(d) {
  const raw = String(d || '');
  if (!raw) return '';
  if (DOMAINS[raw]) return DOMAINS[raw];
  if (raw.indexOf('[') >= 0) return raw.replace(/\s*\[[^\]]+\]/g, '');
  const parts = raw.split('.');
  const key = parts.find((p) => DOMAIN_FR[p]) || parts[parts.length - 1];
  return DOMAIN_FR[key] || key;
}
const DOCTYPES = {
  ART: 'Article dans une revue', COMM: 'Communication dans un congrès', POSTER: 'Poster',
  COUV: 'Chapitre d’ouvrage', OUV: 'Ouvrage', DOUV: 'Direction d’ouvrage', BOOK: 'Livre',
  ISSUE: 'Numéro de revue', PATENT: 'Brevet', THESE: 'Thèse', HDR: 'Habilitation à diriger des recherches',
  MEM: 'Mémoire', REPORT: 'Rapport', UNDEFINED: 'Preprint', OTHER: 'Autre', SOFTWARE: 'Logiciel',
  VIDEO: 'Vidéo', IMG: 'Image', SON: 'Son', MAP: 'Carte', LECTURE: 'Cours', BLOG: 'Billet de blog',
  PRESCONF: 'Présentation dans une conférence', NOTICE: 'Notice', MANUAL: 'Manuel', TRAD: 'Traduction',
  ETAB: 'Établissement', RELEASE: 'Logiciel (version)'
};

const ORGS = {
  'Institut National de Recherche pour l’Agriculture, l’Alimentation et l’Environnement': 'INRAE',
  'Institut National de Recherche en Informatique et en Automatique': 'Inria',
  'Centre de Coopération Internationale en Recherche Agronomique pour le Développement': 'CIRAD',
  'Institut National Polytechnique (Toulouse)': 'INP Toulouse',
  'Institut National de la Recherche Agronomique': 'INRA',
  'Centre National de la Recherche Scientifique': 'CNRS'
};

const RAMP = ['#126c81', '#1f8098', '#2b92a9', '#3e9fb5', '#5fb3c6', '#7fc4d4', '#a0d5e1', '#c2e5ee'];
const GEO = __GEO__;

/* ------------------------------------------------------------------ utils */

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = (n) => Number(n).toLocaleString('fr-FR');
const pct1 = (n) => (Math.round(n * 10) / 10).toLocaleString('fr-FR');
const uniq = (arr) => [...new Set(arr)];

function countBy(rows, pick) {
  const m = new Map();
  for (const r of rows) {
    const v = pick(r);
    if (Array.isArray(v)) { for (const x of uniq(v)) if (x) m.set(x, (m.get(x) || 0) + 1); }
    else if (v) m.set(v, (m.get(v) || 0) + 1);
  }
  return [...m.entries()].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0]), 'fr'));
}

function shortOrg(name) {
  if (ORGS[name]) return ORGS[name];
  return name.length > 36 ? name.slice(0, 34).replace(/[ ,;:]+$/, '') + '…' : name;
}

const CITY_KEY = Object.fromEntries(Object.entries(CITY_FIX).map(([k, v]) => [k.trim(), v]));
function fixCity(c) {
  if (!c) return '';
  const v = String(c).trim();
  if (!v || /^non renseign/i.test(v)) return '';
  return CITY_KEY[v] || v;
}

function slugFromPath() {
  const parts = location.pathname.split('/').filter(Boolean);
  if (parts.length && /\.html?$/i.test(parts[parts.length - 1])) parts.pop();
  return (parts[parts.length - 1] || '').toLowerCase();
}

/* ------------------------------------------------------------------ infobulle */

function tipShow(html, ev) {
  const t = $('tip');
  if (!t) return;
  clearTimeout(tipTimer);
  if (t.dataset.html === html && !t.hidden) return;
  t.dataset.html = html;
  t.innerHTML = html;
  t.classList.toggle('tip-rich', html.indexOf('tip-links') >= 0);
  t.hidden = false;
  const pad = 12;
  const w = t.offsetWidth, h = t.offsetHeight;
  let x = ev.clientX + 18;
  let y = ev.clientY - 24;
  if (x + w + pad > window.innerWidth) x = Math.max(pad, ev.clientX - w - 18);
  if (y + h + pad > window.innerHeight) y = window.innerHeight - h - pad;
  if (y < pad) y = pad;
  t.style.left = x + 'px';
  t.style.top = y + 'px';
}

let tipTimer = null;

function tipHide() {
  clearTimeout(tipTimer);
  tipTimer = setTimeout(() => {
    const t = $('tip');
    if (t) t.hidden = true;
  }, 260);
}

function tipKeep() {
  clearTimeout(tipTimer);
}

function bindTips(root) {
  root.addEventListener('pointerover', (e) => {
    const g = e.target.closest('[data-tip]');
    if (g) tipShow(g.dataset.tip, e);
  });
  root.addEventListener('pointermove', (e) => {
    const g = e.target.closest('[data-tip]');
    if (g) tipShow(g.dataset.tip, e);
    else tipHide();
  });
  root.addEventListener('pointerout', (e) => {
    if (!e.relatedTarget || !e.relatedTarget.closest('[data-tip]')) tipHide();
  });
  root.addEventListener('pointerleave', tipHide);
}

/* ------------------------------------------------------------------ state */

const CHARTS = {};

const state = {
  years: new Set(), types: new Set(), institutions: new Set(), labs: new Set(), teams: new Set(),
  anr: new Set(), cities: new Set(), domains: new Set(), pays: new Set(), authors: new Set(), kw: new Set()
};
let DATA = [];
let HAS_OA = false;
let HAS_INRIA = false;
let CFG = {};
let EXTRACTED = null;
let VIEW = 'ov';

const HOME_FALLBACK = 'https://inria-datalake.github.io/Collections_INRIA/';

/* page d'accueil du portail : on remonte d'un cran depuis le dossier de la collection */
function homeUrl() {
  if (!/^https?:$/.test(location.protocol)) return HOME_FALLBACK;
  const parts = location.pathname.replace(/index\.html?$/, '').split('/').filter(Boolean);
  if (!parts.length || parts[parts.length - 1] !== String(CFG.slug || '')) return HOME_FALLBACK;
  parts.pop();
  return '/' + (parts.length ? parts.join('/') + '/' : '');
}

// noms officiels -> sigles usuels (filtres, graphiques, puces de filtre)
const ORG_SHORT = {
  "Institut National de Recherche pour l'Agriculture, l'Alimentation et l'Environnement": 'INRAE',
  "Institut National de Recherche en Informatique et en Automatique": 'Inria',
  "Centre de Coopération Internationale en Recherche Agronomique pour le Développement": 'Cirad',
  "École Nationale Supérieure d'Électronique, Informatique et Radiocommunications de Bordeaux (ENSEIRB)": 'ENSEIRB-MATMECA',
  "Institut National des Sciences Appliquées - Rennes": 'INSA Rennes',
  "Institut National des Sciences Appliquées de Lyon": 'INSA Lyon',
  "Commissariat à l'énergie atomique et aux énergies alternatives": 'CEA',
  "Institut National de la Santé et de la Recherche Médicale": 'Inserm',
  "VetAgro Sup - Institut national d'enseignement supérieur et de recherche en alimentation, santé animale, sciences agronomiques et de l'environnement": 'VetAgro Sup',
  "Ecole Nationale Supérieure des Sciences Agronomiques de Bordeaux-Aquitaine": 'Bordeaux Sciences Agro',
  "Institut polytechnique de Grenoble - Grenoble Institute of Technology": 'Grenoble INP',
  "Ecole Pour l'Informatique et les Techniques Avancées": 'EPITA',
  "Institut des sciences informatiques et de leurs interactions - CNRS Sciences informatiques": 'INS2I (CNRS)',
  "Conservatoire National des Arts et Métiers [Cnam]": 'Cnam',
  "Institut National de la Recherche Agronomique": 'INRA',
  "Centre National d'Études Spatiales [Toulouse]": 'CNES',
  "École nationale vétérinaire, agroalimentaire et de l'alimentation Nantes-Atlantique": 'Oniris',
  "Centre International de Hautes Etudes Agronomiques Méditerranéennes - Institut Agronomique Méditerranéen de Montpellier": 'CIHEAM-IAMM',
  "Mines Paris - PSL (École nationale supérieure des mines de Paris)": 'Mines Paris',
  "Institut de Recherche pour le Développement": 'IRD',
  "École normale supérieure - Rennes": 'ENS Rennes',
  "Université Claude Bernard Lyon 1": 'Lyon 1',
  "Université Lumière - Lyon 2": 'Lyon 2',
  "Université de Bretagne Sud": 'UBS',
  "Université de Perpignan Via Domitia": 'UPVD',
  "Institut National Polytechnique (Toulouse)": 'Toulouse INP',
  "École Centrale de Lyon": 'Centrale Lyon',
  "Institut des Sciences de la Vigne et du Vin (ISVV)": 'ISVV',
  "Université Nice Sophia Antipolis (1965 - 2019)": 'Nice Sophia Antipolis',
  "Laboratoire d'Innovation Territorial Ouest Territoire d'Elevage": 'LIT Ouesterel',
  "Institut Agro Rennes Angers": 'Institut Agro Rennes-Angers'
};

function instShort(name) {
  const s = String(name == null ? '' : name).trim();
  if (!s) return '';
  if (ORG_SHORT[s]) return ORG_SHORT[s];
  if (s.length > 40) {
    const m = s.match(/\(([A-Za-z][A-Za-z0-9&-]{1,14})\)/);
    if (m) return m[1];
  }
  return s;
}

// Inria est ramené à son sigle et ajouté depuis « Inria : oui » s'il manque
function instList(r) {
  const base = (r.institutions || []).map(instShort).filter(Boolean);
  if (r.inria && base.indexOf('Inria') < 0) base.push('Inria');
  return uniq(base);
}

function activeCount() {
  return Object.keys(state).reduce((n, k) => n + state[k].size, 0);
}

function matches(r) {
  if (state.years.size && !state.years.has(String(r.year))) return false;
  if (state.types.size && !state.types.has(r.type)) return false;
  if (state.labs.size && !r.labs.some((v) => state.labs.has(v))) return false;
  if (state.pays.size && !r.countries.some((v) => state.pays.has(v))) return false;
  if (state.institutions.size && !instList(r).some((v) => state.institutions.has(v))) return false;
  if (state.cities.size && !r.cities.some((v) => state.cities.has(v))) return false;
  if (state.domains.size && !uniq((r.domains || []).map(DOMAIN)).some((v) => state.domains.has(v))) return false;
  if (state.anr.size && !(r.anr || []).some((v) => state.anr.has(v))) return false;
  if (state.teams.size && !(r.teams || []).some((v) => state.teams.has(v))) return false;
  if (state.authors.size && !r.authorList.some((a) => state.authors.has(a))) return false;
  if (state.kw.size && ![...state.kw].every((k) => r.keywords.includes(k))) return false;
  return true;
}

/* ------------------------------------------------------------------ facets */

function buildFacets() {
  // années en ordre chronologique, pas par fréquence
  const years = countBy(DATA, (r) => String(r.year)).sort((a, b) => Number(a[0]) - Number(b[0]));
  const types = countBy(DATA, (r) => r.type);
  const labs = countBy(DATA, (r) => r.labs);
  const pays = countBy(DATA, (r) => r.countries);
  const authors = countBy(DATA, (r) => r.authorList);

  const insts = countBy(DATA, instList);
  // nom officiel conservé pour l'infobulle du filtre
  const instFull = new Map();
  DATA.forEach((r) => (r.institutions || []).forEach((n) => {
    const k = instShort(n);
    if (k && !instFull.has(k)) instFull.set(k, n);
  }));
  const cities = countBy(DATA, (r) => r.cities);
  const doms = countBy(DATA, (r) => uniq((r.domains || []).map(DOMAIN)).filter(Boolean));

  facet($('facetYears'), 'Année', 'years', years.map(([v, n]) => ({ v, n, label: v })), false);
  facet($('facetTypes'), 'Type de document', 'types', types.map(([v, n]) => ({ v, n, label: DOCTYPES[v] || v })), false);
  facet($('facetOrgs'), 'Institution', 'institutions', insts.map(([v, n]) => ({ v, n, label: v, title: instFull.get(v) || v })), true, 20);
  facet($('facetLabs'), 'Laboratoire', 'labs', labs.map(([v, n]) => ({ v, n, label: v })), true);
  if (cities.length) facet($('facetCities'), 'Ville', 'cities', cities.map(([v, n]) => ({ v, n, label: v })), true, 20);
  facet($('facetDomains'), 'Domaine', 'domains', doms.map(([v, n]) => ({ v, n, label: v })), false);
  facet($('facetPays'), 'Pays', 'pays', pays.map(([v, n]) => ({ v, n, label: COUNTRY(v) })), false);
  facet($('facetAuthors'), 'Auteur', 'authors', authors.map(([v, n]) => ({ v, n, label: v })), true, 24);

  // facettes optionnelles : elles n'apparaissent que si la source porte le champ
  const opt = (id, name, key) => {
    if (!DATA.some((r) => (r[key] || []).length)) return;
    facet($(id), name, key, countBy(DATA, (r) => r[key]).map(([v, n]) => ({ v, n, label: v })), true, 20);
  };
  opt('facetTeams', 'Équipe de recherche', 'teams');
  // projets ANR : on ne garde que le programme du PEPR (ANR-PEAE) quand il est présent
  const anrAll = countBy(DATA, (r) => r.anr || []);
  const anrPeae = anrAll.filter(([v]) => /^ANR-?PEAE/i.test(v));
  const anrUse = anrPeae.length ? anrPeae : anrAll;
  if (anrUse.length) facet($('facetProjects'), 'Projet ANR', 'anr', anrUse.map(([v, n]) => ({ v, n, label: v })), true, 40);
}

const CODE_EN = {
  fr: 'France', us: 'United States', de: 'Germany', be: 'Belgium', ch: 'Switzerland', it: 'Italy',
  es: 'Spain', gb: 'United Kingdom', uk: 'United Kingdom', il: 'Israel', ca: 'Canada', hk: 'Hong Kong',
  pl: 'Poland', lb: 'Lebanon', dk: 'Denmark', nl: 'Netherlands', pt: 'Portugal', au: 'Australia',
  br: 'Brazil', cn: 'China', jp: 'Japan', in: 'India', tn: 'Tunisia', my: 'Malaysia', cl: 'Chile',
  se: 'Sweden', fi: 'Finland', no: 'Norway', nz: 'New Zealand', kr: 'Korea, Republic of',
  cz: 'Czechia', rs: 'Serbia', ru: 'Russian Federation', ec: 'Ecuador', mu: 'Mauritius',
  tw: 'Taiwan, Province of China', gr: 'Greece', at: 'Austria', ie: 'Ireland', ma: 'Morocco',
  dz: 'Algeria', eg: 'Egypt', ar: 'Argentina', mx: 'Mexico', za: 'South Africa', lu: 'Luxembourg'
};
const COUNTRY_FR = {
  France: 'France', 'United States': 'États-Unis', 'United Kingdom': 'Royaume-Uni', Germany: 'Allemagne',
  Italy: 'Italie', Spain: 'Espagne', Belgium: 'Belgique', Switzerland: 'Suisse', Netherlands: 'Pays-Bas',
  China: 'Chine', Tunisia: 'Tunisie', Malaysia: 'Malaisie', Chile: 'Chili', Australia: 'Australie',
  Sweden: 'Suède', Canada: 'Canada', 'Taiwan, Province of China': 'Taïwan', Czechia: 'Tchéquie',
  Denmark: 'Danemark', Serbia: 'Serbie', 'Russian Federation': 'Russie', Finland: 'Finlande',
  Israel: 'Israël', 'New Zealand': 'Nouvelle-Zélande', Norway: 'Norvège', 'Korea, Republic of': 'Corée du Sud',
  Brazil: 'Brésil', Mauritius: 'Maurice', Ecuador: 'Équateur', Poland: 'Pologne', Portugal: 'Portugal',
  'Hong Kong': 'Hong Kong', Lebanon: 'Liban', Japan: 'Japon', India: 'Inde', Greece: 'Grèce',
  Austria: 'Autriche', Ireland: 'Irlande', Morocco: 'Maroc', Algeria: 'Algérie', Egypt: 'Égypte',
  Argentina: 'Argentine', Mexico: 'Mexique', 'South Africa': 'Afrique du Sud', Luxembourg: 'Luxembourg'
};
function countryKey(v) {
  const raw = String(v == null ? '' : v).trim();
  if (!raw) return '';
  return CODE_EN[raw.toLowerCase()] || raw;
}
const COUNTRY = (c) => COUNTRY_FR[countryKey(c)] || countryKey(c) || '—';

function facet(el, name, key, items, searchable, limit) {
  const wrap = document.createElement('div');
  wrap.className = 'facet';
  wrap.dataset.key = key;
  wrap.innerHTML = `
    <button class="facet-head" type="button" aria-expanded="true">
      <span class="facet-name">${esc(name)}</span>
      <span class="facet-meta"><span class="on" data-on></span><span>${items.length}</span>
        <svg class="chev" viewBox="0 0 12 12"><path d="M2 4l4 4 4-4"/></svg>
      </span>
    </button>
    <div class="facet-body">
      ${searchable ? `<div class="search"><svg viewBox="0 0 12 12"><circle cx="5" cy="5" r="3.4"/><path d="M8 8l3 3"/></svg><input type="search" placeholder="Rechercher…" aria-label="Rechercher dans ${esc(name)}"></div>` : ''}
      <div class="facet-actions">
        <button class="fa" type="button" data-all>Tout cocher</button>
        <span class="sep">·</span>
        <button class="fa" type="button" data-none>Tout décocher</button>
      </div>
      <div class="list"></div>
    </div>`;
  el.appendChild(wrap);

  const list = wrap.querySelector('.list');
  const input = wrap.querySelector('input');
  let shown = limit ? items.slice(0, limit) : items;

  const paint = () => {
    const q = (input ? input.value : '').trim().toLowerCase();
    const pool = q ? items.filter((it) => it.label.toLowerCase().includes(q)) : shown;
    list.innerHTML = pool.length
      ? pool.map((it) => `
        <button class="opt" type="button" data-v="${esc(it.v)}" aria-pressed="${state[key].has(it.v)}">
          <span class="box"><svg viewBox="0 0 10 10"><path d="M1.5 5.2l2.3 2.3 4.7-5"/></svg></span>
          <span class="txt" title="${esc(it.title || it.label)}">${esc(it.label)}</span>
          <span class="n">${fmt(it.n)}</span>
        </button>`).join('')
      : '<div class="empty-note">Aucun résultat</div>';
    wrap.querySelector('[data-on]').textContent = state[key].size ? state[key].size + ' ✓' : '';
  };

  list.addEventListener('click', (e) => {
    const b = e.target.closest('.opt');
    if (!b) return;
    const v = b.dataset.v;
    if (state[key].has(v)) state[key].delete(v); else state[key].add(v);
    b.setAttribute('aria-pressed', state[key].has(v));
    wrap.querySelector('[data-on]').textContent = state[key].size ? state[key].size + ' ✓' : '';
    render();
  });
  wrap.querySelector('[data-all]').addEventListener('click', () => {
    const q = (input ? input.value : '').trim().toLowerCase();
    const pool = q ? items.filter((it) => it.label.toLowerCase().includes(q)) : items;
    pool.forEach((it) => state[key].add(it.v));
    paint();
    syncFacets();
    render();
  });
  wrap.querySelector('[data-none]').addEventListener('click', () => {
    state[key].clear();
    if (input) input.value = '';
    paint();
    syncFacets();
    render();
  });

  if (input) input.addEventListener('input', paint);
  wrap.querySelector('.facet-head').addEventListener('click', (e) => {
    const f = e.currentTarget.closest('.facet');
    f.classList.toggle('collapsed');
    e.currentTarget.setAttribute('aria-expanded', String(!f.classList.contains('collapsed')));
  });
  paint();
}

function syncFacets() {
  document.querySelectorAll('.facet').forEach((f) => {
    const key = f.dataset.key;
    f.querySelectorAll('.opt').forEach((b) => b.setAttribute('aria-pressed', state[key].has(b.dataset.v)));
    f.querySelector('[data-on]').textContent = state[key].size ? state[key].size + ' ✓' : '';
  });
}

/* ------------------------------------------------------------------ charts */

const share = (v, t) => (t ? Math.round((v / t) * 100) + ' %' : '');
const tipTxt = (label, v, t, unit) =>
  `<b>${esc(label)}</b> <span>· ${fmt(v)} ${unit || 'publications'}${t ? ' · ' + share(v, t) + ' du périmètre' : ''}</span>`;

function hbars(el, items, opts) {
  opts = opts || {};
  if (!items.length) { el.innerHTML = '<div class="empty-note">Aucune donnée avec ces filtres</div>'; return; }
  const max = Math.max(1, ...items.map((i) => i.v));
  el.innerHTML = items.map((it, i) => `
    <div class="hbar ${i === 0 && !opts.noTop ? 'top' : ''}" data-tip="${tipTxt(it.label, it.v, opts.total, opts.unit)}"${opts.filter ? ` data-filter="${opts.filter}" data-v="${esc(it.value !== undefined ? it.value : it.label)}"` : ''}>
      <span class="lbl">${esc(it.label)}</span>
      <span class="val">${fmt(it.v)}${opts.suffix || ''}</span>
      <span class="track"><span class="fill" style="width:${Math.max(2, Math.round((it.v / max) * 100))}%"></span></span>
    </div>`).join('');
}

function columns(el, items, opts) {
  opts = opts || {};
  if (!items.length) { el.innerHTML = '<div class="empty-note">Aucune donnée</div>'; return; }
  const max = Math.max(1, ...items.map((i) => i.v));
  const H = 128;
  el.innerHTML = items.map((it) => `
    <div class="col ${it.partial ? 'partial' : ''}" data-tip="${tipTxt(it.label, it.v, opts.total, 'publications')}${it.partial ? ' <span>· année incomplète</span>' : ''}"${opts.filter ? ` data-filter="${opts.filter}" data-v="${esc(it.label)}"` : ''}>
      <span class="num">${fmt(it.v)}</span>
      <div class="bar" style="height:${Math.max(3, Math.round((it.v / max) * H))}px"></div>
      <span class="yr">${esc(it.label)}</span>
    </div>`).join('');
}

function donut(el, legendEl, items, centerValue, centerLabel, filter) {
  const total = items.reduce((s, i) => s + i.v, 0) || 1;
  const R = 54, C = 2 * Math.PI * R;
  let off = 0;
  const segs = items.map((it, i) => {
    const len = (it.v / total) * C;
    const s = `<circle class="ring" cx="66" cy="66" r="${R}" stroke="${it.color || RAMP[i % RAMP.length]}"
      stroke-dasharray="${Math.max(0, len - 2)} ${C - Math.max(0, len - 2)}" stroke-dashoffset="${-off}"
      data-tip="${tipTxt(it.label, it.v, total, 'publications')}"${filter ? ` data-filter="${filter}" data-v="${esc(it.value !== undefined ? it.value : it.label)}"` : ''}></circle>`;
    off += len;
    return s;
  }).join('');
  el.innerHTML = `<svg viewBox="0 0 132 132"><circle class="ring-bg" cx="66" cy="66" r="${R}"></circle>${segs}</svg>
    <div class="center"><b>${esc(centerValue)}</b><span>${esc(centerLabel || '')}</span></div>`;
  if (legendEl) {
    legendEl.innerHTML = items.map((it, i) => `
      <div class="legend-row" data-tip="${tipTxt(it.label, it.v, total, 'publications')}"${filter ? ` data-filter="${filter}" data-v="${esc(it.value !== undefined ? it.value : it.label)}"` : ''}>
        <span class="sw" style="background:${it.color || RAMP[i % RAMP.length]}"></span>
        <span class="nm">${esc(it.label)}</span>
        <span class="vl">${fmt(it.v)} · ${Math.round((it.v / total) * 100)} %</span>
      </div>`).join('');
  }
}

function cloud(el, items, opts) {
  opts = opts || {};
  if (!items.length) { el.innerHTML = '<div class="empty-note">Aucun mot-clé</div>'; return; }
  const max = items[0].v, min = items[items.length - 1].v;
  el.innerHTML = items.map((it, i) => {
    const t = max === min ? 0.5 : (it.v - min) / (max - min);
    const size = 12.5 + t * 17;
    const color = RAMP[Math.min(RAMP.length - 1, Math.max(0, RAMP.length - 1 - Math.round(t * 6)))];
    return `<span data-kw="${esc(it.label)}" data-filter="kw" data-v="${esc(it.label)}" data-tip="${tipTxt(it.label, it.v, opts.total, 'publications')}" style="font-size:${size.toFixed(1)}px;color:${color}">${esc(it.label)}</span>`;
  }).join('');
}

/* ------------------------------------------------------------------ views */

function mixOf(rows) {
  // l'export AureHAL porte le rattachement Inria, l'ancien export le statut d'accès ouvert
  const n = rows.length || 1;
  if (HAS_OA) {
    const v = rows.filter((r) => r.openAccess).length;
    return { label: 'Accès ouvert', value: v, sub: 'dépôts', pct: (v / n) * 100, word: 'en accès ouvert', unit: 'dépôts' };
  }
  const v = rows.filter((r) => r.inria).length;
  return { label: 'Rattachement Inria', value: v, sub: 'publications', pct: (v / n) * 100, word: 'rattachées à Inria', unit: 'publications' };
}

function headLine(rows) {
  const n = rows.length, all = DATA.length;
  if (!n) return 'Aucune publication ne correspond aux filtres sélectionnés.';
  const years = rows.map((r) => r.year).filter((y) => y);
  const yMin = years.length ? Math.min(...years) : null, yMax = years.length ? Math.max(...years) : null;
  const span = years.length ? (yMin === yMax ? String(yMin) : `${yMin}–${yMax}`) : '—';
  const mix = mixOf(rows);
  const labs = new Set(rows.flatMap((r) => r.labs)).size;
  const cities = new Set(rows.flatMap((r) => r.cities)).size;
  const scope = n === all ? `${fmt(n)} publications HAL` : `${fmt(n)} publications sur ${fmt(all)}`;
  return `${scope} · ${span} : <b>${pct1(mix.pct)} %</b> ${mix.word}, <b>${fmt(labs)}</b> laboratoires, <b>${fmt(cities)}</b> villes.`;
}

function render() {
  const rows = DATA.filter(matches);
  const n = rows.length;

  $('countPill').innerHTML = `<b>${fmt(n)}</b>${n === DATA.length ? ' publications' : ' / ' + fmt(DATA.length)}`;
  $('lede').innerHTML = headLine(rows);
  if ($('printMeta')) {
    const years = rows.map((r) => r.year).filter(Boolean);
    const span = years.length ? (Math.min(...years) === Math.max(...years) ? String(Math.min(...years)) : Math.min(...years) + '–' + Math.max(...years)) : '—';
    $('printMeta').textContent = `${fmt(n)} publications · ${span} · export du ${new Date().toLocaleDateString('fr-FR')}`;
  }
  $('resetBtn').disabled = activeCount() === 0;
  $('resetBtn').textContent = activeCount() ? `Tout effacer (${activeCount()})` : 'Tout effacer';

  if (typeof renderChips === 'function') renderChips();
  if (typeof renderTable === 'function' && !$('viewData').hidden) renderTable();

  /* KPIs */
  const mix = mixOf(rows);
  const flat = (key) => new Set(rows.flatMap((r) => r[key] || []));
  const kpi = [
    ['Nombre de publications', fmt(n), n === DATA.length ? 'dépôts HAL' : `sur ${fmt(DATA.length)}`,
      'Une entrée par identifiant halID : plusieurs lignes du fichier source peuvent décrire la même publication.'],
    [mix.label, n ? pct1(mix.pct) + ' <small>%</small>' : '—', `${fmt(mix.value)} ${mix.sub}`, 'accent',
      HAS_OA
        ? 'Part des dépôts dont le texte intégral est accessible librement dans HAL.'
        : 'Part des publications dont au moins une entité est marquée « Inria : oui » dans l’export AureHAL.'],
    ['Auteurs', fmt(new Set(rows.flatMap((r) => r.authorList)).size), 'signataires',
      'Signataires distincts, tous rôles confondus, sur le périmètre filtré.'],
    ['Laboratoires', fmt(flat('labs').size), 'entités',
      'Laboratoires distincts, d’après les acronymes AureHAL des entités de type laboratoire.'],
    ['Institutions', fmt(new Set(rows.flatMap(instList)).size), 'tutelles',
      'Institutions et regroupements d’institutions, affiliations directes et parents.'],
    ['Villes', fmt(flat('cities').size), 'sites',
      'Villes déduites du code postal des adresses de laboratoires : les adresses étrangères ou incomplètes ne comptent pas.'],
    ['Pays', fmt(flat('countries').size), 'partenaires',
      'Pays d’affiliation déclarés dans HAL. Une publication peut en compter plusieurs.'],
    ['Types', fmt(new Set(rows.map((r) => r.type).filter(Boolean)).size), 'de documents',
      'Types de documents HAL (article, communication, poster, logiciel…).']
  ].filter(([l]) => l !== 'Villes' || flat('cities').size);
  $('kpis').innerHTML = kpi.map(([l, v, s, c, t]) => {
    // la quatrième valeur est la classe CSS quand elle vaut 'accent', sinon l'infobulle
    if (c && c !== 'accent') { t = c; c = ''; }
    return `
    <div class="kpi ${c || ''}" data-tip="<b>${esc(l)}</b> <span>· ${esc(s)}</span><br>${esc(t || '')}">
      <div class="k-label">${esc(l)}</div><div class="k-value">${v}</div><div class="k-sub">${esc(s)}</div></div>`;
  }).join('');

  /* années */
  const years = countBy(rows, (r) => String(r.year)).sort((a, b) => a[0].localeCompare(b[0]));
  const lastYear = years.length ? years[years.length - 1][0] : null;
  const maxYear = DATA.length ? Math.max(...DATA.map((r) => Number(r.year))) : null;
  const partial = lastYear && Number(lastYear) === maxYear;
  const yearItems = years.map(([y, v]) => ({ label: y, v, partial: y === lastYear && partial }));
  columns($('chartYears'), yearItems, { total: n, filter: 'years' });
  CHARTS.annees = { kind: 'columns', title: 'Publications par année', items: yearItems, total: n };
  $('yearsNote').textContent = years.length >= 2 && partial
    ? `${lastYear} n’est pas une année pleine : ${fmt(years[years.length - 1][1])} publications à ce jour, contre ${fmt(years[years.length - 2][1])} en ${years[years.length - 2][0]}.`
    : (years.length === 1 ? `${lastYear} : ${fmt(years[0][1])} dépôt${years[0][1] > 1 ? 's' : ''} avec ces filtres.` : '');

  /* accès ouvert ou rattachement Inria */
  $('mixTitle').textContent = mix.label;
  $('mixSub').textContent = HAS_OA ? 'part des dépôts' : 'part des publications';
  donut($('chartInria'), $('legendInria'), HAS_OA
    ? [
      { label: 'Accès ouvert', v: mix.value, color: 'var(--accent)' },
      { label: 'Accès restreint', v: n - mix.value, color: 'var(--line-2)' }
    ]
    : [
      { label: 'Inria', v: mix.value, color: 'var(--accent)' },
      { label: 'Hors Inria', v: n - mix.value, color: 'var(--line-2)' }
    ], n ? Math.round(mix.pct) + ' %' : '—', HAS_OA ? 'accès ouvert' : 'rattachées à Inria');

  /* types */
  const types = countBy(rows, (r) => r.type);
  const typeItems = types.map(([t, v]) => ({ label: DOCTYPES[t] || t, v, value: t }));
  // tous les types sont affichés : anneau jusqu'à quatre, barres au-delà
  const typeDonut = $('chartTypes');
  if (types.length <= 4) {
    typeDonut.hidden = false;
    donut(typeDonut, $('legendTypes'), typeItems, fmt(types.length), 'types', 'types');
    CHARTS.types = { kind: 'donut', title: 'Types de documents', items: typeItems, center: fmt(types.length), centerLabel: 'types' };
  } else {
    typeDonut.hidden = true;
    hbars($('legendTypes'), typeItems, { total: n, unit: 'publications', filter: 'types' });
    CHARTS.types = { kind: 'hbars', title: 'Types de documents', items: typeItems, total: n };
  }

  /* domaines */
  // on agrège après traduction : plusieurs codes HAL pointent vers le même domaine
  const domMap = new Map();
  rows.forEach((r) => {
    uniq((r.domains || []).map(DOMAIN)).filter(Boolean).forEach((lab) => domMap.set(lab, (domMap.get(lab) || 0) + 1));
  });
  const doms = [...domMap.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([label, v]) => ({ label, v }));
  hbars($('chartDomains'), doms, { total: n, filter: 'domains' });
  CHARTS.domaines = { kind: 'hbars', title: 'Domaines HAL', items: doms, total: n };

  /* villes */
  const cities = countBy(rows, (r) => r.cities).slice(0, 10).map(([c, v]) => ({ label: c, v }));
  hbars($('chartCities'), cities, { total: n, unit: 'publications', filter: 'cities' });
  CHARTS.villes = { kind: 'hbars', title: 'Villes', items: cities, total: n };

  /* labos */
  const labs = countBy(rows, (r) => r.labs).slice(0, 10).map(([l, v]) => ({ label: l, v }));
  hbars($('chartLabs'), labs, { total: n, unit: 'publications', filter: 'labs' });
  CHARTS.laboratoires = { kind: 'hbars', title: 'Laboratoires', items: labs, total: n };

  /* institutions */
  const insts = countBy(rows, instList).slice(0, 8).map(([o, v]) => ({ label: shortOrg(o), v, value: o }));
  hbars($('chartOrgs'), insts, { total: n, unit: 'publications', filter: 'institutions' });
  CHARTS.institutions = { kind: 'hbars', title: 'Institutions', items: insts, total: n };

  /* équipes de recherche */
  const teams = countBy(rows, (r) => r.teams).slice(0, 10).map(([t, v]) => ({ label: t, v }));
  if ($('chartTeams')) {
    hbars($('chartTeams'), teams, { total: n, unit: 'publications', filter: 'teams' });
    CHARTS.equipes = { kind: 'hbars', title: 'Équipes de recherche', items: teams, total: n };
  }

  /* mots-clés */
  const kws = countBy(rows, (r) => r.keywords).slice(0, 30).map(([k, v]) => ({ label: k, v }));
  cloud($('chartKeywords'), kws, { total: n });
  CHARTS['mots-cles'] = { kind: 'cloud', title: 'Mots-clés', items: kws, total: n };

  /* carte + réseau */
  buildWorld($('worldWrap'), rows);
  buildMap($('mapWrap'), rows);
  buildNet($('netWrap'), rows);

  $('footGeo').innerHTML = $('foot').innerHTML;
  $('foot').innerHTML = `Source : export AureHAL, collection ${esc(CFG.collection || '')}, ${fmt(DATA.length)} publications.`
    + (EXTRACTED ? ` Données extraites de HAL le ${dateFr(EXTRACTED)}.` : '')
    + ' Villes des organismes, déduites des adresses des structures.'
    + ` <a href="${esc(homeUrl())}">Portail des collections</a>.`;
}

function dateFr(when) {
  const date = when instanceof Date && !Number.isNaN(when.getTime()) ? when : new Date();
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).replace(/^1 /, '1er ');
}

/* ------------------------------------------------------------------ map */

function buildMap(el, rows) {
  const counts = new Map(countBy(rows, (r) => r.cities));
  const known = GEO.cities.filter(([name]) => counts.has(name));
  const max = Math.max(1, ...known.map(([name]) => counts.get(name)));
  const r = (v) => 3.2 + Math.sqrt(v / max) * 15;
  const labelled = [...known].sort((a, b) => counts.get(b[0]) - counts.get(a[0])).slice(0, 6).map(([n]) => n);

  const circles = known.map(([name, x, y]) => {
    const v = counts.get(name);
    return `<g class="city" data-tip="<b>${esc(name)}</b> <span>· ${fmt(v)} publication${v > 1 ? 's' : ''}</span>">
      <circle class="halo" cx="${x}" cy="${y}" r="${(r(v) * 1.7).toFixed(1)}"></circle>
      <circle class="dot" cx="${x}" cy="${y}" r="${r(v).toFixed(1)}"></circle></g>`;
  }).join('');

  const labels = known.filter(([name]) => labelled.includes(name)).map(([name, x, y]) => {
    const right = x < GEO.w * 0.62;
    return `<text class="maplab" x="${(x + (right ? 9 : -9)).toFixed(1)}" y="${(y + 3).toFixed(1)}" text-anchor="${right ? 'start' : 'end'}">${esc(name)}</text>`;
  }).join('');

  const missing = [...counts.entries()].filter(([name]) => !GEO.cities.some(([n]) => n === name)).sort((a, b) => b[1] - a[1]);

  el.innerHTML = `<svg class="map-svg" viewBox="0 0 ${GEO.w} ${GEO.h}" role="img" aria-label="Carte des villes de publication">
      <path class="land" d="${GEO.outline}"></path>${circles}${labels}</svg>`;
  $('mapLede').innerHTML = known.length
    ? `<b>${fmt(known.length)}</b> villes cartographiées. ${known.length ? 'Taille des cercles proportionnelle au nombre de dépôts.' : ''}`
    : 'Aucune ville cartographiée avec ces filtres.';
  $('mapNote').textContent = missing.length
    ? 'Hors carte : ' + missing.map(([c, v]) => `${c} (${v})`).join(', ') + '.'
    : '';
}

/* ------------------------------------------------------------------ monde */

function buildWorld(el, rows) {
  const W = GEO.world;
  const counts = new Map(countBy(rows, (r) => r.countries));
  const known = [...counts.entries()]
    .filter(([c]) => W.at[c])
    .map(([c, v]) => ({ c, v, x: W.at[c][0], y: W.at[c][1] }))
    .sort((a, b) => b.v - a.v);
  const max = Math.max(1, ...known.map((d) => d.v));
  const rad = (v) => 3 + Math.sqrt(v / max) * 17;
  const labelled = known.slice(0, 5).map((d) => d.c);

  const dots = known.map((d) => `<g class="wpt" data-tip="<b>${esc(COUNTRY(d.c))}</b> <span>· ${fmt(d.v)} publication${d.v > 1 ? 's' : ''}</span>">
      <circle class="whalo" cx="${d.x}" cy="${d.y}" r="${(rad(d.v) * 1.8).toFixed(1)}"></circle>
      <circle class="wdot" cx="${d.x}" cy="${d.y}" r="${rad(d.v).toFixed(1)}"></circle></g>`).join('');

  // étiquettes des cinq premiers pays, décalées verticalement pour ne pas se
  // chevaucher quand ils sont voisins (cas de l'Europe de l'Ouest)
  const placed = [];
  const labels = known.filter((d) => labelled.includes(d.c)).map((d) => {
    const right = d.x < W.w * 0.72;
    let ly = d.y + 3;
    let guard = 0;
    while (placed.some((p) => Math.abs(p.ly - ly) < 11 && Math.abs(p.x - d.x) < 92) && guard < 4) {
      ly += 12;
      guard += 1;
    }
    placed.push({ x: d.x, ly });
    return `<text class="wlab" x="${(d.x + (right ? rad(d.v) + 5 : -rad(d.v) - 5)).toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${right ? 'start' : 'end'}">${esc(COUNTRY(d.c))}</text>`;
  }).join('');

  el.innerHTML = `<svg class="world-svg" viewBox="0 0 ${W.w} ${W.h}" role="img" aria-label="Carte du monde des pays d’affiliation">
      <path class="wland" d="${W.land}"></path>${dots}${labels}</svg>`;

  const missing = [...counts.entries()].filter(([c]) => !W.at[c]).sort((a, b) => b[1] - a[1]);
  $('worldNote').innerHTML = `<b>${fmt(known.length)}</b> pays cartographiés sur ${fmt(counts.size)}. Taille des bulles proportionnelle au nombre de publications.`
    + (missing.length ? ` Hors carte : ${missing.map(([c, v]) => `${esc(c)} (${fmt(v)})`).join(', ')}.` : '');
}

/* ------------------------------------------------------------------ network */

function buildNet(el, rows) {
  const pair = new Map();
  const authorCount = new Map();
  const byAuthor = new Map();
  rows.forEach((r) => {
    const as = uniq(r.authorList);
    as.forEach((a) => {
      authorCount.set(a, (authorCount.get(a) || 0) + 1);
      if (!byAuthor.has(a)) byAuthor.set(a, []);
      byAuthor.get(a).push(r);
    });
    for (let i = 0; i < as.length; i++) {
      for (let j = i + 1; j < as.length; j++) {
        const k = as[i] < as[j] ? as[i] + '|' + as[j] : as[j] + '|' + as[i];
        pair.set(k, (pair.get(k) || 0) + 1);
      }
    }
  });

  const keep = [...authorCount.entries()]
    .filter(([, c]) => c >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 46);
  const index = new Map(keep.map(([a], i) => [a, i]));
  const n = keep.length;

  if (n < 3) {
    el.innerHTML = '<div class="empty-note">Pas assez de co-signatures avec ces filtres.</div>';
    $('netLede').textContent = '';
    const lg = $('netLegend');
    if (lg) lg.innerHTML = '';
    return;
  }

  // couleur : laboratoire dominant de l'auteur
  const labTotals = countBy(rows, (r) => r.labs).slice(0, 5).map(([l]) => l);
  const palette = [
    (CFG.ramp || RAMP)[1] || '#1f8098',
    (CFG.ramp || RAMP)[3] || '#3e9fb5',
    (CFG.ramp || RAMP)[5] || '#5fb3c6',
    '#e07a5f',
    '#8a9a9e'
  ];
  const colorOf = (name) => {
    const pubs = byAuthor.get(name) || [];
    const labs = countBy(pubs, (p) => p.labs);
    if (!labs.length) return '#8a9a9e';
    const top = labs[0][0];
    const k = labTotals.indexOf(top);
    return k >= 0 ? palette[k] : '#8a9a9e';
  };

  const W = 1100, H = 700, cx = W / 2, cy = H / 2;
  const nodes = keep.map(([name, c], i) => ({
    name, c, color: colorOf(name),
    x: cx + Math.cos((i / n) * Math.PI * 2) * 300,
    y: cy + Math.sin((i / n) * Math.PI * 2) * 300
  }));

  const links = [];
  pair.forEach((w, k) => {
    const [a, b] = k.split('|');
    if (index.has(a) && index.has(b)) links.push({ a: index.get(a), b: index.get(b), w });
  });
  const maxW = Math.max(1, ...links.map((l) => l.w));

  for (let it = 0; it < 200; it++) {
    const k = it / 200;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        let dx = nodes[j].x - nodes[i].x, dy = nodes[j].y - nodes[i].y;
        const d2 = dx * dx + dy * dy || 0.01;
        const d = Math.sqrt(d2);
        const f = 9000 / d2;
        dx /= d; dy /= d;
        nodes[i].x -= dx * f * (1 - k * 0.5); nodes[i].y -= dy * f * (1 - k * 0.5);
        nodes[j].x += dx * f * (1 - k * 0.5); nodes[j].y += dy * f * (1 - k * 0.5);
      }
    }
    links.forEach((l) => {
      const A = nodes[l.a], B = nodes[l.b];
      let dx = B.x - A.x, dy = B.y - A.y;
      const d = Math.sqrt(dx * dx + dy * dy) || 1;
      const f = (d - 115) * 0.02 * (0.4 + l.w / maxW);
      dx = (dx / d) * f; dy = (dy / d) * f;
      A.x += dx; A.y += dy; B.x -= dx; B.y -= dy;
    });
    nodes.forEach((nd) => {
      nd.x += (cx - nd.x) * 0.004; nd.y += (cy - nd.y) * 0.004;
      nd.x = Math.max(50, Math.min(W - 50, nd.x));
      nd.y = Math.max(34, Math.min(H - 34, nd.y));
    });
  }

  const degree = new Array(n).fill(0);
  links.forEach((l) => { degree[l.a] += l.w; degree[l.b] += l.w; });
  const maxDeg = Math.max(1, ...degree);
  const rad = (i) => 6 + (degree[i] / maxDeg) * 16;

  const lines = links.map((l) => `<line x1="${nodes[l.a].x.toFixed(1)}" y1="${nodes[l.a].y.toFixed(1)}"
      x2="${nodes[l.b].x.toFixed(1)}" y2="${nodes[l.b].y.toFixed(1)}"
      stroke-width="${(0.5 + (l.w / maxW) * 2.4).toFixed(2)}" opacity="${(0.1 + (l.w / maxW) * 0.28).toFixed(2)}"></line>`).join('');

  const tipOf = (nd) => {
    const pubs = (byAuthor.get(nd.name) || []).slice()
      .sort((a, b) => String(b.year).localeCompare(String(a.year)));
    const shown = pubs.slice(0, 8);
    const labs = uniq(pubs.flatMap((p) => p.labs)).slice(0, 3);
    return `<b>${esc(nd.name)}</b> <span>· ${fmt(nd.c)} publication${nd.c > 1 ? 's' : ''}</span>`
      + (labs.length ? `<div class="tip-sub">${esc(labs.join(' · '))}</div>` : '')
      + `<ul class="tip-links">${shown.map((p) => `<li><a href="https://hal.science/${esc(p.halId)}" target="_blank" rel="noopener">${esc(p.halId)}</a> · ${esc(p.year)} · ${esc(DOCTYPES[p.type] || p.type)}</li>`).join('')}</ul>`
      + (pubs.length > shown.length ? `<div class="tip-sub">+ ${pubs.length - shown.length} autre${pubs.length - shown.length > 1 ? 's' : ''} publication${pubs.length - shown.length > 1 ? 's' : ''}</div>` : '');
  };

  const labelledIdx = [...degree.keys()].sort((a, b) => degree[b] - degree[a]).slice(0, 10);
  const dots = nodes.map((nd, i) => `<g class="npt" data-tip="${esc(tipOf(nd))}">
      <circle class="halo" cx="${nd.x.toFixed(1)}" cy="${nd.y.toFixed(1)}" r="${(rad(i) + 5).toFixed(1)}" style="fill:${nd.color}"></circle>
      <circle class="n" cx="${nd.x.toFixed(1)}" cy="${nd.y.toFixed(1)}" r="${rad(i).toFixed(1)}" style="fill:${nd.color}"></circle></g>`).join('');
  const labels = labelledIdx.map((i) => {
    const nd = nodes[i];
    const right = nd.x < W * 0.62;
    const nm = nd.name.length > 24 ? nd.name.slice(0, 23) + '…' : nd.name;
    return `<text class="netlab" x="${(nd.x + (right ? rad(i) + 6 : -rad(i) - 6)).toFixed(1)}" y="${(nd.y + 3.5).toFixed(1)}" text-anchor="${right ? 'start' : 'end'}">${esc(nm)}</text>`;
  }).join('');

  el.innerHTML = `<svg class="net-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Réseau de co-signature">${lines}${dots}${labels}</svg>`;

  const legend = $('netLegend');
  if (legend) {
    legend.innerHTML = labTotals.map((l, i) => `<span><i style="background:${palette[i]}"></i>${esc(shortOrg(l))}</span>`).join('')
      + '<span><i style="background:#8a9a9e"></i>autre laboratoire</span>';
  }
  $('netLede').innerHTML = `<b>${fmt(n)}</b> auteurs co-signataires, <b>${fmt(links.length)}</b> liens. La taille des cercles suit le nombre de co-signatures, la couleur le laboratoire dominant. Survolez un auteur pour la liste de ses publications, chaque identifiant HAL ouvre la notice.`;
}

/* ------------------------------------------------------------------ ui */

function showView(v) {
  VIEW = v;
  $('viewOv').hidden = v !== 'ov';
  $('viewGeo').hidden = v !== 'geo';
  if ($('viewData')) $('viewData').hidden = v !== 'data';
  $('vOv').setAttribute('aria-pressed', String(v === 'ov'));
  $('vMap').setAttribute('aria-pressed', String(v === 'geo'));
  if ($('vData')) $('vData').setAttribute('aria-pressed', String(v === 'data'));
  if (v === 'geo') render();
  if (v === 'data' && typeof renderTable === 'function') renderTable();
}

function applyTheme(t) {
  document.documentElement.dataset.theme = t;
  if (CFG.deep) {
    document.documentElement.style.setProperty('--accent-2', t === 'dark' ? (CFG.glow || CFG.accent) : CFG.deep);
  }
  $('iconSun').hidden = t === 'dark';
  $('iconMoon').hidden = t !== 'dark';
  try { localStorage.setItem('agroeconum-theme', t); } catch (e) {}
}

function bind() {
  ['viewOv', 'viewGeo'].forEach((id) => {
    const el = $(id);
    if (el) bindTips(el);
  });
  const tipEl = $('tip');
  if (tipEl) {
    tipEl.addEventListener('pointerenter', tipKeep);
    tipEl.addEventListener('pointerleave', tipHide);
  }
  $('vOv').addEventListener('click', () => showView('ov'));
  $('vMap').addEventListener('click', () => showView('geo'));
  if (location.hash === '#carte') showView('geo');
  if (location.hash === '#donnees') showView('data');
  if (typeof bindExtras === 'function') bindExtras();

  $('themeBtn').addEventListener('click', () => {
    applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
  });

  $('resetBtn').addEventListener('click', () => {
    Object.values(state).forEach((s) => s.clear());
    syncFacets();
    render();
  });

  $('filtersBtn').addEventListener('click', () => $('filters').classList.toggle('open'));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') $('filters').classList.remove('open'); });
  document.addEventListener('click', (e) => {
    const f = $('filters');
    if (f.classList.contains('open') && !f.contains(e.target) && e.target.id !== 'filtersBtn') f.classList.remove('open');
  });
}

/* ------------------------------------------------------------------ boot */

function normalize(raw) {
  // trois schémas acceptés : AureHAL agrégé (institutions, labs, teams, anr),
  // export AureHAL antérieur (labs, orgs, cities, inria) et ancien export HAL
  // (lab, city, country en code ISO, openAccess, title)
  const arr = (v) => (Array.isArray(v) ? v : v == null || v === '' ? [] : String(v).split(';'))
    .map((x) => String(x).trim()).filter(Boolean);
  const many = Array.isArray(raw.labs) || Array.isArray(raw.cities) || Array.isArray(raw.institutions);
  return {
    halId: raw.halId || '',
    year: raw.year == null ? '' : String(raw.year),
    type: raw.docType || 'UNDEFINED',
    authorList: arr(raw.authors || raw.author),
    institutions: uniq(arr(raw.institutions || (many ? raw.orgs : raw.institution))),
    labs: uniq(many ? arr(raw.labs) : arr(raw.lab)),
    teams: uniq(arr(raw.teams || raw.team || raw.equipes || raw.researchTeams)),
    teamAcronyms: uniq(arr(raw.teamAcronyms)),
    anr: uniq(arr(raw.anr || raw.projects || raw.projet)),
    european: uniq(arr(raw.european)),
    cities: uniq((many ? arr(raw.cities) : arr(raw.city)).map(fixCity).filter(Boolean)),
    countries: uniq((many ? arr(raw.countries) : arr(raw.country)).map(countryKey).filter(Boolean)),
    domains: arr(raw.domains),
    keywords: arr(raw.keywords),
    openAccess: raw.openAccess == null ? null : !!raw.openAccess,
    inria: raw.inria == null ? null : !!raw.inria
  };
}

async function boot() {
  const slug = slugFromPath();
  CFG = COLLECTIONS[slug] || { title: 'Tableau de bord', collection: slug, eyebrow: 'Inria DataLake · HAL' };
  CFG.slug = slug;

  try {
    const cfgRes = await fetch('dashboard.json', { cache: 'no-store' });
    if (cfgRes.ok) Object.assign(CFG, await cfgRes.json());
  } catch (e) { /* optionnel */ }

  const root = document.documentElement;
  if (CFG.accent) root.style.setProperty('--brand', CFG.accent);
  if (CFG.glow || CFG.accent) root.style.setProperty('--brand-dark', CFG.glow || CFG.accent);
  if (CFG.soft) root.style.setProperty('--accent-soft', CFG.soft);
  if (CFG.ramp) CFG.ramp.forEach((c, i) => root.style.setProperty('--ramp-' + (i + 1), c));
  if (CFG.deep) root.style.setProperty('--accent-2', root.dataset.theme === 'dark' ? (CFG.glow || CFG.accent) : CFG.deep);
  if ($('brandName') && CFG.brandName) $('brandName').textContent = CFG.brandName;

  $('eyebrow').textContent = CFG.eyebrow || 'Inria DataLake · HAL';
  $('title').innerHTML = esc(CFG.title || 'Tableau de bord') + ' <em id="suffix"></em>';
  document.title = (CFG.title || 'Tableau de bord') + ' — ' + (CFG.collection || 'HAL');

  const home = $('homeLink');
  if (home) {
    home.href = '#';
    home.title = 'Revenir au début du tableau de bord';
    home.addEventListener('click', (e) => {
      e.preventDefault();
      Object.keys(state).forEach((k) => state[k].clear());
      syncFacets();
      showView('ov');
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  const bl = $('brandLink');
  if (bl) bl.href = CFG.halUrl || 'https://inria.hal.science/search/index/?q=*&collection=' + (CFG.halCollection || String(slug).toUpperCase());
  if ($('printTitle')) $('printTitle').textContent = (CFG.title || 'Tableau de bord') + ' — ' + (CFG.collection || 'HAL');

  // date d'extraction : renseignée dans dashboard.json (« extracted »), sinon omise
  if (CFG.extracted) EXTRACTED = new Date(CFG.extracted);

  let data;
  try {
    if (window.__DATA__) {
      data = window.__DATA__;
    } else {
      const res = await fetch('data/publications.json', { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      data = await res.json();
    }
  } catch (err) {
    $('viewOv').innerHTML = `<div class="callout"><h3>Données indisponibles</h3>
      <p style="font-size:13.5px;color:var(--ink-2)">Impossible de lire <code>data/publications.json</code> (${esc(err.message)}).
      Ouvrez la page depuis son dossier servi par un serveur (GitHub Pages, ou <code>python3 -m http.server</code>) : le navigateur bloque la lecture locale des fichiers en <code>file://</code>.</p></div>`;
    return;
  }

  DATA = data.map(normalize);
  const sfx = $('suffix');
  // l'année en cours borne l'intitulé, même si quelques dépôts sont datés plus loin
  if (sfx) {
    const ys = DATA.map((r) => Number(r.year)).filter(Boolean);
    const now = new Date().getFullYear();
    sfx.textContent = ys.length ? `${Math.min(...ys)}–${Math.min(Math.max(...ys), now)}` : '';
  }

  HAS_OA = DATA.some((r) => r.openAccess !== null);
  const hasCities = DATA.some((r) => (r.cities || []).length);
  const hasTeams = DATA.some((r) => (r.teams || []).length);
  ['cardCities', 'cardFrance'].forEach((id) => { if ($(id)) $(id).hidden = !hasCities; });
  if ($('cardTeams')) $('cardTeams').hidden = !hasTeams;
  HAS_INRIA = DATA.some((r) => r.inria !== null);

  const caveats = HAS_OA
    ? [
      'Les villes proviennent du champ ville d’AureHAL : les adresses étrangères ou incomplètes ne donnent pas de ville et n’apparaissent pas sur la carte de France.',
      'Les domaines sont ramenés au premier niveau de la classification HAL, pour rester lisibles.',
      'Une publication peut relever de plusieurs domaines : les parts par domaine ne s’additionnent pas à 100 %.',
      'La dernière année est en cours de saisie : sa hauteur n’est pas comparable aux années pleines.'
    ]
    : [
      'Une publication peut être rattachée à plusieurs laboratoires, pays ou villes : les parts par pays ou par ville ne s’additionnent pas à 100 %.',
      'Les villes sont déduites des adresses des laboratoires ; les adresses étrangères ou incomplètes ne donnent pas de ville et n’apparaissent pas sur la carte.',
      'Les doublons sont traités en amont dans HAL : ils ne sont pas repérés ici. Si vous relevez une erreur dans une notice, contactez le support HAL.',
      'La dernière année est en cours de saisie : sa hauteur n’est pas comparable aux années pleines.'
    ];
  $('caveats').innerHTML = caveats.map((c) => `<li>${esc(c)}</li>`).join('');

  // période par défaut : les deux dernières années, en écartant une année de
  // tête très incomplète (2027 avec trois dépôts, par exemple)
  const yrs = uniq(DATA.map((r) => String(r.year)).filter(Boolean)).sort((a, b) => Number(a) - Number(b));
  const yCount = {};
  DATA.forEach((r) => { yCount[r.year] = (yCount[r.year] || 0) + 1; });
  const list = yrs.slice();
  while (list.length > 2) {
    const last = Number(yCount[list[list.length - 1]] || 0);
    const prev = Number(yCount[list[list.length - 2]] || 0);
    if (prev && last < prev * 0.1) list.pop(); else break;
  }
  list.slice(-2).forEach((y) => state.years.add(y));

  buildFacets();
  bind();
  render();
}

try { applyTheme(localStorage.getItem('agroeconum-theme') || 'light'); } catch (e) { applyTheme('light'); }
boot();
