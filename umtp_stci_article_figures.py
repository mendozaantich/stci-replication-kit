"""Figures 3 to 7 for the STCI article v1.3 (access speeds from published sources, 2026-12-09) (ES and EN). Figure 1 comes from umtp_stci_fig0_logic_v13.py and
Figure 2 (SWOT) from umtp_stci_fig1_swot_v13.py / _en.py; this script no longer draws a SWOT (patch n, 2026-12-05).
Data: UMTP_STCI_sunrail_spacing_v1.0.json (segments), UMTP_numeric_spine_v0.1.json r2 (sensitivity,
calibration), UMTP_STCI_CFCRC_2025-10_access_evidence_v0.1.json (access). Values are copied below
from those files so the script runs standalone; check them against the files when they change.
Output: fig/<name>_<lang>.png (200 dpi) and .svg
"""
import sys, os
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fig')
os.makedirs(OUT, exist_ok=True)
INK, MUTE, BLUE, ORANGE, GREY = '#1F3864', '#5A6878', '#4F81BD', '#C49A3A', '#8C99A6'
plt.rcParams.update({'font.family': 'Carlito', 'font.size': 10, 'axes.edgecolor': '#A6B1BC',
                     'axes.labelcolor': INK, 'xtick.color': INK, 'ytick.color': INK})

def save(fig, name, lang):
    for ext in ('png', 'svg'):
        fig.savefig(f'{OUT}/{name}_{lang}.{ext}', dpi=200, bbox_inches='tight', facecolor='white')
    plt.close(fig)

# ---------------- data ----------------
SEG = [  # segment, s (mi), s* (mi), level -- v1.4 speeds (audit/stci_check_v14.py, STCI_PAR=tcqsp)
    ('DeLand–DeBary', 11.34, 9.452, 0),
    ('DeBary–Sanford', 3.29, 9.452, 3),
    ('Sanford–Lake Mary', 3.98, 9.452, 3),
    ('Lake Mary–Longwood', 4.29, 6.735, 2),
    ('Longwood–Altamonte Springs', 2.68, 3.1749, 0),
    ('Altamonte Springs–Maitland', 2.02, 3.1749, 2),
    ('Maitland–Winter Park', 2.67, 3.1749, 0),
    ('Winter Park–AdventHealth', 2.06, 3.1749, 1),
    ('AdventHealth–LYNX Central', 1.80, 3.1749, 3),
    ('LYNX Central–Church Street', 0.67, 3.1749, 3),
    ('Church Street–Orlando Health', 0.89, 3.1749, 3),
    ('Orlando Health–Sand Lake Road', 5.12, 3.1749, 2),
    ('Sand Lake Road–Meadow Woods', 4.62, 3.1749, 1),
    ('Meadow Woods–Tupperware', 3.15, 6.735, 3),
    ('Tupperware–Kissimmee', 3.51, 6.735, 3),
    ('Kissimmee–Poinciana', 5.44, 9.452, 3)]
ACCESS = [  # station, parking use % (Jul-Sep 2025), bus/rail ratio (rail boardings per day over 66 service days, SunRail FY2026 report)
    ('Sanford', 15.7, 1.20), ('Lake Mary', 19.0, 0.37), ('Longwood', 34.3, 0.42), ('Altamonte Springs', 9.0, 0.77),
    ('Maitland', 41.3, 0.11), ('Sand Lake Road', 12.0, 1.91), ('Meadow Woods', 41.0, 0.31),
    ('Tupperware', 38.3, 0.03), ('Poinciana', 52.7, 0.02)]

