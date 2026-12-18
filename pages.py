"""Page map for the index. Keys file: list (legacy) or {"h": [...headings in order], "o": [...other keys]}.
Headings are matched monotonically (first hit at or after the previous heading's page), so a word such as
'Referencias' in a table header earlier in the text cannot capture the heading's page."""
import json, re, subprocess, sys
pdf, KF, PF = sys.argv[1], sys.argv[2], sys.argv[3]
n = int(re.search(r'Pages:\s+(\d+)', subprocess.run(['pdfinfo', pdf], capture_output=True, text=True).stdout).group(1))
pages = []
for i in range(1, n + 1):
    t = subprocess.run(['pdftotext', '-f', str(i), '-l', str(i), pdf, '-'], capture_output=True, text=True).stdout
    pages.append([re.sub(r'\s+', ' ', l).strip() for l in t.splitlines()])
starts = [i + 1 for i, p in enumerate(pages) if any(l.startswith(('Índice de figuras', 'List of figures', 'Índice de avisos', 'Index of legal', 'Índice de procedimientos', 'Index of Legal')) for l in p)]
idx_end = max(starts)
K = json.load(open(KF))
H, O = (K['h'], K['o']) if isinstance(K, dict) else ([], K)
def hits(k):
    ex = [i + 1 for i, p in enumerate(pages) if i + 1 > idx_end and any(l == k for l in p)]
    if ex: return ex
    return [i + 1 for i, p in enumerate(pages) if i + 1 > idx_end and any(l.startswith(k) or re.sub(r'^(Tabla|Figura|Table|Figure) [A-Z]?\d+\. ', '', l).startswith(k) for l in p)]
# Headings: the PDF outline (bookmarks of Heading 1/2 paragraphs) gives their exact page; text search is a fallback.
from pypdf import PdfReader
_r = PdfReader(pdf); OUT = []
def _walk(o):
    for x in o:
        if isinstance(x, list): _walk(x)
        else: OUT.append((re.sub(r'\s+', ' ', x.title).replace('*', '').strip()[:48], _r.get_destination_page_number(x) + 1))
_walk(_r.outline)
out, miss, last = {}, [], 0
_pos = 0
for k in H + [k for k in O if k not in H]:
    for j in range(_pos, len(OUT)):
        if OUT[j][0] == k:
            out[k] = OUT[j][1]; _pos = j + 1; break
for k in H:
    if k in out: last = out[k]; continue
    h = hits(k); h2 = [x for x in h if x >= last]
    if h2: out[k] = h2[0]; last = h2[0]
    elif h: out[k] = h[0]
    else: miss.append(k)
for k in O:
    if k in out: continue
    h = hits(k)
    if h: out[k] = h[0]
    else: miss.append(k)
json.dump(out, open(PF, 'w'), ensure_ascii=False, indent=0)
print('pages', n, 'index ends', idx_end, 'found', len(out), 'missing', miss)
