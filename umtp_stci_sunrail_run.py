#!/usr/bin/env python3
"""UMTP STCI (K55) - SunRail worked example. Reproducible run + sensitivity.  v0.2 (2026-10-12)
Run:  python3 stci_sunrail_run.py            (prints tables; writes stci_sunrail_results_v0.2.json)

DOCUMENTED RULES (v0.1 text only said 'tiers assigned from distance to downtown'):
  R1  Node tier from straight-line (haversine) distance to a downtown reference point D=(28.543,-81.381):
      <=10 mi -> S ; >10 and <=15 -> M ; >15 -> L          (TCRP 153 Exh.1-1 location types; crude proxy)
  R2  Segment tier = the HIGHER tier of its two end nodes (S<M<L)
  R3  s* = sqrt(4*v_a*L*tau),  v_a mph, L mi, tau min/60                     (design v0.2 section 2)
  R4  band(eps) = s* * [(1+eps)-k, (1+eps)+k],  k = sqrt((1+eps)^2-1)         (eps=5% -> 0.73..1.37 s*)
  R5  e = (s/s*+s*/s)/2-1 ; c = max(0,1-e/e_max), e_max=0.25 ; unweighted STCI = 100*mean(c)
  R6  Flags (soft = reported, hard = gate):
      OUT-ABOVE / OUT-BELOW : s outside band (soft)
      TOO-CLOSE (soft)      : below band and e >= e_max
      GAP (hard, proposed)  : s > s_cap = 2*v_cap*B, v_cap = fastest access mode of the tier, B = access budget
      CANNIB (hard, proposed; AS WRITTEN in v0.2): below band while BOTH nodes car-access tier (M or L)
      CANNIB-material (proposed fix): CANNIB AND e >= e_max
Coordinates: SunRail GTFS stops.txt (agency coordinates, level P1) for all 17 stations
"""
import math, json, random, statistics, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
# --- embedded station table ---
# Station coordinates for the STCI SunRail example. (name, lat, lon, source_grade, note)
# P1 = station coordinates published by the agency in the SunRail GTFS feed (stops.txt), public schedule data
ST=[
("DeLand",29.01783,-81.35266,"P1","SunRail GTFS stops.txt (agency coordinates)"),
("DeBary",28.855694,-81.323413,"P1","SunRail GTFS stops.txt (agency coordinates)"),
("Sanford",28.813476,-81.298115,"P1","SunRail GTFS stops.txt (agency coordinates)"),
("Lake Mary",28.758665,-81.318301,"P1","SunRail GTFS stops.txt (agency coordinates)"),
("Longwood",28.701299,-81.345378,"P1","SunRail GTFS stops.txt (agency coordinates)"),
("Altamonte Springs",28.663827,-81.356613,"P1","SunRail GTFS stops.txt (agency coordinates)"),
("Maitland",28.634943,-81.362163,"P1","SunRail GTFS stops.txt (agency coordinates)"),
("Winter Park",28.597456,-81.351667,"P1","SunRail GTFS stops.txt (agency coordinates)"),
("AdventHealth",28.573272,-81.371393,"P1","SunRail GTFS stops.txt (agency coordinates)"),
("LYNX Central",28.548551,-81.380865,"P1","SunRail GTFS stops.txt (agency coordinates)"),
("Church Street",28.538901,-81.38077,"P1","SunRail GTFS stops.txt (agency coordinates)"),
("Orlando Health",28.526087,-81.381982,"P1","SunRail GTFS stops.txt (agency coordinates)"),
("Sand Lake Road",28.453154,-81.366985,"P1","SunRail GTFS stops.txt (agency coordinates)"),
("Meadow Woods",28.386511,-81.374059,"P1","SunRail GTFS stops.txt (agency coordinates)"),
("Tupperware",28.343098,-81.390023,"P1","SunRail GTFS stops.txt (agency coordinates)"),
("Kissimmee",28.293801,-81.404142,"P1","SunRail GTFS stops.txt (agency coordinates)"),
("Poinciana",28.258907,-81.484367,"P1","SunRail GTFS stops.txt (agency coordinates)"),
]

# --- end station table ---
NAMES=[s[0] for s in ST]; COORD=[(s[1],s[2]) for s in ST]
def hav(a,b):
    R=3958.8
    p1,p2=math.radians(a[0]),math.radians(b[0]); dl=math.radians(b[1]-a[1])
    x=math.sin((p2-p1)/2)**2+math.cos(p1)*math.cos(p2)*math.sin(dl/2)**2
    return 2*R*math.asin(math.sqrt(x))
