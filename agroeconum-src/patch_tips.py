import pathlib
p = pathlib.Path('src/dash.js')
s = p.read_text(encoding='utf-8')

def sub(a, b):
    global s
    assert a in s, a[:70]
    s = s.replace(a, b, 1)

# --- helper -------------------------------------------------------------
sub("""function hbars(el, items, opts) {""",
"""const share = (v, t) => (t ? Math.round((v / t) * 100) + ' %' : '');
const tipTxt = (label, v, t, unit) =>
  `<b>${esc(label)}</b> <span>· ${fmt(v)} ${unit || 'publications'}${t ? ' · ' + share(v, t) + ' du périmètre' : ''}</span>`;

function hbars(el, items, opts) {""")

# --- hbars : infobulle sur chaque ligne --------------------------------
sub("""    <div class="hbar ${i === 0 && !opts.noTop ? 'top' : ''}">
      <span class="lbl" title="${esc(it.label)}">${esc(it.label)}</span>""",
"""    <div class="hbar ${i === 0 && !opts.noTop ? 'top' : ''}" data-tip="${tipTxt(it.label, it.v, opts.total, opts.unit)}">
      <span class="lbl">${esc(it.label)}</span>""")

# --- columns : infobulle par année -------------------------------------
sub("""function columns(el, items) {""", """function columns(el, items, opts) {
  opts = opts || {};""")
sub("""    <div class="col ${it.partial ? 'partial' : ''}" title="${esc(it.label)} : ${fmt(it.v)} dépôts">""",
"""    <div class="col ${it.partial ? 'partial' : ''}" data-tip="${tipTxt(it.label, it.v, opts.total, 'publications')}${it.partial ? ' <span>· année incomplète</span>' : ''}">""")

# --- donut : infobulle sur les arcs et la légende ----------------------
sub("""    const s = `<circle class="ring" cx="66" cy="66" r="${R}" stroke="${it.color || RAMP[i % RAMP.length]}"
      stroke-dasharray="${Math.max(0, len - 2)} ${C - Math.max(0, len - 2)}" stroke-dashoffset="${-off}"></circle>`;""",
"""    const s = `<circle class="ring" cx="66" cy="66" r="${R}" stroke="${it.color || RAMP[i % RAMP.length]}"
      stroke-dasharray="${Math.max(0, len - 2)} ${C - Math.max(0, len - 2)}" stroke-dashoffset="${-off}"
      data-tip="${tipTxt(it.label, it.v, total, 'publications')}"></circle>`;""")
sub("""      <div class="legend-row">
        <span class="sw" style="background:${it.color || RAMP[i % RAMP.length]}"></span>
        <span class="nm" title="${esc(it.label)}">${esc(it.label)}</span>""",
"""      <div class="legend-row" data-tip="${tipTxt(it.label, it.v, total, 'publications')}">
        <span class="sw" style="background:${it.color || RAMP[i % RAMP.length]}"></span>
        <span class="nm">${esc(it.label)}</span>""")

# --- nuage de mots-clés -------------------------------------------------
sub("""function cloud(el, items) {""", """function cloud(el, items, opts) {
  opts = opts || {};""")
sub("""    return `<span title="${esc(it.label)} : ${fmt(it.v)} dépôts" style=""",
"""    return `<span data-tip="${tipTxt(it.label, it.v, opts.total, 'publications')}" style=""")

