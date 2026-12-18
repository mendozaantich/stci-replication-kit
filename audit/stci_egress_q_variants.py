"""STCI kit — model-specification variants added after the meta-audit (patch bb, 2026-12-11). Licence: PolyForm Noncommercial 1.0.0 with Additional Permission (see LICENSE).
R  egress at the destination at the same speed as access: f(s) = 2·s/(4v) + (L/s)·tau  ->  s* = sqrt(2·v·L·tau)
S  egress at the destination on foot (3 mph):            f(s) = s/(4v) + s/(4·3) + (L/s)·tau -> v replaced by 1/(1/v + 1/3)
Qb variant Q with the non-car share split into bus (13.5 mph, bounded by the bus/train ratio / 2, the same bound the
   Q rule already uses for the car share) and walking (3 mph); variant Q of the article sends all non-car riders at 3 mph.
Run from the kit root:  STCI_PAR=tcqsp python3 audit/stci_egress_q_variants.py   -> audit/stci_egress_q_variants.json
"""
import os, io, json, math, runpy, contextlib
os.environ.setdefault('STCI_PAR', 'tcqsp')
with contextlib.redirect_stdout(io.StringIO()):
    g = runpy.run_path('audit/stci_check_v14.py')
    sp = runpy.run_path('umtp_stci_v14_speeds.py')
run, N, V, TIER, VAR = g['run'], g['N'], g['V'], g['TIER'], g['VAR']
vb = {n: V[TIER[n]] for n in N}
WALK, BUS = V['S'], V['M']
share, bus, RATIO, vef = sp['share'], sp['bus'], sp['RATIO'], sp['vef']
R = run(L=16.8 / 2)                                   # sqrt(2 v L tau) = sqrt(4 v (L/2) tau)
S = run(v={n: 1 / (1 / vb[n] + 1 / WALK) for n in N})
Q = run(v=sp['Qv'](3.0))
def qb(n):
    if n not in RATIO: return vb[n]
    d = share(n); b_ = min(1 - d, bus.get(n, 0.0)); w = 1 - d - b_
    return 1 / (d / g['VCAR'] + b_ / BUS + w / WALK)
QB = run(v={n: qb(n) for n in N})
base = VAR['A']
def summ(r): return dict(stci=round(r['stci'], 1), inb=r['inb'], bel=r['bel'], ab=r['ab'])
out = dict(R=summ(R), S=summ(S), Q=summ(Q), Qb=summ(QB), Qb_v={n: round(qb(n), 1) for n in RATIO},
           rows=[dict(seg=b['seg'], A=b['band'], R=r['band'], S=s['band'], Q=q['band'], Qb=qq['band'], ratio_R=round(r['ratio'], 2), ratio_S=round(s['ratio'], 2))
                 for b, r, s, q, qq in zip(base['rows'], R['rows'], S['rows'], Q['rows'], QB['rows'])])
out['robust_in_R_S'] = [x['seg'] for x in out['rows'] if x['A'] == x['R'] == x['S']]
json.dump(out, open('audit/stci_egress_q_variants.json', 'w'), ensure_ascii=False, indent=1)
print(json.dumps({k: out[k] for k in ('R', 'S', 'Q', 'Qb', 'Qb_v', 'robust_in_R_S')}, ensure_ascii=False))
for x in out['rows']: print(x)
