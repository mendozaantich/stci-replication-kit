import json, copy, sys
src, dst = sys.argv[1], sys.argv[2]
d = json.load(open(src)); o = copy.deepcopy(d)
V = {'S': (3.0, 'National Academies of Sciences, Engineering, and Medicine (2026), TCQSM 4th ed., pp. 4-20 and 5-4: average walking speed 3 mi/h'),
     'M': (13.5, 'FTA (2024b), NTD 2024 agency profile, LYNX (ID 40035): motor bus 15,828,647 revenue miles / 1,172,804 revenue hours'),
     'L': (26.59, 'Bricka et al. (2024), Summary of Travel Trends: 2022 NHTS, Table 7-4: privately owned vehicle commute speed')}
VC = {'S': (13.5, 'Bicycle, midpoint of 12-15 mi/h (National Academies, 2026, p. 4-25); GAP cap only'),
      'M': (26.59, 'Car (Bricka et al., 2024, Table 7-4); GAP cap only'), 'L': (26.59, 'Car (Bricka et al., 2024, Table 7-4); GAP cap only')}
CE = ('Corridor-level reference, not used as the node value: FTA (2019) Before-and-After Study, SunRail Phase I, 2016 access from home by market: '
      'traditional (suburb-downtown, 50% of trips) 66% car (park, drop-off, pick-up), 17% walk, 17% bus; northern suburbs 61/23/15. '
      'Harmonic v_ef with car 26.59, walk 3 and bus 13.5 mph: 10.6 mph (traditional) and 9.0 mph (northern suburbs).')
for n in o['nodes']:
    t = n['hub_size']['value']
    n['v_ef_mph'].update(value=V[t][0], level='L0', date='2026-12-09', analyst='J. Mendoza / Claude',
        source=V[t][1] + '. Published national/regional value by mode; assignment of one mode per size tier is the author\'s (L0).',
        corridor_evidence=CE)
    n['v_cap_mph'].update(value=VC[t][0], level='L0', date='2026-12-09', analyst='J. Mendoza / Claude', source=VC[t][1])
    pc = n.get('parking_capacity') or {}
    if n['node'] == 'DeBary':
        pc.update(value=486, level='L1', date='2026-12-10', source='SunRail (2017, July 10), DeBary Park & Ride Lot Expansion Complete [press release]: 275 to 486 spaces. https://sunrail.com/?p=14537')
    elif n['node'] == 'Kissimmee':
        pc.update(value=400, level='L1', date='2026-12-10', source='City of Kissimmee (n.d.), Kissimmee Intermodal Parking Garage [web page], "400 parking spots"; retrieved 2026-12-10. https://www.kissimmee.gov/Services/Parking-Transportation/Parking/Downtown-Parking-Options/Kissimmee-Intermodal-Parking-Garage')
    elif n['node'] in ('Tupperware', 'Poinciana'):
        pc.update(value=None, level=None, date='2026-12-10', source='to fill: official count by station (public records request). Contractual opening-day floors withdrawn on 2026-12-10: the agreement was not read and is not a citable public source.')
    n['parking_capacity'] = pc
o['version'] = '0.3'; o['date'] = '2026-12-10'
o['changes_from_v0_2'] = [
  'v_ef_mph: published speeds by mode (S walk 3, M bus 13.5, L car 26.59 mph), as in article v1.3 Table 4 (revision of 2026-12-09); level stays L0.',
  'v_cap_mph: S bicycle 13.5, M/L car 26.59 mph (GAP cap).',
  'parking_capacity: DeBary 486 and Kissimmee 400 cited to public pages; Kissimmee 398 + 40 and the contractual floors of Tupperware and Poinciana withdrawn (no citable public source).']
json.dump(o, open(dst, 'w'), ensure_ascii=False, indent=1)
print('written', dst)