T = {
 'es': dict(
  swot_title='FODA del planteamiento de la Etapa 1',
  swot_sub='Auditar el espaciamiento entre estaciones con un modelo clásico calibrado con datos públicos (SunRail, Orlando)',
  helps='Ayuda al objetivo', hurts='Perjudica al objetivo', internal='Interno', external='Externo',
  quads=[('FORTALEZAS (internas)', ['Base teórica establecida: espaciamiento óptimo de Vuchic y Newell (1968)',
                                     'Datos públicos de la agencia: GTFS, NTD, LODES 8, paquetes de la comisión',
                                     'Nivel de evidencia declarado por entrada (L0 a L3)',
                                     'Replicable en otra ciudad con los mismos scripts']),
         ('DEBILIDADES (internas)', ['Modelo de una dimensión con demanda uniforme',
                                     'Velocidad y presupuesto de acceso aún sin datos propios (L0)',
                                     'Distancias en línea recta; 16 segmentos',
                                     'Sin revisión externa todavía']),
         ('OPORTUNIDADES (externas)', ['Datos públicos crecientes y trimestrales',
                                       'Interés federal en medir desempeño (guía de análisis costo-beneficio 2025)',
                                       'Corredor en crecimiento: 3,883 a 5,297 subidas diarias (años fiscales 2023 a 2026)',
                                       'Transferible a otros corredores']),
         ('AMENAZAS (externas)', ['Cifras que cambian al calibrar (55.9 a 41.8)',
                                  'Confundir tiempos del modelo con minutos reales'])],
  swot_concl='Conclusión: usar el modelo clásico como instrumento de diagnóstico con evidencia declarada; publicar lo medido y separar lo supuesto.',
  flow=[('d', '1. Geometría', 'Coordenadas de las 17 estaciones (GTFS) → 16 distancias s'),
        ('d', '2. Entradas por estación', 'v, τ, L, B con valor, rango, fuente y nivel L0–L3'),
        ('c', '3. Modelo clásico', 'f(s) = s/(4v) + (L/s)·τ ;  s* = √(4·v·L·τ)'),
        ('a', '4. Banda de tolerancia', 'Tiempo a 5% o menos del óptimo: s entre 0.73 y 1.37 s*'),
        ('a', '5. Distancia al óptimo', 's/s* (geometría) y razón de tiempo 1 + e (en el modelo)'),
        ('a', '6. Clasificación', 'Nivel de severidad 0–3 (cortes 5/10/15%); alerta de hueco GAP'),
        ('a', '7. Índice', 'STCI 0–100 (y ponderado por subidas)'),
        ('q', '8. ¿Entradas críticas\nen nivel L2 o más?', ''),
        ('a', '9. Robustez', 'Un parámetro a la vez, Monte Carlo y variantes; nunca se promedian'),
        ('a', '10. Monitor de deriva', 'Se recalcula cada trimestre con los datos públicos')],
  yes='Sí: resultado citable;\nalertas vinculantes', no='No: resultado provisional;\nalertas = revisión obligatoria',
  legend=[('Modelo clásico', 'c'), ('Aporte del STCI', 'a'), ('Datos', 'd')],
  seg_x='Razón de espaciamiento s/s* (escala logarítmica; 1 = espaciamiento de referencia)', band='banda', lvl='niv.', gr={'R': 'robusto', 'P': 'probable', 'C': 'condicional', 'F': 'frágil'}, lv=['nivel 0 · en banda', 'nivel 1 · vigilar', 'nivel 2 · revisar', 'nivel 3 · análisis obligatorio'],
  sens=[('Tiempo por parada τ (2.3–3.8 min)', 33.7, 48.8), ('Velocidad de acceso v (±30%)', 32.7, 50.4),
        ('Longitud del viaje L (15.4–17.0 mi)', 41.4, 44.3), ('Variante Q: v por estación (CFCRC)', 41.8, 57.3),
        ('Variante P: L por estación (LODES)', 39.1, 41.8), ('Aeropuerto en Sand Lake Road', 41.8, 43.6),
        ('Ritmos de la FTA (2 y 10 mph)', 41.8, 42.9)],
  sens_x='STCI (puntaje 0–100, sin unidades)', ref='referencia 41.8',
  acc_x='Uso del estacionamiento, promedio jul–sep 2025 (%; lectura de gráficas ±2 pp)',
  acc_y='Bus LYNX: subidas+bajadas por día /\nsubidas al tren por día (cota superior)',
  acc_up='↑ más peso del bus', acc_right='estacionamiento más usado →',
  cal=[('Valores por defecto (L0): 55.9; Monte Carlo 49.1–59.0', 49.1, 59.0, 55.9, GREY),
       ('Calibrado con datos de la agencia (L1): 41.8; Monte Carlo 33.4–51.3', 33.4, 51.3, 41.8, BLUE)],
  cal_x='STCI (puntaje 0–100)'),
 'en': dict(
  swot_title='SWOT of the Stage 1 approach',
  swot_sub='Auditing station spacing with a classical model calibrated on public data (SunRail, Orlando)',
  helps='Helps the objective', hurts='Hurts the objective', internal='Internal', external='External',
  quads=[('STRENGTHS (internal)', ['Established theory: optimal spacing of Vuchic and Newell (1968)',
                                   'Public agency data: GTFS, NTD, LODES 8, commission packets',
                                   'Evidence level declared for each input (L0 to L3)',
                                   'Replicable in another city with the same scripts']),
         ('WEAKNESSES (internal)', ['One-dimensional model with uniform demand',
                                    'Access speed and access budget still lack own data (L0)',
                                    'Straight-line distances; 16 segments',
                                    'No external review yet']),
         ('OPPORTUNITIES (external)', ['Growing, quarterly public data',
                                       'Federal interest in performance measurement (2025 benefit-cost guidance)',
                                       'Growing corridor: 3,883 to 5,297 daily boardings (fiscal years 2023 to 2026)',
                                       'Transferable to other corridors']),
         ('THREATS (external)', ['Figures that change with calibration (55.9 to 41.8)',
                                 'Confusing model times with real minutes'])],
  swot_concl='Conclusion: use the classical model as a diagnostic instrument with declared evidence; publish what is measured and separate what is assumed.',
  flow=[('d', '1. Geometry', 'Coordinates of the 17 stations (GTFS) → 16 spacings s'),
        ('d', '2. Station inputs', 'v, τ, L, B with value, range, source and level L0–L3'),
        ('c', '3. Classical model', 'f(s) = s/(4v) + (L/s)·τ ;  s* = √(4·v·L·τ)'),
        ('a', '4. Tolerance band', 'Time within 5% of the optimum: s between 0.73 and 1.37 s*'),
        ('a', '5. Distance from the optimum', 's/s* (geometry) and time ratio 1 + e (in the model)'),
        ('a', '6. Classification', 'Severity level 0–3 (cut-offs 5/10/15%); coverage-gap alert (GAP)'),
        ('a', '7. Index', 'STCI 0–100 (and boardings-weighted)'),
        ('q', '8. Critical inputs\nat level L2 or higher?', ''),
        ('a', '9. Robustness', 'One-at-a-time, Monte Carlo and variants; never averaged'),
        ('a', '10. Drift monitor', 'Recomputed every quarter with public data')],
  yes='Yes: citable result;\nbinding alerts', no='No: provisional result;\nalerts = mandatory review',
  legend=[('Classical model', 'c'), ('STCI contribution', 'a'), ('Data', 'd')],
  seg_x='Spacing ratio s/s* (log scale; 1 = reference spacing)', band='band', lvl='lvl', gr={'R': 'robust', 'P': 'probable', 'C': 'conditional', 'F': 'fragile'}, lv=['level 0 · in band', 'level 1 · monitor', 'level 2 · review', 'level 3 · mandatory analysis'],
  sens=[('Time lost per stop τ (2.3–3.8 min)', 33.7, 48.8), ('Access speed v (±30%)', 32.7, 50.4),
        ('Trip length L (15.4–17.0 mi)', 41.4, 44.3), ('Variant Q: station-level v (CFCRC)', 41.8, 57.3),
        ('Variant P: station-level L (LODES)', 39.1, 41.8), ('Airport at Sand Lake Road', 41.8, 43.6),
        ('FTA paces (2 and 10 mph)', 41.8, 42.9)],
  sens_x='STCI (score 0–100, unitless)', ref='reference 41.8',
  acc_x='Parking use, Jul–Sep 2025 average (%; read from charts ±2 pp)',
  acc_y='LYNX bus: boardings+alightings per day /\nrail boardings per day (upper bound)',
  acc_up='↑ greater bus weight', acc_right='more heavily used parking →',
  cal=[('Default values (L0): 55.9; Monte Carlo 49.1–59.0', 49.1, 59.0, 55.9, GREY),
       ('Calibrated with agency data (L1): 41.8; Monte Carlo 33.4–51.3', 33.4, 51.3, 41.8, BLUE)],
  cal_x='STCI (score 0–100)'),
}
FILL = {'c': ('#DCE6F1', BLUE), 'a': ('#F5EBD3', ORANGE), 'd': ('#EEF1F5', GREY), 'q': ('#ffffff', INK)}

