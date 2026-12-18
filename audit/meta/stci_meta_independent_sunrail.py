# Independent re-implementation written from the ARTICLE TEXT (sections 2.2, 4, 6), not from the kit code.
import math, json, itertools
# SunRail coordinates: only source available here is the kit (GTFS not in project) -> flagged as non-independent input
ST=[("DeLand",29.01783,-81.35266),("DeBary",28.855694,-81.323413),("Sanford",28.813476,-81.298115),("Lake Mary",28.758665,-81.318301),
("Longwood",28.701299,-81.345378),("Altamonte Springs",28.663827,-81.356613),("Maitland",28.634943,-81.362163),("Winter Park",28.597456,-81.351667),
("AdventHealth",28.573272,-81.371393),("LYNX Central",28.548551,-81.380865),("Church Street",28.538901,-81.38077),("Orlando Health",28.526087,-81.381982),
("Sand Lake Road",28.453154,-81.366985),("Meadow Woods",28.386511,-81.374059),("Tupperware",28.343098,-81.390023),("Kissimmee",28.293801,-81.404142),("Poinciana",28.258907,-81.484367)]
def gc(a,b):  # equirectangular-free: use Vincenty-like spherical law of cosines (different formula from kit's haversine)
    R=3958.8;la1,lo1,la2,lo2=map(math.radians,(a[0],a[1],b[0],b[1]))
    return R*math.acos(min(1,math.sin(la1)*math.sin(la2)+math.cos(la1)*math.cos(la2)*math.cos(lo2-lo1)))
P=[(s[1],s[2]) for s in ST]; names=[s[0] for s in ST]
seg=[gc(P[i],P[i+1]) for i in range(16)]
C=(28.543,-81.381)
tier=['S' if gc(C,p)<=10 else 'M' if gc(C,p)<=15 else 'L' for p in P]
VT={'S':3.0,'M':13.5,'L':26.6}   # as printed in the article (rounded values)
def evaluate(seg, v, L=16.8, tau=3.0, k=4.0, emax=.25):
    lo=1.05-math.sqrt(1.05**2-1); hi=1.05+math.sqrt(1.05**2-1)
    out=[]
    for i,s in enumerate(seg):
        vv=min(v[i],v[i+1])
        st=math.sqrt(k*vv*L*tau/60)
        r=s/st; e=(r+1/r)/2-1
        band='in' if lo<=r<=hi else ('below' if r<lo else 'above')
        lev=0 if e<=.05 else 1 if e<=.10 else 2 if e<=.15 else 3
        out.append((names[i]+'–'+names[i+1],round(s,2),round(st,2),round(r,2),round(e,3),lev,band,max(0,1-e/emax)))
    stci=100*sum(o[-1] for o in out)/len(out)
    cnt=lambda b:sum(o[6]==b for o in out)
    return round(stci,1),(cnt('in'),cnt('below'),cnt('above')),[sum(o[5]==l for o in out) for l in range(4)],out
v=[VT[t] for t in tier]
res={}
base=evaluate(seg,v); res['base']=base[:3]
res['tiers']=dict(zip(names,tier)); res['sum_straight']=round(sum(seg),2)
# 1) Egress symmetric (many-to-many, access+egress same speed): s*=sqrt(2vLτ)  -> k=2
res['egress_symmetric_k2']=evaluate(seg,v,k=2)[:3]
# 2) access at station speed v_a, egress on foot 3 mph: s*=sqrt(4Lτ/(1/v_a+1/3))
def eff(va,ve=3.0): return 1/(1/va+1/ve)
res['egress_walk3']=evaluate(seg,[eff(x) for x in v])[:3]
# 3) along-track spacing: scale straight-line by 61/57.5 (route length / sum of straight segments)
f=61/sum(seg); res['route_factor']=round(f,3)
res['along_track_scaled']=evaluate([s*f for s in seg],v)[:3]
# 4) Variant Q as printed in Table 8 vs bus-aware Q (non-car split into bus 13.5 by bus/train ratio cap, rest walk)
Qv={'DeLand':26.6,'DeBary':8.2,'Sanford':4.7,'Lake Mary':8.0,'Longwood':10.0,'Altamonte Springs':5.0,'Maitland':19.1,'Winter Park':3,'AdventHealth':3,'LYNX Central':3,'Church Street':3,'Orlando Health':3,'Sand Lake Road':3.1,'Meadow Woods':6.9,'Tupperware':6.3,'Kissimmee':20,'Poinciana':6.3}
res['Q_from_table8']=evaluate(seg,[Qv[n] for n in names])[:3]
d={'DeBary':.71,'Sanford':.40,'Lake Mary':.70,'Longwood':.79,'Altamonte Springs':.46,'Maitland':.95,'Sand Lake Road':.04,'Meadow Woods':.64,'Tupperware':.59,'Kissimmee':.96,'Poinciana':.59}
bt={'Sanford':1.20,'Lake Mary':.37,'Longwood':.42,'Altamonte Springs':.77,'Maitland':.11,'Sand Lake Road':1.91,'Meadow Woods':.31,'Tupperware':.03,'Poinciana':.02}
def qbus(n):
    if n not in d: return Qv[n]
    car=d[n]; bus=min(1-car, bt.get(n,0)/2); walk=1-car-bus   # bus share bounded like the article's d rule (bus/train)/2
    return 1/(car/26.6+bus/13.5+walk/3)
res['Q_bus_aware']=evaluate(seg,[qbus(n) for n in names])[:3]
res['Q_bus_aware_speeds']={n:round(qbus(n),1) for n in d}
# 5) weights check / Table 7 rows
res['rows']=[o[:7] for o in base[3]]
json.dump(res,open('/tmp/aa/ind/indep_sunrail.json','w'),ensure_ascii=False,indent=1)
for k_,v_ in res.items():
    if k_!='rows': print(k_,v_)
for r in res['rows']: print(r)
print('--- band changes')
b0=evaluate(seg,v)[3]; q1=evaluate(seg,[Qv[n] for n in names])[3]; q2=evaluate(seg,[qbus(n) for n in names])[3]
for a,b,c in zip(b0,q1,q2):
    if a[6]!=b[6] or a[6]!=c[6]: print(a[0],a[6],'Q:',b[6],'Qbus:',c[6])
e2=evaluate(seg,v,k=2)[3]; e3=evaluate(seg,[eff(x) for x in v])[3]
print('--- egress changes')
for a,b,c in zip(b0,e2,e3):
    print(a[0],a[6],a[3],'| k2:',b[6],b[3],'| walk-egress:',c[6],c[3])