SEG=[hav(COORD[i],COORD[i+1]) for i in range(16)]
RANK={"S":0,"M":1,"L":2}; INV="SML"
BASE=dict(v={"S":4,"M":15,"L":20},tau={"S":3.0,"M":3.0,"L":3.0},L=16.8,eps=.05,emax=.25,
          cut=(10,15),down=(28.543,-81.381),rule="max",override={},B_car=10.0,node_params={})   # emax 0.25 is the score parameter; the severity ladder (5/10/15%) is separate and does not change e_max
L_RANGE=(15.4,17.0)   # NTD APTL range 2014/2022/2023 (SunRail, ID 40232): 15.37, 17.04, 16.79 mi; central 16.8 (level L1, agency-wide)
def sstar(p,t): return math.sqrt(4*p["v"][t]*p["L"]*p["tau"][t]/60)
def run(**kw):
    p=json.loads(json.dumps(BASE)); p.update(kw); p["cut"]=tuple(p["cut"]); p["down"]=tuple(p["down"])
    tn=[]
    for n,c in zip(NAMES,COORD):
        d=hav(p["down"],c); t="S" if d<=p["cut"][0] else ("M" if d<=p["cut"][1] else "L")
        tn.append(p["override"].get(n,t))
    k=math.sqrt((1+p["eps"])**2-1); lo_f,hi_f=(1+p["eps"])-k,(1+p["eps"])+k
    rows=[];cs=[]
    for i,s in enumerate(SEG):
        a,b=RANK[tn[i]],RANK[tn[i+1]]
        r={"max":max(a,b),"min":min(a,b),"mean":round((a+b)/2+1e-9)}[p["rule"]]; t=INV[r]
        st=sstar(p,t)
        # Decision 2026-10-13: with node-calibrated parameters (node_params={name:{v,tau,B}}) a segment takes the
        # parameters of the end node with the LOWER v_ef (most conservative); tau and B come from that same node.
        npm=p["node_params"]
        if npm and NAMES[i] in npm and NAMES[i+1] in npm:
            q=min((npm[NAMES[i]],npm[NAMES[i+1]]),key=lambda d:d["v"])
            st=math.sqrt(4*q["v"]*p["L"]*q["tau"]/60)
        e=(s/st+st/s)/2-1
        # minutes per rider lost to the spacing: dt = e*f(s*), f(s*)=s*/(4v)+L*tau/s* = s*/(2v) (v in mi/min)
        vv=(q['v'] if (npm and NAMES[i] in npm and NAMES[i+1] in npm) else p['v'][t])/60.0
        fst=st/(2*vv)
        band="in" if lo_f*st<=s<=hi_f*st else ("below" if s<lo_f*st else "above")
        car=(tn[i] in "ML") and (tn[i+1] in "ML")
        # access cap: S node = best of walk/bike (bike 10 mph, B=15 min => 5.0 mi); M/L = car (v_a*B_car)
        cap = 2*10*(15/60) if t=="S" else 2*p["v"][t]*(p["B_car"]/60)
        if npm and NAMES[i] in npm and NAMES[i+1] in npm: cap = 2*q.get("vcap",q["v"])*(q["B"]/60)
        rows.append(dict(seg=NAMES[i]+" - "+NAMES[i+1],mi=round(s,2),tier=t,s_star=round(st,2),band=band,
                         e=round(e,3),f_star_min=round(fst,1),dt_min=round(e*fst,1),c=round(max(0,1-e/p["emax"]),3),too_close=(band=="below" and e>=0.15),
                         cannib_as_written=(band=="below" and car),cannib_material=(band=="below" and car and e>=0.15),
                         gap=(s>cap),cap=round(cap,2)))
        cs.append(max(0,1-e/p["emax"]))
    return dict(inb=sum(r["band"]=="in" for r in rows),bel=sum(r["band"]=="below" for r in rows),ab=sum(r["band"]=="above" for r in rows),
                stci=round(100*sum(cs)/16,1),minc=round(min(cs),2),n_le5=sum(r["e"]<.05 for r in rows),n_gt25=sum(r["e"]>.25 for r in rows),
                gap=[r["seg"] for r in rows if r["gap"]],too_close=[r["seg"] for r in rows if r["too_close"]],
                cannib=[r["seg"] for r in rows if r["cannib_as_written"]],cannib_m=[r["seg"] for r in rows if r["cannib_material"]],
                rows=rows,tiers=dict(zip(NAMES,tn)))
