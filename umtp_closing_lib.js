// Closing apparatus shared by the STCI article (ES/EN) and the UMTP Stage 2 compendium (patch y, 2026-12-09).
// Author's request: same licence (CC BY-NC 4.0 text; PolyForm Noncommercial 1.0.0 software + additional permission, decided 2026-12-11) and the same closing structure in both documents:
//   Referencias → Anexos → Glosario de términos técnicos → Índice de obras citadas → Avisos legales,
// each listed in the contents with its page. The glossary and the index of works cited carry the pages where each
// term or work appears; xref.py reads them from the rendered PDF (same multi-pass build as the contents).
// Model: the closing apparatus of *Cuando los problemas colisionan* v1.7 (structure, not text).
const fs = require('fs');

const T = {
  es: { and: ' y ', etal: ' et al.', nd: 's. f.', art: 'Artículo de revista', data: 'Datos', law: 'Norma legal', meet: 'Documento de reunión',
        press: 'Comunicado de prensa', web: 'Página web', rep: 'Informe técnico', book: 'Libro', own: 'Obra del autor', plan: 'Guía, manual o plan oficial', std: 'Norma técnica',
        chk: ' · ficha por verificar', none: '—' },
  en: { and: ' and ', etal: ' et al.', nd: 'n.d.', art: 'Journal article', data: 'Data', law: 'Statute or regulation', meet: 'Meeting document',
        press: 'Press release', web: 'Web page', rep: 'Technical report', book: 'Book', own: "Author's own work", plan: 'Official guidance, manual or plan', std: 'Technical standard',
        chk: ' · entry to be verified', none: '—' }
};
// In-text tokens that cannot be derived from the author field
const OVR = [
  [/^National Academies/, 'National Academies|and Medicine', 'National Academies'],
  [/^U\.S\. Department of Energy/, 'U.S. Department of Energy', 'U.S. Department of Energy et al.'],
  [/^Americans with Disabilities Act/, 'ADA', 'ADA'],
  [/^Copyright Act/, '102(b)', '17 U.S.C. § 102(b)'],
  [/^Código de Regulaciones Federales|^Code of Federal Regulations/, 'C.F.R.', '23 C.F.R. partes 450 y 490'],
  [/^LYNX \(/, 'LYNX', 'LYNX'],
  [/^Kittelson & Associates/, 'Kittelson & Associates', 'Kittelson & Associates et al.'],
  [/^(Mendoza A\., J\. R\.|Jorge R\. Mendoza A\.)/, 'Mendoza A.', 'Jorge R. Mendoza A.'],
];
// Probe (search text) for terms whose name is a symbol or a list
const PROBE = {
  'Espaciamiento s': 'espaciamiento', 'Spacing s': 'spacing', 'Espaciamiento de referencia s*': 'espaciamiento de referencia', 'Reference spacing s*': 'reference spacing',
  'Razón de espaciamiento s/s*': 'razón de espaciamiento', 'Spacing ratio s/s*': 'spacing ratio',
  'Razón de tiempo 1 + e': 'razón de tiempo', 'Time ratio 1 + e': 'time ratio',
  'v (velocidad efectiva de acceso)': 'velocidad', 'v (effective access speed)': 'access speed',
  'L (longitud media del viaje)': 'longitud media', 'L (mean trip length)': 'trip length',
  'τ (tiempo perdido por parada)': 'τ', 'τ (time lost per stop)': 'τ', 'B (presupuesto de acceso)': 'presupuesto de acceso', 'B (access budget)': 'access budget',
  'Niveles de evidencia L0–L3': 'niveles de evidencia', 'Evidence levels L0–L3': 'evidence levels',
  'Variante P / variante Q': 'variante Q', 'Variant P / variant Q': 'variant Q', 'Exceso e': 'exceso', 'Excess e': 'excess',
  'Anillo 1 / Anillo 2': 'anillo', 'Expreso por zonas / paradas alternas': 'expreso por zonas', 'Hub-S / Hub-M / Hub-L': 'Hub-S', 'Hub-S, Hub-M, Hub-L': 'Hub-S',
  'Alerta GAP (hueco de cobertura)': 'GAP', 'GAP alert (coverage gap)': 'GAP', 'Subidas y bajadas': 'subidas', 'Boardings and alightings': 'boardings',
  'K01, K35, K36, K51, K55, K56': 'K01', 'L0–L3': 'L0', 'P1 / P2 / S1 / S2': 'P1', 'VPN / BCR': 'VPN', 'D1–D4': 'D1',
};
const plain = s => s.replace(/\\\*/g, '*').replace(/\*/g, '');

function refMeta(r, lang) {
  const t = T[lang], p = plain(r);
  const ym = p.match(/\((\d{4}(?:–\d{4})?[a-z]?|s\. f\.(?:-[a-z])?|n\.d\.(?:-[a-z])?)(?:, [^)]*)?\)/);
  let year = ym ? ym[1] : '', auth = ym ? p.slice(0, ym.index).trim() : p.split(',')[0];
  let token, label;
  const o = OVR.find(([re]) => re.test(p));
  if (o) { token = o[1]; label = o[2] + (year && !/U\.S\.C|C\.F\.R/.test(p) ? ` (${year})` : ''); if (/ADA/.test(o[1]) && year) label = `ADA (${year})`; }
  else {
    const parts = auth.split(lang === 'es' ? /,\s*|\s+y\s+|\s*&\s*/ : /,\s*|\s+and\s+|\s*&\s*/).map(s => s.trim().replace(/\.$/, '')).filter(Boolean)
      .filter(s => !(s.split(/[\s.\-]+/).filter(Boolean).every(w => /^[A-ZÁÉÍÓÚÅÑ]$/.test(w)) && (/\./.test(s) || s.length === 1)));
    const nm = s => { const b = s.match(/\[([^\]]+)\]/); return b ? b[1] : s.replace(/\s*\(.*\)$/, ''); };
    const sur = parts.map(nm);
    token = sur[0];
    label = (sur.length === 1 ? sur[0] : sur.length === 2 ? sur[0] + t.and + sur[1] : sur[0] + t.etal) + ` (${year})`;
  }
  let type;
  if (/Mendoza A\., J\. R\.|Jorge R\. Mendoza A\./.test(p)) type = t.own;
  else if (/U\.S\.C\.|C\.F\.R\.|Act of 1990|Copyright Act|Federal Register/.test(p)) type = t.law;   // patch af: FTA (2011) is a Federal Register policy statement
  else if (/\[(Conjunto de datos|Base de datos|Data set|Database|Perfil anual|National Transit Database annual|Cifras preliminares|Preliminary)/.test(p)) type = t.data;
  else if (/\[(Documento de reunión|Board packet|Meeting)/.test(p)) type = t.meet;
  else if (/\[(Comunicado|Press)/.test(p)) type = t.press;
  else if (/\[(Página web|Web page)\]/.test(p) || /^SunRail\. \((s\. f\.|n\.d\.)\)/.test(p)) type = t.web;
  else if (/, \d+\s*\(\d+\)|, \d+, \d+|, \d+, \d{3,}/.test(p) && !/Report|Informe|TCRP|Digest/.test(p)) type = t.art;
  else if (/\((Norma|Serie|Standard|Series) |\[Norma técnica\]|\[Technical standard\]/.test(p)) type = t.std;   // patch am
  else if (/Wiley|Prentice|McGraw|Princeton University Press|Kluwer/.test(p)) type = t.book;
  else if (/Plan|Guidance|guidance|Circular|Blueprint|blueprint|TAG unit|Manual|manual|Handbook|handbook/.test(p) && !/\[Informe|\[Report/.test(p)) type = t.plan;
  else type = t.rep;
  if (/a verificar|to be verified|CONFIRMAR/.test(p)) type += t.chk;
  return { label, token, year, type };
}

// pages: JSON written by xref.py → { terms: {key: [p...]}, works: {key: [p...]} }
const readX = f => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f)) : { terms: {}, works: {} });
const fmt = (a, max) => (!a || !a.length ? '00' : (a.length > max ? a.slice(0, max).join(', ') + ', …' : a.join(', ')));

// Works index rows: [label, type, pages]; also registers the probes for xref.py
function works(refs, lang, X, reg) {
  const seen = new Set();
  return refs.map(r => {
    const m = refMeta(r, lang); let k = m.label; let i = 2; while (seen.has(k)) k = m.label + '#' + i++; seen.add(k);
    reg.works.push([k, m.token, m.type === T[lang].law ? '' : m.year]);
    return [m.label, m.type, fmt(X.works[k], 8)];
  });
}
// Glossary rows: input [term, definition, probe?]; probe defaults to the term before any '(' or ' s', 'v'... symbol
function gloss(rows, X, reg) {
  return rows.map(([term, def, probe]) => {
    const pr = probe || PROBE[term] || term.replace(/\s*\(.*$/, '').split(/ \/ |, /)[0].trim();
    reg.terms.push([term, pr]);
    return [term, def, fmt(X.terms[term], 3)];
  });
}
module.exports = { refMeta, works, gloss, readX };
