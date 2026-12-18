"""Pages where each glossary term and each cited work appear (patch y, 2026-12-09).
Usage: python3 xref.py <pdf> <xref_in.json> <pages.json> <xref_out.json>
xref_in (written by the content script): terms [[key, probe]], works [[key, token, year]],
  cut: {refs: [refsKey, nextKey], gloss: glossKey, works: worksKey, legal: legalKey}
Rules. Body text = pages after the front-matter indices. Terms are searched from the body start up to the glossary
heading, skipping the References list. Works are searched in the whole body (annexes, glossary and legal notices
included), skipping the References list and the index of works itself. A work counts on a page when its token is
followed, before the next ')' or ';', by its year (e.g. 'Vuchic y Newell (1968)', '(FTA, 2014, 2022)')."""
import json, re, subprocess, sys
pdf, XI, PF, XO = sys.argv[1:5]
n = int(re.search(r'Pages:\s+(\d+)', subprocess.run(['pdfinfo', pdf], capture_output=True, text=True).stdout).group(1))
pages = []
for i in range(1, n + 1):
    t = subprocess.run(['pdftotext', '-f', str(i), '-l', str(i), pdf, '-'], capture_output=True, text=True).stdout
    pages.append([re.sub(r'\s+', ' ', l).strip() for l in t.splitlines()])
idx_end = max(i + 1 for i, p in enumerate(pages) if any(l.startswith(('Índice de figuras', 'List of figures', 'Índice de avisos', 'Index of legal', 'Índice de procedimientos')) for l in p))
X = json.load(open(XI)); PM = json.load(open(PF))
cut = X['cut']

def pos(key):
    """(page, line) of a heading: on its mapped page, the first line that starts with the key."""
    pg = PM.get(key)
    if pg is None: return None
    for j, l in enumerate(pages[pg - 1]):
        if l.startswith(key): return (pg, j)
    return (pg, 0)

def span(a, b):
    return (pos(a), pos(b)) if pos(a) and pos(b) else None

R = span(*cut['refs']); W = span(cut['works'], cut['legal']); G = pos(cut['gloss'])
def inside(p, j, s):
    return s is not None and s[0] <= (p, j) < s[1]

def text(limit=None, skip=()):
    out = {}
    for p in range(idx_end + 1, n + 1):
        keep = []
        for j, l in enumerate(pages[p - 1]):
            if limit and (p, j) >= limit: break
            if any(inside(p, j, s) for s in skip): continue
            keep.append(l)
        t = ' '.join(keep)
        out[p] = re.sub(r'(\w)- (\w)', r'\1\2', t)   # undo end-of-line hyphenation
    return out

TT = text(limit=G, skip=(R,)); TW = text(skip=(R, W))
res = {'terms': {}, 'works': {}}
for key, probe in X['terms']:
    cs = sum(c.isupper() for c in probe) >= 2
    rx = re.compile(r'(?<![\w/])' + re.escape(probe) + r'(?![\w])', 0 if cs else re.I)
    res['terms'][key] = [p for p, t in TT.items() if rx.search(t)]
YR = r'(?:\d{4}(?:–\d{4})?[a-z]?|s\. f\.(?:-[a-z])?|n\.d\.(?:-[a-z])?)'
for key, tok, year in X['works']:
    T = '(?:' + '|'.join(re.escape(t) for t in tok.split('|')) + ')'
    if year:
        rx = re.compile(r'(?<![\w/])' + T + r'\]?' +
                        r'(?:\s+(?:y|and|&)\s+(?:[A-Z][\w\-\.’\']*\s?){1,4})?(?:\s*\[[^\]]+\])?(?: et al\.)?,?\s*\(?(?:' + YR + r',\s*)*' +
                        re.escape(year) + r'(?![\w])')
    else:
        rx = re.compile(r'(?<![\w/])' + T + r'(?![\w])')
    res['works'][key] = [p for p, t in TW.items() if rx.search(t)]
json.dump(res, open(XO, 'w'), ensure_ascii=False, indent=0)
miss_t = [k for k, v in res['terms'].items() if not v]; miss_w = [k for k, v in res['works'].items() if not v]
print('xref: terms', len(res['terms']), 'without page', miss_t, '| works', len(res['works']), 'without page', miss_w)
