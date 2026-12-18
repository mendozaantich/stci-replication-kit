"""STCI v1.4 (2026-12-09): access speeds from published sources.
Base (author's choice, 2026-12-09): walk 3 mph and bicycle 12-15 mph (midpoint 13.5) from the Transit Capacity and Quality of
Service Manual (TCRP); bus 13.5 mph = LYNX motor bus 2024 vehicle revenue miles / vehicle revenue hours (FTA NTD 2024, ID 40035:
15,828,647 / 1,172,804); car 26.59 mph = privately owned vehicle commute speed 2022 (FHWA, 2024, Summary of Travel Trends: 2022
NHTS, Table 7-4). Sensitivity: FTA (2011) policy paces, walk 2 mph and bicycle 10 mph.
Tiers: S (<=10 mi from downtown) = walk; M (10-15 mi) = bus; L (>15 mi) = car. GAP cap: S = bicycle, M/L = car.
Run: STCI_PAR=tcqsp|fta|v13 python3 umtp_stci_v14_speeds.py  (needs audit/stci_check_v14.py)."""
import os, json, random
exec(open('audit/stci_check_v14.py').read().split('out = {}')[0])
VO_Q, VO_Q2 = (3.0, 2.0) if PAR != 'v13' else (4.0, 2.4)
RATIO = {"Maitland":.89,"Longwood":.82,"DeBary":.74,"Poinciana":.73,"Meadow Woods":.71,"Sand Lake Road":.61,"Lake Mary":.50,"Tupperware":.49,"Altamonte Springs":.38,"Sanford":.34,"Kissimmee":1.0}
U23={"DeBary":28,"Sanford":11.5,"Lake Mary":13.5,"Longwood":24,"Altamonte Springs":7.5,"Maitland":36.5,"Sand Lake Road":7,"Meadow Woods":45.5,"Tupperware":32,"Kissimmee":96,"Poinciana":65.5}
U25={"DeBary":27.0,"Sanford":15.7,"Lake Mary":19.0,"Longwood":34.3,"Altamonte Springs":9.0,"Maitland":41.3,"Sand Lake Road":12.0,"Meadow Woods":41.0,"Tupperware":38.3,"Kissimmee":92.0,"Poinciana":52.7}
LYNX={"Sanford":280,"Lake Mary":78,"Longwood":80,"Altamonte Springs":160,"Maitland":14,"Winter Park":329,"AdventHealth":310,"Orlando Health":40,"Sand Lake Road":476,"Meadow Woods":95,"Tupperware":4,"Poinciana":8}
Q3={"DeLand":12809,"DeBary":17261,"Sanford":15350,"Lake Mary":14016,"Longwood":12559,"Altamonte Springs":13691,"Maitland":8535,"Winter Park":26953,"AdventHealth":21840,"LYNX Central":36455,"Church Street":23969,"Orlando Health":16715,"Sand Lake Road":16417,"Meadow Woods":20018,"Tupperware":8517,"Kissimmee":28188,"Poinciana":23697}
DAYS = 66
def vef(d, vo): return 1 / (d / VCAR + (1 - d) / vo)
bus = {n: round(LYNX[n] / (2 * Q3[n] / DAYS), 2) for n in LYNX}
def share(n): return max(0.0, min(RATIO[n] * U25[n] / U23[n], 1 - bus.get(n, 0.0), 1.0)) if n in RATIO else None
def Qv(vo): return {n: (vef(share(n), vo) if n in RATIO else V[TIER[n]]) for n in N}
o = {'params': dict(V=V, VCAP=VCAP, VCAR=VCAR, VO_Q=VO_Q, VO_Q2=VO_Q2)}
b = run(); o['base'] = dict(stci=round(b['stci'], 1), inb=b['inb'])
o['s_star'] = {t: round(math.sqrt(4 * V[t] * 16.8 * 3.0 / 60), 2) for t in 'SML'}
o['gap_budget_min'] = {r['seg']: round(r['s'] / (2 * VCAP[TIER[min((r['seg'].split('–')), key=lambda x: V[TIER[x]])]]) * 60, 1) for r in b['rows'] if r['gap']}
q = run(v=Qv(VO_Q)); q2 = run(v=Qv(VO_Q2))
o['Q'] = dict(stci=round(q['stci'], 1), inb=q['inb'], v={n: round(x, 1) for n, x in Qv(VO_Q).items()})
o['Q2'] = dict(stci=round(q2['stci'], 1), inb=q2['inb'])
o['Q_band_changes'] = [(r0['seg'], r0['band'], r1['band']) for r0, r1 in zip(b['rows'], q['rows']) if r0['band'] != r1['band']]
o['Q_same'] = [(r0['seg'], r0['band']) for r0, r1 in zip(b['rows'], q['rows']) if r0['band'] == r1['band'] and r0['seg'].startswith(('LYNX', 'Church', 'Orlando'))]
vb = {n: V[TIER[n]] for n in N}; vq_ = Qv(VO_Q)
o['Q_attr'] = {n: round(run(v={**vb, n: vq_[n]})['stci'] - b['stci'], 1) for n in N if abs(vq_[n] - vb[n]) > 1e-9}
random.seed(7); st = []
for _ in range(5000):
    f = random.uniform(2.3 / 3.0, 3.8 / 3.0); L = random.uniform(15.4, 17.0); v = {}
    for n in N:
        d = share(n)
        v[n] = vb[n] * random.uniform(.7, 1.3) if d is None else vef(min(1, max(0, d * random.uniform(.8, 1.2))), random.choice((VO_Q2, VO_Q)))
    st.append(run(v=v, L=L, tau=3.0 * f)['stci'])
st.sort(); o['Q_mc'] = [round(st[250], 1), round(st[2500], 1), round(st[-250], 1)]
bsl = Q3['Sand Lake Road'] / DAYS; o['airport'] = {}
for lab, rem in (('A', 0), ('B', 124), ('C', 248)):
    bu = (476 - rem) / (2 * bsl); d = max(0, min(RATIO['Sand Lake Road'] * U25['Sand Lake Road'] / U23['Sand Lake Road'], 1 - bu, 1))
    o['airport'][lab] = dict(bus_upper=round(bu, 2), drive=round(d, 2), v=round(vef(d, VO_Q), 1))
o['airport_sweep'] = {}
for vv in (3, 6, 8, 10, 15, 20, 26.59):
    r = run(v={**vb, 'Sand Lake Road': vv})
    o['airport_sweep'][vv] = dict(stci=round(r['stci'], 1), slmw=[x['band'] for x in r['rows'] if x['seg'] == 'Sand Lake Road–Meadow Woods'][0], ohsl=[x['band'] for x in r['rows'] if x['seg'] == 'Orlando Health–Sand Lake Road'][0])
mix = lambda c, w, bu: round(1 / (c / VCAR + w / V['S'] + bu / V['M']), 1)
o['fta2019_mix_vef'] = dict(traditional=mix(.66, .17, .17), northern=mix(.61, .23, .15))
o['example_half_car'] = round(1 / (.5 / VCAR + .5 / V['S']), 1)
o['example_shortening'] = round(1 - math.sqrt(o['example_half_car'] / VCAR), 2)
json.dump(o, open(f'audit/stci_v14_speeds_{PAR}.json', 'w'), ensure_ascii=False, indent=1)
print(json.dumps(o, ensure_ascii=False, indent=0)[:4000])
