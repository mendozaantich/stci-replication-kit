"""Figure 1 of STCI article v1.3 (ES): evidence-coded SWOT. Each factor carries its code and the article section that documents it.
Output: fig/stci_fig1_swot_es.png/.svg (used by the v1.3 builder)."""
import os, textwrap
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fig')
INK, MUTE = '#1b2a33', '#5b6b74'
plt.rcParams.update({'font.family': 'DejaVu Sans'})
Q = [('FORTALEZAS (internas)', '#e1f3e8', '#1d7a46', [
        ('F1', 'Base teórica revisada por pares: Vuchic y Newell (1968); Wirasinghe y Ghoneim (1981)', '§2.1'),
        ('F2', 'τ y L calibrados con datos públicos de la agencia (nivel L1)', '§4'),
        ('F3', 'Nivel de evidencia declarado por entrada y regla de herencia', '§3'),
        ('F4', 'Hallazgo del centro robusto: 100% de las simulaciones y 18 de 18 escenarios', '§6'),
        ('F5', 'Lección de calibración demostrada en el propio caso: 55.9 → 41.8', '§8'),
        ('F6', 'Kit con huellas digitales y registro afirmación–evidencia', 'Anexos B y C')]),
     ('DEBILIDADES (internas)', '#fbe3e0', '#b3261e', [
        ('D1', 'Velocidad de acceso en L0, con valores nacionales por modo (presupuesto en L1): la entrada de mayor efecto (±30% → 32.7 a 50.4)', '§6, §7.1'),
        ('D2', 'Modelo de una dimensión, demanda uniforme y distancias en línea recta', '§9'),
        ('D3', 'Acceso leído de gráficas (±2 puntos); 2 de 12 capacidades de estacionamiento oficiales', '§7.2'),
        ('D4', 'Cortes calibrados en Orlando; un solo piloto sin reajuste en otro corredor', '§2.2, §9, Anexo H'),
        ('D5', 'Sin revisión externa todavía', 'Estado del documento')]),
     ('OPORTUNIDADES (externas)', '#dcedf2', '#0b6e8a', [
        ('O1', 'Datos por estación publicados cada trimestre por la CFCRC', '§7.2'),
        ('O2', 'Derecho de acceso a registros públicos en Florida (Fla. Stat. §119.07) para obtener datos de nivel L2', '§7.7'),
        ('O3', 'Datos públicos estandarizados en otras agencias y regiones (GTFS, NTD, LODES)', '§12')]),
     ('AMENAZAS (externas)', '#fbefd5', '#a86400', [
        ('A1', 'Fuentes que caducan o cambian: horarios GTFS que se reemplazan; definición vigente de ocupación no confirmada', '§7.2'),
        ('A2', 'Confundir tiempos del modelo con minutos reales', '§2.2')])]

fig = plt.figure(figsize=(12, 9.6)); ax = fig.add_axes([0, 0, 1, 1]); ax.set_xlim(0, 12); ax.set_ylim(0, 9.6); ax.axis('off')
ax.text(6, 9.25, 'FODA del estudio, con evidencia por factor', ha='center', fontsize=17, weight='bold', color=INK)
ax.text(6, 8.88, 'Auditoría del espaciamiento entre estaciones de SunRail con un modelo clásico calibrado con datos públicos', ha='center', fontsize=10.5, color=MUTE)
ax.text(3.35, 8.35, 'Ayuda al objetivo', ha='center', style='italic', color=MUTE, fontsize=11.5)
ax.text(8.65, 8.35, 'Perjudica al objetivo', ha='center', style='italic', color=MUTE, fontsize=11.5)
ax.text(0.42, 6.25, 'Interno', rotation=90, va='center', style='italic', color=MUTE, fontsize=11.5)
ax.text(0.42, 2.5, 'Externo', rotation=90, va='center', style='italic', color=MUTE, fontsize=11.5)
pos = [(0.75, 4.4, 3.7), (6.05, 4.4, 3.7), (0.75, 0.85, 3.3), (6.05, 0.85, 3.3)]
for (title, fc, ec, items), (x, y, hq) in zip(Q, pos):
    ax.add_patch(FancyBboxPatch((x, y), 5.2, hq, boxstyle='round,pad=0,rounding_size=0.12', fc=fc, ec=ec, lw=1.6))
    ax.text(x + 0.18, y + hq - 0.32, title, fontsize=13, weight='bold', color=ec)
    yy = y + hq - 0.62
    for code, txt, ev in items:
        lines = textwrap.wrap(f'{txt} [{ev}]', 55)   # patch bu (2026-12-17): larger text, same figure size
        ax.text(x + 0.18, yy, code, color=ec, fontsize=10.8, weight='bold', va='top')
        ax.text(x + 0.62, yy, '\n'.join(lines), fontsize=10.6, color=INK, va='top', linespacing=1.18)
        yy -= 0.1 + 0.218 * len(lines)
ax.text(6, 0.5, 'Entre corchetes: sección del artículo que documenta el factor. Estrategias que cruzan los cuatro cuadrantes: Tabla 1.',
        ha='center', va='center', fontsize=10, color=INK, weight='bold')
for ext in ('png', 'svg'):
    fig.savefig(f'{OUT}/stci_fig1_swot_es.{ext}', dpi=200, bbox_inches='tight', facecolor='white')
print('ok')
