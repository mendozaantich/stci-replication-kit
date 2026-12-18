"""UMTP STCI - variant Q: node-level access speed v_ef from CFCRC 2023-2025 public evidence (sensitivity only; does not replace the baseline).
Run: python3 -I umtp_stci_access_variant.py   (needs umtp_stci_l0_variants.py, umtp_stci_sunrail_run.py, node sheet, same folder)
Rule: drive share d_i = min(RATIO23_i * util25_i/util23_i, 1 - bus_upper_i); v_ef = 1/(d/20 + (1-d)/v_other), v_other = 4 mph (Q) or 2.4 mph (Q2).
RATIO23 = cars parked (CFCRC 2023 utilization x unverified capacity) / estimated AM boarders; the capacity and boarder terms cancel in the 2025/2023 utilization ratio.
bus_upper_i = LYNX fixed-route boardings+alightings per day (FY25) / (2 x SunRail boardings per day, Jul-Sep 2025): an upper bound.
Nodes without lot or bus data keep the tier default v. Evidence file: UMTP_STCI_CFCRC_2025-10_access_evidence_v0.1.json."""
import sys,os,json,math,random
here=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,here)
import umtp_stci_l0_variants as V
R=V.R;N=V.N;S=V.S
U23={"DeBary":28,"Sanford":11.5,"Lake Mary":13.5,"Longwood":24,"Altamonte Springs":7.5,"Maitland":36.5,"Sand Lake Road":7,"Meadow Woods":45.5,"Tupperware":32,"Kissimmee":96,"Poinciana":65.5}
U25={"DeBary":27.0,"Sanford":15.7,"Lake Mary":19.0,"Longwood":34.3,"Altamonte Springs":9.0,"Maitland":41.3,"Sand Lake Road":12.0,"Meadow Woods":41.0,"Tupperware":38.3,"Kissimmee":92.0,"Poinciana":52.7}
BUS={"Sanford":.58,"Lake Mary":.18,"Longwood":.20,"Altamonte Springs":.37,"Maitland":.05,"Winter Park":.39,"AdventHealth":.45,"Orlando Health":.08,"Sand Lake Road":.93,"Meadow Woods":.15,"Tupperware":.02,"Poinciana":.01}
def share(n):
    if n not in V.RATIO: return None
    return max(0.0,min(V.RATIO[n]*U25[n]/U23[n],1-BUS.get(n,0.0),1.0))
def vq(vo):
    return {n:(V.vef(share(n),vo) if share(n) is not None else V.base[n]["v"]) for n in N}
def run(v,L=None,tau_f=1.0):
    L=L or V.L_SYS; cs=[];rows=[]
    for i,s in enumerate(S):
        n=min((N[i],N[i+1]),key=lambda x:v[x]); st=math.sqrt(4*v[n]*L*V.base[n]["tau"]*tau_f/60); e=(s/st+st/s)/2-1
        band="in" if V.lo*st<=s<=V.hi*st else ("below" if s<V.lo*st else "above")
        cs.append(max(0,1-e/.25)); rows.append(dict(seg=f"{N[i]} - {N[i+1]}",band=band,e=round(e,3),level=V.lvl(e)))
    return dict(stci=round(100*sum(cs)/16,1),in_band=sum(r["band"]=="in" for r in rows),rows=rows)
if __name__=="__main__":
    A=V.VARIANTS["A"]; vb={n:V.base[n]["v"] for n in N}
    Q=run(vq(4.0)); Q2=run(vq(2.4))
    # one-node-at-a-time attribution (Q rule, vo=4)
    vqq=vq(4.0); attr={}
    for n in N:
        v=dict(vb); v[n]=vqq[n]; attr[n]=round(run(v)["stci"]-A["stci"],1)
    # Monte Carlo on top of Q: v +-30% by tier already in baseline MC; here +-20% on share d independent per node, tau and L as in baseline
    random.seed(7); st=[]
    for _ in range(5000):
        f=random.uniform(2.3/3.0,3.8/3.0); L=random.uniform(15.4,17.0); v={}
        for n in N:
            d=share(n)
            if d is None: v[n]=vb[n]*random.uniform(.7,1.3)
            else: v[n]=V.vef(min(1,max(0,d*random.uniform(.8,1.2))),random.choice((2.4,4.0)))
        st.append(run(v,L,f)["stci"])
    st.sort()
    out={"id":"UMTP_STCI_access_variant_Q_v0.1","baseline_A":{"stci":A["stci"],"in_band":A["in_band"]},
         "Q_vother_4":{"stci":Q["stci"],"in_band":Q["in_band"]},"Q2_vother_2.4":{"stci":Q2["stci"],"in_band":Q2["in_band"]},
         "drive_share_by_node":{n:(round(share(n),2) if share(n) is not None else None) for n in N},
         "v_ef_mph_baseline":{n:round(vb[n],1) for n in N},"v_ef_mph_Q":{n:round(vqq[n],1) for n in N},
         "stci_delta_one_node_at_a_time_vs_A":attr,
         "monte_carlo_Q_p5_p50_p95":[st[250],st[2500],st[-250]],
         "band_changes_Q_vs_A":[ (a["seg"],a["band"],q["band"],a["e"],q["e"]) for a,q in zip(A["rows"],Q["rows"]) if a["band"]!=q["band"]],
         "segments_Q":[(r["seg"],r["band"],r["e"],r["level"]) for r in Q["rows"]]}
    print(json.dumps(out,indent=1,ensure_ascii=False))