# --- KPI : définition au survol ----------------------------------------
sub("""    ['Publications', fmt(n), n === DATA.length ? 'publications HAL' : `sur ${fmt(DATA.length)}`],
    ['Rattachement Inria', n ? pct1((inria / n) * 100) + ' <small>%</small>' : '—', `${fmt(inria)} publications`, 'accent'],
    ['Auteurs', fmt(new Set(rows.flatMap((r) => r.authorList)).size), 'signataires'],
    ['Laboratoires', fmt(flat('labs').size), 'entités'],
    ['Organismes', fmt(flat('orgs').size), 'institutions'],
    ['Villes', fmt(flat('cities').size), 'sites'],
    ['Pays', fmt(flat('countries').size), 'partenaires'],
    ['Types', fmt(new Set(rows.map((r) => r.type).filter(Boolean)).size), 'de documents']
  ];
  $('kpis').innerHTML = kpi.map(([l, v, s, c]) => `
    <div class="kpi ${c || ''}"><div class="k-label">${esc(l)}</div><div class="k-value">${v}</div><div class="k-sub">${esc(s)}</div></div>`).join('');""",
"""    ['Publications', fmt(n), n === DATA.length ? 'publications HAL' : `sur ${fmt(DATA.length)}`,
      'Une entrée par identifiant halID : plusieurs lignes du fichier source peuvent décrire la même publication.'],
    ['Rattachement Inria', n ? pct1((inria / n) * 100) + ' <small>%</small>' : '—', `${fmt(inria)} publications`, 'accent',
      'Part des publications dont au moins une entité est marquée « Inria : oui » dans l’export AureHAL.'],
    ['Auteurs', fmt(new Set(rows.flatMap((r) => r.authorList)).size), 'signataires',
      'Signataires distincts, tous rôles confondus, sur le périmètre filtré.'],
    ['Laboratoires', fmt(flat('labs').size), 'entités',
      'Laboratoires distincts, d’après les acronymes AureHAL des entités de type laboratoire.'],
    ['Organismes', fmt(flat('orgs').size), 'institutions',
      'Institutions, regroupements et départements déclarés pour ces publications.'],
    ['Villes', fmt(flat('cities').size), 'sites',
      'Villes déduites du code postal des adresses de laboratoires : les adresses étrangères ou incomplètes ne comptent pas.'],
    ['Pays', fmt(flat('countries').size), 'partenaires',
      'Pays d’affiliation déclarés dans HAL. Une publication peut en compter plusieurs.'],
    ['Types', fmt(new Set(rows.map((r) => r.type).filter(Boolean)).size), 'de documents',
      'Types de documents HAL (article, communication, poster, logiciel…).']
  ];
  $('kpis').innerHTML = kpi.map(([l, v, s, c, t]) => `
    <div class="kpi ${c || ''}" data-tip="<b>${esc(l)}</b> <span>· ${esc(s)}</span><br>${esc(t || '')}">
      <div class="k-label">${esc(l)}</div><div class="k-value">${v}</div><div class="k-sub">${esc(s)}</div></div>`).join('');""")

# --- appels : passer le total ------------------------------------------
sub("columns($('chartYears'), years.map(([y, v]) => ({ label: y, v, partial: y === lastYear && partial })));",
    "columns($('chartYears'), years.map(([y, v]) => ({ label: y, v, partial: y === lastYear && partial })), { total: n });")
sub("hbars($('chartDomains'), doms);", "hbars($('chartDomains'), doms, { total: n });")
sub("hbars($('chartCities'), cities);", "hbars($('chartCities'), cities, { total: n, unit: 'publications' });")
sub("hbars($('chartLabs'), labs);", "hbars($('chartLabs'), labs, { total: n, unit: 'publications' });")
sub("hbars($('chartOrgs'), orgs);", "hbars($('chartOrgs'), orgs, { total: n, unit: 'publications' });")
sub("cloud($('chartKeywords'), kws);", "cloud($('chartKeywords'), kws, { total: n });")

# --- délégation sur les deux vues --------------------------------------
sub("""  ['worldWrap', 'mapWrap', 'netWrap'].forEach((id) => {""",
"""  ['viewOv', 'viewGeo', 'worldWrap', 'mapWrap', 'netWrap'].forEach((id) => {""")

p.write_text(s, encoding='utf-8')

# --- CSS : curseur et survol -------------------------------------------
c = pathlib.Path('src/dash.css')
css = c.read_text(encoding='utf-8')
css = css.replace(""".tip b { font-weight: 600; }""",
""".tip b { font-weight: 600; }
.kpi[data-tip], .hbar[data-tip], .col[data-tip], .legend-row[data-tip], .cloud span[data-tip] { cursor: help; }
.hbar:hover .fill { opacity: .78; }
.hbar:hover .lbl { color: var(--ink); }
.legend-row:hover .nm { color: var(--ink); }
.col:hover .bar { filter: brightness(1.06); }""")
c.write_text(css, encoding='utf-8')
print('patch appliqué')