def load_sheet(path,case="central"):
    """Read UMTP_STCI_node_parameter_sheet_v0.1.json -> node_params for run(node_params=...).
    case='central' uses v_ef P50; case='slow' uses slow_user_v_mph where given (else central)."""
    sh=json.load(open(path)); out={}
    for n in sh["nodes"]:
        v=n["v_ef_mph"]["value"]
        if case=="slow" and n["slow_user_v_mph"]["value"] is not None: v=n["slow_user_v_mph"]["value"]
        out[n["node"]]={"v":v,"tau":n["tau_min"]["value"],"B":n["B_min_P50"]["value"],"vcap":n["v_cap_mph"]["value"]}
    return out
def line(name,key,r): print("%-22s %-14s in/below/above=%2d/%2d/%2d STCI=%5.1f n_e>25%%=%d GAP=%d TOO-CLOSE=%d CANNIB(as written)=%d CANNIB(material)=%d"%(name,str(key),r["inb"],r["bel"],r["ab"],r["stci"],r["n_gt25"],len(r["gap"]),len(r["too_close"]),len(r["cannib"]),len(r["cannib_m"])))

# ---- Monte Carlo on the node parameter sheet (the run cited in design v1.0, section 9) ----
# Spec: independent uniform +-30% on v by hub size (S, M, L), one common factor on tau drawn uniformly over the GTFS range 2.3-3.8 min (relative 0.767-1.267 of the 3.0 min central value), one on B (+-30%), L drawn uniformly over the NTD range 15.4-17.0 mi (central 16.8);
# random.seed(SEED) with SEED=7, N=5000, Python 3.11 random (Mersenne Twister); percentiles are the sorted values at N//20, N//2, -N//20.
def lvl(e): return 0 if e<=.05 else 1 if e<=.10 else 2 if e<=.15 else 3
def mc_node_sheet(sheet_path, emax=0.25, seed=7, N=5000, spread=0.3, tau_rel=(2.3/3.0,3.8/3.0), L_range=L_RANGE):
    sh=json.load(open(sheet_path)); base=load_sheet(sheet_path)
    tier={n["node"]:(n["hub_size"]["value"] if isinstance(n["hub_size"],dict) else n["hub_size"]) for n in sh["nodes"]}
    lo,hi=1-spread,1+spread
    random.seed(seed); st=[];ins=[];l3=[]
    for _ in range(N):
        f={t:random.uniform(lo,hi) for t in "SML"}
        tau=random.uniform(*tau_rel); B=random.uniform(lo,hi)
        npar={n:dict(q,v=q["v"]*f[tier[n]],tau=q["tau"]*tau,B=q["B"]*B) for n,q in base.items()}
        r=run(node_params=npar,emax=emax,L=random.uniform(*L_range))
        st.append(r["stci"]);ins.append(r["inb"]);l3.append(sum(lvl(x["e"])==3 for x in r["rows"]))
    st.sort();ins.sort();l3.sort()
    pick=lambda a:[a[N//20],a[N//2],a[-N//20]]
    return dict(seed=seed,N=N,spread=spread,emax=emax,stci_p5_p50_p95=pick(st),in_band_p5_p50_p95=pick(ins),level3_p5_p50_p95=pick(l3))

if __name__=="__main__":
    b=run(); res={"base":{k:b[k] for k in b if k!="rows"},"rows":b["rows"],"sens":[]}
    print("segments %d  min %.2f  median %.2f  mean %.2f  max %.2f  sum %.1f ; route 61.3 => route/straight=%.3f, straight short by %.1f%% ; >1.0 mi: %d"%(16,min(SEG),statistics.median(SEG),sum(SEG)/16,max(SEG),sum(SEG),61.3/sum(SEG),100*(61.3-sum(SEG))/61.3,sum(d>1 for d in SEG)))
    print("node tiers:",b["tiers"])
    print("\nBASE rows"); 
    for r in b["rows"]: print("  %-38s %5.2f tier %s s*=%.2f %-5s e=%3.0f%% TOO-CLOSE=%d CANNIB=%d GAP=%d"%(r["seg"],r["mi"],r["tier"],r["s_star"],r["band"],100*r["e"],r["too_close"],r["cannib_as_written"],r["gap"]))
    print(); line("BASE","",b)
    def S(name,key,**kw):
        r=run(**kw); line(name,key,r); res["sens"].append(dict(param=name,value=str(key),inb=r["inb"],bel=r["bel"],ab=r["ab"],stci=r["stci"],gap=len(r["gap"]),too_close=len(r["too_close"]),cannib=len(r["cannib"]),cannib_m=len(r["cannib_m"])))
    for f in(0.5,0.75,1,1.25,1.5,2): S("tau x",f,tau={t:BASE["tau"][t]*f for t in"SML"})
    for f in(0.7,0.85,1,1.15,1.3): S("L x",f,L=BASE["L"]*f)
    for f in(0.7,1,1.4): S("v_a x",f,v={t:BASE["v"][t]*f for t in"SML"})
    for c in((8,12),(10,15),(12,18),(10,20),(7,12)): S("tier cuts",c,cut=c)
    for r_ in("max","min","mean"): S("segment-tier rule",r_,rule=r_)
    for nm,pt in(("base D",(28.543,-81.381)),("LYNX Central",COORD[9]),("Church St",COORD[10]),("Orlando Health",COORD[11])): S("downtown point",nm,down=pt)
    S("Sand Lake -> M","override",override={"Sand Lake Road":"M"})
    for e_ in(.05,.10): S("eps",e_,eps=e_)
    for em in(.15,.25,.35): S("e_max",em,emax=em)
    print("\nGAP vs car access budget B (v=20 mph, L tier): s_cap = 2*v*B")
    for B in(8,10,12,15,17,20,25,30):
        r=run(B_car=B); print("  B=%2d min cap(L)=%.1f mi  GAP segments: %s"%(B,2*20*B/60,r["gap"])); res["sens"].append(dict(param="B_car",value=B,gap=len(r["gap"])))
    print("  threshold B at which DeLand-DeBary (%.2f mi) stops being GAP (v=20): %.1f min"%(SEG[0],SEG[0]/(2*20)*60))
    # LEGACY MC (kept as originally run, with L = 15 mi; NOT updated to the NTD L of 16.8; tier defaults, rule 'max', no node sheet, no B): independent +-30% on v(S,M,L), tau(S,M,L), L. NOT the run cited in design v1.0;
    # the cited run is mc_node_sheet() above (node sheet, lower-v_ef rule). Kept for comparison: STCI p5/p50/p95 ~50.0/60.9/68.5.
    random.seed(7); N=5000; ins=[];st=[];above0=0;tc=0;cm=0
    for _ in range(N):
        r=run(tau={t:BASE["tau"][t]*random.uniform(.7,1.3) for t in"SML"},v={t:BASE["v"][t]*random.uniform(.7,1.3) for t in"SML"},L=15*random.uniform(.7,1.3))
        ins.append(r["inb"]);st.append(r["stci"]);above0+=(r["rows"][0]["band"]=="above");tc+=bool(r["too_close"]);cm+=bool(r["cannib_m"])
    ins.sort();st.sort()
    mc=dict(N=N,range="uniform +-30% on v_a(h), tau(h), L",in_band_p5_p50_p95=[ins[N//20],ins[N//2],ins[-N//20]],stci_p5_p50_p95=[st[N//20],st[N//2],st[-N//20]],
            deland_above_band_pct=100*above0/N,too_close_candidate_pct=100*tc/N,cannib_material_pct=100*cm/N)
    print("\nMC",mc); res["mc"]=mc

    # ---- weighting proxy: boardings Jul-Sep 2026 (FY2027 Q1, preliminary) of the two end stations (stand-in for catchment population)
    W={"DeLand":14660,"DeBary":17901,"Sanford":16504,"Lake Mary":16202,"Longwood":14401,"Altamonte Springs":17060,"Maitland":9018,"Winter Park":29783,
       "AdventHealth":25495,"LYNX Central":38672,"Church Street":25896,"Orlando Health":17594,"Sand Lake Road":16799,"Meadow Woods":20428,"Tupperware":9526,"Kissimmee":31477,"Poinciana":27515}
    w=[(W[NAMES[i]]+W[NAMES[i+1]])/2 for i in range(16)]
    wst=100*sum(wi*r["c"] for wi,r in zip(w,b["rows"]))/sum(w)
    print("\nridership-weighted STCI (proxy weights, FY2027 Q1 boardings of end stations): %.1f  vs unweighted %.1f"%(wst,b["stci"])); res["weighted_proxy_stci"]=round(wst,1)
    both=0
    random.seed(7)
    for _ in range(N):
        r=run(tau={t:BASE["tau"][t]*random.uniform(.7,1.3) for t in"SML"},v={t:BASE["v"][t]*random.uniform(.7,1.3) for t in"SML"},L=15*random.uniform(.7,1.3))
        both+=(r["rows"][9]["band"]=="below" and r["rows"][10]["band"]=="below")
    print("both downtown segments below band in %.1f%% of MC draws"%(100*both/N)); res["mc"]["both_downtown_below_pct"]=100*both/N
    json.dump(res,open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"stci_sunrail_results_v0.2.json"),"w"),indent=1)
