"""STCI kit — credibility grade per segment (P1, P2, P3), calibration/audit factors (FC, FA)
and data-quality index of the inputs (DQ). Patch ao, 2026-12-10. Licence: PolyForm Noncommercial 1.0.0 with Additional Permission (see LICENSE).
Run from the kit root after audit/stci_check_v14.py and umtp_stci_v14_speeds.py:
    STCI_PAR=tcqsp python3 audit/stci_credibility_dq.py
Reads audit/stci_v14_speeds_tcqsp.json (variant Q band changes); writes audit/stci_credibility_dq.json.
Patch bb (2026-12-11, meta-audit, author's decision): P2 counts 18 scenarios (A-P plus R and S, egress at the destination,
audit/stci_egress_q_variants.py); P3 must hold with both specifications of variant Q (other modes on foot; bus at 13.5 mph).
P2 cut-offs keep the author's proportions: robust = all; probable >= 11/16 of the scenarios; fragile < 8/16.
"""
import os, io, json, runpy, contextlib
os.environ.setdefault('STCI_PAR', 'tcqsp')
with contextlib.redirect_stdout(io.StringIO()):
    g = runpy.run_path('audit/stci_check_v14.py')
VAR, N, m = g['VAR'], g['N'], g['m']
base = VAR['A']
Q = json.load(open('audit/stci_v14_speeds_tcqsp.json'))
q_changed = {a for a, _, _ in Q['Q_band_changes']}
with contextlib.redirect_stdout(io.StringIO()):
    EQ = runpy.run_path('audit/stci_egress_q_variants.py')
VAR = dict(VAR, R=EQ['R'], S=EQ['S']); K = len(VAR)
qb_changed = {r0['seg'] for r0, r1 in zip(base['rows'], EQ['QB']['rows']) if r0['band'] != r1['band']}
import math
K_PROB, K_FRAG = math.ceil(11 / 16 * K), 8 / 16 * K

def grade(p1, k, p3):          # ladder of section 3.1 / Annex E (thresholds proposed by the author)
    if p1 >= 95 and k == K and p3: return 'Robusto'
    if p1 >= 90 and k >= K_PROB and p3: return 'Probable'
    if p1 < 80 and k < K_FRAG: return 'Frágil'
    return 'Condicional'

seg = []
for i in range(16):
    name = N[i] + '–' + N[i + 1]; r = base['rows'][i]; b = r['band']
    k = sum(v['rows'][i]['band'] == b for v in VAR.values())
    if b == 'below': p1 = m['below_pct'][name]
    elif b == 'above': p1 = m['above_pct'][name]
    else: p1 = round(100 - m['below_pct'][name] - m['above_pct'][name], 1)
    p3 = name not in q_changed and name not in qb_changed
    seg.append(dict(seg=name, s=r['s'], s_star=round(r['st'], 2), ratio=r['ratio'], level=r['lvl'], band=b,
                    P1=p1, P2=k, P3=p3, P3_Q=name not in q_changed, P3_Qb=name not in qb_changed, grade=grade(p1, k, p3)))
FC = sum(s['P3'] for s in seg) / 16
FA = sum(s['grade'] in ('Robusto', 'Probable') for s in seg) / 16

# ---- data-quality index (pedigree approach: Funtowicz & Ravetz 1990; scores after Weidema & Wesnaes 1996,
# temporal and geographical thresholds as in Edelen & Ingwersen 2018). Score 1 = best ... 5 = worst; q = (5 - score)/4.
# level: L3=1, L2=2, L1=3, L0=4, undocumented=5
# age (application year 2026 minus data year): <3=1, <6=2, <10=3, <15=4, unknown or >=15=5
# granularity: station=1, corridor/agency=2, regional/state=3, national=4, other/unknown area=5
# verifiability (Annex C grade): primary with locator or derived with kit script=1, primary without locator=2,
#   secondary=3, no public document=4, no source=5
DQ_IN = {
    's':     dict(level=2, age=1, gran=1, verif=1, note='GTFS stops.txt FDOT/SunRail 2026; public per-station coordinates (C1)'),
    'tau':   dict(level=3, age=1, gran=2, verif=1, note='GTFS stop_times 2026, regression script (C2)'),
    'L':     dict(level=3, age=2, gran=2, verif=1, note='NTD agency profiles 2022-2023 (C3)'),
    'v':     dict(level=4, age=2, gran=4, verif=1, note='TCQSM 2026, NTD 2024 LYNX, NHTS 2022 (C18); worst age and granularity'),
    'v_cap': dict(level=4, age=2, gran=4, verif=1, note='TCQSM 2026 bike, NHTS 2022 car'),
    'B':     dict(level=3, age=3, gran=2, verif=3, note='MetroPlan Orlando & FSU 2018 survey (C14, secondary)'),
    'v_Q':   dict(level=3, age=1, gran=1, verif=1, note='variant Q: CFCRC 2025-2026 parking and bus by station; result kept at L1 (C6, C7)'),
}
q = {k: round(sum((5 - d[c]) / 4 for c in ('level', 'age', 'gran', 'verif')) / 4, 3) for k, d in DQ_IN.items()}
def label(x):
    return ('Concluyente' if x >= 0.80 else 'Provisional alto' if x >= 0.60 else
            'Provisional bajo' if x >= 0.40 else 'No concluyente (gris)')
DQ_sem = min(q['s'], q['tau'], q['L'], q['v'])          # inputs of s/s* and the colour
DQ_gap = min(q['s'], q['v_cap'], q['B'])                # inputs of the coverage-gap alert
DQ_sem_Q = min(q['s'], q['tau'], q['L'], q['v_Q'])
out = dict(segments=seg, n_scenarios=K, P2_cuts=dict(robust=K, probable=K_PROB, fragile_below=K_FRAG), FC=round(FC, 3), FA=round(FA, 3),
           grades={g_: sum(s['grade'] == g_ for s in seg) for g_ in ('Robusto', 'Probable', 'Condicional', 'Frágil')},
           DQ_inputs=DQ_IN, q=q,
           DQ_semaforo=dict(value=DQ_sem, label=label(DQ_sem), limiting=min(('s', 'tau', 'L', 'v'), key=q.get)),
           DQ_gap=dict(value=DQ_gap, label=label(DQ_gap), limiting=min(('s', 'v_cap', 'B'), key=q.get)),
           DQ_semaforo_Q=dict(value=DQ_sem_Q, label=label(DQ_sem_Q), limiting=min(('s', 'tau', 'L', 'v_Q'), key=q.get)),
           DQ_mean_inputs=round(sum(q[k] for k in ('s', 'tau', 'L', 'v', 'B')) / 5, 3))
json.dump(out, open('audit/stci_credibility_dq.json', 'w'), ensure_ascii=False, indent=1)
for s in seg: print(f"{s['seg']:34s} {s['band']:6s} L{s['level']} P1 {s['P1']:5.1f} P2 {s['P2']:2d}/{K} P3 {'yes' if s['P3'] else 'no ':3s} {s['grade']}")
print('FC', out['FC'], 'FA', out['FA'], out['grades'])
print('q', q); print('DQ semaforo', out['DQ_semaforo'], '| gap', out['DQ_gap'], '| with Q', out['DQ_semaforo_Q'], '| mean', out['DQ_mean_inputs'])
