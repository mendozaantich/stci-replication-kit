"""Preface figure of STCI article v1.3 (ES/EN): logic of the instrument and reading route.
Output: fig/stci_fig0_logic_{es,en}.png/.svg"""
import os, textwrap
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fig')
INK, MUTE = '#1b2a33', '#5b6b74'
GREY, BLUE, ORANGE, GREEN = ('#eef1f3', '#7b8a93'), ('#dcedf2', '#0b6e8a'), ('#fde9d7', '#c25e00'), ('#e1f3e8', '#1d7a46')
plt.rcParams.update({'font.family': 'DejaVu Sans'})
T = {
 'es': dict(
  title='Lógica del instrumento y ruta de lectura',
  a='A. Por qué hace falta', b='B. Ruta de lectura del artículo',
  boxes=[
   (GREY, 'Lo que queda fijo', 'Ubicación de las estaciones y distancia entre ellas (geometría publicada en el GTFS).'),
   (GREY, 'Lo que cambia', 'Dónde vive y trabaja la gente; cómo llega a la estación (a pie, bicicleta, bus, auto, llevada por otro, enlaces como el del aeropuerto); tiempo por parada; longitud del viaje.'),
   (ORANGE, 'Instrumento (STCI)', 'Compara cada segmento con la referencia clásica de ingeniería; declara el nivel de evidencia de cada dato; se recalcula cada trimestre con datos públicos.'),
   (GREEN, 'Salida', 'Señal de revisión por segmento (en banda o fuera; nivel 0 a 3) y el dato que falta. No es un veredicto sobre el servicio, la agencia ni el operador.')],
  route=[('§1', 'Contexto y FODA'), ('§2', 'Modelo de referencia'), ('§3', 'Instrumento y evidencia'), ('§4–6', 'Aplicación a SunRail'),
         ('§7', 'Acceso a las estaciones'), ('§8–9', 'Lección y alcance'), ('§10–12', 'Conclusiones y Etapa 2')],
  note='Gris: datos; dorado: aporte de este trabajo; verde: lo que entrega; azul: secciones de contexto y resultados. Elaborado por el autor.'),
 'en': dict(
  title='Logic of the instrument and reading route',
  a='A. Why it is needed', b='B. Reading route of the article',
  boxes=[
   (GREY, 'What stays fixed', 'Station locations and the distance between them (geometry published in the GTFS feed).'),
   (GREY, 'What changes', 'Where people live and work; how they reach the station (walking, cycling, bus, car, drop-off, links such as the airport one); time per stop; trip length.'),
   (ORANGE, 'Instrument (STCI)', 'Compares each segment with the classical engineering reference; declares the evidence level of every input; is recomputed each quarter with public data.'),
   (GREEN, 'Output', 'A review signal per segment (in band or not; level 0 to 3) and the missing data. Not a verdict on the service, the agency or the operator.')],
  route=[('§1', 'Context and SWOT'), ('§2', 'Reference model'), ('§3', 'Instrument and evidence'), ('§4–6', 'Application to SunRail'),
         ('§7', 'Station access'), ('§8–9', 'Lesson and scope'), ('§10–12', 'Conclusions and Stage 2')],
  note='Grey: data; gold: contribution of this work; green: what it delivers; blue: context and results sections. Prepared by the author.')}
for lang, t in T.items():
    fig = plt.figure(figsize=(12, 5.4)); ax = fig.add_axes([0, 0, 1, 1]); ax.set_xlim(0, 12); ax.set_ylim(0, 5.4); ax.axis('off')
    ax.text(6, 5.1, t['title'], ha='center', fontsize=16, weight='bold', color=INK)
    ax.text(0.3, 4.65, t['a'], fontsize=11.5, weight='bold', color=MUTE)
    w, gap, y, h = 2.6, 0.33, 2.45, 2.0
    for i, ((fc, ec), head, body) in enumerate(t['boxes']):
        x = 0.3 + i * (w + gap)
        ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle='round,pad=0,rounding_size=0.12', fc=fc, ec=ec, lw=1.6))
        ax.text(x + 0.15, y + h - 0.3, head, fontsize=11, weight='bold', color=ec if ec != GREY[1] else INK)
        ax.text(x + 0.15, y + h - 0.65, '\n'.join(textwrap.wrap(body, 31)), fontsize=9.6, color=INK, va='top', linespacing=1.3)
        if i < 3:
            ax.add_patch(FancyArrowPatch((x + w + 0.02, y + h / 2), (x + w + gap - 0.02, y + h / 2), arrowstyle='-|>', mutation_scale=16, color=INK, lw=1.4))
    ax.text(0.3, 1.95, t['b'], fontsize=11.5, weight='bold', color=MUTE)
    n = len(t['route']); rw = (11.4 - (n - 1) * 0.18) / n
    for i, (sec, lab) in enumerate(t['route']):
        x = 0.3 + i * (rw + 0.18)
        fc, ec = (ORANGE if sec in ('§3', '§7') else BLUE)
        ax.add_patch(FancyBboxPatch((x, 0.75), rw, 0.95, boxstyle='round,pad=0,rounding_size=0.1', fc=fc, ec=ec, lw=1.3))
        ax.text(x + rw / 2, 1.43, sec, ha='center', fontsize=10.5, weight='bold', color=ec)
        ax.text(x + rw / 2, 1.08, '\n'.join(textwrap.wrap(lab, 15)), ha='center', va='center', fontsize=8.8, color=INK)
    ax.text(6, 0.35, t['note'], ha='center', fontsize=9.5, color=MUTE, style='italic')
    for ext in ('png', 'svg'):
        fig.savefig(f'{OUT}/stci_fig0_logic_{lang}.{ext}', dpi=200, bbox_inches='tight', facecolor='white')
    plt.close(fig)
print('ok')
