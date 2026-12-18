"""Figures for the UMTP Stage 2 compendium (Spanish). Values copied from project files:
UMTP_test1_competitiveness_v0.1.json, FTA (2020) Predicted vs actual impacts of CIG projects, UMTP_stage_plan_v0.2_es.md, master index v0.2."""
import os
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fig')
INK, MUTE, BLUE, ORANGE, GREY, GREEN = '#1b2a33', '#5b6b74', '#2f6f9f', '#c4621d', '#8a969c', '#1d7a46'
plt.rcParams.update({'font.family': 'DejaVu Sans', 'font.size': 10})
def save(fig, name):
    for ext in ('png', 'svg'):
        fig.savefig(f'{OUT}/{name}_es.{ext}', dpi=200, bbox_inches='tight', facecolor='white')
    plt.close(fig)

# Fig 1: timeline
ev = [('hasta sep 2026', 'Plan UMTP de 15 años: módulos M1–M6, FODA de 44 factores, FSIP'),
      ('2 oct', 'Piloto del marco del autor (v1.0): 25 epicentros, 300 pares, H1–H5'),
      ('8 oct', 'Revisión de integración: 7 hallazgos que bloquean una postulación federal'),
      ('10–11 oct', 'Reenfoque: protocolo de medición del corredor (CMP); cifras de titular retiradas'),
      ('11–14 oct', 'Nace el STCI (K55); calibración local por nodo; monitor de deriva (K56)'),
      ('18–20 oct', 'τ del GTFS y L del NTD: el STCI pasa de 61.0 a 36.1'),
      ('20 oct', 'Reducción de alcance: Etapa 1 = artículo STCI; resto = Etapa 2'),
      ('21–28 oct', 'Reglas de expresión, lectura en tres preguntas y vocabulario'),
      ('15 nov', 'Marco del autor v1.7 «Cuando los problemas colisionan»: solicitudes de registro'),
      ('22 nov', 'Artículo STCI v1.2 (ES/EN); auditoría v0.2; plan de etapas v0.2')]
fig, ax = plt.subplots(figsize=(10, 6.4)); ax.axis('off'); ax.set_xlim(0, 10); ax.set_ylim(-1.0, len(ev))
ax.plot([1.9, 1.9], [-0.2, len(ev) - 0.6], color=GREY, lw=2)
for i, (d, t) in enumerate(ev):
    y = len(ev) - 1 - i
    col = ORANGE if i in (3, 6) else BLUE
    ax.scatter(1.9, y, s=70, color=col, zorder=3)
    ax.text(1.7, y, d, ha='right', va='center', fontsize=9.5, weight='bold', color=INK)
    ax.text(2.15, y, t, ha='left', va='center', fontsize=9.5, color=INK)
ax.text(2.15, -0.85, 'Naranja: decisiones de alcance que crearon la división Etapa 1 / Etapa 2.', fontsize=8.5, color=MUTE)
save(fig, 'e2_fig1_timeline')

# Fig 2: lines and dependencies
fig = plt.figure(figsize=(10, 5.6)); ax = fig.add_axes([0, 0, 1, 1]); ax.axis('off'); ax.set_xlim(0, 10); ax.set_ylim(0, 5.6)
boxes = {
 'S1': (0.3, 4.4, 'Etapa 1\nArtículo STCI v1.3', '#dcebf6', BLUE),
 'G0': (0.3, 2.6, 'DOI de la v1.7\n(marco del autor)', '#eceff1', GREY),
 'REQ': (0.3, 0.8, 'Solicitud de\nregistros públicos', '#eceff1', GREY),
 'E21': (3.5, 4.4, 'E2.1 Protocolo de\nmedición (CMP)', '#fbe9dc', ORANGE),
 'E22': (3.5, 0.8, 'E2.2 STCI a\nnivel L2', '#fbe9dc', ORANGE),
 'E23': (3.5, 2.6, 'E2.3 Aplicación del\nmarco v1.7', '#fbe9dc', ORANGE),
 'E24': (6.7, 2.6, 'E2.4 Capa de\ndecisión', '#fbe9dc', ORANGE),
 'E25': (6.7, 4.4, 'E2.5 Módulos\ntemáticos', '#fbe9dc', ORANGE),   # patch am: swapped to avoid crossing arrows
 'E26': (6.7, 0.8, 'E2.6 Transferencia\n(entra: kit de réplica\nde la Etapa 1)', '#fbe9dc', ORANGE)}
W, H = 2.5, 0.95
for k, (x, y, t, fc, ec) in boxes.items():
    ax.add_patch(FancyBboxPatch((x, y), W, H, boxstyle='round,pad=0.02,rounding_size=0.08', fc=fc, ec=ec, lw=1.3))
    ax.text(x + W / 2, y + H / 2, t, ha='center', va='center', fontsize=9.3, color=INK)
def arr(a, b, side_a='r', side_b='l'):
    xa, ya = boxes[a][0], boxes[a][1]; xb, yb = boxes[b][0], boxes[b][1]
    pa = (xa + W, ya + H / 2) if side_a == 'r' else (xa + W / 2, ya) if side_a == 'b' else (xa + W / 2, ya + H)
    pb = (xb, yb + H / 2) if side_b == 'l' else (xb + W / 2, yb + H) if side_b == 't' else (xb + W / 2, yb)
    ax.annotate('', xy=pb, xytext=pa, arrowprops=dict(arrowstyle='->', color=INK, lw=1.1))
arr('S1', 'E21'); arr('S1', 'E23'); arr('G0', 'E23'); arr('REQ', 'E22'); arr('E21', 'E24'); arr('E21', 'E25'); arr('E22', 'E24')   # patch am: E2.5 depends on E2.1 (Table 3), not on E2.4
ax.text(5, 0.25, 'Flechas: criterio de entrada de la Tabla 3. E2.6 entra con el kit de réplica publicado de la Etapa 1.', ha='center', fontsize=8.5, color=MUTE)
save(fig, 'e2_fig2_lines')

