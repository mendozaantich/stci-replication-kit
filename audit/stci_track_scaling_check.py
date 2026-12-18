"""STCI kit — straight-line vs along-track spacing (patch bc, 2026-12-11). Licence: PolyForm Noncommercial 1.0.0 with Additional Permission (see LICENSE).
Scales every segment by (route length / sum of straight-line segments) and recomputes the STCI and bands.
SunRail: route 61 mi (SunRail, s. f.) / 57.5 mi straight-line. Rail Runner: along-track 154.955 km from GTFS shape_dist_traveled / straight-line sum.
Usage: STCI_PAR=tcqsp python3 audit/stci_track_scaling_check.py <railrunner_gtfs_dir>"""
import runpy, io, contextlib, sys, json, collections
os_args = sys.argv[1:]
with contextlib.redirect_stdout(io.StringIO()): g = runpy.run_path('audit/stci_check_v14.py')
seg = g['SEG']; f = 61 / sum(seg); seg[:] = [s * f for s in seg]; r = g['run']()
out = {'sunrail': dict(factor=round(f, 3), stci=round(r['stci'], 1), bands=[r['inb'], r['bel'], r['ab']])}
if os_args:
    sys.argv = ['x', os_args[0]]
    with contextlib.redirect_stdout(io.StringIO()): h = runpy.run_path('audit/stci_corridor2_railrunner.py')
    s2 = h['SEG']; f2 = 154.955 / 1.609344 / sum(s2); s2[:] = [s * f2 for s in s2]; r2 = h['run']()
    out['railrunner'] = dict(factor=round(f2, 3), stci=round(r2['stci'], 1), bands=dict(collections.Counter(x['band'] for x in r2['rows'])))
json.dump(out, open('audit/stci_track_scaling_check.json', 'w'), indent=1); print(out)
