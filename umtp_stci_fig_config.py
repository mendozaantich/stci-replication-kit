# Patch ao (2026-12-10), STCI article Figures 4 and 9. Licence: PolyForm Noncommercial 1.0.0 with Additional Permission (see LICENSE). Patch ax (2026-12-11): four stages (configure, diagnose, calibrate, audit) with session review and history. Earlier: draft v0.2: flow in three stages + range scale. Mieruka (Lean visual management) palette:
# neutral navy/grey for structure, andon green/amber/red for status only.
import json, math
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, Rectangle
from matplotlib.colors import LinearSegmentedColormap
NAVY, SLATE, GREY, LIGHT = '#1F2A44', '#4A5568', '#A0AEC0', '#F4F6F8'
GREEN, LIME, AMBER, RED = '#2E7D32', '#9CCC65', '#F2A900', '#C62828'
STAGE_FC = ['#EEF2F7', '#F7F8FA', '#EEF2F7', '#F7F8FA']
plt.rcParams.update({'font.family': ['Carlito', 'DejaVu Sans']})
import os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fig')
T = {'es': dict(
  st=['ETAPA 1 · CONFIGURAR: del dato a la variable', 'ETAPA 2 · DIAGNOSTICAR: de la variable al semáforo', 'ETAPA 3 · CALIBRAR: del resultado a su credibilidad', 'ETAPA 4 · AUDITAR: de la revisión a la mejora'],
  src='Fuentes de datos públicos, citadas 1:1   ·   L0 nacional → L1 regional o de la agencia → L2 local por estación',
  geo='s\nespaciamiento\nobservado (GTFS)', tau='τ\ntiempo por\nparada', L='L\nlongitud media\ndel viaje', v='v\nvelocidad de\nacceso por modo', cap='v_cap · B\nalcance y\npresupuesto', par='Parámetros\nbanda ±5 %,\ncortes, e_max',
  gate='Puerta de calidad del dato:  DQ = mínimo de q de las entradas (nivel · antigüedad · granularidad · verificabilidad)\nDQ < 0.40 → «no concluyente», gris, sin semáforo',
  eq='Modelo clásico (un número):  s* = √(4·v·L·τ)     ·     e = (s/s* + s*/s)/2 − 1',
  band='Semáforo por segmento\n■ e ≤ 5 %   ■ 5–10 %   ■ 10–15 %   ■ > 15 %', gap='Alerta de hueco\ns > 2·v_cap·B',
  stci='STCI = 100 · promedio de c,   c = max(0, 1 − e/0.25)',
  scen='Escenarios: Monte Carlo · 18 escenarios (Anexo D) · variante Q',
  cred='Credibilidad por segmento: P1 % simulaciones · P2 k/18 · P3 ¿se mantiene con datos por estación?',
  fc='Factor de calibración FC\n= diagnósticos que se mantienen\ncon datos por estación ÷ 16', fa='Factor de auditoría FA\n= diagnósticos robustos o\nprobables ÷ 16',
  out='Interpretación prudente: diagnóstico de calibración frente a un óptimo del modelo, no veredicto sobre el servicio',
  rev='Revisión de la sesión por un usuario autorizado:\naprobar, categorizar o descartar', hp='Línea histórica personalizada\nsolo sesiones aprobadas o categorizadas',
  hg='Histórico general: todas las sesiones con su estado;\nfiltros previos por variables del cuadrante',
  loop='mejora continua: lo aprobado realimenta la base; lo no aprobado no la contamina', key='Borde continuo = estructura fija · borde discontinuo = dato sustituible · verde, ámbar y rojo solo indican estado'),
 'en': dict(
  st=['STAGE 1 · CONFIGURE: from data to variable', 'STAGE 2 · DIAGNOSE: from variable to traffic light', 'STAGE 3 · CALIBRATE: from result to credibility', 'STAGE 4 · AUDIT: from review to improvement'],
  src='Public data sources, cited 1:1   ·   L0 national → L1 regional or agency → L2 local by station',
  geo='s\nobserved\nspacing (GTFS)', tau='τ\ntime per\nstop', L='L\nmean trip\nlength', v='v\naccess speed\nby mode', cap='v_cap · B\naccess reach\nand budget', par='Parameters\n±5% band,\ncuts, e_max',
  gate='Data-quality gate:  DQ = minimum q of the inputs (level · age · granularity · verifiability)\nDQ < 0.40 → "inconclusive", grey, no traffic light',
  eq='Classical model (one number):  s* = √(4·v·L·τ)     ·     e = (s/s* + s*/s)/2 − 1',
  band='Traffic light by segment\n■ e ≤ 5%   ■ 5–10%   ■ 10–15%   ■ > 15%', gap='Coverage-gap alert\ns > 2·v_cap·B',
  stci='STCI = 100 · mean of c,   c = max(0, 1 − e/0.25)',
  scen='Scenarios: Monte Carlo · 18 scenarios (Annex D) · variant Q',
  cred='Credibility by segment: P1 % of simulations · P2 k/18 · P3 does it hold with station-level data?',
  fc='Calibration factor FC\n= diagnoses that hold with\nstation-level data ÷ 16', fa='Audit factor FA\n= robust or probable\ndiagnoses ÷ 16',
  out='Prudent interpretation: a calibration diagnosis against a model optimum, not a verdict on the service',
  rev='Session review by an authorized user:\napprove, categorize or discard', hp='Custom historical line\napproved or categorized sessions only',
  hg='General history: all sessions with their status;\nprior filters by quadrant variables',
  loop='continuous improvement: approved data feed the base; unapproved data do not contaminate it', key='Solid border = fixed structure · dashed border = substitutable data · green, amber and red show status only')}