# Fig 3: metros ratio vs transit share
M = [('NYC',1.69,31.22),('SF',1.57,13.46),('Boston',1.58,11.64),('DC',1.47,11.27),('Chicago',1.64,10.63),('Philadelphia',1.63,8.66),('Seattle',1.53,7.68),('Portland',1.69,4.3),('Baltimore',1.85,4.09),('LA',1.65,4.06),('Pittsburgh',1.59,4.04),('Miami',1.66,3.09),('Salt Lake',1.83,2.96),('Denver',1.69,2.69),('Minneapolis',1.67,2.57),('San Diego',1.69,2.26),('Sacramento',1.9,2.13),('Atlanta',1.52,1.97),('St. Louis',2.18,1.91),('Houston',1.58,1.9),('Austin',1.34,1.87),('San Antonio',1.56,1.67),('Phoenix',1.68,1.49),('Charlotte',1.43,1.35),('Orlando',2.23,1.29),('Riverside',1.79,1.03),('Nashville',1.32,0.99),('Detroit',1.48,0.97),('Raleigh',1.34,0.8),('Dallas',1.62,0.75),('Indianapolis',1.99,0.64)]
fig, ax = plt.subplots(figsize=(8.6, 4.8))
for n, r, s in M:
    col = ORANGE if n == 'Orlando' else BLUE
    ax.scatter(s, r, s=34 if n != 'Orlando' else 60, color=col, zorder=3)
    if n in ('NYC', 'SF', 'DC', 'Orlando', 'St. Louis', 'Nashville', 'Indianapolis', 'Atlanta', 'Denver'):   # patch af: Denver is compared with NYC in §4.3
        ax.text(s * 1.08, r, n, fontsize=8.3, va='center', color=INK)
ax.set_xscale('log'); ax.set_xticks([0.5, 1, 2, 5, 10, 30]); ax.set_xticklabels(['0.5', '1', '2', '5', '10', '30'])
ax.set_xlabel('Participación del transporte público en los viajes al trabajo (%; escala logarítmica)')
ax.set_ylabel('Razón de tiempo transporte público / auto')
ax.spines[['top', 'right']].set_visible(False)
save(fig, 'e2_fig3_metros')

# Fig 4: FTA (2020) Predicted vs actual impacts of CIG projects -- verified public outcomes (patch ab)
rows = [('Costo real mayor que la estimación\na la entrada a PE/PD', 17, 29),
        ('Pasajeros dentro de ±20%\ndel pronóstico', 13, 27),
        ('Pasajeros dentro de ±40%\ndel pronóstico', 22, 27),
        ('Pasajeros en 60% o más\ndel pronóstico', 25, 27)]
fig, ax = plt.subplots(figsize=(8.6, 3.0))
for i, (lab, k, n) in enumerate(rows[::-1]):
    v = 100 * k / n
    ax.barh(i, v, color=ORANGE if 'Costo' in lab else BLUE, height=0.6)
    ax.text(v + 1.5, i, f'{v:.0f}% ({k} de {n})', va='center', fontsize=8.8, color=INK)
ax.set_yticks(range(len(rows))); ax.set_yticklabels([r[0] for r in rows[::-1]], fontsize=8.8)
ax.set_xlim(0, 115); ax.set_xticks([0, 25, 50, 75, 100]); ax.set_xlabel('Proyectos que cumplen la condición (%)')
ax.spines[['top', 'right']].set_visible(False)
save(fig, 'e2_fig4_fsip')

# Fig A1: SOP map
fig = plt.figure(figsize=(10, 4.8)); ax = fig.add_axes([0, 0, 1, 1]); ax.axis('off'); ax.set_xlim(0, 10); ax.set_ylim(0, 4.8)
def box(x, y, w, h, t, fc, ec):
    ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle='round,pad=0.02,rounding_size=0.08', fc=fc, ec=ec, lw=1.3))
    ax.text(x + w / 2, y + h / 2, t, ha='center', va='center', fontsize=8.8, color=INK)
def ar(p, q): ax.annotate('', xy=q, xytext=p, arrowprops=dict(arrowstyle='->', color=INK, lw=1.0))
box(0.2, 2.0, 1.7, 0.8, 'Disparador:\ncriterio de entrada\ncumplido', '#eceff1', GREY)
box(2.4, 2.0, 1.7, 0.8, 'SOP-01\nRetomar una línea', '#dcebf6', BLUE)
items = [('SOP-02  Incorporar o actualizar una cifra', '#fbe9dc', ORANGE), ('SOP-03  Retirar o reintroducir una cifra', '#fbe9dc', ORANGE),
         ('SOP-04  Solicitud de registros públicos', '#fbe9dc', ORANGE), ('SOP-05  Correr el kit en una segunda ciudad', '#fbe9dc', ORANGE),
         ('SOP-06  Insumo UMTP para el cribado previo\nde cambios (solo E2.3)', '#fbe3e0', '#b3261e')]
ys = [3.95, 3.05, 2.15, 1.25, 0.25]
for (t, fc, ec), y in zip(items, ys):
    box(4.7, y, 3.0, 0.65, t, fc, ec)
    ar((4.1, 2.4), (4.7, y + 0.325)); ar((7.7, y + 0.325), (8.3, 2.4))
box(8.3, 2.0, 1.5, 0.8, 'SOP-07\nVersionar y\narchivar', '#dcebf6', BLUE)
ar((1.9, 2.4), (2.4, 2.4))
save(fig, 'e2_figA1_sops')
print('ok')
