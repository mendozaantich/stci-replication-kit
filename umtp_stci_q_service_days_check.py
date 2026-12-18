"""Variant Q recomputed with SunRail's published days of service (66, Jul-Sep 2025) instead of 64."""
import math
exec(open('audit/stci_independent_check.py').read().split('out = {}')[0])
RATIO = {"Maitland":.89,"Longwood":.82,"DeBary":.74,"Poinciana":.73,"Meadow Woods":.71,"Sand Lake Road":.61,"Lake Mary":.50,"Tupperware":.49,"Altamonte Springs":.38,"Sanford":.34,"Kissimmee":1.0}
U23={"DeBary":28,"Sanford":11.5,"Lake Mary":13.5,"Longwood":24,"Altamonte Springs":7.5,"Maitland":36.5,"Sand Lake Road":7,"Meadow Woods":45.5,"Tupperware":32,"Kissimmee":96,"Poinciana":65.5}
U25={"DeBary":27.0,"Sanford":15.7,"Lake Mary":19.0,"Longwood":34.3,"Altamonte Springs":9.0,"Maitland":41.3,"Sand Lake Road":12.0,"Meadow Woods":41.0,"Tupperware":38.3,"Kissimmee":92.0,"Poinciana":52.7}
LYNX={"Sanford":280,"Lake Mary":78,"Longwood":80,"Altamonte Springs":160,"Maitland":14,"Winter Park":329,"AdventHealth":310,"Orlando Health":40,"Sand Lake Road":476,"Meadow Woods":95,"Tupperware":4,"Poinciana":8}
Q3={"DeLand":12809,"DeBary":17261,"Sanford":15350,"Lake Mary":14016,"Longwood":12559,"Altamonte Springs":13691,"Maitland":8535,"Winter Park":26953,"AdventHealth":21840,"LYNX Central":36455,"Church Street":23969,"Orlando Health":16715,"Sand Lake Road":16417,"Meadow Woods":20018,"Tupperware":8517,"Kissimmee":28188,"Poinciana":23697}
def vef(d, vo): return 1 / (d / 20 + (1 - d) / vo)
def Q(days, vo=4.0, rounded=True):
    bus = {n: LYNX[n] / (2 * Q3[n] / days) for n in LYNX}
    if rounded: bus = {n: round(b, 2) for n, b in bus.items()}
    v = {}
    for n in N:
        if n in RATIO:
            d = max(0, min(RATIO[n] * U25[n] / U23[n], 1 - bus.get(n, 0), 1)); v[n] = vef(d, vo)
        else: v[n] = V[TIER[n]]
    return v, bus
for days in (64, 66):
    v, bus = Q(days); r = run(v=v); r2 = run(v=Q(days, 2.4)[0])
    ratio = {n: round(2 * b, 2) for n, b in bus.items()}
    print(days, 'STCI Q', round(r['stci'], 1), r['inb'], ' Q2.4', round(r2['stci'], 1), r2['inb'])
    print('  v', {n: round(x, 1) for n, x in v.items() if x not in (4, 15, 20)})
    print('  bus/rail', {n: round(LYNX[n] / (Q3[n] / days), 2) for n in LYNX})
    print('  per day', {n: round(Q3[n] / days) for n in Q3})
    print('  bands', [(x['seg'], x['band']) for x in r['rows'] if x['band'] != 'below'])

import random
for days in (64, 66):
    vb = {n: V[TIER[n]] for n in N}
    bus = {n: round(LYNX[n] / (2 * Q3[n] / days), 2) for n in LYNX}
    def share(n): return max(0.0, min(RATIO[n] * U25[n] / U23[n], 1 - bus.get(n, 0.0), 1.0)) if n in RATIO else None
    random.seed(7); st = []
    for _ in range(5000):
        f = random.uniform(2.3 / 3.0, 3.8 / 3.0); L = random.uniform(15.4, 17.0); v = {}
        for n in N:
            d = share(n)
            if d is None: v[n] = vb[n] * random.uniform(.7, 1.3)
            else: v[n] = vef(min(1, max(0, d * random.uniform(.8, 1.2))), random.choice((2.4, 4.0)))
        st.append(run(v=v, L=L, tau=3.0 * f)['stci'])
    st.sort(); print(days, 'MC Q', round(st[250], 1), round(st[2500], 1), round(st[-250], 1))
    # airport cases at Sand Lake
    b = Q3['Sand Lake Road'] / days
    for lab, rem in (('A', 0), ('B', 124), ('C', 248)):
        bu = (476 - rem) / (2 * b); d = max(0, min(RATIO['Sand Lake Road'] * U25['Sand Lake Road'] / U23['Sand Lake Road'], 1 - bu, 1))
        vv, _ = Q(days); vv['Sand Lake Road'] = vef(d, 4.0)
        print('  airport', lab, 'bus_upper', round(bu, 2), 'drive', round(d, 2), 'v', round(vef(d, 4.0), 1), 'STCI Q', round(run(v=vv)['stci'], 1))
    # one-node-at-a-time
    vq_, _ = Q(days); base = run()['stci']
    print('  attr', {n: round(run(v={**vb, n: vq_[n]})['stci'] - base, 1) for n in N if vq_[n] != vb[n]})
