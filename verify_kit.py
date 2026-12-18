"""STCI replication kit: one-step check (added 2026-12-11, Annex I of the article).
Run from the kit folder:   python verify_kit.py                 (SunRail checks)
                           python verify_kit.py <gtfs_folder>    (also the Rail Runner pilot, Annex H)
Uses only the Python standard library (tested with Python 3.13). Works the same on Windows, macOS and Linux.
1) checks every file against MANIFEST_sha256.txt; 2) reruns the SunRail calculation (Table 6 speeds, STCI_PAR=tcqsp);
3) reruns credibility and data quality (section 3); 4) optionally reruns the Rail Runner pilot; compares with the article.
License: PolyForm Noncommercial 1.0.0 with the Additional Permission in LICENSE. Copyright (c) 2026 Jorge R. Mendoza A."""
import hashlib, json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
ok_all = True
def check(label, got, want):
    global ok_all
    ok = got == want; ok_all &= ok
    print(f"  [{'OK' if ok else 'DIFERENTE / DIFFERENT'}] {label}: {got}" + ('' if ok else f'  (esperado / expected {want})'))
def run(args, env=None):
    e = dict(os.environ); e.update(env or {})
    r = subprocess.run([sys.executable] + args, capture_output=True, text=True, env=e)
    if r.returncode:
        print(r.stderr[-2000:]); sys.exit(f'Error al ejecutar / error running {args[0]}')
print('1. Huellas / fingerprints (MANIFEST_sha256.txt)')
bad, n = [], 0
for line in open('MANIFEST_sha256.txt', encoding='utf-8'):
    h, f = line.rstrip('\n').split(None, 1); f = f.lstrip('*')
    if f.endswith('MANIFEST_sha256.txt'): continue
    n += 1
    if not os.path.exists(f) or hashlib.sha256(open(f, 'rb').read()).hexdigest() != h: bad.append(f)
check(f'archivos que coinciden / matching files ({n})', len(bad), 0)
for f in bad: print('     ', f)
print('2. SunRail (sección 5 / section 5)')
run(['audit/stci_check_v14.py'], {'STCI_PAR': 'tcqsp'})
d = json.load(open('audit/stci_check_tcqsp.json', encoding='utf-8'))
check('STCI', d['base']['stci'], 41.8)
check('en banda / debajo / encima (in / below / above)', (d['base']['inb'], d['base']['bel'], d['base']['ab']), (3, 11, 2))
check('Monte Carlo P5–P95', (d['mc']['stci'][0], d['mc']['stci'][2]), (33.4, 51.3))
print('3. Credibilidad y calidad del dato / credibility and data quality (sección 3 / section 3)')
run(['audit/stci_credibility_dq.py'])
c = json.load(open('audit/stci_credibility_dq.json', encoding='utf-8'))
check('grados R/P/C/F', tuple(c['grades'][k] for k in ('Robusto', 'Probable', 'Condicional', 'Frágil')), (3, 1, 11, 1))
check('FC, FA', (c['FC'], c['FA']), (0.5, 0.25))
check('DQ', round(c['DQ_semaforo']['value'], 2), 0.56)
if len(sys.argv) > 1:
    print('4. Rail Runner (Anexo H / Annex H)')
    run(['audit/stci_corridor2_railrunner.py', sys.argv[1]])
    r = json.load(open('audit/stci_corridor2_railrunner.json', encoding='utf-8'))
    check('STCI', r['stci'], 35.8)
    check('en banda / debajo / encima', (r['bands']['in'], r['bands']['below'], r['bands']['above']), (4, 8, 2))
    check('DQ', r['DQ'], 0.5)
print('\nRESULTADO / RESULT:', 'el kit reproduce el artículo / the kit reproduces the article' if ok_all else 'hay diferencias; ver arriba / differences found; see above')
sys.exit(0 if ok_all else 1)