def swot(t, lang):
    fig = plt.figure(figsize=(12, 8.6)); ax = fig.add_axes([0, 0, 1, 1]); ax.set_xlim(0, 12); ax.set_ylim(0, 8.6); ax.axis('off')
    ax.text(6, 8.25, t['swot_title'], ha='center', fontsize=17, weight='bold', color=INK)
    ax.text(6, 7.88, t['swot_sub'], ha='center', fontsize=10.5, color=MUTE)
    ax.text(3.35, 7.45, t['helps'], ha='center', style='italic', color=MUTE)
    ax.text(8.65, 7.45, t['hurts'], ha='center', style='italic', color=MUTE)
    ax.text(0.42, 5.45, t['internal'], rotation=90, va='center', style='italic', color=MUTE)
    ax.text(0.42, 2.45, t['external'], rotation=90, va='center', style='italic', color=MUTE)
    cols = [('#E3EFEA', '#4E7F6D'), ('#F4DEDB', '#B03A2E'), ('#DCE6F1', '#4F6F96'), ('#F5EBD3', '#9C7A2B')]
    pos = [(0.75, 4.2), (6.05, 4.2), (0.75, 1.0), (6.05, 1.0)]
    import textwrap
    for (title, items), (fc, ec), (x, y) in zip(t['quads'], cols, pos):
        ax.add_patch(FancyBboxPatch((x, y), 5.2, 3.0, boxstyle='round,pad=0,rounding_size=0.12', fc=fc, ec=ec, lw=1.6))
        ax.text(x + 0.18, y + 2.68, title, fontsize=12, weight='bold', color=ec)
        yy = y + 2.30
        for it in items:
            lines = textwrap.wrap(it, 54)
            ax.text(x + 0.25, yy, '•', color=ec, fontsize=11, va='top')
            ax.text(x + 0.48, yy, '\n'.join(lines), fontsize=10.2, color=INK, va='top', linespacing=1.3)
            yy -= 0.20 + 0.24 * len(lines)
    ax.text(6, 0.55, '\n'.join(textwrap.wrap(t['swot_concl'], 115)), ha='center', va='center', fontsize=10.5, weight='bold', color=INK)
    save(fig, 'stci_fig1_swot', lang)

