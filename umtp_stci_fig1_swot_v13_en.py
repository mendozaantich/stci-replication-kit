"""Figure 1 of STCI article v1.3 (EN): evidence-coded SWOT. Output: fig/stci_fig1_swot_en.png/.svg"""
import os, textwrap
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fig')
INK, MUTE = '#1b2a33', '#5b6b74'
plt.rcParams.update({'font.family': 'DejaVu Sans'})
Q = [('STRENGTHS (internal)', '#e1f3e8', '#1d7a46', [
        ('S1', 'Peer-reviewed theoretical basis: Vuchic and Newell (1968); Wirasinghe and Ghoneim (1981)', '§2.1'),
        ('S2', 'τ and L calibrated with the agency\'s public data (level L1)', '§4'),
        ('S3', 'Evidence level declared for each input, with an inheritance rule', '§3'),
        ('S4', 'Robust downtown finding: 100% of simulations and 18 of 18 scenarios', '§6'),
        ('S5', 'Calibration lesson shown on the case itself: 55.9 → 41.8', '§8'),
        ('S6', 'Kit with digital fingerprints and a claim–evidence register', 'Annexes B and C')]),
     ('WEAKNESSES (internal)', '#fbe3e0', '#b3261e', [
        ('W1', 'Access speed at L0, with national values by mode (budget at L1): the input with the largest effect (±30% → 32.7 to 50.4)', '§6, §7.1'),
        ('W2', 'One-dimensional model, uniform demand and straight-line distances', '§9'),
        ('W3', 'Access read from charts (±2 points); 2 of 12 parking capacities official', '§7.2'),
        ('W4', 'Cut-offs calibrated in Orlando; a single pilot without retuning in another corridor', '§2.2, §9, Annex H'),
        ('W5', 'No external review yet', 'Document status')]),
     ('OPPORTUNITIES (external)', '#dcedf2', '#0b6e8a', [
        ('O1', 'Station-level data published every quarter by the CFCRC', '§7.2'),
        ('O2', 'Right of access to public records in Florida (Fla. Stat. §119.07) to obtain level-L2 data', '§7.7'),
        ('O3', 'Standardized public data in other agencies and regions (GTFS, NTD, LODES)', '§12')]),
     ('THREATS (external)', '#fbefd5', '#a86400', [
        ('T1', 'Sources that expire or change: GTFS timetables are replaced; current parking-use definition not confirmed', '§7.2'),
        ('T2', 'Model times mistaken for real minutes', '§2.2')])]
fig = plt.figure(figsize=(12, 9.6)); ax = fig.add_axes([0, 0, 1, 1]); ax.set_xlim(0, 12); ax.set_ylim(0, 9.6); ax.axis('off')
ax.text(6, 9.25, 'SWOT of the study, with evidence for each factor', ha='center', fontsize=17, weight='bold', color=INK)
ax.text(6, 8.88, 'Auditing SunRail station spacing with a classical model calibrated on public data', ha='center', fontsize=10.5, color=MUTE)
ax.text(3.35, 8.35, 'Helps the objective', ha='center', style='italic', color=MUTE, fontsize=11.5)
ax.text(8.65, 8.35, 'Hurts the objective', ha='center', style='italic', color=MUTE, fontsize=11.5)
ax.text(0.42, 6.25, 'Internal', rotation=90, va='center', style='italic', color=MUTE, fontsize=11.5)
ax.text(0.42, 2.5, 'External', rotation=90, va='center', style='italic', color=MUTE, fontsize=11.5)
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
ax.text(6, 0.5, 'In brackets: the article section that documents the factor. Strategies crossing the four quadrants: Table 1.',
        ha='center', va='center', fontsize=10, color=INK, weight='bold')
for ext in ('png', 'svg'):
    fig.savefig(f'{OUT}/stci_fig1_swot_en.{ext}', dpi=200, bbox_inches='tight', facecolor='white')
print('ok')
