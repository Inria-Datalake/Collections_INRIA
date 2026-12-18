'use strict';

/* ------------------------------------------------------------------
   Compléments : vue Données, exports, mots-clés cliquables
   ------------------------------------------------------------------ */

const TABLE_COLS = [
  ['halId', 'Identifiant HAL'],
  ['year', 'Année'],
  ['type', 'Type de document'],
  ['authors', 'Auteurs'],
  ['institutions', 'Institutions'],
  ['labs', 'Laboratoires'],
  ['teams', 'Équipes de recherche'],
  ['anr', 'Projets ANR'],
  ['city', 'Ville'],
  ['country', 'Pays'],
  ['domains', 'Domaines'],
  ['keywords', 'Mots-clés'],
  ['statut', HAS_OA ? 'Accès ouvert' : 'Rattachement']
];

const picked = new Set();
let TABLE_LIMIT = 200;

function visibleRows() { return DATA.filter(matches); }

function exportRows() {
  const rows = visibleRows();
  return picked.size ? rows.filter((r) => picked.has(r.halId)) : rows;
}

function cellValue(r, key) {
  if (key === 'type') return DOCTYPES[r.type] || r.type;
  if (key === 'authors') return r.authorList.join(', ');
  if (key === 'institutions') return r.institutions.join(' · ');
  if (key === 'labs') return r.labs.join(' · ');
  if (key === 'teams') return r.teams.join(' · ');
  if (key === 'anr') return r.anr.join(' · ');
  if (key === 'city') return r.cities.join(' · ');
  if (key === 'country') return r.countries.map(COUNTRY).join(' · ');
  if (key === 'domains') return uniq(r.domains.map(DOMAIN)).filter(Boolean).join(' · ');
  if (key === 'keywords') return r.keywords.join(' · ');
  if (key === 'statut') return HAS_OA ? (r.openAccess ? 'Accès ouvert' : 'Accès restreint') : (r.inria ? 'Inria' : 'Hors Inria');
  return r[key] == null ? '' : String(r[key]);
}

/* ---------- vue Données ---------- */

function renderTable() {
  const wrap = $('tableWrap');
  if (!wrap) return;
  const rows = visibleRows();
  const shown = rows.slice(0, TABLE_LIMIT);
  const head = `<tr><th class="chk"><input type="checkbox" id="pickAll" aria-label="Tout sélectionner"></th>${
    TABLE_COLS.map(([, label]) => `<th>${esc(label)}</th>`).join('')}</tr>`;
  const body = shown.map((r) => `<tr>
      <td class="chk"><input type="checkbox" data-id="${esc(r.halId)}"${picked.has(r.halId) ? ' checked' : ''} aria-label="Sélectionner ${esc(r.halId)}"></td>
      ${TABLE_COLS.map(([k]) => {
        const v = cellValue(r, k);
        if (k === 'halId') return `<td class="mono"><a href="https://hal.science/${esc(r.halId)}" target="_blank" rel="noopener">${esc(r.halId)}</a></td>`;
        return `<td title="${esc(v)}">${esc(v)}</td>`;
      }).join('')}
    </tr>`).join('');

  wrap.innerHTML = `<div class="tbl-scroll"><table class="dtbl"><thead>${head}</thead><tbody>${body || `<tr><td colspan="${TABLE_COLS.length + 1}" class="empty-note">Aucune publication avec ces filtres</td></tr>`}</tbody></table></div>`;

  const more = $('tableMore');
  if (more) {
    more.hidden = rows.length <= TABLE_LIMIT;
    more.textContent = `Afficher ${fmt(Math.min(200, rows.length - TABLE_LIMIT))} lignes de plus (${fmt(rows.length - TABLE_LIMIT)} restantes)`;
  }
  const count = $('tableCount');
  if (count) count.innerHTML = `<b>${fmt(rows.length)}</b> publication${rows.length > 1 ? 's' : ''}${picked.size ? ` · <b>${fmt(picked.size)}</b> sélectionnée${picked.size > 1 ? 's' : ''}` : ''}`;

  const all = $('pickAll');
  if (all) {
    all.checked = shown.length > 0 && shown.every((r) => picked.has(r.halId));
    all.indeterminate = !all.checked && shown.some((r) => picked.has(r.halId));
  }
  renderChips();
}