def flow(t, lang):
    steps = t['flow']; W, H = 6.2, 0.86; x0 = 0.9   # patch bu (2026-12-17): text about 35% larger, same figure size
    fig = plt.figure(figsize=(10, 13.4)); ax = fig.add_axes([0, 0, 1, 1]); ax.set_xlim(0, 10); ax.set_ylim(0, 13.4); ax.axis('off')
    y = 12.75; centers = []
    for kind, title, body in steps:
        fc, ec = FILL[kind]
        if kind == 'q':
            cx, cy = x0 + W / 2, y - 0.55
            ax.add_patch(plt.Polygon([(cx, cy + 0.62), (cx + 1.7, cy), (cx, cy - 0.62), (cx - 1.7, cy)], fc=fc, ec=ec, lw=1.4))
            ax.text(cx, cy, title, ha='center', va='center', fontsize=13, weight='bold', color=INK)
            # branches
            ax.add_patch(FancyBboxPatch((7.55, cy - 0.42), 2.25, 0.84, boxstyle='round,pad=0.02,rounding_size=0.08', fc='#E3EFEA', ec='#4E7F6D', lw=1.2))
            ax.text(8.675, cy, t['yes'], ha='center', va='center', fontsize=12, color=INK)
            ax.annotate('', xy=(7.55, cy), xytext=(cx + 1.7, cy), arrowprops=dict(arrowstyle='->', color=INK, lw=1.1))
            centers.append((cx, cy + 0.62, cy - 0.62)); y -= 1.95
            ax.text(cx + 0.15, cy - 0.68, t['no'], ha='left', va='top', fontsize=12, color=INK)
            continue
        ax.add_patch(FancyBboxPatch((x0, y - H), W, H, boxstyle='round,pad=0.02,rounding_size=0.08', fc=fc, ec=ec, lw=1.3))
        ax.text(x0 + W / 2, y - 0.25, title, ha='center', va='center', fontsize=14, weight='bold', color=INK)
        ax.text(x0 + W / 2, y - 0.6, body, ha='center', va='center', fontsize=12.4, color=INK)
        centers.append((x0 + W / 2, y, y - H)); y -= 1.12
    for (cx, top, bot), (cx2, top2, bot2) in zip(centers[:-1], centers[1:]):
        ax.annotate('', xy=(cx2, top2 + 0.02), xytext=(cx, bot - 0.02), arrowprops=dict(arrowstyle='->', color=INK, lw=1.1))
    lx = 0.9
    for lab, k in t['legend']:
        fc, ec = FILL[k]
        ax.add_patch(FancyBboxPatch((lx, 0.25), 0.35, 0.22, boxstyle='round,pad=0.01', fc=fc, ec=ec))
        ax.text(lx + 0.45, 0.36, lab, va='center', fontsize=12, color=INK); lx += 2.6
    save(fig, 'stci_fig2_flow', lang)

