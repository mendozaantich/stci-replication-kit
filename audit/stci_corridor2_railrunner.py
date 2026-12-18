"""STCI kit — second-corridor pilot: New Mexico Rail Runner Express (patch draft, 2026-12-11). Licence: PolyForm Noncommercial 1.0.0 with Additional Permission (see LICENSE).
Same model, rules and thresholds as the SunRail article (s* = sqrt(4 v L tau), band 0.73-1.37, levels e 5/10/15 %, e_max 0.25,
TCQSP speed set, min-speed node rule). Inputs from public data only:
  s   : GTFS stops.txt (Rio Metro / Transnnovation feed version 20261023), straight-line distance, line order from stop_times
  tau : same GTFS, weekday trips: median scheduled dwell + intercept of OLS run time vs along-shape miles
  L   : NTD agency profile 60111 (Rio Metro RTD), commuter rail PMT / UPT, 2022-2024
  v   : SunRail set (walk 3, bus 13.5, car 26.59 mph) -> L0, other area
Tiers: distance to the nearest centre (Albuquerque Alvarado TC or Santa Fe Depot): <=10 mi S, <=15 M, else L (same cut-offs).
Usage: python3 stci_corridor2_railrunner.py <gtfs_dir>   -> writes stci_corridor2_railrunner.json next to this script
"""
import csv, math, sys, json, random, statistics, collections, os
G = sys.argv[1].rstrip('/') + '/'
rd = lambda f: list(csv.DictReader(open(G + f, encoding='utf-8-sig')))
stops = {r['stop_id']: r for r in rd('stops.txt')}; trips = {r['trip_id']: r for r in rd('trips.txt')}
routes = {r['route_id']: r for r in rd('routes.txt')}; cal = {r['service_id']: r for r in rd('calendar.txt')}
def hav(a, b):
    R = 3958.8; p1, p2 = math.radians(a[0]), math.radians(b[0]); dl = math.radians(b[1] - a[1])
    x = math.sin((p2 - p1) / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * R * math.asin(math.sqrt(x))
ll = lambda sid: (float(stops[sid]['stop_lat']), float(stops[sid]['stop_lon']))
tsec = lambda s: (lambda h, m, x: h * 3600 + m * 60 + x)(*map(int, s.split(':'))) if s.strip() else None
seq = collections.defaultdict(list)
SD = {}
for r in rd('stop_times.txt'):
    seq[r['trip_id']].append((int(r['stop_sequence']), r['stop_id'], tsec(r['arrival_time']), tsec(r['departure_time'])))
    SD[(r['trip_id'], r['stop_id'])] = float(r['shape_dist_traveled'] or 'nan') / 1.609344   # feed distances are km
rail = [t for t, tr in trips.items() if routes[tr['route_id']]['route_type'] == '2']
for t in seq: seq[t].sort()
full = max(rail, key=lambda t: len(seq[t])); order = [s for _, s, _, _ in seq[full]]
if ll(order[0])[0] > ll(order[-1])[0]: order = order[::-1]          # south to north
name = lambda s: stops[s]['stop_name'].replace(' Rail Runner Station', '')
N = [name(s) for s in order]; SEG = [hav(ll(a), ll(b)) for a, b in zip(order, order[1:])]
CEN = {'Albuquerque': (35.083581, -106.647968), 'Santa Fe': ll('sf')}
dcen = {name(s): min(hav(ll(s), c) for c in CEN.values()) for s in order}
TIER = {n: 'S' if d <= 10 else 'M' if d <= 15 else 'L' for n, d in dcen.items()}
# tau: weekday rail trips, run time between consecutive served stops vs along-track miles (shape_dist_traveled, km -> mi)
obs, dw = [], []
for t in rail:
    sv = trips[t]['service_id']
    if sv not in cal or cal[sv]['monday'] != '1': continue
    q = seq[t]
    for (s0, a, ar0, de0), (s1, b, ar1, de1) in zip(q, q[1:]):
        dd = abs(SD[(t, b)] - SD[(t, a)])
        if de0 is not None and ar1 is not None and dd == dd: obs.append((dd, (ar1 - de0) / 60))
    dw += [(de - ar) / 60 for _, _, ar, de in q[1:-1] if ar is not None and de is not None]
xs, ys = [o[0] for o in obs], [o[1] for o in obs]; mx, my = statistics.mean(xs), statistics.mean(ys)
b1 = sum((x - mx) * (y - my) for x, y in obs) / sum((x - mx) ** 2 for x in xs); b0 = my - b1 * mx
res = [y - b0 - b1 * x for x, y in obs]; se0 = (sum(r * r for r in res) / (len(obs) - 2)) ** .5 * (1 / len(obs) + mx ** 2 / sum((x - mx) ** 2 for x in xs)) ** .5
dwell = statistics.median(dw); TAU = dwell + b0; TAU_LO, TAU_HI = dwell + b0 - 1.645 * se0, dwell + b0 + 1.645 * se0
NTD = {2022: (15877151, 319635), 2023: (26779026, 545942), 2024: (29443103, 593723)}
Ly = {y: p / u for y, (p, u) in NTD.items()}; L = Ly[2024]
V = {'S': 3, 'M': 15828647 / 1172804, 'L': 26.59}
k = math.sqrt(1.05 ** 2 - 1); LO, HI = 1.05 - k, 1.05 + k
lvl = lambda e: 0 if e <= .05 else 1 if e <= .10 else 2 if e <= .15 else 3
def run(v=None, tau=TAU, L=L, emax=.25):
    v = v or {n: V[TIER[n]] for n in N}; rows = []
    for i, s in enumerate(SEG):
        n = min((N[i], N[i + 1]), key=lambda x: v[x]); st = math.sqrt(4 * v[n] * L * tau / 60)
        e = (s / st + st / s) / 2 - 1; band = 'in' if LO * st <= s <= HI * st else ('below' if s < LO * st else 'above')
        rows.append(dict(seg=f'{N[i]}–{N[i+1]}', s=round(s, 2), st=round(st, 2), ratio=round(s / st, 3), e=e, lvl=lvl(e), band=band, c=max(0, 1 - e / emax)))
    return dict(stci=100 * sum(r['c'] for r in rows) / len(rows), rows=rows)
b = run(); nseg = len(SEG)
random.seed(7); Nd = 5000; agree = [0] * nseg; sc = []
for _ in range(Nd):
    f = {t: random.uniform(.7, 1.3) for t in 'SML'}
    r = run(v={n: V[TIER[n]] * f[TIER[n]] for n in N}, tau=random.uniform(TAU_LO, TAU_HI), L=random.uniform(min(Ly.values()), max(Ly.values())))
    sc.append(r['stci']); agree = [a + (x['band'] == y['band']) for a, x, y in zip(agree, r['rows'], b['rows'])]
sc.sort()
qf = lambda l, a, g, vf: round(sum((5 - c) / 4 for c in (l, a, g, vf)) / 4, 3)
q = {'s': qf(2, 1, 1, 1), 'tau': qf(3, 1, 2, 1), 'L': qf(3, 1, 2, 1), 'v': qf(4, 2, 5, 1)}
DQ = min(q.values())
out = dict(feed='Rio Metro / Transnnovation GTFS, feed_version 20261023 (valid 2026-08-17 to 2027-05-31)', stations=N, tiers=TIER,
           dist_centre={n: round(d, 1) for n, d in dcen.items()}, tau=dict(dwell=round(dwell, 2), intercept=round(b0, 2), slope_min_per_mi=round(b1, 3),
           tau=round(TAU, 2), lo=round(TAU_LO, 2), hi=round(TAU_HI, 2), n_obs=len(obs)), L_by_year={y: round(x, 1) for y, x in Ly.items()}, L=round(L, 1),
           s_star={t: round(math.sqrt(4 * V[t] * L * TAU / 60), 2) for t in 'SML'}, rows=[{k_: (round(v_, 3) if isinstance(v_, float) else v_) for k_, v_ in r.items()} for r in b['rows']],
           stci=round(b['stci'], 1), bands=collections.Counter(r['band'] for r in b['rows']), levels=[sum(r['lvl'] == i for r in b['rows']) for i in range(4)],
           mc=dict(p5=round(sc[Nd // 20], 1), p50=round(sc[Nd // 2], 1), p95=round(sc[-Nd // 20], 1)), P1={r['seg']: round(100 * a / Nd, 1) for r, a in zip(b['rows'], agree)},
           q=q, DQ=DQ, DQ_label='Provisional bajo' if .40 <= DQ < .60 else 'other')
json.dump(out, open(os.path.splitext(os.path.abspath(__file__))[0] + '.json', 'w'), ensure_ascii=False, indent=1)
print(json.dumps({k_: out[k_] for k_ in ('tiers', 'tau', 'L_by_year', 's_star', 'stci', 'bands', 'levels', 'mc', 'q', 'DQ')}, ensure_ascii=False))
for r in b['rows']: print(f"{r['seg']:52s} s {r['s']:6.2f} s* {r['st']:6.2f} r {r['ratio']:5.2f} L{r['lvl']} {r['band']:5s} P1 {out['P1'][r['seg']]}")
# sensitivity: one input at a time (L half is a what-if for shorter urban trips, not an observed value)
def summ(r): return dict(stci=round(r['stci'], 1), **collections.Counter(x['band'] for x in r['rows']))
sens = {'tau_lo': summ(run(tau=TAU_LO)), 'tau_hi': summ(run(tau=TAU_HI)), 'v0.7': summ(run(v={n: V[TIER[n]] * .7 for n in N})),
        'v1.3': summ(run(v={n: V[TIER[n]] * 1.3 for n in N})), 'L_half_24.8': summ(run(L=L / 2)), 'emax0.15': summ(run(emax=.15))}
out['sens'] = sens
json.dump(out, open(os.path.splitext(os.path.abspath(__file__))[0] + '.json', 'w'), ensure_ascii=False, indent=1)
print(sens)