const CHIP_LABEL = {
  years: 'Année', types: 'Type', institutions: 'Institution', labs: 'Laboratoire', teams: 'Équipe', anr: 'Projet ANR', cities: 'Ville',
  domains: 'Domaine', pays: 'Pays', authors: 'Auteur', kw: 'Mot-clé'
};

function chipText(k, v) {
  if (k === 'types') return DOCTYPES[v] || v;
  if (k === 'pays') return COUNTRY(v);
  return v;
}

function renderChips() {
  const box = $('chips');
  if (!box) return;
  const chips = [];
  Object.keys(CHIP_LABEL).forEach((k) => {
    if (!state[k]) return;
    state[k].forEach((v) => chips.push([k, v]));
  });
  box.innerHTML = chips.length
    ? chips.map(([k, v]) => `<button class="chip" type="button" data-k="${k}" data-v="${esc(v)}" title="Retirer ce filtre"><span>${esc(CHIP_LABEL[k])} : ${esc(chipText(k, v))}</span><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 3l6 6M9 3l-6 6"/></svg></button>`).join('')
    : '<span class="empty-note">Aucun filtre actif.</span>';
}

function togglePick(id, on) {
  if (on) picked.add(id); else picked.delete(id);
  renderTable();
}

/* ---------- exports ---------- */

function download(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}

function stamp() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function exportCSV() {
  const rows = exportRows();
  const head = TABLE_COLS.map(([, l]) => l);
  const lines = [head].concat(rows.map((r) => TABLE_COLS.map(([k]) => cellValue(r, k))));
  const csv = lines.map((cols) => cols.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(';')).join('\r\n');
  download(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }), `publications-${CFG.slug || 'hal'}-${stamp()}.csv`);
}