# credibility grade per segment (audit/stci_credibility_dq.py, patch ao; updated patch bb): R robust, P probable, C conditional, F fragile
GRADE = ['C', 'C', 'C', 'C', 'C', 'C', 'P', 'F', 'C', 'R', 'R', 'R', 'C', 'C', 'C', 'C']   # patch bb: Meadow Woods–Tupperware probable -> conditional (P2 12 of 18)
SEMC = {0: '#2E7D32', 1: '#9CCC65', 2: '#F2A900', 3: '#C62828'}   # status colours (traffic light), levels 0-3
def segments(t, lang):
    """Figure 5 (patch ao): per-segment traffic light. Colour = severity level; fill = credibility grade."""
    from matplotlib.patches import Rectangle, Patch
    from matplotlib.ticker import NullFormatter, NullLocator
    fig, ax = plt.subplots(figsize=(9, 6.9))
    ys = list(range(len(SEG)))[::-1]
    cuts = [(0.1, 0.582, 3), (0.582, 0.642, 2), (0.642, 0.73, 1), (0.73, 1.37, 0), (1.37, 1.558, 1), (1.558, 1.718, 2), (1.718, 3.2, 3)]
    for a, b, lv in cuts: ax.axvspan(a, b, color=SEMC[lv], alpha=0.10, lw=0, zorder=0)
    ax.axvline(1, color=INK, lw=0.7, ls='--', zorder=1)
    for y, (name, s, ss, lv), g in zip(ys, SEG, GRADE):
        r = s / ss; c = SEMC[lv]; x0, w = (min(r, 1), abs(1 - r))
        kw = dict(fc=c, ec=c, lw=1.2) if g in 'RP' else dict(fc='white', ec=c, lw=1.2, hatch='////') if g == 'C' else dict(fc='white', ec=c, lw=1.4, ls='--')
        ax.add_patch(Rectangle((x0, y - 0.32), w, 0.64, zorder=2, **kw))
        arrow = '▼' if lv and r < 1 else '▲' if lv and r > 1 else '●'
        ax.text(r * (1.06 if r >= 1 else 0.94), y, f'{arrow} {r:.2f}×  {t["lvl"]} {lv} · {t["gr"][g]}', va='center', ha='left' if r >= 1 else 'right', fontsize=8.0, color=INK, fontfamily=['Carlito', 'DejaVu Sans'])
    ax.set_yticks(ys); ax.set_yticklabels([n for n, *_ in SEG], fontsize=8.6); ax.set_ylim(-0.8, len(SEG) - 0.2)
    ax.set_xscale('log'); ax.set_xlim(0.1, 3.2)
    ax.set_xticks([0.15, 0.25, 0.5, 0.58, 0.73, 1, 1.37, 1.72, 2.5]); ax.set_xticklabels(['0.15', '0.25', '0.5', '0.58', '0.73', '1', '1.37', '1.72', '2.5'], fontsize=8)
    ax.xaxis.set_minor_locator(NullLocator()); ax.xaxis.set_minor_formatter(NullFormatter())
    ax.set_xlabel(t['seg_x']); ax.spines[['top', 'right']].set_visible(False)
    H = [Patch(fc=SEMC[k], ec=SEMC[k], label=t['lv'][k]) for k in range(4)] + [
         Patch(fc='#888888', ec='#888888', label=(t['gr']['R'] + ' / ' + t['gr']['P'] + (' (sólido)' if lang == 'es' else ' (solid)'))), Patch(fc='white', ec='#888888', hatch='////', label=t['gr']['C'] + (' (trama)' if lang == 'es' else ' (hatched)')),
         Patch(fc='white', ec='#888888', ls='--', label=t['gr']['F'] + (' (contorno)' if lang == 'es' else ' (outline)'))]
    ax.legend(handles=H, loc='upper center', bbox_to_anchor=(0.45, -0.1), ncol=4, fontsize=8, frameon=False)
    save(fig, 'stci_fig3_segments', lang)

