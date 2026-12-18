import os,runpy,io,contextlib,random,sys
os.environ['STCI_PAR']='tcqsp'
with contextlib.redirect_stdout(io.StringIO()): g=runpy.run_path('audit/stci_check_v14.py')
run,V,TIER,N=g['run'],g['V'],g['TIER'],g['N']
random.seed(7); Nd=5000; gap=[0]*16
for _ in range(Nd):
    f={t: random.uniform(.7,1.3) for t in 'SML'}
    tau=3.0*random.uniform(2.3/3.0,3.8/3.0); Bf=random.uniform(.7,1.3)
    r=run(v={n: V[TIER[n]]*f[TIER[n]] for n in N},tau=tau,Bf=Bf,emax=.25,L=random.uniform(15.4,17.0))
    for i,x in enumerate(r['rows']): gap[i]+=bool(x['gap'])
print({N[i]+'–'+N[i+1]: round(100*gap[i]/Nd,1) for i in range(16) if gap[i]})
