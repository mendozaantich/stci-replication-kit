"""UMTP STCI - Sand Lake Road airport-connection sensitivity (note v0.1). Run: python3 -I umtp_stci_airport_sensitivity.py
Question: how much of the LYNX bus b+a count at Sand Lake Road (476/day FY25) is airport traffic, and how much does the answer move v_ef(Sand Lake), the two adjacent segments and the STCI?
Airport links (11, 42, 111/311) average daily boardings Jul-Sep 2025: 115-132 (CFCRC 2025-10-23, p.41-43). Whether these are inside the 476 and whether alightings double them is not stated, so three bounds."""
import sys,os,json
here=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,here)
import umtp_stci_access_variant as Q
V=Q.V; N=V.N
SL="Sand Lake Road"; BUS=476; RAIL_DAY=16417/64
cases={"A_all_bus_counted_as_access (airport not removed)":0,"B_airport_boardings_removed (124/day)":124,"C_airport_boardings_and_alightings_removed (248/day)":248}
vb={n:V.base[n]["v"] for n in N}; A=V.VARIANTS["A"]
def seg_info(res):
    return {r["seg"]:(r["band"],r["e"],r["level"]) for r in res["rows"] if SL in r["seg"]}
out={"bus_ba_day_FY25":BUS,"rail_boardings_day":round(RAIL_DAY),"airport_links_avg_daily_boardings_JulSep2025":[115,132],"cases":{}}
for name,rem in cases.items():
    bus=(BUS-rem)/(2*RAIL_DAY); d=max(0,min(V.RATIO[SL]*Q.U25[SL]/Q.U23[SL],1-bus,1))
    v=dict(Q.vq(4.0)); v[SL]=V.vef(d,4.0)
    r=Q.run(v); out["cases"][name]={"bus_ends_share_upper":round(bus,2),"drive_share":round(d,2),"v_ef_SL":round(v[SL],1),"stci_Q":r["stci"],"in_band_Q":r["in_band"],"adjacent":seg_info(r)}
out["sweep_vSL_baseline_rule"]={}
for v_ in (4,6,8,10,15,20):
    v=dict(vb); v[SL]=v_; r=Q.run(v); out["sweep_vSL_baseline_rule"][str(v_)]={"stci":r["stci"],"in_band":r["in_band"],"adjacent":seg_info(r)}
out["sweep_vSL_Q_rule"]={}
for v_ in (4,6,8,10,15,20):
    v=dict(Q.vq(4.0)); v[SL]=v_; r=Q.run(v); out["sweep_vSL_Q_rule"][str(v_)]={"stci":r["stci"],"in_band":r["in_band"]}
out["baseline_A"]={"stci":A["stci"],"adjacent":seg_info(A)}
print(json.dumps(out,indent=1,ensure_ascii=False))