def sensitivity(t, lang):
    fig, ax = plt.subplots(figsize=(9, 3.8))
    rows = t['sens'][::-1]
    for i, (lab, lo, hi) in enumerate(rows):
        ax.plot([lo, hi], [i, i], color=BLUE, lw=7, solid_capstyle='butt')
        ax.text(hi + 0.6, i, f'{lo} – {hi}', va='center', fontsize=8.6, color=INK)
    ax.axvline(41.8, color=INK, ls='--', lw=1)
    ax.text(41.8, len(rows) - 0.35, t['ref'], ha='center', fontsize=8.5, color=INK)
    ax.set_yticks(range(len(rows))); ax.set_yticklabels([r[0] for r in rows], fontsize=8.8)
    ax.set_xlim(28, 62); ax.set_ylim(-0.6, len(rows) - 0.1); ax.set_xlabel(t['sens_x'])
    ax.spines[['top', 'right']].set_visible(False)
    save(fig, 'stci_fig4_sensitivity', lang)

def access(t, lang):
    fig, ax = plt.subplots(figsize=(8.4, 5.2))
    ax.axhline(0.75, color=GREY, ls=':', lw=1); ax.axvline(50, color=GREY, ls=':', lw=1)
    for name, p, b in ACCESS:
        col = ORANGE if b >= 0.75 else BLUE
        ax.scatter(p, b, s=44, color=col, zorder=3)
        dx, ha = (1.0, 'left')
        if name in ('Maitland', 'Tupperware'): dx, ha = (-1.0, 'right')
        ax.text(p + dx, b + 0.03, name, fontsize=8.6, ha=ha, color=INK)
    ax.set_xlim(0, 70); ax.set_ylim(-0.08, 2.05)
    ax.set_xlabel(t['acc_x']); ax.set_ylabel(t['acc_y'])
    ax.text(69, 0.80, t['acc_up'], ha='right', fontsize=8.5, color=MUTE)
    ax.text(51, 1.92, t['acc_right'], fontsize=8.5, color=MUTE)
    ax.spines[['top', 'right']].set_visible(False)
    save(fig, 'stci_fig5_access', lang)

def calibration(t, lang):
    fig, ax = plt.subplots(figsize=(8.6, 2.4))
    for i, (lab, lo, hi, pt, col) in enumerate(t['cal'][::-1]):
        ax.plot([lo, hi], [i, i], color=col, lw=6, solid_capstyle='butt', alpha=0.75)
        ax.scatter(pt, i, s=60, color=INK, zorder=3)
        ax.text(lo, i + 0.28, lab, fontsize=8.8, color=INK)
    ax.set_ylim(-0.6, 1.8); ax.set_yticks([]); ax.set_xlim(22, 70); ax.set_xlabel(t['cal_x'])
    ax.spines[['top', 'right', 'left']].set_visible(False)
    save(fig, 'stci_fig6_calibration', lang)

if __name__ == '__main__':
    for lang in sys.argv[1:] or ['es', 'en']:
        t = T[lang]
        flow(t, lang); segments(t, lang); sensitivity(t, lang); access(t, lang); calibration(t, lang)
    print('ok')
