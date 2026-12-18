"""STCI kit — sensitivity of the author-proposed thresholds (patch au, 2026-12-10). Licence: PolyForm Noncommercial 1.0.0 with Additional Permission (see LICENSE).
Answers: do the conclusions change if the cut-offs chosen by the author move within a plausible range?
Run from the kit root:  STCI_PAR=tcqsp python3 audit/stci_threshold_sensitivity.py
Reads audit/stci_credibility_dq.json; writes audit/stci_threshold_sensitivity.json.
Thresholds tested (one at a time and jointly):
  credibility grade  P1 robust 95 (90–97.5), probable 90 (85–95), fragile 80 (75–85); P2 (patch bb: 18 scenarios) robust 18 (17–18), probable 13 (12–14), fragile 9 (8–10)
  severity levels    e cuts 5/10/15 % (4/8/12, 6/12/18, 5/10/20)
  STCI score         emax 0.25 (0.20, 0.30; 0.15 is in the article)
  DQ ladder          cuts 0.40/0.60/0.80 shifted by -0.10 ... +0.10; aggregation min vs geometric mean vs arithmetic mean
"""
import os, io, json, math, runpy, contextlib, itertools
os.environ.setdefault('STCI_PAR', 'tcqsp')
with contextlib.redirect_stdout(io.StringIO()):
    g = runpy.run_path('audit/stci_check_v14.py')
run = g['run']
D = json.load(open('audit/stci_credibility_dq.json'))
seg = D['segments']

def grades(r1=95, p1=90, f1=80, r2=18, p2=13, f2=9):
    out = {'Robusto': 0, 'Probable': 0, 'Condicional': 0, 'Frágil': 0}
    for s in seg:
        P1, k, P3 = s['P1'], s['P2'], s['P3']
        g_ = ('Robusto' if P1 >= r1 and k >= r2 and P3 else 'Probable' if P1 >= p1 and k >= p2 and P3 else
              'Frágil' if P1 < f1 and k < f2 else 'Condicional')
        out[g_] += 1
    return out

base = dict(r1=95, p1=90, f1=80, r2=18, p2=13, f2=9)
grid = dict(r1=(90, 95, 97.5), p1=(85, 90, 95), f1=(75, 80, 85), r2=(17, 18), p2=(12, 13, 14), f2=(8, 9, 10))
oat = []
for k_, vals in grid.items():
    for v in vals:
        if v == base[k_]: continue
        p = dict(base, **{k_: v}); g_ = grades(**p); oat.append(dict(param=k_, value=v, **g_, FA=round((g_['Robusto'] + g_['Probable']) / 16, 3)))
full = []
for combo in itertools.product(*grid.values()):
    p = dict(zip(grid, combo))
    if p['p1'] > p['r1'] or p['f1'] > p['p1'] or p['p2'] > p['r2'] or p['f2'] > p['p2']: continue
    full.append(grades(**p))
rng = {k_: [min(x[k_] for x in full), max(x[k_] for x in full)] for k_ in full[0]}
fa = sorted((x['Robusto'] + x['Probable']) / 16 for x in full)
lenient = grades(r1=90, p1=85, f1=75, r2=17, p2=12, f2=8); strict = grades(r1=97.5, p1=95, f1=85, r2=18, p2=14, f2=10)

b = run()
def levels(c1, c2, c3):
    lv = lambda e: 0 if e <= c1 else 1 if e <= c2 else 2 if e <= c3 else 3
    return [sum(lv(r['e']) == L for r in b['rows']) for L in range(4)]
lev = {f'{a}/{b_}/{c}': levels(a / 100, b_ / 100, c / 100) for a, b_, c in ((5, 10, 15), (4, 8, 12), (6, 12, 18), (5, 10, 20))}
emax = {str(e): round(run(emax=e)['stci'], 1) for e in (0.15, 0.20, 0.25, 0.30)}

q = D['q']; ins = ('s', 'tau', 'L', 'v')
def lab(x, sh=0.0):
    return ('Concluyente' if x >= .80 + sh else 'Provisional alto' if x >= .60 + sh else 'Provisional bajo' if x >= .40 + sh else 'No concluyente')
agg = {'min': min(q[i] for i in ins), 'geomean': math.prod(q[i] for i in ins) ** .25, 'mean': sum(q[i] for i in ins) / 4}
aggQ = {'min': min(q[i] for i in ('s', 'tau', 'L', 'v_Q')), 'geomean': math.prod(q[i] for i in ('s', 'tau', 'L', 'v_Q')) ** .25,
        'mean': sum(q[i] for i in ('s', 'tau', 'L', 'v_Q')) / 4}
dq = {a: {f'{sh:+.2f}': [lab(agg[a], sh), lab(aggQ[a], sh)] for sh in (-.10, -.05, 0, .05, .10)} for a in agg}
out = dict(grades_base=grades(), one_at_a_time=oat, joint_range=rng, FA_range=[round(fa[0], 3), round(fa[-1], 3)], n_joint=len(full),
           lenient=lenient, strict=strict, levels_by_e_cuts=lev, stci_by_emax=emax,
           DQ_aggregation={a: round(v, 3) for a, v in agg.items()}, DQ_aggregation_Q={a: round(v, 3) for a, v in aggQ.items()}, DQ_labels_by_shift=dq,
           grey_possible=any(lab(agg[a], sh) == 'No concluyente' for a in agg for sh in (-.10, -.05, 0, .05, .10)))
json.dump(out, open('audit/stci_threshold_sensitivity.json', 'w'), ensure_ascii=False, indent=1)
print(json.dumps({k_: out[k_] for k_ in ('grades_base', 'joint_range', 'FA_range', 'n_joint', 'lenient', 'strict', 'levels_by_e_cuts', 'stci_by_emax', 'DQ_aggregation', 'DQ_aggregation_Q', 'grey_possible')}, ensure_ascii=False))
for o in oat: print(o)
for a in dq: print(a, dq[a])