SEM = {'es': dict(head='SEMÁFORO POR SEGMENTO · aporte diferencial del instrumento', s1='① Razón\ns / s*\npor segmento', s2='② Desviación e\ny banda\ncortes 5 · 10 · 15 %',
                   s3='③ Color', s4='④ Nivel y acción   ▼ debajo · ▲ encima', a=['nivel 0 · en banda', 'nivel 1 · vigilar', 'nivel 2 · revisar antes de\ncomprometer capital', 'nivel 3 · análisis obligatorio'],
                   rd='⑤ Lectura = color × grado de credibilidad (etapa 3)', sw=['sólido: robusto\no probable\n→ hallazgo', 'trama:\ncondicional\n→ primero dato L2', 'contorno:\nfrágil\n→ no se reporta', 'gris:\nDQ < 0.40\n→ no concluyente'],
                   stci='Resumen del corredor\nSTCI = 100 · promedio de c\nc = max(0, 1 − e/0.25)', gap='Alerta de hueco\ns > 2·v_cap·B'),
       'en': dict(head='TRAFFIC LIGHT BY SEGMENT · the instrument\'s distinctive contribution', s1='① Ratio\ns / s*\nby segment', s2='② Deviation e\nand band\ncuts 5 · 10 · 15%',
                   s3='③ Color', s4='④ Level and action   ▼ below · ▲ above', a=['level 0 · in band', 'level 1 · monitor', 'level 2 · review before\ncommitting capital', 'level 3 · mandatory analysis'],
                   rd='⑤ Reading = color × credibility grade (stage 3)', sw=['solid: robust\nor probable\n→ finding', 'hatched:\nconditional\n→ L2 input first', 'outline:\nfragile\n→ not reported', 'grey:\nDQ < 0.40\n→ inconclusive'],
                   stci='Corridor summary\nSTCI = 100 · mean of c\nc = max(0, 1 − e/0.25)', gap='Coverage-gap alert\ns > 2·v_cap·B')}
