"""Independent recomputation of the STCI article v1.3 figures (audit 2026-11-23).
Re-implements the model from the article text and the node parameter sheet, without importing the project scripts."""
import math, random, json, statistics
ST = [("DeLand",29.01783,-81.35266),("DeBary",28.855694,-81.323413),("Sanford",28.813476,-81.298115),("Lake Mary",28.758665,-81.318301),
("Longwood",28.701299,-81.345378),("Altamonte Springs",28.663827,-81.356613),("Maitland",28.634943,-81.362163),("Winter Park",28.597456,-81.351667),
("AdventHealth",28.573272,-81.371393),("LYNX Central",28.548551,-81.380865),("Church Street",28.538901,-81.38077),("Orlando Health",28.526087,-81.381982),
("Sand Lake Road",28.453154,-81.366985),("Meadow Woods",28.386511,-81.374059),("Tupperware",28.343098,-81.390023),("Kissimmee",28.293801,-81.404142),("Poinciana",28.258907,-81.484367)]
N = [s[0] for s in ST]
def hav(a, b):
    R = 3958.8; p1, p2 = math.radians(a[1]), math.radians(b[1]); dl = math.radians(b[2] - a[2])
    x = math.sin((p2 - p1) / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * R * math.asin(math.sqrt(x))
SEG = [hav(ST[i], ST[i + 1]) for i in range(16)]
DOWN = ("D", 28.543, -81.381)
dist = {n: hav(DOWN, s) for n, *s in [(s[0], s[0], s[1], s[2]) for s in ST]}
TIER = {}
for s in ST:
    d = hav(DOWN, s); TIER[s[0]] = 'S' if d <= 10 else ('M' if d <= 15 else 'L')
import os
PAR = os.environ.get('STCI_PAR', 'v13')
if PAR == 'v13':
    V = {'S': 4, 'M': 15, 'L': 20}; VCAP = {'S': 10, 'M': 20, 'L': 20}; VCAR = 20; VO = (2.4, 4.0)
elif PAR == 'fta':
    V = {'S': 2, 'M': 15828647 / 1172804, 'L': 26.59}; VCAP = {'S': 10, 'M': 26.59, 'L': 26.59}; VCAR = 26.59; VO = (2.0, 2.0)
else:
    V = {'S': 3, 'M': 15828647 / 1172804, 'L': 26.59}; VCAP = {'S': 13.5, 'M': 26.59, 'L': 26.59}; VCAR = 26.59; VO = (2.0, 3.0)
B = {'S': 10, 'M': 10, 'L': 10}  # B per D13 (10 min at L1), updated 2026-12-04
k = math.sqrt(1.05 ** 2 - 1); LO, HI = 1.05 - k, 1.05 + k
lvl = lambda e: 0 if e <= .05 else 1 if e <= .10 else 2 if e <= .15 else 3

def run(v=None, tau=3.0, L=16.8, Bf=1.0, emax=.25, Lnode=None, rule='min'):
    v = v or {n: V[TIER[n]] for n in N}
    rows = []
    for i, s in enumerate(SEG):
        a, b = N[i], N[i + 1]
        n = min((a, b), key=lambda x: v[x]) if rule == 'min' else max((a, b), key=lambda x: 'SML'.index(TIER[x]))
        Ln = Lnode[n] if Lnode else L
        st = math.sqrt(4 * v[n] * Ln * tau / 60); e = (s / st + st / s) / 2 - 1
        band = 'in' if LO * st <= s <= HI * st else ('below' if s < LO * st else 'above')
        cap = 2 * VCAP[TIER[n]] * B[TIER[n]] * Bf / 60
        rows.append(dict(seg=f'{a}–{b}', s=s, st=st, ratio=s / st, e=e, lvl=lvl(e), band=band, c=max(0, 1 - e / emax), gap=s > cap, cap=cap,
                         dt=e * st / (2 * v[n] / 60)))
    return dict(stci=100 * sum(r['c'] for r in rows) / 16, rows=rows, inb=sum(r['band'] == 'in' for r in rows),
                bel=sum(r['band'] == 'below' for r in rows), ab=sum(r['band'] == 'above' for r in rows), gap=sum(r['gap'] for r in rows))

out = {}
b = run()
out['geometry'] = dict(sum_straight=round(sum(SEG), 1), median=round(statistics.median(SEG), 2), min=round(min(SEG), 2), max=round(max(SEG), 2), over1=sum(s > 1 for s in SEG))
out['tiers'] = TIER
out['base'] = dict(stci=round(b['stci'], 1), inb=b['inb'], bel=b['bel'], ab=b['ab'], gap=[r['seg'] for r in b['rows'] if r['gap']],
                   levels=[sum(r['lvl'] == L for r in b['rows']) for L in range(4)])
out['rows'] = [dict(seg=r['seg'], s=round(r['s'], 2), st=round(r['st'], 2), ratio=round(r['ratio'], 3), t=round(1 + r['e'], 2), lvl=r['lvl'], band=r['band'],
                    dt=round(r['dt'], 1), cap=round(r['cap'], 2)) for r in b['rows']]
out['sens'] = {'tau2.3': round(run(tau=2.3)['stci'], 1), 'tau3.8': round(run(tau=3.8)['stci'], 1),
               'v0.7': round(run(v={n: V[TIER[n]] * .7 for n in N})['stci'], 1), 'v1.3': round(run(v={n: V[TIER[n]] * 1.3 for n in N})['stci'], 1),
               'L15.4': round(run(L=15.4)['stci'], 1), 'L17.0': round(run(L=17.0)['stci'], 1), 'emax.15': round(run(emax=.15)['stci'], 1),
               'rule_higher_tier': round(run(rule='max')['stci'], 1), 'gap_B0.7': run(Bf=.7)['gap'], 'gap_B1.3': run(Bf=1.3)['gap']}
out['deland_gap_threshold_min'] = round(SEG[0] / (2 * VCAP['L']) * 60, 2)
# weights: FY2027 Q1 boardings (as in the project script)
W = {"DeLand":14660,"DeBary":17901,"Sanford":16504,"Lake Mary":16202,"Longwood":14401,"Altamonte Springs":17060,"Maitland":9018,"Winter Park":29783,
     "AdventHealth":25495,"LYNX Central":38672,"Church Street":25896,"Orlando Health":17594,"Sand Lake Road":16799,"Meadow Woods":20428,"Tupperware":9526,"Kissimmee":31477,"Poinciana":27515}
w = [(W[N[i]] + W[N[i + 1]]) / 2 for i in range(16)]
out['weighted_stci'] = round(100 * sum(wi * r['c'] for wi, r in zip(w, b['rows'])) / sum(w), 1)

def mc(seed=7, Nd=5000, emax=.25):
    random.seed(seed); st = []; ins = []; l3 = []; below = [0] * 16; above = [0] * 16; gap0 = 0
    for _ in range(Nd):
        f = {t: random.uniform(.7, 1.3) for t in 'SML'}
        tau = 3.0 * random.uniform(2.3 / 3.0, 3.8 / 3.0); Bf = random.uniform(.7, 1.3)
        r = run(v={n: V[TIER[n]] * f[TIER[n]] for n in N}, tau=tau, Bf=Bf, emax=emax, L=random.uniform(15.4, 17.0))
        st.append(r['stci']); ins.append(r['inb']); l3.append(sum(x['lvl'] == 3 for x in r['rows']))
        for i, x in enumerate(r['rows']): below[i] += x['band'] == 'below'; above[i] += x['band'] == 'above'
        gap0 += r['rows'][0]['gap']
    st.sort(); ins.sort(); l3.sort(); p = lambda a: [round(a[Nd // 20], 1), round(a[Nd // 2], 1), round(a[-Nd // 20], 1)]
    return dict(stci=p(st), inb=p(ins), l3=p(l3), below_pct={N[i] + '–' + N[i + 1]: round(100 * below[i] / Nd, 1) for i in range(16)},
                above_pct={N[i] + '–' + N[i + 1]: round(100 * above[i] / Nd, 1) for i in range(16)}, deland_gap_pct=round(100 * gap0 / Nd, 1))
m = mc(); out['mc'] = m
out['mc_seeds'] = {s: mc(seed=s, Nd=5000)['stci'] for s in (1, 2, 3, 4, 5, 6, 8, 9, 10)}

# structural variants A-O (P needs the LODES file)
RATIO = {"Maitland":.89,"Longwood":.82,"DeBary":.74,"Poinciana":.73,"Meadow Woods":.71,"Sand Lake Road":.61,"Lake Mary":.50,"Tupperware":.49,"Altamonte Springs":.38,"Sanford":.34,"Kissimmee":1.0}
cum = [0.0]
for s in SEG: cum.append(cum[-1] + s)
C = 10; Lout = {n: abs(cum[i] - cum[C]) for i, n in enumerate(N)}; outer = [n for i, n in enumerate(N) if abs(i - C) >= 3]
LBAR = sum(W[n] * Lout[n] for n in outer) / sum(W[n] for n in outer)
def Lgrav(beta, uni=False):
    o = {}
    for i, a in enumerate(N):
        num = den = 0.0
        for j, bb in enumerate(N):
            if j == i: continue
            d = abs(cum[i] - cum[j]); ww = (1.0 if uni else W[bb]) * math.exp(-beta * d); num += ww * d; den += ww
        o[a] = num / den
    return o
def vq(vo): return {n: (1 / (min(RATIO[n], 1) / VCAR + (1 - min(RATIO[n], 1)) / vo) if n in RATIO else V[TIER[n]]) for n in N}
VAR = {'A': run(), 'B': run(v=vq(VO[0])), 'C': run(v=vq(VO[1])), 'D': run(Lnode={n: (Lout[n] if n in outer else LBAR) for n in N}),
       'E': run(v=vq(VO[1]), Lnode={n: (Lout[n] if n in outer else LBAR) for n in N}), 'F': run(v=vq(VO[0]), Lnode={n: (Lout[n] if n in outer else LBAR) for n in N}),
       'G': run(Lnode=Lgrav(0)), 'H': run(Lnode=Lgrav(.03)), 'I': run(Lnode=Lgrav(.06)), 'J': run(Lnode=Lgrav(.10)), 'K': run(v=vq(VO[1]), Lnode=Lgrav(.03)),
       'L': run(Lnode=Lgrav(0, True)), 'M': run(Lnode=Lgrav(.03, True)), 'N': run(Lnode=Lgrav(.06, True)), 'O': run(Lnode=Lgrav(.10, True))}
out['variants'] = {k2: (round(v2['stci'], 1), v2['inb']) for k2, v2 in VAR.items()}
same = []
for i in range(16):
    bands = {v2['rows'][i]['band'] for v2 in VAR.values()}
    if len(bands) == 1: same.append((N[i] + '–' + N[i + 1], bands.pop()))
out['same_band_all_A_to_O'] = same
json.dump(out, open(f'audit/stci_check_{PAR}.json', 'w'), ensure_ascii=False, indent=1)
print(json.dumps({k3: out[k3] for k3 in ('geometry', 'base', 'sens', 'deland_gap_threshold_min', 'weighted_stci', 'mc_seeds', 'variants', 'same_band_all_A_to_O')}, ensure_ascii=False, indent=0))
print('MC', m['stci'], m['inb'], m['l3'], 'deland gap %', m['deland_gap_pct'])
print('below100', [k3 for k3, v3 in m['below_pct'].items() if v3 == 100.0])
print('below', {k3: v3 for k3, v3 in m['below_pct'].items() if 90 <= v3 < 100})
print('above', {k3: v3 for k3, v3 in m['above_pct'].items() if v3 > 0})
for r in out['rows']: print(r)

# ---- variant P (LODES 8, run base_h3_w1, scaled to 16.8) ----
LL = {"DeLand":29.18,"DeBary":18.36,"Sanford":16.69,"Lake Mary":12.33,"Longwood":9.7,"Altamonte Springs":7.67,"Maitland":5.93,"Winter Park":4.56,
      "AdventHealth":3.12,"LYNX Central":2.53,"Church Street":2.75,"Orlando Health":3.12,"Sand Lake Road":7.43,"Meadow Woods":10.83,"Tupperware":12.19,"Kissimmee":16.04,"Poinciana":17.42}
P = run(Lnode={n: LL[n] * 16.8 / 8.42 for n in N}); VAR['P'] = P
print('P', round(P['stci'], 1), P['inb'])
same16 = []
for i in range(16):
    bands = {v2['rows'][i]['band'] for v2 in VAR.values()}
    if len(bands) == 1: same16.append((N[i] + '–' + N[i + 1], bands.pop()))
print('same band in 16 variants A-P:', same16)
print('range', min(v['stci'] for v in VAR.values()), max(v['stci'] for v in VAR.values()), min(v['inb'] for v in VAR.values()), max(v['inb'] for v in VAR.values()))
