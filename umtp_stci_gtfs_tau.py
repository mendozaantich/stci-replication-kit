import csv,math,statistics,collections,json
D="g2/"
rd=lambda f:list(csv.DictReader(open(D+f,encoding="utf-8-sig")))
stops={r["stop_id"]:r for r in rd("stops.txt")}
trips={r["trip_id"]:r for r in rd("trips.txt")}
cal={r["service_id"]:r for r in rd("calendar.txt")}
st=collections.defaultdict(list)
def t(s):
    h,m,x=map(int,s.split(":")); return h*3600+m*60+x
for r in rd("stop_times.txt"): st[r["trip_id"]].append((int(r["stop_sequence"]),r["stop_id"],t(r["arrival_time"]),t(r["departure_time"])))
for k in st: st[k].sort()
sh=collections.defaultdict(list)
for r in rd("shapes.txt"): sh[r["shape_id"]].append((int(r["shape_pt_sequence"]),float(r["shape_pt_lat"]),float(r["shape_pt_lon"])))
def hav(a,b):
    R=3958.8;p1,p2=math.radians(a[0]),math.radians(b[0]);dl=math.radians(b[1]-a[1]);dp=p2-p1
    h=math.sin(dp/2)**2+math.cos(p1)*math.cos(p2)*math.sin(dl/2)**2; return 2*R*math.asin(math.sqrt(h))
print("services",collections.Counter(tr["service_id"] for tr in trips.values()),"trips",len(trips))
print("shape ids",{k:len(v) for k,v in sh.items()},"trips per shape",collections.Counter(tr["shape_id"] for tr in trips.values()))
# along-shape distance of each stop (nearest shape vertex)
pos={}
for sid,pts in sh.items():
    pts.sort(); cum=[0.0]
    for a,b in zip(pts,pts[1:]): cum.append(cum[-1]+hav(a[1:],b[1:]))
    pos[sid]=(pts,cum)
def stop_pos(sid,stop):
    pts,cum=pos[sid]; c=(float(stops[stop]["stop_lat"]),float(stops[stop]["stop_lon"]))
    i=min(range(len(pts)),key=lambda j:hav(c,pts[j][1:])); return cum[i],hav(c,pts[i][1:])
rows=[]  # segment records
dw=collections.defaultdict(list)
for tid,seq in st.items():
    tr=trips[tid]; sid=tr["shape_id"]
    if tr["service_id"] not in cal or cal[tr["service_id"]]["monday"]!="1": continue
    for (s0,a,arr0,dep0),(s1,b,arr1,dep1) in zip(seq,seq[1:]):
        d0,_=stop_pos(sid,a); d1,_=stop_pos(sid,b)
        rows.append(dict(trip=tid,dir=tr["direction_id"],a=stops[a]["stop_name"],b=stops[b]["stop_name"],mi=abs(d1-d0),run=arr1-dep0))
    for s,a,arr,dep in seq: dw[stops[a]["stop_name"]].append(dep-arr)
json.dump(rows,open("seg_rows.json","w"))
print("weekday segment obs",len(rows))
print("dwell (s) by station: median/min/max, n")
for k,v in sorted(dw.items(),key=lambda x:-statistics.median(x[1])): print("  %-22s %4.0f %4.0f %4.0f n=%d"%(k,statistics.median(v),min(v),max(v),len(v)))
allv=[x for v in dw.values() for x in v]; print("all dwell median %.0f mean %.1f"%(statistics.median(allv),statistics.mean(allv)),collections.Counter(allv).most_common(5))