/* xlsx minimal : archive zip « stored » + une feuille en chaînes inline */
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function zipStore(files) {
  const enc = new TextEncoder();
  const chunks = [];
  const central = [];
  let offset = 0;
  files.forEach((f) => {
    const name = enc.encode(f.name);
    const data = f.data;
    const crc = crc32(data);
    const local = new Uint8Array(30 + name.length);
    const dv = new DataView(local.buffer);
    dv.setUint32(0, 0x04034b50, true);
    dv.setUint16(4, 20, true);
    dv.setUint16(6, 0, true);
    dv.setUint16(8, 0, true);
    dv.setUint16(10, 0, true);
    dv.setUint16(12, 0x21, true);
    dv.setUint32(14, crc, true);
    dv.setUint32(18, data.length, true);
    dv.setUint32(22, data.length, true);
    dv.setUint16(26, name.length, true);
    dv.setUint16(28, 0, true);
    local.set(name, 30);
    chunks.push(local, data);
    const cd = new Uint8Array(46 + name.length);
    const cv = new DataView(cd.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0x21, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, name.length, true);
    cv.setUint32(42, offset, true);
    cd.set(name, 46);
    central.push(cd);
    offset += local.length + data.length;
  });
  const centralSize = central.reduce((s, c) => s + c.length, 0);
  const end = new Uint8Array(22);
  const ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  return new Blob([...chunks, ...central, end], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

function xmlEsc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function colName(i) {
  let s = '';
  let n = i;
  do { s = String.fromCharCode(65 + (n % 26)) + s; n = Math.floor(n / 26) - 1; } while (n >= 0);
  return s;
}

function buildXLSXBlob() {
  const rows = exportRows();
  const table = [TABLE_COLS.map(([, l]) => l)].concat(rows.map((r) => TABLE_COLS.map(([k]) => cellValue(r, k))));
  const sheet = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>' +
    table.map((cols, ri) => `<row r="${ri + 1}">` + cols.map((v, ci) => {
      const ref = colName(ci) + (ri + 1);
      return `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${xmlEsc(v)}</t></is></c>`;
    }).join('') + '</row>').join('') +
    '</sheetData></worksheet>';
  const enc = new TextEncoder();
  const files = [
    { name: '[Content_Types].xml', data: enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>') },
    { name: '_rels/.rels', data: enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>') },
    { name: 'xl/workbook.xml', data: enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Publications" sheetId="1" r:id="rId1"/></sheets></workbook>') },
    { name: 'xl/_rels/workbook.xml.rels', data: enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>') },
    { name: 'xl/worksheets/sheet1.xml', data: enc.encode(sheet) }
  ];
  return zipStore(files);
}

function exportXLSX() {
  download(buildXLSXBlob(), `publications-${CFG.slug || 'hal'}-${stamp()}.xlsx`);
}

function exportPDF() {
  document.body.classList.add('printing');
  window.print();
  setTimeout(() => document.body.classList.remove('printing'), 800);
}

/* ---------- export PNG d'une carte ---------- */

function cssColor(name, fallback) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

function xesc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function cut(s, n) { s = String(s); return s.length > n ? s.slice(0, n - 1) + '…' : s; }

function chartSVG(cfg) {
  const ink = cssColor('--ink', '#111'), muted = cssColor('--muted', '#666'), grid = cssColor('--grid', '#eee');
  const accent = cssColor('--accent', '#3e9fb5'), accent2 = cssColor('--accent-2', '#126c81');
  const panel = cssColor('--panel', '#fff'), line = cssColor('--line', '#ddd');
  const font = 'Geist, system-ui, -apple-system, Segoe UI, sans-serif';
  const W = 640, pad = 20, top = 52;
  const total = cfg.total || 0;
  const share = (v) => (total ? Math.round((v / total) * 100) + ' %' : '');
  const items = cfg.items || [];
  let body = '';
  let H = top + 40;

  if (cfg.kind === 'hbars') {
    const rowH = 34;
    const max = Math.max(1, ...items.map((i) => i.v));
    body = items.map((it, i) => {
      const y = top + i * rowH;
      const bw = (W - pad * 2) * (it.v / max);
      return `<text x="${pad}" y="${y + 12}" font-size="12.5" fill="${ink}" font-family="${font}">${xesc(cut(it.label, 44))}</text>
        <text x="${W - pad}" y="${y + 12}" font-size="11.5" fill="${muted}" text-anchor="end" font-family="${font}">${fmt(it.v)}${total ? ' · ' + share(it.v) : ''}</text>
        <rect x="${pad}" y="${y + 18}" width="${W - pad * 2}" height="6" rx="3" fill="${grid}"/>
        <rect x="${pad}" y="${y + 18}" width="${Math.max(2, bw)}" height="6" rx="3" fill="${i === 0 ? accent2 : accent}"/>`;
    }).join('');
    H = top + items.length * rowH + 10;
  } else if (cfg.kind === 'columns') {
    const chartH = 150, n = Math.max(1, items.length);
    const colW = (W - pad * 2) / n;
    const max = Math.max(1, ...items.map((i) => i.v));
    body = items.map((it, i) => {
      const x = pad + i * colW + colW * 0.18;
      const w = colW * 0.64;
      const h = Math.max(3, (it.v / max) * chartH);
      const y = top + chartH - h;
      return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="4" fill="${accent}"/>
        <text x="${(x + w / 2).toFixed(1)}" y="${(y - 7).toFixed(1)}" font-size="12" font-weight="600" fill="${ink}" text-anchor="middle" font-family="${font}">${fmt(it.v)}</text>
        <text x="${(x + w / 2).toFixed(1)}" y="${(top + chartH + 18)}" font-size="11.5" fill="${muted}" text-anchor="middle" font-family="${font}">${xesc(it.label)}</text>`;
    }).join('');
    H = top + chartH + 34;
  } else if (cfg.kind === 'donut') {
    const cx = 130, cy = top + 96, r = 62, sw = 18, C = 2 * Math.PI * r;
    let off = 0;
    const rings = items.map((it, i) => {
      const len = (it.v / (total || 1)) * C;
      const col = i === 0 ? accent : i === 1 ? cssColor('--line-2', '#ccd') : cssColor('--ramp-' + Math.min(8, i + 3), '#99b');
      const seg = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-dasharray="${len.toFixed(1)} ${(C - len).toFixed(1)}" stroke-dashoffset="${(-off).toFixed(1)}"/>`;
      off += len;
      return seg;
    }).join('');
    const legend = items.map((it, i) => {
      const y = top + 40 + i * 26;
      const col = i === 0 ? accent : i === 1 ? cssColor('--line-2', '#ccd') : cssColor('--ramp-' + Math.min(8, i + 3), '#99b');
      return `<rect x="270" y="${y - 8}" width="9" height="9" rx="2" fill="${col}"/>
        <text x="288" y="${y}" font-size="12" fill="${ink}" font-family="${font}">${xesc(cut(it.label, 30))}</text>
        <text x="${W - pad}" y="${y}" font-size="11.5" fill="${muted}" text-anchor="end" font-family="${font}">${fmt(it.v)} · ${share(it.v)}</text>`;
    }).join('');
    body = `<g transform="rotate(-90 ${cx} ${cy})">${rings}</g>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${grid}" stroke-width="${sw}" stroke-dasharray="0 0" opacity="0"/>
      <text x="${cx}" y="${cy + 4}" font-size="26" font-weight="600" fill="${ink}" text-anchor="middle" font-family="${font}">${xesc(cfg.center || '')}</text>
      <text x="${cx}" y="${cy + 24}" font-size="10.5" fill="${muted}" text-anchor="middle" font-family="${font}">${xesc(cfg.centerLabel || '')}</text>
      ${legend}`;
    H = top + Math.max(200, items.length * 26 + 60);
  } else if (cfg.kind === 'cloud') {
    const max = items[0] ? items[0].v : 1, min = items[items.length - 1] ? items[items.length - 1].v : 0;
    let x = pad, y = top + 24, lineH = 0;
    const words = items.map((it) => {
      const t = max === min ? 0.5 : (it.v - min) / (max - min);
      const size = 13 + t * 15;
      const w = cut(it.label, 26).length * size * 0.54;
      if (x + w > W - pad) { x = pad; y += lineH + 12; lineH = 0; }
      const s = `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${size.toFixed(1)}" font-weight="500" fill="${cssColor('--ramp-' + Math.max(1, 8 - Math.round(t * 6)), accent)}" font-family="${font}">${xesc(cut(it.label, 26))}</text>`;
      x += w + 14;
      lineH = Math.max(lineH, size);
      return s;
    }).join('');
    body = words;
    H = y + 30;
  }

  const foot = `${CFG.collection || 'HAL'} · ${new Date().toLocaleDateString('fr-FR')}`;
  return {
    w: W,
    h: H + 26,
    text: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H + 26}" viewBox="0 0 ${W} ${H + 26}">
      <rect width="${W}" height="${H + 26}" fill="${panel}"/>
      <text x="${pad}" y="30" font-size="14" font-weight="600" fill="${ink}" font-family="${font}">${xesc(cfg.title || '')}</text>
      ${body}
      <text x="${pad}" y="${H + 14}" font-size="10.5" fill="${muted}" font-family="${font}">${xesc(foot)}</text>
      <line x1="0" y1="${H + 2}" x2="${W}" y2="${H + 2}" stroke="${line}" stroke-width="1"/>
    </svg>`
  };
}

function svgFromNode(node) {
  const accent = cssColor('--accent', '#3e9fb5');
  const ink = cssColor('--ink', '#111');
  const panel = cssColor('--panel', '#fff');
  const line2 = cssColor('--line-2', '#cfd6d9');
  const soft = cssColor('--accent-soft', '#eaf4f7');
  const font = 'Geist, system-ui, -apple-system, Segoe UI, sans-serif';
  const vb = (node.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
  const w = vb.length === 4 && vb[2] ? vb[2] : node.clientWidth || 720;
  const h = vb.length === 4 && vb[3] ? vb[3] : node.clientHeight || 340;

  const clone = node.cloneNode(true);
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('width', w);
  clone.setAttribute('height', h);

  const style = document.createElementNS('http://www.w3.org/2000/svg', 'style');
  style.textContent = `
    .land, .wland { fill: ${soft}; stroke: ${line2}; stroke-width: 1; }
    .dot, .wdot, .n { fill: ${accent}; }
    .halo, .whalo { fill: ${accent}; opacity: .16; }
    .n { opacity: .9; }
    .map-svg text, .world-svg text, .net-svg text, .maplab, .wlab, .netlab {
      font-family: ${font}; font-weight: 600; fill: ${ink};
      paint-order: stroke; stroke: ${panel}; stroke-width: 3px; stroke-linejoin: round;
    }
    .maplab { font-size: 9.5px; }
    .wlab { font-size: 10px; }
    .netlab { font-size: 10px; }
    .net-svg line { stroke: ${ink}; opacity: .16; }
  `;
  clone.insertBefore(style, clone.firstChild);
  return { w, h, text: clone.outerHTML };
}

function exportPNG(card, slug) {
  const cfg = typeof CHARTS !== 'undefined' ? CHARTS[slug] : null;
  // on écarte les petites icônes de la barre de carte
  const svgEl = card ? [...card.querySelectorAll('svg')].find((s) => !s.closest('button')) : null;
  let art;
  if (cfg) art = chartSVG(cfg);
  else if (svgEl) art = svgFromNode(svgEl);
  else return;

  const img = new Image();
  img.onload = () => {
    const scale = 2;
    const canvas = document.createElement('canvas');
    canvas.width = art.w * scale;
    canvas.height = art.h * scale;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = cssColor('--panel', '#fff');
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.drawImage(img, 0, 0, art.w, art.h);
    canvas.toBlob((b) => { if (b) download(b, `${slug}-${CFG.slug || 'hal'}-${stamp()}.png`); }, 'image/png');
  };
  img.onerror = () => alert('Export PNG indisponible dans ce navigateur.');
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(art.text);
}

/* ---------- câblage ---------- */

function bindExtras() {
  const view = $('viewData');
  if (view) bindTips(view);

  $('vData').addEventListener('click', () => showView('data'));

  $('tableWrap').addEventListener('change', (e) => {
    const t = e.target;
    if (t.id === 'pickAll') {
      const rows = visibleRows().slice(0, TABLE_LIMIT);
      rows.forEach((r) => (t.checked ? picked.add(r.halId) : picked.delete(r.halId)));
      renderTable();
    } else if (t.dataset.id) {
      togglePick(t.dataset.id, t.checked);
    }
  });

  $('tableMore').addEventListener('click', () => { TABLE_LIMIT += 200; renderTable(); });

  $('chips').addEventListener('click', (e) => {
    const b = e.target.closest('.chip');
    if (!b) return;
    const k = b.dataset.k;
    if (k === 'kw') state.kw.clear(); else state[k].delete(b.dataset.v);
    syncFacets();
    render();
  });

  $('csvBtn').addEventListener('click', exportCSV);
  $('xlsxBtn').addEventListener('click', exportXLSX);
  $('pdfBtn').addEventListener('click', exportPDF);
  $('pdfTop').addEventListener('click', exportPDF);

  document.querySelectorAll('[data-png]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const card = e.currentTarget.closest('.card');
      exportPNG(card, btn.dataset.png);
    });
  });

  // un clic sur n'importe quel élément de graphique filtre sur sa valeur
  ['viewOv', 'viewGeo'].forEach((id) => {
    const view = $(id);
    if (!view) return;
    view.addEventListener('click', (e) => {
      const el = e.target.closest('[data-filter]');
      if (!el) return;
      const key = el.dataset.filter;
      const v = el.dataset.v;
      if (!key || v === undefined || !state[key]) return;
      state[key].clear();
      state[key].add(v);
      syncFacets();
      render();
      showView('data');
    });
  });
}
