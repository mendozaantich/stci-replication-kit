# Independent Rail Runner check from the raw GTFS (own code, written from Annex H text)
import csv, math, sys, statistics as stt, collections
G=sys.argv[1]+'/'
R=lambda f: list(csv.DictReader(open(G+f,encoding='utf-8-sig')))
stops={r['stop_id']:r for r in R('stops.txt')}
routes={r['route_id']:r for r in R('routes.txt')}
trips={r['trip_id']:r for r in R('trips.txt')}
cal={r['service_id']:r for r in R('calendar.txt')}
st=collections.defaultdict(list)
for r in R('stop_times.txt'): st[r['trip_id']].append(r)
rail=[t for t in trips if routes[trips[t]['route_id']]['route_type']=='2']
def gc(a,b):
    Rr=3958.8;la1,lo1,la2,lo2=map(math.radians,(a[0],a[1],b[0],b[1]))
    return Rr*math.acos(min(1,math.sin(la1)*math.sin(la2)+math.cos(la1)*math.cos(la2)*math.cos(lo2-lo1)))
pos=lambda s:(float(stops[s]['stop_lat']),float(stops[s]['stop_lon']))
# station order: union of all rail stops sorted by latitude (line runs S->N)
allst=sorted({r['stop_id'] for t in rail for r in st[t]},key=lambda s:(pos(s)[0]))
print(len(allst),[stops[s]['stop_name'].replace(' Rail Runner Station','') for s in allst])
seg=[gc(pos(a),pos(b)) for a,b in zip(allst,allst[1:])]
# along-track from shape_dist_traveled of the longest trip
full=max(rail,key=lambda t:len(st[t])); sd={r['stop_id']:float(r['shape_dist_traveled'])/1.609344 for r in st[full]}
along=[abs(sd[b]-sd[a]) for a,b in zip(allst,allst[1:])] if all(s in sd for s in allst) else None
print('straight sum',round(sum(seg),1),'along sum',round(sum(along),1) if along else None)
hm=lambda x:int(x[:2])*60+int(x[3:5])+int(x[6:8])/60
X=[];Y=[];D=[]
for t in rail:
    if cal.get(trips[t]['service_id'],{}).get('wednesday')!='1': continue
    rr=sorted(st[t],key=lambda r:int(r['stop_sequence']))
    for a,b in zip(rr,rr[1:]):
        X.append(abs(float(b['shape_dist_traveled'])-float(a['shape_dist_traveled']))/1.609344); Y.append(hm(b['arrival_time'])-hm(a['departure_time']))
    D+= [hm(r['departure_time'])-hm(r['arrival_time']) for r in rr[1:-1]]
n=len(X);mx=stt.mean(X);my=stt.mean(Y);sxx=sum((x-mx)**2 for x in X)
b1=sum((x-mx)*(y-my) for x,y in zip(X,Y))/sxx;b0=my-b1*mx
print('n',n,'intercept',round(b0,2),'slope',round(b1,3),'implied speed mph',round(60/b1,1),'median dwell',stt.median(D),'tau',round(b0+stt.median(D),2))
L=29443103/593723; tau=b0+stt.median(D)
cen=[(35.083581,-106.647968),pos('sf')]
tier=['S' if min(gc(pos(s),c) for c in cen)<=10 else 'M' if min(gc(pos(s),c) for c in cen)<=15 else 'L' for s in allst]
V={'S':3,'M':13.5,'L':26.6}
def ev(seg,k=4,Lx=L):
    lo=1.05-math.sqrt(.1025);hi=1.05+math.sqrt(.1025);c=[];bands=collections.Counter()
    for i,s in enumerate(seg):
        v=min(V[tier[i]],V[tier[i+1]]);sst=math.sqrt(k*v*Lx*tau/60);r=s/sst;e=(r+1/r)/2-1
        bands['in' if lo<=r<=hi else 'below' if r<lo else 'above']+=1;c.append(max(0,1-e/.25))
    return round(100*sum(c)/len(c),1),dict(bands)
print('tiers',tier)
print('base',ev(seg),'along-track',ev(along) if along else '-','egress k2',ev(seg,k=2),'L/2',ev(seg,Lx=L/2))