K = 1.6   # patch bu (2026-12-17): larger text in Figure 4; some labels use their own factor
def flow(lang):
    t = T[lang]; m = SEM[lang]; Y0, H = -1.75, 13.2
    fig = plt.figure(figsize=(10, H - Y0)); ax = fig.add_axes([0, 0, 1, 1]); ax.axis('off'); ax.set_xlim(0, 10); ax.set_ylim(Y0, H)
    ys = [(9.75, 13.1), (4.75, 9.7), (2.0, 4.7), (-1.2, 1.95)]
    for (y0, y1), fc, lab in zip(ys, STAGE_FC, t['st']):
        ax.add_patch(Rectangle((0.05, y0), 9.9, y1 - y0, fc=fc, ec='none', zorder=0))
        ax.text(0.18, y1 - 0.12, lab, ha='left', va='top', fontsize=K*8.6, color=NAVY, fontweight='bold', zorder=3)
    for y in (9.725, 4.725, 1.975): ax.plot([0.05, 9.95], [y, y], color=SLATE, lw=1.2, ls=(0, (6, 3)), zorder=1)
    def box(x, y, w, h, s, sub=False, fc='white', fs=8.2, bold=False, ec=None, lw=None):
        ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle='round,pad=0.02,rounding_size=0.07', fc=fc, ec=ec or (SLATE if sub else NAVY),
                     lw=lw or (1.5 if sub else 1.3), ls=(0, (4, 2)) if sub else '-', zorder=2))
        if s: ax.text(x + w / 2, y + h / 2, s, ha='center', va='center', fontsize=fs, color=NAVY, fontweight='bold' if bold else 'normal', zorder=3)
        return (x, y, w, h)
    def arr(a, b, fa=.5, fb=.5, col=NAVY, ls='-'):
        ax.annotate('', xy=(b[0] + b[2] * fb, b[1] + b[3]), xytext=(a[0] + a[2] * fa, a[1]), arrowprops=dict(arrowstyle='->', color=col, lw=1.0, ls=ls), zorder=1)
    def harr(a, b):
        ax.annotate('', xy=(b[0], b[1] + b[3] / 2), xytext=(a[0] + a[2], a[1] + a[3] / 2), arrowprops=dict(arrowstyle='->', color=NAVY, lw=1.1), zorder=4)
    S = box(0.5, 11.95, 9.0, 0.5, t['src'], sub=True, fc=LIGHT, fs=K*8.3, bold=True)
    xs = [0.3 + i * 1.53 for i in range(6)]; keys = ['geo', 'tau', 'L', 'v', 'cap', 'par']
    V = [box(xs[i], 10.65, 1.42, 1.0, t[k], sub=(k != 'geo'), fs=K*7.5) for i, k in enumerate(keys)]
    for b in V: arr(S, b)
    Gt = box(0.3, 9.8, 9.07, 0.72, t['gate'], fs=K*7.4, fc='#E2E8F0', bold=True, lw=1.6)
    for b in V: arr(b, Gt, .5, (b[0] + b[2] / 2 - 0.3) / 9.07)
    E = box(0.5, 8.68, 6.6, 0.5, t['eq'], fs=K*8.3, fc=LIGHT, bold=True)
    arr(Gt, E, .4, .5)
    # highlighted traffic-light panel
    P = box(0.35, 5.0, 6.9, 3.35, '', ec=NAVY, lw=2.4)
    ax.add_patch(Rectangle((0.37, 7.9), 6.86, 0.43, fc=NAVY, ec='none', zorder=3))
    ax.text(3.8, 8.115, m['head'], ha='center', va='center', fontsize=K*8.8, color='white', fontweight='bold', zorder=4)
    s1 = box(0.55, 6.3, 1.2, 1.35, m['s1'], fs=1.4*8); s2 = box(1.9, 6.3, 1.45, 1.35, m['s2'], fs=1.4*8)
    s3 = box(3.5, 6.3, 0.85, 1.35, '', fs=K*8); s4 = box(4.5, 6.3, 2.6, 1.35, '', fs=K*8)
    ax.text(3.925, 7.42, m['s3'], ha='center', fontsize=1.4*8, color=NAVY, zorder=3); ax.text(5.8, 7.6, m['s4'], ha='center', va='top', fontsize=1.35*7.6, linespacing=1.15, color=NAVY, zorder=3)
    for k, c in enumerate((GREEN, LIME, AMBER, RED)):
        y = [7.16, 6.93, 6.66, 6.38][k]
        ax.add_patch(Rectangle((3.75, y), 0.35, 0.17, fc=c, ec='none', zorder=4))
        ax.text(4.58, y + 0.085, m['a'][k], va='center', fontsize=1.5*6.9, linespacing=1.0, color=NAVY, zorder=4)
        ax.plot([4.15, 4.55], [y + 0.085, y + 0.085], color=GREY, lw=0.6, zorder=3)
    harr(s1, s2); harr(s2, s3); harr(s3, s4)
    R = box(0.55, 5.1, 6.55, 1.05, '', fc=LIGHT)
    ax.text(0.7, 5.98, m['rd'], fontsize=K*7.8, color=NAVY, va='center', zorder=4)
    for k in range(4):
        x = 0.7 + k * 1.62
        kw = [dict(fc=RED, ec=RED), dict(fc='white', ec=RED, hatch='////'), dict(fc='white', ec=RED, ls='--', lw=1.3), dict(fc='#B8BEC6', ec='#B8BEC6')][k]
        ax.add_patch(Rectangle((x, 5.3), 0.26, 0.3, zorder=4, **kw))
        ax.text(x + 0.32, 5.45, m['sw'][k], fontsize=1.4*6.6, color=NAVY, va='center', zorder=4, linespacing=1.05)
    ax.annotate('', xy=(P[0] + P[2] * .35, P[1] + P[3]), xytext=(E[0] + E[2] * .35, E[1]), arrowprops=dict(arrowstyle='->', color=NAVY, lw=1.1), zorder=1)
    ax.annotate('', xy=(s2[0] + s2[2] * .5, 8.33), xytext=(Gt[0] + Gt[2] * .93, Gt[1]), arrowprops=dict(arrowstyle='->', color=SLATE, lw=1.0, ls='--'), zorder=1)
    G = box(7.45, 7.15, 2.1, 0.8, m['gap'], fs=K*8.0); arr(Gt, G, .8, .6)
    St = box(7.45, 5.25, 2.1, 1.3, m['stci'], fs=K*8.0, fc=LIGHT, bold=True)
    harr(P, (St[0], St[1] + 0.3, St[2], 0.5)) if False else ax.annotate('', xy=(St[0], St[1] + St[3] / 2), xytext=(P[0] + P[2], St[1] + St[3] / 2), arrowprops=dict(arrowstyle='->', color=NAVY, lw=1.0), zorder=1)
    Sc = box(0.5, 3.6, 9.0, 0.5, t['scen'], sub=True, fs=K*8.4); arr(P, Sc, .5, .4); arr(St, Sc, .5, .85)
    Cr = box(0.5, 2.85, 9.0, 0.5, t['cred'], fs=K*8.2); arr(Sc, Cr)
    ax.annotate('', xy=(R[0] + R[2] * .96, R[1]), xytext=(R[0] + R[2] * .96, Cr[1] + Cr[3]), arrowprops=dict(arrowstyle='->', color=GREEN, lw=1.2, ls='--', connectionstyle='arc3,rad=0'), zorder=5)
    FC = box(0.5, 2.04, 4.3, 0.74, t['fc'], fs=1.45*7.8, ec=GREEN); arr(Cr, FC)
    FA = box(5.2, 0.62, 4.3, 0.7, t['fa'], fs=K*8.0, ec=GREEN); arr(Cr, FA, .75, .5)
    Rv = box(0.5, 0.62, 4.3, 0.7, t['rev'], fs=K*8.0, fc=LIGHT, bold=True); arr(FC, Rv)
    ax.annotate('', xy=(Rv[0] + Rv[2], Rv[1] + Rv[3] / 2), xytext=(FA[0], FA[1] + FA[3] / 2), arrowprops=dict(arrowstyle='->', color=NAVY, lw=1.1), zorder=4)
    Hg = box(0.5, -0.45, 4.3, 0.75, t['hg'], fs=K*7.6); Hp = box(5.2, -0.45, 4.3, 0.75, t['hp'], fs=K*8.0, ec=GREEN)
    arr(Rv, Hg); arr(Rv, Hp, .85, .3)
    O = box(0.5, -1.08, 9.0, 0.42, t['out'], fs=K*8.4, fc=LIGHT, bold=True)
    ax.plot([9.5, 9.82, 9.82], [-0.075, -0.075, 12.2], color=GREEN, lw=1.6, zorder=1)
    ax.annotate('', xy=(9.5, 12.2), xytext=(9.83, 12.2), arrowprops=dict(arrowstyle='->', color=GREEN, lw=1.6), zorder=1)
    ax.text(9.9, 1.0, t['loop'], rotation=90, ha='center', va='bottom', fontsize=K*7.6, color=GREEN, zorder=3)
    ax.text(5, -1.5, t['key'], ha='center', fontsize=K*7.6, color=SLATE)
    [fig.savefig(f'{OUT}/stci_fig7_config_{lang}.{x}', dpi=200, facecolor='white') for x in ('png', 'svg')]; plt.close(fig)
