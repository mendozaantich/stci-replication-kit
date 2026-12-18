"""UMTP STCI - exploratory structural variants for the L0 inputs (design v1.0, evidence plan).
Run:  python3 -I umtp_stci_l0_variants.py   (needs umtp_stci_sunrail_run.py and the node parameter sheet in the same folder)
Not a result: every variant is a scenario built from public data under a stated assumption. Straight-line distances.
Variants: A base (tier-default v; L = 16.8 mi system-wide, NTD level L1) | B,C v_ef from drive-share estimate with other-mode speed 2.4 or 4 mph (drive 20 mph)
          D L per node = line distance to the central cluster (center-bound trips; an extreme, not a finding) | E=C+D | F=B+D
          G,H,I,J L per node from a gravity trip model over all station pairs (flow ~ boardings of the destination x exp(-beta*d)), beta = 0, 0.03, 0.06, 0.10 per mile
          L,M,N,O same as G-J but with EQUAL destination attraction at every station (no centre premium; bounds the case of employment clusters away from the centre).
          K = C + H.  P = L per node from the LODES 8 commute-market pattern (station-to-station flows, Primary Jobs 2023; file UMTP_STCI_LODES_station_evidence_v0.1.json) scaled so that its flow-weighted system mean equals the NTD L of 16.8 mi.
          Since 2026-10-20 the NTD average passenger trip length (SunRail 40232: 17.0 mi 2022, 16.8 mi 2023) fixes the system level of L; variants D-O are kept as structural scenarios of its per-node pattern (their own system means are listed in L_SYSTEM).
          Trips are NOT assumed to go to the centre: the gravity variants let riders travel along the whole line."""
import sys,os,json,math
here=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,here)
import umtp_stci_sunrail_run as R
N=R.NAMES;S=R.SEG
# FY2027 Q1 boardings by station (SunRail monthly ridership PDFs, preliminary) - used as weights for the system-mean L
W={"DeLand":14660,"DeBary":17901,"Sanford":16504,"Lake Mary":16202,"Longwood":14401,"Altamonte Springs":17060,"Maitland":9018,"Winter Park":29783,"AdventHealth":25495,"LYNX Central":38672,"Church Street":25896,"Orlando Health":17594,"Sand Lake Road":16799,"Meadow Woods":20428,"Tupperware":9526,"Kissimmee":31477,"Poinciana":27515}
# cars parked (CFCRC 2023 lot utilization x capacity) / estimated AM boarders -> implied drive-access share (capped at 1); nodes not listed keep the tier default
RATIO={"Maitland":.89,"Longwood":.82,"DeBary":.74,"Poinciana":.73,"Meadow Woods":.71,"Sand Lake Road":.61,"Lake Mary":.50,"Tupperware":.49,"Altamonte Springs":.38,"Sanford":.34,"Kissimmee":1.0}
V_DRIVE=20.0
cum=[0.0]
for s in S: cum.append(cum[-1]+s)
CENTER=10   # Church Street; the centre cluster is indices 8..12
Lout={n:abs(cum[i]-cum[CENTER]) for i,n in enumerate(N)}
outer=[n for i,n in enumerate(N) if abs(i-CENTER)>=3]
LBAR=sum(W[n]*Lout[n] for n in outer)/sum(W[n] for n in outer)
sheet=os.path.join(here,"UMTP_STCI_node_parameter_sheet_v0.1.json")
base=R.load_sheet(sheet)
k=math.sqrt(1.05**2-1);lo,hi=1.05-k,1.05+k
lvl=lambda e:0 if e<=.05 else 1 if e<=.10 else 2 if e<=.15 else 3
def Lgrav(beta,uniform=False):
    out={}
    for i,a in enumerate(N):
        num=den=0.0
        for j,b in enumerate(N):
            if j==i: continue
            d=abs(cum[i]-cum[j]); w=(1.0 if uniform else W[b])*math.exp(-beta*d); num+=w*d; den+=w
        out[a]=num/den
    return out
def vef(d,vo): return 1/(d/V_DRIVE+(1-d)/vo)
L_SYS=R.BASE["L"]
_ev=os.path.join(here,"UMTP_STCI_LODES_station_evidence_v0.1.json")
LODES_L=None
if os.path.exists(_ev):
    _r=json.load(open(_ev))["runs"]["base_h3_w1"]; LODES_L={x["node"]:x["L_mi"] for x in _r["nodes"]}; LODES_SYS=_r["L_system_flow_weighted"]
def run(vmode=None,Lmode="sys"):
    v=lambda n: vef(min(RATIO[n],1),vmode) if (vmode and n in RATIO) else base[n]["v"]
    if Lmode=="sys": L=lambda n: L_SYS
    elif Lmode=="lodes": L=lambda n: LODES_L[n]*L_SYS/LODES_SYS
    elif Lmode=="cb": L=lambda n: (Lout[n] if n in outer else LBAR)
    elif isinstance(Lmode,tuple):
        LG=Lgrav(Lmode[1],uniform=True); L=lambda n: LG[n]
    else:
        LG=Lgrav(Lmode); L=lambda n: LG[n]
    cs=[];rows=[]
    for i,s in enumerate(S):
        n=min((N[i],N[i+1]),key=v); st=math.sqrt(4*v(n)*L(n)*base[n]["tau"]/60); e=(s/st+st/s)/2-1
        band="in" if lo*st<=s<=hi*st else ("below" if s<lo*st else "above")
        cs.append(max(0,1-e/.25)); rows.append(dict(seg=f"{N[i]} - {N[i+1]}",band=band,e=round(e,3),level=lvl(e)))
    return dict(stci=round(100*sum(cs)/16,1),in_band=sum(r["band"]=="in" for r in rows),rows=rows)
VARIANTS={"A":run(),"B":run(2.4),"C":run(4.0),"D":run(None,"cb"),"E":run(4.0,"cb"),"F":run(2.4,"cb"),
          "G":run(None,0.0),"H":run(None,0.03),"I":run(None,0.06),"J":run(None,0.10),"K":run(4.0,0.03),
          "L":run(None,("u",0.0)),"M":run(None,("u",0.03)),"N":run(None,("u",0.06)),"O":run(None,("u",0.10))}
if LODES_L: VARIANTS["P"]=run(None,"lodes")
def sysmean(Ln): return sum(W[x]*Ln[x] for x in N)/sum(W.values())
L_SYSTEM={"center_bound":round(LBAR,1),**{f"gravity_beta_{b}":round(sysmean(Lgrav(b)),1) for b in (0.0,0.03,0.06,0.10)},**{f"uniform_attraction_beta_{b}":round(sysmean(Lgrav(b,True)),1) for b in (0.0,0.03,0.06,0.10)}}
if __name__=="__main__":
    out={"L_system_mean_mi":L_SYSTEM,"L_gravity_by_node_beta_0.03":{n:round(v,1) for n,v in Lgrav(0.03).items()},"L_by_node_mi":{n:round(Lout[n],1) for n in N},"variants":{k:{"stci":v["stci"],"in_band":v["in_band"]} for k,v in VARIANTS.items()},
         "segments":{}}
    for i in range(16):
        seg=VARIANTS["A"]["rows"][i]["seg"]
        out["segments"][seg]={k:(v["rows"][i]["band"],v["rows"][i]["e"]) for k,v in VARIANTS.items()}
    print(json.dumps(out,indent=1))