# --- range scale (discrete bands = the method's own cuts: e = 5/10/15%; STCI 80/60/40 = 100·(1 − e/0.25) at those cuts) ---
S = {'es': dict(t1='A. Desviación de cada segmento: razón s/s* (escala logarítmica)', t2='B. STCI del corredor (0 a 100)',
                 lab=['< 40\n(e > 15 %)', '40–60\n(e 10–15 %)', '60–80\n(e 5–10 %)', '80–100\n(e ≤ 5 %)'],
                 ref='▼ SunRail: referencia 41.8; línea: Monte Carlo 33.4–51.3', seg='▼ los 16 segmentos de SunRail (referencia)'),
     'en': dict(t1='A. Deviation of each segment: s/s* ratio (log scale)', t2='B. Corridor STCI (0 to 100)',
                 lab=['< 40\n(e > 15%)', '40–60\n(e 10–15%)', '60–80\n(e 5–10%)', '80–100\n(e ≤ 5%)'],
                 ref='▼ SunRail: reference 41.8; line: Monte Carlo 33.4–51.3', seg='▼ the 16 SunRail segments (reference)')}
# per-segment ratio s/s*, level and e (%) from audit/stci_check_v14.py, STCI_PAR=tcqsp (copied so the script runs standalone)
SEGR = [["DeLand–DeBary", 1.2, 0, 1.7], ["DeBary–Sanford", 0.35, 3, 60.9], ["Sanford–Lake Mary", 0.42, 3, 39.8], ["Lake Mary–Longwood", 0.64, 2, 10.3], ["Longwood–Altamonte ", 0.84, 0, 1.5], ["Altamonte –Maitland", 0.64, 2, 10.3], ["Maitland–Winter Par", 0.84, 0, 1.5], ["Winter Par–AdventHeal", 0.65, 1, 9.6], ["AdventHeal–LYNX Centr", 0.57, 3, 16.5], ["LYNX Centr–Church Str", 0.21, 3, 148.6], ["Church Str–Orlando He", 0.28, 3, 92.7], ["Orlando He–Sand Lake ", 1.61, 2, 11.6], ["Sand Lake –Meadow Woo", 1.46, 1, 7.2], ["Meadow Woo–Tupperware", 0.47, 3, 30.2], ["Tupperware–Kissimmee", 0.52, 3, 21.9], ["Kissimmee–Poinciana", 0.58, 3, 15.6]]
def scale(lang):
    t = S[lang]; seg = SEGR; lg = math.log10
    fig, (a1, a2) = plt.subplots(2, 1, figsize=(9.2, 4.6), gridspec_kw=dict(hspace=1.1))
    edges = [0.18, 0.5, 0.582, 0.642, 0.73, 1.37, 1.558, 1.718, 2.0, 2.2]; cols = [RED, RED, AMBER, LIME, GREEN, LIME, AMBER, RED, RED]
    for a, b, c in zip(edges[:-1], edges[1:], cols): a1.add_patch(Rectangle((lg(a), 0), lg(b) - lg(a), 1, fc=c, ec='white', lw=1.2))
    a1.set_xlim(lg(0.18), lg(2.2)); a1.set_ylim(0, 1)
    ticks = [0.25, 0.5, 0.58, 0.64, 0.73, 1.0, 1.37, 1.56, 1.72, 2.0]
    a1.set_xticks([lg(x) for x in ticks]); a1.set_xticklabels([f'{x:g}' for x in ticks], fontsize=8); a1.set_yticks([])
    for _, ra, lvl, _e in seg: a1.plot(lg(ra), 1.15, marker='v', color=NAVY, ms=6, clip_on=False)
    a1.set_title(t['t1'], fontsize=9.5, color=NAVY, loc='left', pad=22)
    a1.text(0, -0.55, t['seg'], fontsize=8, color=SLATE, transform=a1.transAxes)
    for sp in a1.spines.values(): sp.set_visible(False)
    for x0, x1, c, lb in ((0, 40, RED, t['lab'][0]), (40, 60, AMBER, t['lab'][1]), (60, 80, LIME, t['lab'][2]), (80, 100, GREEN, t['lab'][3])):
        a2.add_patch(Rectangle((x0, 0), x1 - x0, 1, fc=c, ec='white', lw=1.2)); a2.text((x0 + x1) / 2, 0.5, lb, ha='center', va='center', fontsize=7.8, color='white' if c in (RED, GREEN) else NAVY, fontweight='bold')
    a2.set_xlim(0, 100); a2.set_ylim(0, 1)
    a2.plot([41.8], [1.15], marker='v', color=NAVY, ms=8, clip_on=False); a2.plot([33.4, 51.3], [1.15, 1.15], color=NAVY, lw=2, clip_on=False)
    a2.set_xticks([0, 20, 40, 60, 80, 100]); a2.set_yticks([]); a2.set_title(t['t2'], fontsize=9.5, color=NAVY, loc='left', pad=22)
    a2.text(0, -0.55, t['ref'], fontsize=8, color=SLATE, transform=a2.transAxes)
    for sp in a2.spines.values(): sp.set_visible(False)
    [fig.savefig(f'{OUT}/stci_fig8_scale_{lang}.{x}', dpi=200, bbox_inches='tight', facecolor='white') for x in ('png', 'svg')]; plt.close(fig)
for l in ('es', 'en'): flow(l); scale(l)
