// STCI article v1.3 — English content. Two passes: node → soffice PDF → python3 umtp_stage2_pages.py <pdf> stci_en_keys.json stci_en_pages.json → node
const fs = require('fs'); const crypto = require('crypto'); const path = require('path');
const { makeHelpers, build } = require('./umtp_stci_article_lib_apa');
const CL = require('./umtp_closing_lib');
const XR = CL.readX(path.join(__dirname, 'stci_en_xref.json')); const XREG = { terms: [], works: [] };
const { Paragraph, TextRun, TabStopType } = require('docx');
const L = {
  footerLegal: '© 2026 Jorge R. Mendoza A. CC BY-NC 4.0 license. Some rights reserved. Spanish original filed for U.S. copyright registration.',
  runningHead: '',
  legend: 'Legend',
  docSubject: 'Auditing station spacing on a commuter rail line with public data (SunRail)',
  docKeywords: 'station spacing; commuter rail; calibration; evidence levels; open public data; SunRail; STCI',
  langTag: 'en-US',
  lang: 'en', source: 'Source', reading: 'Reading note', q1: 'Measured against what?', q2: 'Are these real minutes?', q3: 'What is actually observed?',
  contents: 'Contents', tocNote: '',
  docTitle: 'Spacing–Time Coherence (STCI) v1.3 draft', docDesc: 'UMTP Stage 1 article',
  header: 'Spacing–Time Coherence · STCI · v1.3 draft', footer: '© 2026 Jorge R. Mendoza A. · CC BY-NC 4.0 · Page '
};
const HH = makeHelpers(L);
const { P, SRC, BUL, NUM, TABLE, READ, BOX, REFS, PB, COVER, SMALL, LEG } = HH;
const REG = { h: [], t: [], f: [], l: [] };
const LH2 = t => { REG.l.push(t); return HH.H2(t); };   // legal sub-headings: own index, not in the contents
const PF = path.join(__dirname, 'stci_en_pages.json');
const PAGES = fs.existsSync(PF) ? JSON.parse(fs.readFileSync(PF)) : {};
const key = t => t.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim().slice(0, 48);
const pg = t => (PAGES[key(t)] !== undefined ? String(PAGES[key(t)]) : '00');
const H1 = (t, o) => { REG.h.push([1, t]); return HH.H1(t, o); };
const H2 = t => { REG.h.push([2, t]); return HH.H2(t); };
const lab = c => { const m = c.match(/^\*\*((?:Table|Figure) [A-Z]?\d+)\.\*\*\s*(.*)$/); return m ? [m[1] + '.', m[2]] : null; };
const TCAP = c => { const m = lab(c); if (m) REG.t.push([m[0], m[1].replace(/\.$/, '')]); return HH.TCAP(c); };
const FIGURE = (n, w, c, mh) => { const m = lab(c); if (m) REG.f.push([m[0], m[1].split('. ')[0]]); return HH.FIGURE(n, w, c, mh); };
const IDX = (label, text, lvl) => new Paragraph({ tabStops: [{ type: TabStopType.RIGHT, position: 9350, leader: 'dot' }],
  indent: { left: lvl === 2 ? 400 : 0 }, spacing: { after: lvl === 1 ? 50 : 16, before: lvl === 1 ? 70 : 0 },
  children: [new TextRun({ text: (label ? label + ' ' : '') + text, bold: lvl === 1, size: lvl === 1 ? 19 : 18 }), new TextRun({ text: '\t' + pg(text), size: 18, bold: lvl === 1 })] });
const IDXHEAD = t => HH.IDXHEAD(t);   // house style D21
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(path.join(__dirname, f))).digest('hex').slice(0, 16);
const C = [];

// ---------- Cover ----------
C.push(...COVER({
  title: 'Spacing–Time Coherence on a Commuter Rail Corridor',
  subtitle: 'Calibrating a Classical Model with Public Data (SunRail, Orlando, Florida)',
  alt: 'Coherencia espaciamiento–tiempo en un corredor de tren de cercanías (original Spanish edition, filed for U.S. copyright registration)',
  affil: 'Florida, United States · ORCID https://orcid.org/0009-0002-7380-9532\nDOI https://doi.org/10.5281/zenodo.25361632',
  series: 'Urban Mobility Transformation Plan (UMTP) · Stage 1 · Professional article',
  version: 'Version 1.3, draft for review · November 23, 2026; revised December 17, 2026',
  notice: '© 2026 Jorge R. Mendoza A. Creative Commons Attribution-NonCommercial 4.0 International License (CC BY-NC 4.0), with an additional permission for free use by the U.S. public sector and academia; software under the PolyForm Noncommercial License 1.0.0. Some rights reserved. This English edition is the author\'s translation of the Spanish original, filed for registration with the U.S. Copyright Office on December 17, 2026. See "Legal Notices and Intellectual Property" at the end of this document.'
}));
C.push(PB());   // title page alone; author note from page 2 (patch w)

// ---------- TOC + glossary ----------


// ---------- Summary ----------
C.push(H1('Abstract'));
C.push(P('A classical result in transportation engineering states how far apart the stations of a line should be for passengers to lose the least time. That result is used to **design**: it is applied once, with assumed values, before construction. This article turns it into an instrument to **audit and monitor** an existing line, segment by segment, using the data the agency itself publishes and declaring the evidence level of every input. Applied to the 16 segments of SunRail (17 stations, 61 miles, from DeLand to Poinciana), the Spacing–Time Coherence Index (STCI) is **41.8 out of 100**. Only **3 of 16 segments** fall within the tolerance band; 11 fall below it (stations closer together than the reference) and 2 above it. The segment furthest from the reference is LYNX Central–Church Street, at **0.21 times** the reference spacing. The distinctive contribution is a **per-segment traffic light**: each segment gets a color by how far its access-plus-stops time departs from the model optimum, with a tolerance band, and that color is read together with a credibility grade; a data-quality index decides whether the traffic light can be issued. Two equally distant segments can thus call for different actions: one is reported as a finding and the other waits for station-level data. The result is **provisional**: time lost per stop and trip length are calibrated with agency data (level L1); access speed uses published speeds by mode (walking, bus and car) but not yet station-level data (level L0), and access budget has only corridor-level data (level L1). On method: with default values, the same index was 55.9 and its sensitivity analysis (49.1 to 59.0) looked robust. Calibrated with agency data, the value drops to 41.8, **outside that range**. A sensitivity interval built around assumptions is not a confidence interval. The input that moves the diagnosis most is **how people reach the station**: with public station-level parking and bus data, the index rises to 57.3.', { indent: { firstLine: 0 } }));
C.push(P('*Keywords:* station spacing; commuter rail; calibration; evidence levels; open public data; SunRail.'));
C.push(H2('Key Figures'));
C.push(TABLE(['Measure', 'Value', 'How to read it'], [
  ['Reference STCI', '41.8 (39.3 boardings-weighted)', 'Unitless 0–100 score; provisional while v is at L0'],
  ['Monte Carlo range (5th–95th percentile)', '33.4 – 51.3', 'Sensitivity to assumed inputs, not a confidence interval'],
  ['Segments in band / below / above', '3 / 11 / 2', 'Band = spacings whose time is within 5% of the optimum'],
  ['Segment furthest from reference', 'LYNX Central–Church Street: 0.21× the reference; 2.49× the optimal time, in the model', 'Position relative to the band, not real minutes'],
  ['Alerts that are decision criteria today', '0', 'An alert becomes a binding criterion only when its critical inputs are at level L2 or higher'],
  ['Dominant input', 'Access speed: station-level variant 57.3', 'Separate sensitivity; never averaged with the reference'],
  ['Traffic light: robust / probable / conditional / fragile', '3 / 1 / 11 / 1', 'Credibility grade of each color (Section 3.1)'],
  ['Data quality (DQ)', '0.56: provisional (low)', 'Minimum from 0 to 1 among the inputs; with DQ < 0.40 the traffic light is not issued (Section 3.2)'],
], [2.6, 2.8, 3.6]));
C.push(LEG([["STCI", "Spacing–Time Coherence Index, unitless score from 0 to 100"], ["v", "effective access speed to the station (mph)"], ["×", "times"], ["L0, L2", "evidence levels (Table 3)"], ["Band", "spacings whose model time is within 5% of the optimum"], ["5th–95th percentile", "values that leave out the lowest 5% and the highest 5% of the simulations"]]));
C.push(SRC('own calculation with the inputs of Table 6 (Sections 5 to 7; scripts of Table 12).'));
C.push(H1('Preface: The Problem This Work Addresses and How to Read It', { pageBreakBefore: true }));
C.push(P('**The problem.** A commuter rail line is planned and built once, and its stations stay fixed for decades. Their location responds to many factors, such as the available track (on many commuter rail systems, a right-of-way chosen long ago to serve freight; Yu et al., 2014), land, funding and the demand expected at the time; this work does not know or assess the criteria used to locate SunRail\'s stations. What does not stay fixed are the conditions under which people use the train: where they live and work, how they reach the station (on foot, by bicycle, by bus, by driving or being dropped off, or through links such as the airport one), how long each stop takes and how long the trip is.'));
C.push(P('**The practical question.** If those conditions change, are the distance between stations and the way people reach them still coherent? The question is not new: spacing is reviewed on bus lines in service, federal equity rules require monitoring the maximum distance between stops, and the appraisal of new schemes already grades the certainty of its assumptions. What the sources reviewed do not show is the combination of those pieces to audit an existing commuter rail line (Section 1.2).'));
C.push(SRC('TransitCenter (2019) and Furth and Rahbee (2000), stop review on lines in service; FTA (2012), monitoring of the distance between stops; DfT (2026), grading of assumptions. Details in Section 1.2.'));   // patch z
C.push(P('**What this work proposes.** A diagnostic and monitoring instrument: the Spacing–Time Coherence Index (STCI). It takes as its yardstick a classical result of transportation engineering, the spacing that minimizes the time a passenger loses reaching the station and stopping at intermediate stations (Section 2). It compares each actual segment with that reference, uses only public data with a declared evidence level (Section 3) and is recomputed periodically to detect changes (drift monitor). It is a first installment, kept separate on purpose: the diagnostic instrument and its data come first, and the responses a signal might open come later, in the second stage. Each part can thus be reviewed and corrected on its own, and an error in one does not invalidate the other.'));
C.push(SRC('Vuchic and Newell (1968), classical spacing result (Section 2.1). The instrument, its evidence levels and the drift monitor are the author\'s formulation (Section 3).'));   // patch z
C.push(P('**How to read the result.** The STCI gives a review signal, not a verdict. A segment outside the tolerance band indicates that one of the elements of the trip (the distance between stations, the access mode, the connections or the time per stop) is not at the balance the model considers optimal; it points to where to look and which data are missing to confirm it. It does not measure service quality, does not evaluate any agency, operator or contractor and does not forecast demand (Table 10). It is a reference guide: the optimum it compares against is that of a model, hypothetical, never developed or applied to the corridor. A segment outside the band is therefore not a criticism or a performance rating of anyone, but a place where the data deserve a closer look. It can be recomputed with future access or demand scenarios; that use belongs to the second stage of the project (Section 12). Finally, the causes the instrument brings to light may not be all of them: public data do not cover the whole phenomenon, and an urban corridor is an open system. This is not a formal caveat but an invitation: testing the result against one\'s own experience or against studies not cited here is the way to improve it.'));
C.push(P('**Who it is for.** For those who plan or evaluate public transit systems and need to know which segments to review first and which data to request, and for analysts in other cities who want to repeat the method with their own data (Annex B). No prior knowledge of the model is required: Section 2 explains its logic and the glossary, at the end, defines every term. Figure 1 summarizes the logic of the instrument and the order of the article.'));
C.push(...FIGURE('stci_fig0_logic', 6.4, '**Figure 1.** Logic of the Instrument and Reading Route. Grey: data; gold: contribution of this work; green: what it delivers; blue: context and results sections. Prepared by the author.'));
C.push(LEG([["STCI", "Spacing–Time Coherence Index, unitless score from 0 to 100"], ["GTFS", "General Transit Feed Specification, public format for stops, timetables and coordinates"], ["SWOT", "analysis of strengths, weaknesses, opportunities and threats"], ["level 0 to 3", "segment severity scale (Section 2.2)"]]));

C.push(PB());   // patch bt: author note after preface
C.push(...BOX('Author Note', [
  '**Disclosure and independence** (confirmed by the author; updated on December 11, 2026).',
  '**Independence.** This research is self-directed, independently funded and conducted outside any employment function. No organization provided information, data, advice or review beyond what it publishes for the public. All data used are public and are cited in the References.',
  '**Funding.** This research did not receive any specific grant from funding agencies in the public, commercial or not-for-profit sectors.',
  '**Endorsement.** The views, methods and conclusions are solely the author\'s and do not represent the official position of any institution, agency, company or body. Mention of any of them does not imply that it has reviewed, approved or endorsed this work. The only assistance received was from a language model, Claude (Anthropic), in drafting, structuring, translation, formatting, computation scripts, figures, verification and analytical reconciliation; the author reviewed the results and is solely responsible for the content.',
  '**Competing interests.** The author offers commercial licenses for this work and its software, and for *When Problems Collide* (version 1.7), a separate work cited for the second stage of this project, and its reference software (Seamwise). This article does not depend on that work, and none of its results are derived from it. The author declares no other financial interests related to this work.',
  '**Sources.** Every figure comes from information published for the general public, cited with dates: SunRail and Central Florida Commuter Rail Commission web pages and documents, data from the Florida Department of Transportation, the Federal Transit Administration and the U.S. Census Bureau, and published literature. Field observation is admitted only in public spaces, with a documented method. Nothing observed or obtained in non-public areas, or from internal information of any organization, is used.',
  '**Scope.** The work describes the geometry of a public network against a classical model. It is an optimization reference guide against a hypothetical model optimum that has not been developed or applied to the corridor; it is not a critique or a performance-rating method. It does not evaluate any agency, operator or contractor, and it does not assess any contract.',
  '**Use of artificial intelligence.** The work was conceived and directed by the author. A language model (Claude, by Anthropic) assisted with drafting, structuring, translation, formatting, computation scripts, figures, verification and analytical reconciliation. The author reviewed the content and is solely responsible for it. The AI system is not an author or co-author.'
]));

// ---------- contents and lists (patch bp: after abstract and preface) ----------
const IDXPOS = C.length;
const H_FRONT = REG.h.length;   // headings before the contents are not listed in it

// ---------- 1 ----------
C.push(H1('1. Introduction', { pageBreakBefore: true }));
C.push(H2('1.1 Context'));
C.push(P('On a transit line, station spacing determines two components of passenger time that move in opposite directions: the access distance to the station, which grows with spacing, and the number of intermediate stops, which shrinks with it. The spacing that balances both components has a classical solution (Vuchic & Newell, 1968). Once stations are built their location is fixed, while the inputs of that balance (how people reach the station, how long each stop takes and the mean trip length) can change over time.'));
C.push(H2('1.2 Background and Scope of the Review'));
C.push(P('Whether a line\'s spacing is right is an old question. The sources reviewed approach it from five fronts, and this work takes something from each:'));
C.push(...BUL([
  '**Optimization for design.** Vuchic and Newell (1968) derived the spacing that minimizes travel time on rapid transit lines; Wirasinghe and Ghoneim (1981) extended it to many-to-many demand; Permut (1978) compared two spacings for a proposed line in Chicago; and Wu and Levinson (2021) sought the spacing that maximizes accessibility. These are models for designing new lines or generic models. This work takes the reference s* from them.',
  '**Review of existing lines.** Bus stop consolidation (*bus stop balancing*) is practiced by U.S. agencies such as those of San Francisco and Portland (TransitCenter, 2019), and Furth and Rahbee (2000) applied dynamic programming to an existing route in Boston (400 m optimal against 200 m existing). It applies to buses and uses each agency\'s thresholds. On commuter rail, feasibility studies for a new station compare spacing with published guidelines, access surveys and the time cost of each added stop, one station at a time (AECOM & The Lakota Group, 2018); and Li and Yoon (2025) optimized which stations an express service serves on an existing commuter line (Gyeongin, between Seoul and Incheon), calibrated with fare-card data: they optimize operations, not audit spacing or grade the evidence of the inputs. A review of the five largest U.S. commuter rail agencies found no spacing guidelines of their own; guidelines published by states and other bodies range from 2 to 10 miles, the Florida Department of Transportation\'s (FDOT) from 2 to 8 (AECOM & The Lakota Group, 2019). This work takes the idea of reviewing a line in service.',
  '**Mandatory periodic monitoring.** FTA Circular C 4702.1B requires large operators to set service-availability standards, which may include the maximum distance between stops or stations, and to monitor them at least every three years (FTA, 2012). Its purpose is equity: it measures coverage, not whether stations are too close together. This work takes the periodicity.',
  '**Measurement with open data.** Devunuri et al. (2024) measured the bus stop spacing of 539 U.S. operators from GTFS with an open-source tool. It is descriptive, with no comparison to an optimum. This work takes GTFS as the source of the geometry.',
  '**Grading uncertainty.** The UK transport appraisal guidance classifies each forecasting assumption from "near certain" to "hypothetical" and uses it to decide what enters the core scenario (DfT, 2026). It applies to new schemes, not to monitoring an existing service. This work adapts that idea in evidence levels L0 to L3. In environmental assessment, van der Sluijs et al. (2005) crossed the sensitivity of each parameter with the strength of its pedigree (the quality of the process that produced each data item) in a diagnostic diagram and used a traffic-light analogy for the pedigree; it is the closest antecedent found for joining result, color and data quality, but it does not address spacing or a line in service.',
]));
C.push(P('The sources reviewed contain no work that brings these pieces together for an existing commuter rail line: a segment-level optimal reference, an evidence level per input that decides whether an alert is binding, and periodic recomputation with public data. The documented search in Annex G (ten strings, December 10, 2026) did not find one either. It is not a systematic review in bibliographic databases; this article therefore does not claim that such a combination does not exist.'));
C.push(H2('1.3 Objective, Question and Contribution'));
C.push(P('**Objective.** To turn the classical reference spacing into an instrument for auditing an existing line, segment by segment, with public data and with the evidence level of each input declared.'));
C.push(P('**Question.** Is the geometry of SunRail\'s 16 segments coherent with the access-plus-stops time that the classical model minimizes, when each input is calibrated with public data and its evidence level is declared?'));
C.push(P('**Contribution.** It is one of integration and application, not new theory: (1) a per-segment traffic light that turns the classical optimal spacing, intended for design, into an instrument for auditing an operating commuter rail line: ratio to the reference, tolerance band, four severity levels with color and direction, and a credibility grade per diagnosis; the novelty claimed is that combination, not the traffic light itself; the STCI summarizes the corridor and the coverage-gap alerts complete the reading (Section 3.1); (2) the adaptation of uncertainty grading into an evidence-level rule that decides when a result is provisional and when an alert can be a binding criterion, with a data-quality index adapted from the pedigree matrix that decides whether the traffic light is issued (Section 3.2); (3) two findings from the case: calibrating with agency data moves the index outside the range that sensitivity on assumptions seemed to guarantee, and the dominant input is station access; and (4) a replication kit with public data and scripts identified by their digital fingerprint (Annex B).'));
C.push(H2('1.4 Data and Approach'));
C.push(P('All data are public: the agency timetable in GTFS format (General Transit Feed Specification), published by the Florida Department of Transportation (FDOT); the annual profiles of the National Transit Database (NTD) of the Federal Transit Administration (FTA); the LODES home-to-work flows (LEHD Origin-Destination Employment Statistics) of the U.S. Census Bureau; and the board packets of the Central Florida Commuter Rail Commission (CFCRC). The approach is continuous improvement following the DMAIC cycle (define, measure, analyze, improve and control; Montgomery, 2020, Ch. 2; de Mast & Lokkerbol, 2012): measure first, separate what is measured from what is assumed, and only then decide.'));
C.push(H2('1.5 Study Context: SWOT and Strategy Matrix'));
C.push(P('To situate the study, a SWOT analysis separates the internal factors of the work (strengths and weaknesses) from the external ones (opportunities and threats), and is crossed into a strategy matrix (Weihrich, 1982): SO strategies use strengths to take advantage of opportunities; WO strategies use opportunities to overcome weaknesses; ST strategies use strengths to reduce threats; and WT strategies reduce weaknesses and threats at the same time. SWOT is a widely used qualitative tool and has been the subject of academic review (Helms & Nixon, 2010).'));
C.push(P('For it to work here as a method and not as a list of opinions, three rules apply: (1) each factor cites the section of the article that documents it; (2) each weakness and each threat has a strategy with an action, a place and a status; and (3) no factor is declared resolved until the evidence that resolves it exists. Figure 2 presents the factors and Table 1 the strategies.'));
C.push(...FIGURE('stci_fig1_swot', 6.4, '**Figure 2.** SWOT of the Study, With Evidence for Each Factor. In brackets, the article section that documents each factor. Prepared by the author from the information in this article.'));
C.push(LEG([["S1–S6, W1–W5, O1–O3, T1–T2", "numbered strengths, weaknesses, opportunities and threats"], ["[§…]", "article section that documents the factor"], ["τ", "time lost per stop"], ["L", "mean trip length"], ["L0, L1, L2", "evidence levels (Table 3)"], ["CFCRC", "Central Florida Commuter Rail Commission"], ["GTFS", "General Transit Feed Specification, public format for stops, timetables and coordinates"], ["NTD", "National Transit Database of the FTA"], ["LODES", "home-to-work flows from the U.S. Census Bureau"], ["Fla. Stat.", "Florida Statutes"]]));
C.push(...TCAP('**Table 1.** Strategy Matrix: Response to Each Weakness and Threat.'));
C.push(TABLE(['Factor', 'Cross', 'Action', 'Where', 'Status', 'Expected result'], [
  ['W1 Access at L0', 'WO (W1 × O2)', 'Obtain official capacities, use definition and transfers; bring v and B to L2', '§7.7; R4, R5', 'Declared and bounded (provisional result; variant Q separate). Conversion in Stage 2', 'Strength: critical inputs at L2 and binding alerts'],
  ['W2 One-dimensional model, straight line', 'WO (W2 × O3)', 'Demand-weighted version (LODES) with network distances', '§9; R7', 'Declared. Conversion in Stage 2', 'Strength: model with actual demand'],
  ['W3 Access read from charts', 'WO (W3 × O1, O2)', 'Request capacities and use definition; publish both with the chart', '§7.2; R5', 'Declared (reading note of Table 8). Conversion in Stage 2', 'Strength: access data at L2'],
  ['W4 Calibrated only in Orlando', 'WO (W4 × O3)', 'Run the kit on a second corridor without retuning tolerance or cut-offs', '§12; R6; Annex H', 'Pilot done (Annex H). Full validation in Stage 2', 'Strength: validity beyond Orlando'],
  ['W5 No external review', 'WT (W5 × T2)', 'Peer review or review by an external panel', 'Before publication', 'Pending (author)', 'Strength: independent review'],
  ['T1 Sources that expire', 'ST (S6 × T1)', 'Archive data snapshots with date and digital fingerprint', 'References; Annex B', 'Pending (author); access dates already declared', 'Strength: full reproducibility'],
  ['T2 Model minutes', 'ST (S3 × T2)', 'Expression rule, Table 2 and reading notes', '§2.2', 'Mitigated in this version', 'Low risk'],
  ['SO1', 'SO (S2, S3 × O1)', 'Quarterly drift monitor with the public packets', '§3', 'Designed; thresholds in Stage 2', 'Continuous monitoring of the diagnosis'],
  ['SO2', 'SO (S6 × O3)', 'Replication of the kit in other agencies', '§12; R6', 'Stage 2', 'Tested transfer'],
], [1.5, 1.1, 2.3, 1.0, 1.9, 1.7], { size: 14, keep: false }));
C.push(LEG([["S, W, O, T + number", "strength, weakness, opportunity or threat of Figure 2"], ["SO, WO, ST, WT", "crosses of the strategy matrix (Weihrich, 1982)"], ["×", "cross between two factors"], ["§", "article section"], ["R4 to R7", "recommendations of Table 11"], ["v, B", "access speed and access budget"], ["L0, L2", "evidence levels: assumption; station-level public data (Table 3)"], ["LODES", "home-to-work flows from the U.S. Census Bureau"], ["Variant Q", "station-level access speed (Section 7.4)"]]));
C.push(SRC('author\'s elaboration from Figure 2 and the sections cited in the «Where» column; strategy matrix after Weihrich (1982).'));
C.push(P('**Reading the matrix.** Of the seven weaknesses and threats, one is mitigated within this article (T2); four are declared and bounded, and their conversion into strengths belongs to Stage 2 (W1 to W4; for W4 a pilot is already in Annex H); and two depend on actions by the author before publication (W5 and T1). None is declared resolved. The one with the largest effect on the result is W1, and its conversion depends on opportunity O2.'));
C.push(H2('1.6 Structure of the Article'));
C.push(P('Section 2 presents the classical model and the index; Section 3, the contribution: evidence levels, per-segment traffic light and data-quality index; Section 4, data and calibration; Section 5, results; Section 6, robustness; Section 7, station access as the dominant uncertainty; Section 8, the calibration lesson; and Section 9, scope and limits. Sections 10 and 11 give the conclusions and recommendations, and Section 12 future work. Section 1.5 situates the study with a SWOT and its strategy matrix. The relationship to other works by the author, the references, the annexes, the glossary of technical terms and the index of works cited follow; the legal notices (license, how to cite and liability) close the document. Before the abstract, the Preface explains the problem, the approach and the reading route (Figure 1).'));

// ---------- 2 ----------
C.push(H1('2. The Model'));
C.push(H2('2.1 The Classical Reference Model'));
C.push(P('**What it is.** The reference spacing s\\* = √(4·v·L·τ) is the classical result for the station spacing that minimizes passenger time. Wider spacing lengthens the trip to the station; narrower spacing adds stops to the ride. The two effects balance at s\\*. Vuchic and Newell (1968) derived it for one-dimensional rapid-transit lines; Wirasinghe and Ghoneim (1981) extended it to many-to-many demand.'));
C.push(LEG([["s\\*", "reference spacing that minimizes passenger time (mi)"], ["v", "effective access speed to the station (mph)"], ["L", "mean rail trip length (mi)"], ["τ", "time lost per intermediate stop; in the formula it is in hours (minutes ÷ 60)"], ["4", "constant of the derivation: with a station every s miles, the mean distance to the station is s/4"]]));
C.push(P('**What the classical model does.** It gives an optimal spacing for design, from assumed values of access speed, trip length and time lost per stop. It is used once, before construction.'));
C.push(P('**What it does not do.** It does not audit an existing line. It does not say how far each actual segment is from the optimum. It does not record how reliable each input is. It is not rerun when behavior changes: how people reach the station, stop times or trip lengths.'));
C.push(SRC('Vuchic and Newell (1968) and Wirasinghe and Ghoneim (1981), scope of design models; Yu et al. (2014), use of analytical models for initial screening.'));   // patch z
C.push(P('**What this index adds.** The distance from the optimum segment by segment; calibration of each input with public data and a declared evidence level; a severity scale and alerts; and periodic reruns through a drift monitor. Analytical models of this kind are considered suited to early screening and conceptual decisions, not to solving a real network in detail (Ceder & Wilson, 1986, cited in Yu et al., 2014); that is why the index delivers review signals, not solutions.'));
C.push(P('**Further reading.** The derivation, its assumptions and its extensions are in the two sources cited; readers who want to verify or go deeper should consult them. This article uses the result and does not develop its theory beyond this section.'));
C.push(SRC('Vuchic and Newell (1968); Wirasinghe and Ghoneim (1981). Full references at the end.'));
C.push(H2('2.2 How the Index Works'));
C.push(P('For each segment between two stations, the model computes the time a passenger loses reaching the station and stopping at intermediate stations: f(s) = s/(4·v) + (L/s)·τ. The first term grows with spacing (the station is further away); the second shrinks (fewer stops). Its minimum is s*.'));
C.push(LEG([["f(s)", "time a passenger loses in the model: access to the station plus intermediate stops (hours)"], ["s/(4·v)", "access time: mean distance s/4 at speed v"], ["(L/s)·τ", "stop time: L/s intermediate stops per trip, τ at each"], ["s, v, L, τ", "as in Section 2.1"]]));
C.push(SRC('access–stop trade-off of Vuchic and Newell (1968), in the simplified form used in this article (uniform demand along L; Section 2.1). Access is counted only at the origin, as in the case of Vuchic and Newell (1968), where the population travels to one central point: egress at the destination does not enter f(s). Its minimum gives s* = √(4·v·L·τ).'));   // patch z
C.push(...BUL([
  '**Tolerance band.** A spacing is accepted if its time is within 5% of the optimum. That is equivalent to s between 0.73 and 1.37 times s*.',
  '**Excess.** e = (s/s\\* + s\\*/s)/2 − 1. The segment\'s time ratio, in the model, is 1 + e.',
  '**Severity scale.** Level 0 if e ≤ 5% (in band); level 1 if 5% < e ≤ 10% (monitor); level 2 if 10% < e ≤ 15% (review before committing capital); level 3 if e > 15% (mandatory analysis). A value equal to a cut-off takes the lower level.',
  '**Segment score.** c = max(0, 1 − e/0.25). The STCI is the mean of c over the 16 segments, times 100.',
  '**Coverage-gap alert (GAP).** Triggered when the middle of the segment lies beyond the reach of both stations: s > 2·v_cap·B, where v_cap is the speed of the fastest access mode assumed at the station (bicycle at 13.5 mph at small stations, the midpoint of the 12-to-15-mph range in the Transit Capacity and Quality of Service Manual, National Academies, 2026, p. 4-25; car at 26.6 mph at the others, Bricka et al., 2024; level L0).',
  '**Combination rule.** A segment takes the parameters of the end station with the lower access speed, which is the more conservative choice.',
]));
C.push(LEG([["e", "excess time of the segment over the optimum, in the model (0.05 = 5%)"], ["s/s\\*", "spacing ratio (1 = equal to the reference)"], ["1 + e", "time ratio against the optimum, in the model"], ["0.73 and 1.37", "ratios s/s\\* at which e = 5% (band limits)"], ["c", "segment score, from 0 to 1"], ["0.25", "e_max: excess at which the score reaches 0"], ["STCI", "100 × mean of c over the 16 segments"], ["GAP", "coverage-gap alert between two stations"], ["v_cap", "speed of the fastest access mode assumed at the station (mph)"], ["B", "access budget; in the formula it is in hours (minutes ÷ 60)"], ["2·v_cap·B", "joint reach of the two end stations (mi)"]]));
C.push(SRC('design values set by the author, with no external source: 5% tolerance, severity cuts of 5, 10 and 15%, score cut of 25% and combination rule; assigning the fastest access mode to each station size is also the author\'s choice. Their effect on the result is tested in Section 6 (Table 6, "Decision" rows).'));   // patch z
C.push(...READ('The excess and the time ratio are measured against the spacing-dependent part of the trip (access plus stops) at the optimum, not against the full door-to-door trip.',
  'No. They are model times with uniform demand along L. Only near the band (levels 0–2) are they translated into indicative minutes.',
  'The length of each segment (agency geometry). Everything else is inferred from that geometry and from the inputs v, L and τ.'));
C.push(P('This article applies an expression rule so that no figure is misread: the main figure is the spacing ratio s/s*, because it is observed geometry; the time ratio is written "× the optimum, in the model"; the excess as a percentage is used only for the severity cut-offs and small values; and minutes are given only for segments near the band. Table 2 applies the three reading questions to each calculation.'));
C.push(...TCAP('**Table 2.** What Each Calculation of the Index Measures.'));
C.push(TABLE(['Calculation', 'Against what?', 'Real minutes?', 'What is observed?'], [
  ['s* (reference)', 'Optimum for the station\'s v, L and τ', 'No (distance)', 'Nothing: model value'],
  ['s/s*', 's*', 'No (ratio of distances)', 'The segment length (GTFS)'],
  ['Band 0.73–1.37 s*', 'Time within 5% of the optimum', 'No', 'Nothing: chosen tolerance'],
  ['1 + e', 'Access plus stops at the optimum', 'No: model time', 'Inferred'],
  ['Δt = e·f(s*)', 'Minutes per passenger in the model', 'Indicative, levels 0–2 only', 'Not observed'],
  ['Level 0–3', 'Cut-offs of e at 5/10/15%', 'No', 'Ordinal class'],
  ['STCI', 'Mean of segment scores', 'No: unitless score', 'Not observed'],
  ['Weighted STCI', 'Boardings at the end stations', 'No', 'Boardings are observed'],
  ['GAP alert', 'Access cap 2·v_cap·B', 'No', 'The spacing; the cap uses assumed v_cap and B'],
  ['Monte Carlo', 'Assumed spread of inputs', 'No', 'Sensitivity range, not confidence'],
], [1.6, 2.4, 1.8, 2.4]));
C.push(LEG([["s", "actual spacing between two consecutive stations (mi)"], ["s\\*", "reference spacing, the model optimum (mi)"], ["s/s\\*", "spacing ratio (1 = equal to the reference)"], ["v", "effective access speed to the station (mph)"], ["L", "mean rail trip length (mi)"], ["τ", "time lost per intermediate stop (min)"], ["1 + e", "time ratio against the optimum, in the model"], ["Δt = e·f(s\\*)", "minutes per passenger in the model: excess times the access-plus-stops time at the optimum"], ["f(s\\*)", "f evaluated at the optimum (Section 2.2)"], ["v_cap, B", "speed of the fastest access mode and access budget"], ["GAP", "coverage-gap alert between two stations"], ["GTFS", "General Transit Feed Specification, public format for stops, timetables and coordinates"], ["STCI", "Spacing–Time Coherence Index, unitless score from 0 to 100"]]));
C.push(SRC('author\'s elaboration from the model of Section 2 (Vuchic and Newell, 1968) and the index rules (Section 2.2).'));
C.push(P('Figure 3 shows the full sequence: which part is the classical model, what the index adds, and where citable results are separated from provisional ones.'));
C.push(...FIGURE('stci_fig2_flow', 4.9, '**Figure 3.** How the Classical Model Is Applied in Stage 1. Blue: classical model; gold: STCI contribution; grey: data. Decision 8 separates citable results from provisional ones. Source: author\'s elaboration; classical model of Vuchic and Newell (1968).'));
C.push(LEG([["GTFS", "General Transit Feed Specification, public format for stops, timetables and coordinates"], ["s", "actual spacing between two consecutive stations (mi)"], ["s\\*", "reference spacing, the model optimum (mi)"], ["v", "effective access speed to the station (mph)"], ["τ", "time lost per intermediate stop (min)"], ["L", "mean rail trip length (mi)"], ["B", "access time budget to the station (min)"], ["L0–L3", "evidence levels: L0 assumption; L1 regional or agency-wide public data; L2 station-level public data; L3 field observation (Table 3)"], ["f(s)", "access-plus-stops time (Section 2.2)"], ["1 + e", "time ratio; e = excess"], ["GAP", "coverage-gap alert between two stations"], ["STCI", "Spacing–Time Coherence Index, unitless score from 0 to 100"]]));

// ---------- 3 ----------
C.push(H1('3. The Contribution: From Formula to Instrument'));
C.push(P('The formula is classical (Section 2.1). The contribution of this article is its operationalization: the instrument requires a declaration, for every station and every input, of where the value comes from and how reliable it is (Table 3).'));
C.push(...TCAP('**Table 3.** Evidence Levels.'));
C.push(TABLE(['Level', 'Meaning', 'Example on this corridor'], [
  ['L0', 'Default, assumption or value borrowed from elsewhere', 'Access speed by station size, taken from national sources (3, 13.5 or 26.6 mph)'],
  ['L1', 'Regional or agency-wide public data', 'τ = 3.0 min from the published timetable (GTFS); L = 16.8 mi from the agency annual profile (NTD); B = 10 min from SunRail catchment areas'],
  ['L2', 'Station-level public data', 'Parking use and bus counts by station (CFCRC packets), with official capacities'],
  ['L3', 'Field observation in public spaces, with a documented method', 'Peak-hour count of how people reach a station (Stage 2)'],
], [0.8, 3.4, 5]));
C.push(LEG([["L0–L3", "evidence levels: L0 assumption; L1 regional or agency-wide public data; L2 station-level public data; L3 field observation (Table 3)"], ["τ", "time lost per intermediate stop (min)"], ["L", "mean rail trip length (mi)"], ["B", "access time budget to the station (min)"], ["GTFS", "General Transit Feed Specification, public format for stops, timetables and coordinates"], ["NTD", "National Transit Database of the FTA"], ["CFCRC", "Central Florida Commuter Rail Commission"], ["mi, min, mph", "miles, minutes, miles per hour"]]));
C.push(...BUL([
  '**Inheritance rule.** A result inherits the lowest level among its critical inputs (v, τ and B). With any of them at L0, the result is published as provisional.',
  '**Decision rule.** An alert becomes a binding criterion of a decision gate only when its critical inputs are at L2 or higher. Until then it is a mandatory review point.',
  '**Observation rule.** Field observation is admitted only in public spaces, as any member of the public, with date, time, place, method and observer recorded, and repeatable by another person. Third-party testimony requires consent, anonymity and a fixed set of questions.',
  '**Drift monitor.** The index is recomputed every quarter with the commission\'s public packets; a drop of more than 5 points, or a change of level in two or more segments, triggers a review (proposed rule; its thresholds are calibrated in the second stage).',
]));
C.push(SRC('the author\'s adaptation of the assumption grading of DfT (2026) (Section 1.2). The decision and observation rules and the drift-monitor thresholds are the author\'s; the thresholds are a proposal to be calibrated in the second stage.'));   // patch z
C.push(H2('3.1 The Per-Segment Traffic Light'));
C.push(P('The classical model gives one number per station type (Section 2.1): on this corridor, 3.2 miles at small stations, 6.7 at medium stations and 9.5 at large stations (Section 4). Comparing each segment with that number alone is misleading, because near the optimum time is not very sensitive to spacing: a segment between 0.73 and 1.37 times the reference loses, in the model, 5% or less time. Maitland–Winter Park, for example, measures 0.84 times the reference ("16% shorter") and its access-plus-stops time is 1.02 times the optimum, in the model.'));
C.push(SRC('own calculation with the inputs of Table 6 (scripts of Table 12); band and levels: Section 2.2.'));
C.push(P('The **per-segment traffic light** turns the reference into an audit reading in five steps (Figure 4): (1) the s/s\\* ratio of each segment, with the s\\* of its station with the lower access speed; (2) the deviation e and the tolerance band; (3) one color per severity level (Section 2.2): green, level 0, in band; light green, level 1, monitor; amber, level 2, review before committing capital; red, level 3, mandatory analysis; (4) the direction: ▼ below the band (stations closer together than the reference) or ▲ above (further apart); and (5) the reading with the credibility grade of the diagnosis. The novelty claimed is not the traffic light itself, which is common visual-management practice, but the combination of three elements: a tolerance band derived from the classical model, one color per segment and a credibility grade per diagnosis. That combination was not found in the sources reviewed (Section 1.2); the review is not systematic. The four stages in Figure 4 follow the plan–do–check–act cycle: configure corresponds to plan; diagnose, to do; calibrate, to check; and audit, to act (Montgomery, 2020). The audit is the review that closes the cycle: an authorized user approves, categorizes or discards each session. Only approved or categorized sessions form the reference historical line and feed back into the database; the others stay in the general history with their status, so they do not contaminate later diagnoses. The general history accepts prior filters by the variables the user chooses; only sessions with the same thresholds are compared (Annex G), and with fewer than eight comparable sessions the comparison is declared inconclusive.'));
C.push(SRC('author\'s elaboration; plan–do–check–act cycle: Montgomery (2020). The correspondence with the DMAIC cycle and the color palette are explained in Annex E.'));
C.push(...FIGURE('stci_fig7_config', 6.5, '**Figure 4.** Instrument Configuration in Four Stages and the Per-Segment Traffic Light. Solid border: fixed structure; dashed border: data that is replaced by data of a better level. Green, light green, amber and red show status only; grey: inconclusive result. Prepared by the author.', 650));
C.push(LEG([['s', 'actual spacing between two consecutive stations (mi)'], ['s\\*', 'reference spacing, model optimum (mi)'], ['τ', 'time lost per intermediate stop (min)'], ['L', 'mean rail trip length (mi)'], ['v', 'effective access speed to the station (mph)'], ['v_cap', 'speed that sets the maximum access reach (mph)'], ['B', 'access time budget (min)'], ['e', 'additional time over the optimum, in the model (0.05 = 5%)'], ['c', 'segment score, from 0 to 1'], ['e_max', 'excess at which the score reaches 0 (0.25)'], ['DQ', 'data-quality index (Section 3.2)'], ['q', 'quality of one input, from 0 to 1'], ['P1, P2, P3', 'credibility tests (Section 3.1)'], ['FC, FA', 'calibration and audit factors (Annex E)'], ['L0, L1, L2', 'evidence levels (Table 3)'], ['GTFS', 'General Transit Feed Specification, public format for stops and timetables'], ['▼, ▲', 'below or above the band']]));
C.push(P('**Credibility grade.** Each diagnosis is tested in three ways: P1, the percentage of Monte Carlo simulations that keep it (Section 6); P2, how many of the 18 structural scenarios keep it (Annex D); and P3, whether it holds with the access speed estimated by station from public data under both specifications (variant Q, Section 7.4: other modes on foot, or bus at 13.5 mph). Robust: P1 ≥ 95%, P2 = 18 of 18 and P3. Probable: P1 ≥ 90%, P2 ≥ 13 of 18 and P3. Fragile: P1 < 80% and P2 < 9 of 18. The P2 cut-offs keep the proportions of the 16-scenario version (all; 11/16; 8/16). Conditional: the rest. The thresholds are the author\'s proposal. The failing test shows which data to obtain: if P3 fails, station-level access speed; if P2 fails, the structural assumptions of Annex D; if P1 fails, the input ranges. Table 4 combines the color with the grade.'));
C.push(...TCAP('**Table 4.** Reading the Traffic Light: Color by Credibility Grade.'));
C.push(TABLE(['Color', 'Robust or probable (solid fill)', 'Conditional (hatched)', 'Fragile (outline)'], [
  ['Green', 'Coherent with the model; recomputed in the periodic cycle', 'In band under the current assumptions; not used as proof of coherence', 'Not reported'],
  ['Light green or amber', 'Citable finding with its range; amber: review before committing capital', 'Provisional: first, the L2 data for the input that moves it', 'Not reported'],
  ['Red', 'Citable finding; mandatory analysis of its causes', 'Provisional: the mandatory analysis starts by obtaining the L2 data that moves it', 'Not reported; only as a data question'],
], [1.5, 2.6, 2.6, 1.6], { size: 16 }));
C.push(LEG([['L2', 'evidence level: station-level public data (Table 3)'], ['Citable finding', 'result that can be reported; it is not a binding criterion while its critical inputs are below L2 (decision rule)']]));
C.push(SRC('author\'s elaboration; levels and actions: Section 2.2; decision rule: Section 3.'));
C.push(...BUL([
  '**What a color does not mean.** Red does not mean "inefficient" or that a station is redundant: it means that, with the declared inputs, the segment is far from the optimum of a model that measures only access-plus-stops time.',
  'The model does not include land use, transfers, trip generators, equity or track constraints. The "mandatory analysis" of level 3 consists precisely of examining those causes.',
  'Green does not mean "well placed": it means coherent with the model under those inputs. No color rates the service or its operator (Table 10).',
]));
C.push(SRC('author\'s elaboration from Sections 2.1, 2.2 and 9.'));
C.push(H2('3.2 Data-Quality Index'));
C.push(P('**Preamble.** The pedigree matrix of the NUSAP system rates how each number was produced, with declared criteria and ordinal scores (Funtowicz & Ravetz, 1990). Life cycle assessment adapted it as a data-quality matrix, with indicators scored from 1 (best) to 5 (worst) (Weidema & Wesnæs, 1996); the U.S. Environmental Protection Agency version sets, for example, the age cut-offs at less than 3, 6, 10 and 15 years (Edelen & Ingwersen, 2018). The method ranks data by their support; it does not turn quality into a probability or replace sensitivity analysis. For depth, see those sources.'));
C.push(P('The instrument adapts that matrix with four criteria per input, scored from 1 to 5: **evidence level** (L3 = 1; L2 = 2; L1 = 3; L0 = 4; undocumented = 5); **age** relative to the year of application (under 3 years = 1; under 6 = 2; under 10 = 3; under 15 = 4; unknown, or 15 or more = 5); **granularity** (station = 1; corridor or agency = 2; regional or state = 3; national = 4; other area = 5); and **verifiability**, by the grade in Annex C (primary with a locator, or derived with a kit script = 1; primary without a locator = 2; secondary = 3; no public document = 4; no source = 5). The quality of each input is q = mean of (5 − score)/4, from 0 to 1. The instrument index, DQ, is the minimum q among the traffic-light inputs (s, τ, L and v), consistent with the inheritance rule. The ladder uses the STCI cut-offs (Annex E): DQ ≥ 0.80, conclusive; 0.60 to 0.80, provisional (high); 0.40 to 0.60, provisional (low); below 0.40, inconclusive: the traffic light is not issued and the segments are shown in grey. Table 5 applies the index to SunRail.'));
C.push(SRC('the author\'s adaptation of Funtowicz and Ravetz (1990), Weidema and Wesnæs (1996) and Edelen and Ingwersen (2018); the level and verifiability criteria, the use of the minimum and the ladder are the author\'s.'));
C.push(...TCAP('**Table 5.** Data Quality of Each Input on SunRail.'));
C.push(TABLE(['Input', 'Data (year)', 'Level', 'Age', 'Granularity', 'Verifiability', 'q'], [
  ['s, spacing', 'GTFS of FDOT/SunRail (2026)', '2', '1', '1', '1', '0.94'],
  ['τ, time per stop', 'GTFS timetable (2026), regression', '3', '1', '2', '1', '0.81'],
  ['L, trip length', 'Agency NTD (2022–2023)', '3', '2', '2', '1', '0.75'],
  ['v, access speed', 'Capacity manual (2026), NTD (2024), NHTS (2022)', '4', '2', '4', '1', '0.56'],
  ['v_cap, reach', 'Capacity manual (2026), NHTS (2022)', '4', '2', '4', '1', '0.56'],
  ['B, access budget', 'MetroPlan Orlando & FSU survey (2018)', '3', '3', '2', '3', '0.56'],
  ['v by station (variant Q)', 'CFCRC packets (2025–2026)', '3', '1', '1', '1', '0.88'],
], [2.0, 2.6, 0.7, 0.8, 1.1, 1.2, 0.6], { size: 16, num: [2, 3, 4, 5, 6] }));
C.push(LEG([['Level, Age, Granularity, Verifiability', 'scores from 1 (best) to 5 (worst) with the criteria in the text'], ['q', 'input quality = mean of (5 − score)/4, from 0 to 1'], ['DQ', 'minimum q among s, τ, L and v'], ['NTD', 'National Transit Database of the FTA'], ['NHTS', 'National Household Travel Survey'], ['CFCRC', 'Central Florida Commuter Rail Commission'], ['FSU', 'Florida State University'], ['v_cap', 'speed that sets the maximum access reach (mph)']]));
C.push(SRC('own calculation: script audit/stci_credibility_dq.py (Table 12); sources of each data item: Table 6 and Annex C (C1–C3, C6, C7, C14 and C18).'));
C.push(...READ('Each row rates the support of the data behind an input, not the value of the input. q = 1 would be data observed by station, recent and exactly cited.',
  'There are no minutes: q and DQ are unitless indices from 0 to 1.',
  'Which input limits confidence in the result and which data should be obtained first.'));
C.push(P('**Result on SunRail.** DQ = 0.56, provisional (low), limited by access speed, which is national and at L0. It confirms by another route that the result is provisional (Section 3) and does not make it inconclusive: the traffic light is issued. With the station-level speed of variant Q, DQ rises to 0.75, provisional (high), and the limiting input becomes L. The coverage-gap alert has its own index, also 0.56, limited by v_cap and by B (2018 survey, secondary source). The mean q of the five inputs is 0.73; it is informative only, because the rule uses the minimum. Order for improving the data: station-level access speed (L2), an updated access budget and station-level trip length.'));
C.push(P('**Automation.** The index is a lookup table: each input carries its four scores in the parameter sheet, and the kit computes q, DQ, the credibility grade of each segment, FC and FA (script audit/stci_credibility_dq.py, Table 12). The same scheme fits a spreadsheet or an SQL query over a source register, so data quality is recomputed whenever an input is updated.'));
C.push(SRC('own calculation: script audit/stci_credibility_dq.py (Table 12).'));

// ---------- 4 ----------
C.push(H1('4. Data and Calibration'));
C.push(P('Geometry was taken from the coordinates of the 17 stations that the agency publishes in its GTFS feed. The 16 segments add up to 57.5 straight-line miles against 61 route miles; the median is 3.22 miles, the minimum 0.67 (LYNX Central–Church Street) and the maximum 11.34 (DeLand–DeBary). Fourteen of the 16 segments exceed one mile. As a system average, SunRail has one station every 3.8 route miles (61 miles over 16 segments); in 2016 the mean across the 23 U.S. commuter rail systems reporting to the NTD was 3.1 miles, with a range of 1.4 to 12.0 (AECOM & The Lakota Group, 2019, from NTD data). The comparison is only an order of magnitude: the mean is from 2016, when SunRail had 12 stations.'));
C.push(SRC('FDOT/SunRail (2026), GTFS stops.txt; SunRail (n.d.), route length.'));
C.push(P('**Time lost per stop** was estimated from the timetable itself: a scheduled dwell of 0.5 minutes plus a 2.53-minute intercept in the run-time regression, with a 90% interval from 1.83 to 3.28. The central value is 3.0 minutes and the working range 2.3 to 3.8 (0.5 plus the ends of the intercept interval: 2.33 and 3.78). It is a scheduled value, not a measured one: it may include timetable slack and should not be read as the actual time per stop. As an independent check, the table of average commuter rail operating speeds in the Transit Capacity and Quality of Service Manual implies 1.9 to 4.1 minutes lost per stop at 4 to 5 miles between stations and a 79-mph speed limit; the timetable value falls within that range, and the same manual regards a 30-second dwell as feasible on lower-volume lines.'));
C.push(SRC('FDOT/SunRail (2026), GTFS stop_times.txt; own calculation with the script umtp_stci_gtfs_tau.py. Check: National Academies (2026), Exhibit 8-52, p. 8-87, with own calculation of the lost time (s·60/v − s·60/79, where s is station spacing in miles and v the table\'s average speed in mph).'));
C.push(P('**Mean trip length** comes from the agency annual profiles in the federal NTD: passenger-miles divided by trips give 17.04 miles in 2022, 16.79 in 2023 and 15.37 in 2014. A value of 16.8 miles is used for all stations, with a range of 15.4 to 17.0. The lower bound is the 2014 profile, when the line had 12 stations (before Phase 2 South, opened in 2018): it is not the same network, so it is used only as a historical sensitivity bound and is never averaged with recent years. The 2022 and 2023 profiles predate the opening of DeLand station (service from August 12, 2024; SunRail, 2024). The 2024 profile, which includes part of the year with DeLand, gives 17.14 miles (19,481,520 passenger-miles over 1,136,319 trips; FTA, 2024a), slightly above the range: with that value the index is 41.2 and no segment changes band (3 remain in band). LODES 8 home-to-work flows (2023) give a mean of 8.4 miles for home-to-work trips between stations; this is a lower bound, because it includes short trips not made by train, and it is used only for variant P.'));
C.push(LEG([["L", "mean trip length = passenger-miles in the year ÷ trips in the year (NTD annual profile)"], ["19,481,520", "SunRail passenger-miles in 2024"], ["1,136,319", "SunRail trips in 2024"], ["NTD", "National Transit Database of the FTA"], ["LODES 8", "version 8 of the Census Bureau home-to-work flows"]]));
C.push(SRC('FTA (2014, 2022, 2023, 2024a), NTD annual profiles for SunRail (ID 40232); SunRail (2024), DeLand opening; U.S. Census Bureau (n.d.), LODES 8, Florida, 2023.'));
C.push(P('**Access speed** was set by station size using published speeds by mode: Hub-S, on foot, 3 mph (average walking speed; National Academies, 2026, pp. 4-20 and 5-4); Hub-M, by bus, 13.5 mph (LYNX bus operating speed in 2024: 15,828,647 miles over 1,172,804 service hours; FTA, 2024b); and Hub-L, by car, 26.6 mph (mean commute speed in a privately owned vehicle in 2022; Bricka et al., 2024, Table 7-4). As a sensitivity, the paces of the 2011 federal policy are used, 2 mph on foot and 10 mph by bicycle (FTA, 2011). The **access budget** is set at 10 minutes for all modes. Size is assigned by straight-line distance to downtown Orlando (28.543, −81.381): Hub-S up to 10 miles, Hub-M 10 to 15, Hub-L beyond 15. These cut-offs are compatible with the distance-to-downtown ranges of the TCRP 153 station typology, which also uses seven other criteria: urban types at 0 to 10 miles, suburban at 5 to 15 and outer types at 10 to 40 (National Academies, 2012). The values have sources, but they are national or regional rather than station-level, and assigning one mode to each size is the author\'s choice: the input remains at level L0. The two walking sources are not averaged: they differ in year (2026 and 2011) and in kind of data (observed average speed versus a pace chosen to set a catchment radius). The car speed is that of the whole commute, including freeways; it probably overstates local access speed. The budget has corridor-level data (level L1): a SunRail study found two catchment areas, a 10-minute walk and a 10-minute drive; in its survey, three quarters of daily walkers and 68% of frequent drivers live within those 10 minutes (MetroPlan Orlando & Florida State University [FSU], 2018; Phase 1, with possible sampling bias according to the report itself). The data cover walking and driving; applying the same 10 minutes to bus and bicycle is the author\'s decision, not a data point. On other systems the access mode mix varies widely from station to station (Bergman et al., 2011), and on Metra 75% of walk access trips are half a mile or less (AECOM & The Lakota Group, 2019). At corridor level, the federal post-opening study reports that in the traditional market (trips between the suburbs and downtown, half of the total) 66% reach the station from home by car, parking or dropped off, 17% on foot and 17% by bus; for trips within the northern suburbs, 61%, 23% and 15% (FTA, 2019; 2016 data, by market and not by station). No value yet has station-level data: they are the main limitation of the result and are addressed in Section 7. Table 6 summarizes the inputs.'));
C.push(...TCAP('**Table 6.** Index Inputs, With Their Evidence Level.'));
C.push(TABLE(['Input', 'Reference value', 'Range', 'Level', 'Source'], [
  ['Spacing s', '0.67 – 11.34 mi', '—', 'Observed', 'FDOT/SunRail (2026)'],
  ['τ, time lost per stop', '3.0 min', '2.3 – 3.8', 'L1', 'FDOT/SunRail (2026)'],
  ['L, mean trip length', '16.8 mi', '15.4 – 17.0', 'L1', 'FTA (2014, 2022, 2023)'],
  ['v, access speed', '3 / 13.5 / 26.6 mph', '±30%', 'L0', 'National Academies (2026); FTA (2024b); Bricka et al. (2024)'],
  ['B, access budget', '10 min (all modes)', '±30%', 'L1', 'MetroPlan Orlando and FSU (2018)'],
  ['ε, band tolerance', '5%', '—', 'Decision', 'Author'],
  ['e_max, score cut-off', '25%', '15 – 35%', 'Decision', 'Author'],
], [2.3, 1.8, 1.3, 1.0, 2.6]));
C.push(LEG([["s", "actual spacing between two consecutive stations (mi)"], ["τ", "time lost per intermediate stop (min)"], ["L", "mean rail trip length (mi)"], ["v", "effective access speed to the station (mph)"], ["B", "access time budget to the station (min)"], ["ε", "band tolerance: accepted excess"], ["e_max", "excess at which the score reaches 0"], ["L0, L1", "evidence levels (Table 3)"], ["±30%", "assumed range of variation"], ["FDOT", "Florida Department of Transportation"], ["FTA", "Federal Transit Administration"], ["FSU", "Florida State University"], ["mi, min, mph", "miles, minutes, miles per hour"]]));
C.push(P('With these values, the reference spacing is 3.2 miles for a small station, 6.7 for a medium one and 9.5 for a large one. The first two are within the 2-to-8-mile range of the FDOT guideline cited in Section 1.2; the large one exceeds it by 1.5 miles.'));
C.push(SRC('own calculation with the inputs in Table 6; 2-to-8-mile range of the FDOT guideline, as reported by AECOM and The Lakota Group (2019).'));   // patch z

// ---------- 5 ----------
C.push(H1('5. Results'));
C.push(P('The reference STCI is **41.8** (39.3 if each segment is weighted by the boardings of its two end stations in July–September 2026, preliminary figures from SunRail, 2026b; they are a demand indicator, not catchment population). Three segments are in band, eleven below and two above. By severity level: 3 segments at level 0, 2 at level 1, 3 at level 2 and 8 at level 3 (Table 7 and Figure 5).'));
C.push(...TCAP('**Table 7.** Result by Segment.'));
C.push(TABLE(['Segment', 's (mi)', 's* (mi)', 's/s*', 'Time 1+e (model)', 'Level', 'Band', 'Δt (min)'], [
  ['DeLand–DeBary', '11.34', '9.5', '1.20', '1.02×', '0', 'in band', '+0.2'],
  ['DeBary–Sanford', '3.29', '9.5', '0.35', '1.61×', '3', 'below', '—'],
  ['Sanford–Lake Mary', '3.98', '9.5', '0.42', '1.40×', '3', 'below', '—'],
  ['Lake Mary–Longwood', '4.29', '6.7', '0.64', '1.10×', '2', 'below', '+1.5'],
  ['Longwood–Altamonte Springs', '2.68', '3.2', '0.84', '1.01×', '0', 'in band', '+0.5'],
  ['Altamonte Springs–Maitland', '2.02', '3.2', '0.64', '1.10×', '2', 'below', '+3.3'],
  ['Maitland–Winter Park', '2.67', '3.2', '0.84', '1.02×', '0', 'in band', '+0.5'],
  ['Winter Park–AdventHealth', '2.06', '3.2', '0.65', '1.10×', '1', 'below', '+3.0'],
  ['AdventHealth–LYNX Central', '1.80', '3.2', '0.57', '1.16×', '3', 'below', '—'],
  ['LYNX Central–Church Street', '0.67', '3.2', '0.21', '2.49×', '3', 'below', '—'],
  ['Church Street–Orlando Health', '0.89', '3.2', '0.28', '1.93×', '3', 'below', '—'],
  ['Orlando Health–Sand Lake Road', '5.12', '3.2', '1.61', '1.12×', '2', 'above', '+3.7'],
  ['Sand Lake Road–Meadow Woods', '4.62', '3.2', '1.46', '1.07×', '1', 'above', '+2.3'],
  ['Meadow Woods–Tupperware', '3.15', '6.7', '0.47', '1.30×', '3', 'below', '—'],
  ['Tupperware–Kissimmee', '3.51', '6.7', '0.52', '1.22×', '3', 'below', '—'],
  ['Kissimmee–Poinciana', '5.44', '9.5', '0.58', '1.16×', '3', 'below', '—'],
], [3.0, 0.8, 0.8, 0.8, 1.4, 0.7, 1.1, 0.9], { size: 16, num: [1, 2, 3, 4, 5, 7] }));
C.push(LEG([["s", "actual spacing between two consecutive stations (mi)"], ["s\\*", "reference spacing of the end station with the lower access speed (mi)"], ["s/s\\*", "spacing ratio (1 = equal to the reference)"], ["1+e", "model time ratio; × = times the optimum"], ["Level", "severity from 0 to 3 (Section 2.2)"], ["Band", "position relative to the band 0.73–1.37"], ["Δt", "indicative minutes per passenger in the model (levels 0–2 only)"], ["—", "not reported (level 3)"]]));
C.push(SRC('own calculation with the inputs of Table 6 (scripts audit/stci_check_v14.py and umtp_stci_v14_speeds.py, Table 12). Δt is reported only at levels 0–2.'));
C.push(...READ('Each row compares the actual segment length with the reference of its end station with the lower access speed. The time ratio refers to the access-plus-stops part of the trip.',
  'Only the last column, and only as an indication, for segments near the band. No minutes are given at level 3: the one-dimensional model stops representing real trips that far from the optimum.',
  'The segment lengths. Eleven segments being "below" means the stations are closer together than the model considers optimal with the current inputs, not that any station is redundant.'));
C.push(...FIGURE('stci_fig3_segments', 6.2, '**Figure 5.** SunRail Per-Segment Traffic Light: Spacing Ratio (Log Scale), Color by Severity Level and Fill by Credibility Grade. Background strips: zone of each level; tolerance band from 0.73 to 1.37. Solid: robust or probable; hatched: conditional; dashed outline: fragile. ▼ below the band; ▲ above; ● in band. τ = 3.0 min and L = 16.8 mi (L1); v at L0; B at L1; data quality DQ = 0.56, provisional (low). Source: own calculation with the inputs of Table 6 and the geometry of FDOT/SunRail (2026); scripts audit/stci_check_v14.py, audit/stci_credibility_dq.py and umtp_stci_article_figures.py (Table 12).'));
C.push(LEG([["s/s\\*", "spacing ratio (log scale)"], ["lvl", "severity level from 0 to 3"], ["×", "times the reference"], ["τ", "time lost per intermediate stop (min)"], ["L", "mean rail trip length (mi)"], ["v", "effective access speed to the station (mph)"], ["B", "access time budget to the station (min)"], ["L0, L1", "evidence levels (Table 3)"], ["DQ", "data-quality index (Section 3.2)"]]));
C.push(P('**Credibility of each color.** Of the 16 diagnoses, 3 are robust (LYNX Central–Church Street, Church Street–Orlando Health and Orlando Health–Sand Lake Road), 1 probable (Maitland–Winter Park), 11 conditional and 1 fragile (Winter Park–AdventHealth). Eight diagnoses change band under at least one of the two specifications of station-level access speed (variant Q): with national data, the instrument should not claim where they stand relative to the band; it shows which station-level data would settle the question. Calibration factor FC = 8/16 = 0.50; audit factor FA = 4/16 = 0.25 (Annex E).'));
C.push(SRC('own calculation: script audit/stci_credibility_dq.py (Table 12); grades: Section 3.1; detail by segment: Table 16.'));
C.push(P('**The downtown segments.** LYNX Central–Church Street (0.67 mi) measures 0.21 times the reference and Church Street–Orlando Health (0.89 mi) 0.28 times. They are below the band in 100% of the simulations and in the 18 structural scenarios, including the two that count egress at the destination (Section 6; Annex D). They do not indicate a redundant station: they quantify, in the model, the additional time of riders passing through downtown, which, in the model, has as its counterpart shorter walking access in that area.'));
C.push(P('**North and south.** DeBary–Sanford (0.35×), Sanford–Lake Mary (0.42×), Meadow Woods–Tupperware (0.47×) and Tupperware–Kissimmee (0.52×) fall below the band because everyone at those stations is assumed to arrive by car (26.6 mph) or by bus (13.5 mph), which produces a long reference of 6.7 to 9.5 miles. Section 7 shows that this assumption is the weakest part of the diagnosis.'));
C.push(P('**Coverage gaps.** There are three alerts. DeLand–DeBary (11.34 mi) exceeds the car-access reach with a 10-minute budget (8.9 mi); the alert disappears with 12.8 minutes or more. Orlando Health–Sand Lake Road (5.12 mi) and Sand Lake Road–Meadow Woods (4.62 mi) exceed the 4.5-mile cap of a small station (10 minutes by bicycle at 13.5 mph from each end); they would disappear with budgets of 11.4 and 10.3 minutes. These two depend on the size assigned by distance and on the cycling speed (level L0); with the 10 mph of FTA (2011), the cap drops to 3.3 miles. The cap is an upper bound (speed × budget): with the bicycle reach observed in the capacity manual, 1.0 to 1.25 miles (National Academies, 2026, p. 4-26), more segments would exceed it. None is a decision criterion today.'));
C.push(SRC('paragraphs on downtown, north and south, and coverage gaps: own calculation (Table 12 scripts), with the geometry from FDOT/SunRail (2026) and the inputs in Table 6.'));   // patch z

// ---------- 6 ----------
C.push(H1('6. Robustness'));
C.push(P('Each input was moved separately within its range: time lost per stop between 2.3 and 3.8 minutes takes the index from 48.8 to 33.7; access speed ±30% takes it from 50.4 to 32.7; trip length within its NTD range, from 44.3 to 41.4; and the access budget changes the number of coverage-gap alerts (from 0 to 3) but not the index. With the alternative rule (taking the larger station size) the index is 31.5; with a 15% instead of 25% score cut-off, it is 27.6. With the FTA (2011) paces for walking and cycling (2 and 10 mph), the index is 42.9, with 5 segments in band and a Monte Carlo range of 38.6 to 50.8. Figure 6 brings these ranges together with variants P (Section 6) and Q (Section 7); the eighteen structural scenarios are in Annex D.'));
C.push(SRC('own calculation: script audit/stci_check_v14.py (one-at-a-time sensitivity, alternative rule, score cut and FTA scenario).'));   // patch z
C.push(P('In the Monte Carlo simulation (5,000 runs; access speed ±30% independently by size, τ uniform between 2.3 and 3.8, L uniform between 15.4 and 17.0, budget ±30%), the index lies between **33.4 and 51.3** (5th and 95th percentiles; median 42.4). Segments in band range from 2 to 6 and level-3 segments from 6 to 10 (the excess is classified unrounded). With nine different seeds, the 5th and 95th percentiles move between 33.3 and 33.7 and between 51.2 and 51.4: half a point or less.'));
C.push(SRC('own calculation: script audit/stci_check_v14.py (Monte Carlo with 5,000 runs, nine seeds).'));   // patch z
C.push(...READ('The Monte Carlo range measures how much the score moves when the inputs vary within assumed spreads.',
  'No. It is a unitless score.',
  'Nothing new: it shows the model\'s sensitivity, not a confidence interval, and it does not cover errors of the model itself (one dimension, uniform demand, straight-line distances).'));
C.push(...FIGURE('stci_fig4_sensitivity', 6.2, '**Figure 6.** STCI Range When Each Input or Variant Is Moved. The dashed line is the reference (41.8). Variants are sensitivities and are never averaged with the reference. Source: own calculation with the inputs of Table 6 (script audit/stci_check_v14.py) and variants P (Section 6) and Q (Section 7; script umtp_stci_v14_speeds.py), with data from CFCRC (2025), U.S. Census Bureau (n.d.) and FTA (2011).'));
C.push(LEG([["STCI", "Spacing–Time Coherence Index, unitless score from 0 to 100"], ["τ", "time lost per intermediate stop (min)"], ["v", "effective access speed to the station (mph)"], ["L", "mean rail trip length (mi)"], ["Variant Q", "station-level v from CFCRC data (Section 7.4)"], ["FTA paces", "walking at 2 mph and cycling at 10 mph (FTA, 2011)"], ["Variant P", "station-level L from LODES 8 flows (Section 6)"], ["±30%", "variation of v"], ["CFCRC", "Central Florida Commuter Rail Commission"], ["LODES", "home-to-work flows from the U.S. Census Bureau"]]));
C.push(P('**Stable in the simulation.** Six segments fall below the band in 100% of the simulations: DeBary–Sanford, Sanford–Lake Mary, LYNX Central–Church Street, Church Street–Orlando Health, Meadow Woods–Tupperware and Tupperware–Kissimmee; AdventHealth–LYNX Central (98%) and Kissimmee–Poinciana (97%) almost always. Orlando Health–Sand Lake Road is above the band in 96% of the simulations. The coverage-gap alert on DeLand–DeBary appears in 97%. **Less stable:** the coverage-gap alerts on Orlando Health–Sand Lake Road (74%) and Sand Lake Road–Meadow Woods (56%); Sand Lake Road–Meadow Woods is above the band in 75% of the simulations and DeLand–DeBary in 18%. Stable in the simulation is not the same as robust: the credibility grade (Section 3.1) also requires the 18 scenarios and both specifications of variant Q; of those six segments, two are robust and none is probable.'));
C.push(SRC('own calculation: script audit/stci_check_v14.py (frequency of each result over the 5,000 runs).'));   // patch z
C.push(P('**Structural variants.** Eighteen scenarios built from public data (Annex D, Table 14) change *how* access speed, trip length, mode mix and egress at the destination are specified, not just their size. The index ranges from 39.1 to 69.6 and segments in band from 3 to 11. If egress is also counted (variants R and S), the index is 56.2 and 58.9, with 8 and 9 segments in band and only 5 and 2 below: the "11 below" of the reference depends on counting access at the origin only. Three segments keep their band in all eighteen: LYNX Central–Church Street and Church Street–Orlando Health always below, and Orlando Health–Sand Lake Road always above. Variant P, which distributes trip length by station according to LODES 8 flows, gives 39.1.'));
C.push(SRC('script audit/stci_check_v14.py, which reproduces the variants of umtp_stci_l0_variants.py with the speeds of Table 6; UMTP_STCI_L0_register_v1.0.json.'));

// ---------- 7 ----------
C.push(H1('7. Access as the Dominant Uncertainty'));
C.push(P('This section is the bridge between what the article can claim and what the second stage of the project will develop. It answers a practical question: **how do people reach each station, and how much does that change the diagnosis?**'));
C.push(H2('7.1 Why Access Dominates'));
C.push(P('The reference spacing grows with the square root of access speed. If everyone at a station is assumed to arrive by car (26.6 mph) but half arrive on foot (3 mph), the effective model speed (weighted harmonic mean) drops to 5.4 mph and the reference shortens by 1 − √(5.4/26.6) ≈ 55%. This is not hypothetical: with the mix of SunRail\'s traditional market (66% by car, 17% on foot and 17% by bus; FTA, 2019), the effective speed would be about 10.6 mph. Segments that looked "too close" can then fall within the band. The harmonic mean overweights slow modes, because people who walk tend to live closer to the station; the effective speed computed this way is a lower bound. That is why access speed moves the index more than any other input: ±30% shifts it from 32.7 to 50.4, while trip length, already calibrated, moves it only 2.9 points.'));
C.push(LEG([["v_ef = 1 / Σ (p_i / v_i)", "weighted harmonic mean of the access speeds of each mode i"], ["p_i", "share arriving by mode i (shares add up to 1)"], ["v_i", "access speed of mode i: car 26.6 mph, walking 3 mph, bus 13.5 mph"], ["Example", "50% car and 50% walking: 1 / (0.5/26.6 + 0.5/3) = 5.4 mph; traditional market, 66% car, 17% walking and 17% bus: 1 / (0.66/26.6 + 0.17/3 + 0.17/13.5) = 10.6 mph"], ["v_car", "car access speed, 26.6 mph"], ["1 − √(v_ef/v_car)", "relative shortening of s\\*, because s\\* grows with the square root of v"]]));
C.push(H2('7.2 What Station-Level Public Data Show'));
C.push(P('The commission\'s quarterly packets publish three station-level data series that approximate the access mix: parking use (July to September 2025), daily boardings and alightings on LYNX buses (the Orlando-area bus transit authority) in each station area (fiscal year 2025) and rail boardings by station in the same quarter. The bus-to-rail ratio is an **upper bound** on the weight of the bus, because the count includes people who ride the bus without taking the train. Table 8 brings the three series together and Figure 7 crosses the first two.'));
C.push(...TCAP('**Table 8.** Observed Access by Station and Access Speed in Variant Q.'));
C.push(TABLE(['Station', 'Boardings/day', 'Parking use', 'Bus/rail', 'Car (var. Q)', 'v: base → Q (mph)', 'Observed access type'], [
  ['DeLand', '194', '53%', '—', '—', '26.6 → 26.6', 'Car (Votran circulator ~21/day)'],
  ['DeBary', '262', '27%', '—', '0.71', '26.6 → 8.2', 'Mixed (Votran ~48/day)'],
  ['Sanford', '233', '16%', '1.20', '0.40', '26.6 → 4.7', 'Bus'],
  ['Lake Mary', '212', '19%', '0.37', '0.70', '26.6 → 8', 'Mixed'],
  ['Longwood', '190', '34%', '0.42', '0.79', '13.5 → 10', 'Mixed'],
  ['Altamonte Springs', '207', '9%', '0.77', '0.46', '3 → 5', 'Bus'],
  ['Maitland', '129', '41%', '0.11', '0.95', '3 → 19.1', 'Car'],
  ['Winter Park', '408', 'no parking', '0.81', '—', '3 → 3', 'Bus and walking'],
  ['AdventHealth', '331', 'no parking', '0.94', '—', '3 → 3', 'Bus and walking'],
  ['LYNX Central', '552', 'no parking', 'terminal', '—', '3 → 3', 'Downtown: transfer and walking'],
  ['Church Street', '363', 'no parking', '—', '—', '3 → 3', 'Downtown: walking'],
  ['Orlando Health', '253', 'no parking', '0.16', '—', '3 → 3', 'Walking'],
  ['Sand Lake Road', '249', '12%', '1.91*', '0.04', '3 → 3.1', 'Bus (includes airport)'],
  ['Meadow Woods', '303', '41%', '0.31', '0.64', '13.5 → 6.9', 'Mixed'],
  ['Tupperware', '129', '38%', '0.03', '0.59', '13.5 → 6.3', 'Car (drive or drop-off)'],
  ['Kissimmee', '427', '92%', '—', '0.96', '26.6 → 20', 'Car (parking nearly full)'],
  ['Poinciana', '359', '53%', '0.02', '0.59', '26.6 → 6.3', 'Car (drive or drop-off)'],
], [1.8, 1.1, 1.6, 0.9, 1.0, 1.3, 2.1], { size: 15, num: [1, 2, 3, 4] }));
C.push(LEG([["Boardings/day", "quarterly rail boardings ÷ 66 service days"], ["Parking use", "occupied spaces ÷ total spaces (%)"], ["Bus/rail", "LYNX bus boardings and alightings per day ÷ rail boardings per day; upper bound on the bus weight"], ["Car (var. Q)", "d, estimated car-access share: d = min(R × U2025/U2023; 1 − (bus/rail)/2; 1), where R = parked cars ÷ morning boardings in 2023 and U = parking use"], ["v: base → Q", "effective access speed (mph): base by station size; Q = 1 / (d/26.6 + (1 − d)/3)"], ["—", "no data"], ["\\*", "includes the airport bus links"], ["LYNX", "Orlando-area bus transit authority"]]));
C.push(SRC('CFCRC (2025): parking Jul–Sep 2025, read from charts ±2 points; LYNX connectivity fiscal year 2025; boardings Jul–Sep 2025; Votran (Volusia County bus system) and VoRide (Volusia on-demand service). Variant Q: rule in the script umtp_stci_access_variant.py; figures with 66 service days in umtp_stci_q_service_days_check.py (Table 12). Boardings per day = quarterly boardings ÷ 66 service days (23, 21 and 22 in July, August and September 2025; SunRail, 2026a). Quarterly station totals match the SunRail monthly report. Bus/rail ratios use unrounded boardings. *Sand Lake Road includes the airport bus links.'));
C.push(...READ('Parking use: percentage of spaces occupied according to the commission chart. The count time is not published; the definition appears in the quarterly progress reports of FDOT (2018): occupied spaces observed on one weekday of the month divided by total spaces. It is not stated that the 2025 chart uses the same method. Bus/rail: bus boardings and alightings per day divided by rail boardings per day.',
  'There are no minutes in this table. Column v converts the access mix into an average model speed.',
  'The commission counts (public). The car share in variant Q is an estimate that combines those counts with parking capacities not yet verified, except DeBary (486; SunRail, 2017) and Kissimmee (400; City of Kissimmee, n.d.); for the seven Phase I lots only the total is published, 1,972 spaces (FTA, 2019): level L1, not L2. DeLand, the north terminal of the line, has about 100 spaces according to Votran (2025); that figure is not used in variant Q.'));
C.push(...FIGURE('stci_fig5_access', 6.0, '**Figure 7.** Parking Use Against Bus Weight at the Nine Stations With Both Measures. Upper left: stations where the bus weighs more than parking; bottom: access dominated by driving or drop-off. Without both measures: DeLand (parking 53%), DeBary (27%), Kissimmee (92%); Winter Park (bus 0.81), AdventHealth (0.94), Orlando Health (0.16). Gold marks stations with bus/rail ≥ 0.75; the threshold lines are at 0.75 (bus/rail) and 50% (parking), the rules of Section 7.3. Source: CFCRC (2025); service days from SunRail (2026a).'));
C.push(LEG([["Parking use", "occupied spaces ÷ total spaces (%), read from charts ±2 pp"], ["Bus/rail", "bus boardings and alightings per day ÷ rail boardings per day (upper bound)"], ["pp", "percentage points"], ["LYNX", "Orlando-area bus transit authority"], ["CFCRC", "Central Florida Commuter Rail Commission"]]));
C.push(H2('7.3 Observed Access Typology'));
C.push(P('With explicit rules the 17 stations fall into four types: **bus**, if bus/rail ≥ 0.75; **car**, if parking use is 50% or more, or if bus/rail is below 0.15 with parking use of 35% or more; **downtown**, if there is no parking and bus/rail < 0.75 or the station is a transfer terminal; and **mixed**, the rest. The same station size hides different realities: Sanford and Kissimmee are in the same size group, but in Sanford the bus dominates (parking at 16%) and in Kissimmee the car does (parking at 92%).'));
C.push(SRC('the author\'s classification rules applied to the CFCRC (2025) data in Table 8.'));   // patch z
C.push(...BUL([
  '**Bus:** Sanford, Altamonte Springs, Winter Park, AdventHealth and Sand Lake Road.',
  '**Downtown, walking and transfer:** LYNX Central, Church Street and Orlando Health.',
  '**Car:** DeLand, Kissimmee and Poinciana (parking at 50% or more); also Maitland and Tupperware, with little bus and parking between 35% and 50%. The published data do not distinguish between driving and drop-off.',
  '**Mixed:** DeBary, Lake Mary, Longwood and Meadow Woods.',
]));
C.push(SRC('classification with the rules in the previous paragraph and the CFCRC (2025) data (Table 8).'));   // patch z
C.push(H2('7.4 What Changes in the Diagnosis (Variant Q)'));
C.push(P('Variant Q replaces the size-based speed with a station-level speed built from those data: car share from parking use (CFCRC, 2025, against CFCRC, 2023), bounded by the bus weight, and the 3-mph walking speed for the other modes (National Academies, 2026, p. 5-4). The index rises from 41.8 to **57.3** (57.8 if the other modes travel at 2 mph, the FTA pace, 2011; Monte Carlo 51.9 to 65.4) and segments in band go from 3 to 6. That specification treats bus riders as if they walked. If the non-car share is split between bus at 13.5 mph, with the same bus/train ÷ 2 cap the rule already uses, and walking, the index is 47.0 with 4 segments in band: DeBary–Sanford, Sanford–Lake Mary and Lake Mary–Longwood stay below. The credibility grade requires the diagnosis to hold under both specifications (P3, Section 3.1). An independent source points the same way: with the access mix by market from the federal study (FTA, 2019) and the speeds of Table 6, the effective speed at a suburban station would be 9.0 to 10.6 mph, of the same order as variant Q at DeBary (8.2), Lake Mary (8.0) or Longwood (10.0), and far below the 26.6 mph assumed for large stations.'));
C.push(...BUL([
  'From "below" to "in band": DeBary–Sanford, Sanford–Lake Mary, Lake Mary–Longwood, Tupperware–Kissimmee and Kissimmee–Poinciana.',
  'From "in band" to "below": Longwood–Altamonte Springs; and from "in band" to "above": DeLand–DeBary.',
  'Unchanged: both downtown segments remain below and Orlando Health–Sand Lake Road remains above. Their diagnosis does not depend on access speed.',
  'Contribution station by station (changing only that station; not additive): Sanford +12.1, Tupperware +9.1, Lake Mary +7.5, Meadow Woods +3.9, Poinciana +3.5, Kissimmee +1.8, Longwood +1.4, Sand Lake +0.2, Maitland 0.0, Altamonte Springs −2.0, DeBary −2.3.',
]));
C.push(SRC('own calculation: script umtp_stci_v14_speeds.py (rule of umtp_stci_access_variant.py with 66 service days), with data from CFCRC (2025) and SunRail (2026a).'));   // patch z
C.push(...READ('The variant changes only how access speed is specified at 11 stations; the other 6 keep the size-based value.',
  'No. It is a change in a unitless score.',
  'That part of the northern diagnosis ("stations too close together") comes from assuming 100% car access. It does not prove the spacing is right. That is why the reference remains 41.8 and the variant is reported separately.'));
C.push(H2('7.5 A Special Case: Sand Lake Road and the Airport'));
C.push(P('Sand Lake Road is where the train connects by bus with the international airport. Its data look like those of a bus-dominated station: 476 bus boardings and alightings per day against 249 rail boardings (ratio 1.91, computed with 248.7 unrounded boardings per day; the highest in the system) and parking at 12%. But part of that bus activity is not access to the train: the airport links account for 115 to 132 boardings per day (24% to 47% more than a year earlier). It was treated as an upper bound and its effect was bounded: in the three cases of the technical note (links not removed, their boardings removed, or boardings and alightings removed) the station\'s access speed lies between 3.1 and 5.8 mph. Sweeping that speed (3, 6, 8, 10, 15 and 20 mph), the reference index moves between 41.8 and 43.6, less than 2 points. Sand Lake Road–Meadow Woods is above the band at 3 mph, in band between 6 and 10 mph and below it from 15 mph; that last speed would require majority car access, and the observed parking use (12%) does not support it.'));
C.push(SRC('CFCRC (2025), LYNX links 11, 42 and 111/311; own calculation with the script umtp_stci_v14_speeds.py (cases and sweep of umtp_stci_airport_sensitivity.py); technical note UMTP_STCI_airport_note_v0.1.'));
C.push(H2('7.6 Feeders the Instrument Can Test'));
C.push(P('The following are **hypotheses the instrument can evaluate**, not recommendations to the operator or the agency. For each, Table 9 shows which input changes, how the index would register it and what data would be needed.'));
C.push(...TCAP('**Table 9.** Feeders as Testable Hypotheses.'));
C.push(TABLE(['Feeder', 'Where it would apply', 'Input that changes', 'How the STCI would see it', 'Data needed'], [
  ['Bus: frequency and timed transfers', 'Bus-type stations (Sanford, Altamonte, Winter Park, AdventHealth)', 'v (faster, more reliable access) and transfer wait', 'Longer reference at those stations; review of neighboring segments', 'Rail–bus transfers by route; published wait times'],
  ['Bicycle: secure parking and bikes on board', 'Stations with population at cycling distance (on commuter rail, bicycle access peaks at 1.0–1.25 mi; National Academies, 2026, p. 4-26)', 'v and B (reach of 13.5 mph × 10 min = 2.3 mi radius)', 'Fewer gap alerts; intermediate reference', 'Bikes on board by station (248 per day system-wide in Apr–Jun 2025, 4.8% of riders); station counts'],
  ['Parking: expand only where it fills', 'Kissimmee (parking ~92%)', 'v (more car access) and capacity', 'Longer reference; review Tupperware–Kissimmee', 'Use at 9 a.m.; 90% threshold as a capacity signal'],
  ['Walking: direct routes to the station', 'Downtown and stations without parking', 'v (actual walking network vs. straight line)', 'Little change downtown; better reading of coverage', 'Network walk measurement (upper bound: 35.2% of the 763,261 people in the half-mile rings are within half a mile, in a straight line, of service every 30 minutes or better)'],
  ['Micromobility for the last mile', 'Downtown (LYNX Central, Church Street, Orlando Health)', 'v on the final leg', 'Could justify fewer stops at equal coverage; scenario test', 'Micromobility trips by station'],
], [1.8, 1.9, 1.7, 1.9, 2.2], { size: 15 }));
C.push(LEG([["v", "effective access speed to the station (mph)"], ["B", "access time budget to the station (min)"], ["STCI", "Spacing–Time Coherence Index, unitless score from 0 to 100"], ["mi, min, mph", "miles, minutes, miles per hour"], ["×", "multiplied by"], ["~", "approximately"], ["Apr–Jun", "April to June"]]));
C.push(SRC('CFCRC (2025): bikes on board, Apr–Jun 2025 average, 248 per day over 5,184 riders per day (4.8%). National Academies (2012), TCRP Report 153 (Transit Cooperative Research Program), 90% occupancy threshold at 9 a.m. Walking coverage: own calculation with the LYNX and SunRail GTFS (FDOT/SunRail, 2026; LYNX, 2026) and ACS 2019–2023 population (U.S. Census Bureau, 2024), straight line (upper bound).'));
C.push(H2('7.7 Bridge to Stage 2'));
C.push(P('What this section cannot close with published data is exactly the second-stage program:'));
C.push(...NUM([
  '**Bring access speed and access budget to level L2 or L3:** official parking capacities, definition and time of the use count, rail–bus transfers and counts of how people arrive, made in public spaces with a documented method.',
  '**Measure access in rings around each station** (half a mile and two miles, already frozen as the corridor baseline) and walking on the network, not in a straight line.',
  '**Move from the index to door-to-door time** with an origin–destination pair test that uses published timetables and actual walking routes.',
  '**Use the index alerts and drift as input signals** for the framework for analyzing interacting problems described in the section "Relationship to Other Works by the Author". That use belongs to the second stage and is not part of this article\'s results.',
], 'num2'));

// ---------- 8 ----------
C.push(H1('8. Calibration Lesson'));
C.push(P('With the default values of τ (1.0, 1.25 and 1.5 minutes by station size) and L (15 miles), and the access speeds of Table 6, the index is **55.9** and its Monte Carlo ranges from 49.1 to 59.0. It looks like a stable result. When time lost per stop is calibrated with the published timetable (3.0 minutes, two to three times the default) and trip length with the NTD (16.8 miles), the index drops to **41.8**, outside that range (Figure 8). Version 0.4, with the assumed access speeds of that time, showed the same: 61.0 (Monte Carlo 52.9 to 63.8) with default values and 36.1 calibrated.'));
C.push(SRC('archived v0.4 results against v1.0 results; recalculation with the speeds of Table 6 (script audit/stci_check_v14.py) (Annex C, claim C5); τ calibrated with FDOT/SunRail (2026) and L with FTA (2022, 2023).'));   // patch z
C.push(...FIGURE('stci_fig6_calibration', 6.2, '**Figure 8.** Index and Monte Carlo Range With Default Values (Top) and With Agency Data (Bottom). The calibrated value falls outside the range built on assumptions. Source: own calculation (script audit/stci_check_v14.py) with τ from FDOT/SunRail (2026) and L from FTA (2022, 2023); archived results v0.4.'));
C.push(LEG([["L0", "default values (assumptions)"], ["L1", "agency data (published timetable and NTD)"], ["Monte Carlo", "range between the 5th and 95th percentiles of 5,000 simulations"], ["STCI", "Spacing–Time Coherence Index, unitless score from 0 to 100"]]));
C.push(P('The cause can be measured in the case itself: the default value of τ (1.0 to 1.5 minutes) differed from the calibrated one (3.0 minutes) by 100% to 200%, far above the ±30% used in the sensitivity analysis. The practical consequence, applicable to any use of the instrument, is that **a range built around assumptions is not a confidence interval**. The instrument\'s rule (no result is final while its critical inputs are at L0) is justified by the case itself.'));
C.push(SRC('own calculation with Table 6 and the archived v0.4 results.'));   // patch z
C.push(...READ('It compares two runs of the same model with inputs at different evidence levels.',
  'No.',
  'That calibrating with local data changed the diagnosis more than sensitivity on assumptions could anticipate.'));

// ---------- 9 ----------
C.push(H1('9. What the Article Shows and What It Does Not'));
C.push(P('Table 10 sets out what this article supports and what it does not. The index is a reference against a hypothetical model optimum; it does not rate anyone\'s performance.'));
C.push(P('**The traffic light is a calibration diagnosis.** A color shows how far a segment departs from the optimum of a model that measures only access-plus-stops time, with the declared inputs. It does not measure land use, transfers, trip generators, equity or track constraints, and it is neither a judgment of the service nor a proposal to change stations. A robust red is reported as a finding; a conditional red, with the missing data; neither is a binding criterion while its critical inputs are below L2. If data quality falls below 0.40, the traffic light is not issued (Sections 3.1 and 3.2; Annex E).'));
C.push(SRC('Sections 3 and 5 of this article.'));
C.push(...TCAP('**Table 10.** Scope of the Article.'));
C.push(TABLE(['This article CAN', 'This article CANNOT'], [
  ['Show whether each segment is coherent with an access-plus-stops time model, with its evidence level', 'Claim that SunRail\'s spacing is right or wrong, or that a station is redundant or missing'],
  ['Identify which inputs dominate the uncertainty and which data would reduce it', 'Forecast ridership, jobs or economic return'],
  ['Quantify the time cost of a design decision (for example, downtown)', 'Replace an alternatives analysis, preliminary engineering or a federal benefit-cost analysis'],
  ['Offer a protocol that another city can repeat with its own public data', 'Evaluate the performance of any operator, contractor or contract'],
  ['Propose feeders as hypotheses the instrument can test', 'Present those hypotheses as recommendations'],
], [4.5, 4.5]));
C.push(SRC('the author\'s own elaboration from Sections 4 to 8 of this article.'));   // patch ab
C.push(P('**Thresholds proposed by the author.** The credibility cut-offs (P1, P2), the severity cut-offs (e = 5, 10 and 15%), the score cut-off (e_max) and the data-quality ladder are the author\'s decisions, not calibrated values. Annex G varies them within plausible ranges: across 432 combinations of the credibility cut-offs, conditional segments range from 8 to 13 and FA from 0.19 to 0.31, so the conclusion that most diagnoses are conditional does not depend on the cut-offs chosen; the in-band segments (3) do not change with the severity cut-offs; and no adjustment of the ladder makes the result inconclusive. The absolute STCI value does depend on e_max (27.6 to 46.3 with e_max from 0.15 to 0.30): two results are comparable only with the same e_max.'));
C.push(SRC('own calculation: script audit/stci_threshold_sensitivity.py (Table 12); detail: Annex G, Table 19.'));
C.push(P('**Second corridor.** The instrument was applied, without changing any rule, to the New Mexico Rail Runner Express (Annex H), as recommendation R6 requires. The STCI is 35.8, with 4 of 14 segments in band and DQ = 0.50. Two SunRail lessons recur: stations closer together than the reference in the urban cores, and access as the dominant uncertainty. It is a pilot: it has no structural variants and no credibility grade per segment.'));
C.push(SRC('own calculation: script audit/stci_corridor2_railrunner.py (Table 12); Annex H.'));
C.push(P('**Model limits.** It is a one-dimensional model with uniform demand along the mean trip, which counts access at the origin but not egress at the destination; it uses straight-line distances (with s scaled by the ratio of route length to the straight-line sum, 61/57.5 = 1.06, the STCI would be 45.0 instead of 41.8, with no band changes; in the Annex H pilot, 37.1 instead of 35.8; script audit/stci_track_scaling_check.py); SunRail has 16 segments (the Annex H pilot, 14); station sizes are assigned by distance to downtown (egress is tested in variants R and S of Annex D); and access speed is still at L0, with national or regional values by mode (access budget at L1). No model-time figure should be read as minutes lost by a real passenger, except near the band and as an indication. In addition, a single access speed per station does not represent people with disabilities, who face longer access, waiting and wayfinding times (Lee & DiNitto, 2027); for them the reference would be shorter. Incorporating this belongs to the second stage.'));

// ---------- 10 conclusions ----------
C.push(H1('10. Conclusions'));
C.push(P('The conclusions are limited to what Sections 4 to 8 show and respect the scope of Table 10.'));
C.push(...NUM([
  '**Answer to the question.** With τ and L calibrated with agency data (level L1), v from published speeds by mode (level L0) and B with corridor-level data (level L1), the SunRail STCI is 41.8 out of 100 (39.3 boardings-weighted): 3 of 16 segments are in the tolerance band, 11 below and 2 above; the Monte Carlo range is 33.4 to 51.3. Under the inheritance rule, the result is provisional (Sections 3 and 5).',
  '**Replication in a second corridor.** With the same rules and public data only, the New Mexico Rail Runner gives STCI 35.8, 4 of 14 segments in band and DQ = 0.50 (Annex H). The method is portable; both corridors agree that the quality of the access data limits the result.',
  '**Distinctive contribution.** The per-segment traffic light separates what direct use of the classical model mixes: distance versus time, and diagnosis versus credibility. Because of the tolerance band, a segment 16% shorter than the reference (Maitland–Winter Park) is green, with a time of 1.02 times the optimum, in the model. Because of the credibility grade, two red segments get different readings: LYNX Central–Church Street is a robust finding and DeBary–Sanford is conditional, because it changes band under one of the two specifications of station-level access. Data quality is 0.56, provisional (low), limited by access speed (Sections 3.1, 3.2 and 5; Annex E).',
  '**Finding that holds under every assumption tested.** LYNX Central–Church Street (0.21 times the reference) and Church Street–Orlando Health (0.28 times) are below the band in 100% of the simulations and in the 18 structural scenarios, including egress at the destination (Section 6; Annex D, Table 14: index 39.1 to 69.6, 3 to 11 segments in band). It is the only diagnosis on the corridor that holds both in 100% of the simulations and in the 18 scenarios; Orlando Health–Sand Lake Road is also above the band in all 18, but in 96% of the simulations.',
  '**Finding that does depend on the assumptions.** The diagnosis of the northern and southern segments depends on the assumed access speed. With the station-level speed estimated from public data (variant Q), five of those segments move into the band and the index rises to 57.3; if bus is counted at 13.5 mph, two move and the index is 47.0 (Section 7.4). Counting egress at the destination also brings them closer to the band (Annex D, variants R and S).',
  '**Dominant input.** Access speed is the input with the largest effect: ±30% moves the index from 32.7 to 50.4, against 2.9 points for the already calibrated trip length (Sections 6 and 7.1).',
  '**Calibration lesson.** With default values the index was 55.9 with a sensitivity range of 49.1 to 59.0; calibrated, it is 41.8, outside that range. A sensitivity range built around assumptions is not a confidence interval (Section 8).',
  '**Replicability.** The instrument is computed from the public sources listed in the References and from scripts identified by their digital fingerprint (Annex B). On a second corridor it has only been tested as a pilot, without structural variants or credibility grades (Annex H; Section 12).',
], 'num'));
C.push(SRC('Sections 4 to 8 of this article; calculations reproducible with the replication kit (Annex B).'));   // patch z

// ---------- 11 recommendations ----------
C.push(PB()); // patch bv (Jorge 2026-12-17): section 11 starts a new page
C.push(H1('11. Recommendations'));
C.push(P('The recommendations concern method and are addressed to whoever applies or evaluates the instrument. They are not addressed to any agency, operator or contractor, and they do not concern SunRail operations (Table 10). Table 11 lists them with the section that supports each one.'));
C.push(...TCAP('**Table 11.** Method Recommendations and Their Support.'));
C.push(TABLE(['#', 'Recommendation', 'Support'], [
  ['R1', 'Calibrate τ and L with the agency\'s own data (published timetable and NTD) before reporting an STCI. Results with default values are presented only as illustration.', 'Section 8: 55.9 vs 41.8'],
  ['R2', 'Declare the evidence level of each input and apply the inheritance rule. Do not use an alert as a binding criterion while v, τ or B are below L2.', 'Section 3; Table 3'],
  ['R3', 'Report the Monte Carlo range and the structural variants separately from the reference, without averaging them and without presenting them as a confidence interval.', 'Sections 6 and 8; Annex D'],
  ['R4', 'Give priority to station-level access data: official capacity of each parking lot, definition and time of the use count, rail–bus transfers and counts of arrival mode with a documented method.', 'Section 7.1: v is the input with the largest effect'],
  ['R5', 'When parking-use charts are published, accompany them with capacity and the use definition. That would bring access speed to level L2 without fieldwork.', 'Section 7.2; Table 8'],
  ['R6', 'Validate the instrument on a second corridor without retuning the tolerance (5%) or the severity cut-offs (5, 10 and 15%), and report the result even if it differs from Orlando.', 'Section 2.2; Section 12'],
  ['R7', 'When origin–destination and walking-network data exist, replace the one-dimensional, uniform-demand model with a demand-weighted version using network distances.', 'Section 9: model limits'],
  ['R8', 'Report each color with its direction, its credibility grade and the instrument data-quality index; do not issue the traffic light when DQ < 0.40 and show those segments in grey.', 'Sections 3.1 and 3.2; Annex E'],
], [0.5, 6.0, 2.4], { size: 16 }));
C.push(LEG([["R1–R8", "method recommendations"], ["τ", "time lost per intermediate stop (min)"], ["L", "mean rail trip length (mi)"], ["v", "effective access speed to the station (mph)"], ["B", "access time budget to the station (min)"], ["NTD", "National Transit Database of the FTA"], ["STCI", "Spacing–Time Coherence Index, unitless score from 0 to 100"], ["L2", "evidence level: station-level public data"]]));
C.push(SRC('author\'s elaboration from Sections 3 to 9 of this article.'));

// ---------- 12 future work ----------
C.push(H1('12. Future Work: From Instrument to Protocol'));
C.push(P('The index presented here is the first component of a broader framework, the Urban Mobility Transformation Plan (UMTP), conceived as a corridor measurement protocol that can be replicated with public data. A second stage will extend the method in four directions: a full corridor baseline with an origin–destination test of door-to-door times; station-level calibration of access speed and access budget with public administrative data and documented observation; a decision layer with pre-registered statistical gates; and a test of the protocol in a second city.'));
C.push(P('**Development line: national-scale comparison.** If the instrument were applied in many corridors, a state or federal public body could gather the approved sessions in a common database and compare them visually. That database would help find patterns across corridors, prioritize studies and support short-, medium- and long-term planning and investment. It would also make it possible to follow how spacing coherence changes as demand, travel habits and station typology change. It is a possibility, not a result: no one has adopted the instrument, and this article does not propose standards. Before national conclusions could be drawn, four conditions would have to be met:'));
C.push(...BUL([
  '**A common data schema.** The same variables, units and evidence levels in every session, aligned with the sources agencies already publish: the GTFS schedule and the National Transit Database (NTD) annual profile.',
  '**Comparable sessions only.** The same rules and thresholds (band, severity cut-offs and e_max; Annex G) and a common minimum data-quality index. The Annex H pilot shows why this condition is needed: the absolute STCI value also depends on the type of corridor, for example on the mean trip length, so corridors cannot be ranked by that number alone.',
  '**Governance and privacy.** Clear rules on who loads, who approves and who consults each session, with an audit log. An operator\'s non-public data are never shown and are aggregated only with its authorization.',
  '**A sufficient sample.** Enough corridors and sessions per corridor type before generalizing. With few cases, the comparison is descriptive, not conclusive.',
]));
C.push(SRC('author\'s elaboration; GTFS and NTD examples: FDOT/SunRail (2026) and FTA (2024a); comparability: Annexes G and H.'));
C.push(P('In parallel, as a separate research track, the second stage will test whether this index\'s alerts and drift can serve as input signals for detecting interacting problems in a corridor program, using the framework described in the next section. That framework has its own validation protocol. Nothing in that second stage is claimed here as a result.'));
C.push(P('**What a signal can trigger.** A signal confirmed with data at level L2 or higher does not point to a solution: it opens a study. The technical literature groups the possible responses into three classes: operational, which change the stopping pattern or frequency without touching the stations (for example, zone-express or skip-stop service; Kikuchi & Vuchic, 1982; Vuchic, 2005; Gu et al., 2016); access, which change how people reach the station (feeders, cycling, walking, parking; National Academies, 2012); and infrastructure, which change the location or number of stations. Almost all of them face the trade-off the model formalizes: fewer stops shorten the long trip and lengthen access for the short trip. Each class requires a conceptual pre-design (track and fleet capacity, costs, demand, equity of access and permits) that is beyond the scope of this article (Table 10). The article neither evaluates nor proposes any of them for SunRail.'));

// ---------- Relationship ----------
C.push(H1('Relationship to Other Works by the Author'));
C.push(P('This work uses as the reference framework for its second stage *When Problems Collide: A Framework for Detecting, Sizing and Assigning Ownership of Hybrid Problems in Organizations under Concurrent Change* (version 1.7, November 15, 2026; Mendoza A., 2026), a separate work by the same author. They are separate works, with common authorship and different licenses:'));
C.push(...BUL([
  '*When Problems Collide* (version 1.7) is distributed under CC BY-NC-ND 4.0. It is not part of this document.',
  'This document is distributed under CC BY-NC 4.0 and its software under the PolyForm Noncommercial License 1.0.0, with the additional permission stated in the legal notices.',
]));
C.push(P('The references to that framework made here do not alter the terms of its license, and the license of this document does not extend to that work. This article does not reproduce its tables, forms or procedures; it refers to them. Applying the method is free: copyright protects expression, not method (17 U.S.C. §102(b)). The author offers commercial licenses for that work and its reference software (Seamwise); that interest is declared in the author note.'));
C.push(P('**Reference-work data (subject to update):** version 1.7 · date November 15, 2026 · license CC BY-NC-ND 4.0 · status: working paper, prior to validation · DOI: pending · U.S. Copyright Office: applications filed November 15, 2026, registration pending.'));

// ---------- References ----------
C.push(PB());
C.push(H1('References'));
C.push(P('Author–date format. Access dates refer to the download of the data used in the calculations.'));
const REFLIST = [
  'AECOM, & The Lakota Group. (2018, May 14). *Niles Station feasibility study: station spacing technical memorandum* [Draft, for the Village of Niles; Metra Milwaukee District North line]. https://www.thelakotagroup.com/wp-content/uploads/2018/05/Proposed-Niles-Station-StationSpacingReport_May-14-2018.pdf',
  'AECOM, & The Lakota Group. (2019, September 9). *Des Plaines Station feasibility study: final report* [Draft final, for the City of Des Plaines; Metra].',
  'Bergman, Å., Gliebe, J., & Strathman, J. (2011). Modeling access mode choice for inter-suburban commuter rail. *Journal of Public Transportation, 14*(4), 23–42.',
  'Brand, A., Allen, L., Altman, M., Hlava, M., & Scott, J. (2015). Beyond authorship: Attribution, contribution, collaboration, and credit. *Learned Publishing, 28*(2), 151–155. https://doi.org/10.1087/20150211',
  'Bricka, S., Reuscher, T., Schroeder, P., Fisher, M., Beard, J., & Sun, L. (2024, January). *Summary of travel trends: 2022 National Household Travel Survey* (Report No. FHWA-HPL-24-009). Federal Highway Administration. https://rosap.ntl.bts.gov/view/dot/73764',
  'Central Florida Commuter Rail Commission [CFCRC]. (2023, July 27). *Commission meeting packet* [Board packet]. https://corporate.sunrail.com/wp-content/uploads/2023/07/CFCRC-7-27-23_1.pdf',
  'Central Florida Commuter Rail Commission [CFCRC]. (2024, April 25). *Commission meeting packet* [Board packet]. https://corporate.sunrail.com/wp-content/uploads/2024/04/CFCRC-4-25-24.pdf',
  'Central Florida Commuter Rail Commission [CFCRC]. (2025, October 23). *Commission meeting packet* [Board packet]. https://corporate.sunrail.com/wp-content/uploads/2025/10/CFCRC-10-23-2025.pdf',
  'City of Kissimmee. (n.d.). *Kissimmee intermodal parking garage* [Web page]. Retrieved December 10, 2026, from https://www.kissimmee.gov/Services/Parking-Transportation/Parking/Downtown-Parking-Options/Kissimmee-Intermodal-Parking-Garage',
  'Copyright Act, 17 U.S.C. § 102(b).',
  'de Mast, J., & Lokkerbol, J. (2012). An analysis of the Six Sigma DMAIC method from the perspective of problem solving. *International Journal of Production Economics, 139*(2), 604–614. https://doi.org/10.1016/j.ijpe.2012.05.035',
  'Department for Transport [DfT]. (2026, May). *TAG unit M4: forecasting and uncertainty* (Transport Analysis Guidance). https://assets.publishing.service.gov.uk/media/6978b9e91c24881f40a4d68e/tag-unit-m4-forecasting-and-uncertainty.pdf',
  'Devunuri, S., Lehe, L. J., Qiam, S., Pandey, A., & Monzer, D. (2024). Bus stop spacing statistics: theory and evidence. *Journal of Public Transportation, 26*, 100083.',
  'Edelen, A., & Ingwersen, W. W. (2018). The creation, management, and use of data quality information for life cycle assessment. *The International Journal of Life Cycle Assessment, 23*(4), 759–772. https://doi.org/10.1007/s11367-017-1348-1',
  'Federal Transit Administration [FTA]. (2011, August 19). Final policy statement on the eligibility of pedestrian and bicycle improvements under federal transit law. *Federal Register, 76*(161), 52046–52053. https://www.federalregister.gov/d/2011-21273',
  'Federal Transit Administration [FTA]. (2012, October 1). *Title VI requirements and guidelines for Federal Transit Administration recipients* (FTA Circular C 4702.1B). https://www.transit.dot.gov/sites/fta.dot.gov/files/docs/FTA_Title_VI_FINAL.pdf',
  'Federal Transit Administration [FTA]. (2014). *Annual agency profile: Central Florida Commuter Rail (SunRail), NTD ID 40232* [National Transit Database annual profile]. https://www.transit.dot.gov/ntd/transit-agency-profiles',
  'Federal Transit Administration [FTA]. (2019). *Central Florida Commuter Rail Transit Project, Phase I; Orlando, FL: before-and-after study* [Report]. https://www.transit.dot.gov/before-and-after-studies',
  'Federal Transit Administration [FTA]. (2022). *Annual agency profile: Central Florida Commuter Rail (SunRail), NTD ID 40232* [National Transit Database annual profile]. https://www.transit.dot.gov/ntd/transit-agency-profiles',
  'Federal Transit Administration [FTA]. (2023). *Annual agency profile: Central Florida Commuter Rail (SunRail), NTD ID 40232* [National Transit Database annual profile]. https://www.transit.dot.gov/ntd/transit-agency-profiles',
  'Federal Transit Administration [FTA]. (2024a). *Annual agency profile: Central Florida Commuter Rail (SunRail), NTD ID 40232* [National Transit Database annual profile]. https://www.transit.dot.gov/ntd/transit-agency-profiles',
  'Federal Transit Administration [FTA]. (2024b). *Annual agency profile: Central Florida Regional Transportation Authority (LYNX), NTD ID 40035* [National Transit Database annual profile]. https://www.transit.dot.gov/sites/fta.dot.gov/files/transit_agency_profile_doc/2024/40035.pdf',
  'Federal Transit Administration [FTA]. (2025). *Annual agency profiles, report years 2022–2024: Rio Metro Regional Transit District, NTD ID 60111* [National Transit Database annual profiles]. Retrieved December 2026, from https://www.transit.dot.gov/ntd/transit-agency-profiles',
  'Florida Department of Transportation [FDOT]. (2018). *Central Florida Commuter Rail Transit Project: Phase 1 / Phase 2 South quarterly progress report, April 1 – June 30, 2018* [Report; in the CFCRC meeting materials of August 30, 2018].',
  'Florida Department of Transportation / SunRail [FDOT/SunRail]. (2026). *SunRail GTFS* [Data set]. Retrieved October 2026, from https://corporate.sunrail.com/gtfs/google_transit.zip',
  'Furth, P. G., & Rahbee, A. B. (2000). Optimal bus stop spacing through dynamic programming and geographic modeling. *Transportation Research Record, 1731*, 15–22. https://doi.org/10.3141/1731-03',
  'Funtowicz, S. O., & Ravetz, J. R. (1990). *Uncertainty and quality in science for policy*. Kluwer Academic Publishers. https://doi.org/10.1007/978-94-009-0621-1',
  'Gu, W., Amini, Z., & Cassidy, M. J. (2016). Exploring alternative service schemes for busy transit corridors. *Transportation Research Part B: Methodological, 93*, 126–145. https://doi.org/10.1016/j.trb.2016.07.010',
  'Helms, M. M., & Nixon, J. (2010). Exploring SWOT analysis – where are we now? A review of academic research from the last decade. *Journal of Strategy and Management, 3*(3), 215–251. https://doi.org/10.1108/17554251011064837',
  'Kikuchi, S., & Vuchic, V. R. (1982). Transit vehicle stopping regimes and spacings. *Transportation Science, 16*(3), 311–331. https://doi.org/10.1287/trsc.16.3.311',
  'Lee, P.-C., & DiNitto, D. M. (2027). Centering disability in transportation justice: A review and future research agenda. *Transportation Research Interdisciplinary Perspectives, 41*, 102363. https://doi.org/10.1016/j.trip.2026.102363',
  'Li, C.-X., & Yoon, C.-J. (2025). Validating express rail optimization with AFC and backcasting: a bi-level operations–assignment model to improve speed and accessibility along the Gyeongin corridor. *Applied Sciences, 15*(21), 11652. https://doi.org/10.3390/app152111652',
  'LYNX (Central Florida Regional Transportation Authority). (2026). *LYNX GTFS* [Data set]. Retrieved October 2026, from http://gtfsrt.golynx.com/gtfsrt/google_transit.zip',
  'Jorge R. Mendoza A. (2026). *When Problems Collide: A Framework for Detecting, Sizing and Assigning Ownership of Hybrid Problems in Organizations under Concurrent Change* (version 1.7) [Working paper]. CC BY-NC-ND 4.0. DOI pending.',
  'MetroPlan Orlando, & Florida State University [FSU]. (2018, November). *Transit-oriented development & SunRail riders: what\'s the connection?* [Report]. MetroPlan Orlando.',
  'Montgomery, D. C. (2020). *Introduction to statistical quality control* (8th ed.). John Wiley & Sons.',
  'National Academies of Sciences, Engineering, and Medicine. (2012). *Guidelines for providing access to public transportation stations* (TCRP Report 153). The National Academies Press. https://doi.org/10.17226/14614',
  'National Academies of Sciences, Engineering, and Medicine. (2026). *Transit capacity and quality of service manual* (4th ed.; TCRP Research Report 262) [Pre-publication draft; page numbers from that version]. The National Academies Press. https://doi.org/10.17226/29449',
  'Permut, H. (1978). Evaluation of alternative station spacings for rapid transit lines. *Transportation Engineering Journal of ASCE, 104*(3), 311–321. https://doi.org/10.1061/TPEJAN.0000710',
  'Rio Metro Regional Transit District. (2026). *New Mexico Rail Runner Express GTFS* (version of October 23, 2026) [Data set]. https://riometro.org/261/GTFS-Data',
  'SunRail. (n.d.). *About SunRail*. Retrieved November 23, 2026, from https://sunrail.com/agency-information/about-sunrail/',
  'SunRail. (2017, July 10). *DeBary park & ride lot expansion complete* [Press release]. https://sunrail.com/?p=14537',
  'SunRail. (2024, August 9). *DeLand SunRail station opens with celebratory bell-ringing* [Press release]. https://sunrail.com/agency-information/press-releases/deland-sunrail-station-opens-with-celebratory-bell-ringing/',
  'SunRail. (2026a, July 13). *SunRail monthly ridership by station FY 2026* [Preliminary figures, July 2025 to June 2026]. https://sunrail.com/wp-content/uploads/2026/07/SunRail-Monthly-Ridership-By-Station-Monthly-FY-2026.pdf',
  'SunRail. (2026b). *SunRail monthly ridership by station FY 2027* [Preliminary figures; July to September 2026 used; document updated monthly]. Retrieved December 10, 2026, from https://sunrail.com/wp-content/uploads/2026/11/SunRail-Monthly-Ridership-By-Station-Monthly-FY-2027-1.pdf',
  'TransitCenter. (2019). *Bus stop balancing* [Report]. https://transitcenter.org/publication/bus-stop-balancing/',
  'Ulak, M. B., Ozguven, E. E., Horner, M. W., Weaver, L., Puente, J., Crute, J., Smith, D. J., Duncan, M., & Whitton, E. (2022). Ridership dynamics and characteristics of potential riders of a transit system: The SunRail of Central Florida. *Transportation Research Interdisciplinary Perspectives, 16*, 100720. https://doi.org/10.1016/j.trip.2022.100720',
  'U.S. Census Bureau. (n.d.). *LEHD Origin-Destination Employment Statistics (LODES), version 8, Florida, 2023* [Data set]. Retrieved October 2026, from https://lehd.ces.census.gov/data/',
  'U.S. Census Bureau. (2024). *American Community Survey 2019–2023, 5-year estimates* [Data set]. https://data.census.gov',
  'Votran. (2025). *SunRail* [Web page]. Retrieved November 28, 2026, from https://www.votran.org/commuter-assistance/sunrail.stml',
  'van der Sluijs, J. P., Craye, M., Funtowicz, S., Kloprogge, P., Ravetz, J., & Risbey, J. (2005). Combining quantitative and qualitative measures of uncertainty in model-based environmental assessment: The NUSAP system. *Risk Analysis, 25*(2), 481–492. https://doi.org/10.1111/j.1539-6924.2005.00604.x',
  'Vuchic, V. R. (2005). *Urban transit: operations, planning, and economics*. John Wiley & Sons.',
  'Vuchic, V. R., & Newell, G. F. (1968). Rapid transit interstation spacings for minimum travel time. *Transportation Science, 2*(4), 303–339. https://doi.org/10.1287/trsc.2.4.303',
  'Weidema, B. P., & Wesnæs, M. (1996). Data quality management for life cycle inventories: an example of using data quality indicators. *Journal of Cleaner Production, 4*(3–4), 167–174. https://doi.org/10.1016/S0959-6526(96)00043-1',
  'Weihrich, H. (1982). The TOWS matrix: a tool for situational analysis. *Long Range Planning, 15*(2), 54–66.',
  'Wirasinghe, S. C., & Ghoneim, N. S. (1981). Spacing of bus-stops for many to many travel demand. *Transportation Science, 15*(3), 210–221. https://doi.org/10.1287/trsc.15.3.210',
  'Wu, H., & Levinson, D. (2021). Optimum stop spacing for accessibility. *European Journal of Transport and Infrastructure Research, 21*(2), 1–18.',
  'Yu, Y., Machemehl, R., & Hakimi, S. (2014). *Real-time optimization of passenger collection for commuter rail systems* (Report SWUTC/14/600451-00082-1). Southwest Region University Transportation Center. https://rosap.ntl.bts.gov/view/dot/28224',
];
C.push(...REFS(REFLIST));

// ---------- Annex A ----------
C.push(H1('Annex A. Station Parameter Sheet'));
const nodes = [['DeLand','L',26.6,10],['DeBary','L',26.6,10],['Sanford','L',26.6,10],['Lake Mary','L',26.6,10],['Longwood','M',13.5,10],['Altamonte Springs','S',3,10],['Maitland','S',3,10],['Winter Park','S',3,10],['AdventHealth','S',3,10],['LYNX Central','S',3,10],['Church Street','S',3,10],['Orlando Health','S',3,10],['Sand Lake Road','S',3,10],['Meadow Woods','M',13.5,10],['Tupperware','M',13.5,10],['Kissimmee','L',26.6,10],['Poinciana','L',26.6,10]];
C.push(TABLE(['Station', 'Size', 'v (mph) · L0', 'τ (min) · L1', 'L (mi) · L1', 'B (min) · L1', 'Next review'],
  nodes.map(n => [n[0], 'Hub-' + n[1], String(n[2]), '3.0 (2.3–3.8)', '16.8 (15.4–17.0)', String(n[3]), 'Quarterly (CFCRC)']),
  [2.2, 0.9, 1.1, 1.4, 1.5, 1.1, 1.8], { size: 15 }));
C.push(LEG([["Hub-S, Hub-M, Hub-L", "small, medium and large station: up to 10 mi, 10 to 15 mi and more than 15 mi from downtown Orlando"], ["v", "effective access speed to the station (mph)"], ["τ", "time lost per intermediate stop (min)"], ["L", "mean rail trip length (mi)"], ["B", "access time budget to the station (min)"], ["L0, L1", "evidence levels (Table 3)"], ["value (a–b)", "central value and range"], ["CFCRC", "Central Florida Commuter Rail Commission"]]));
C.push(SRC('UMTP_STCI_node_parameter_sheet_v0.3.json (December 10, 2026): the speeds of Table 6 with their source (level L0) and B = 10 min at every station (level L1, Section 4); parking capacities with a public source (DeBary: SunRail, 2017; Kissimmee: City of Kissimmee, n.d.) and, as a sensitivity, the station-level trip length estimated by Ulak et al. (2022). Run with umtp_stci_sunrail_run.py, the sheet gives STCI 41.8, as in Section 5. Sheets v0.1 (input of results v1.0) and v0.2 (earlier speeds of 4, 15 and 20 mph) are kept unchanged as history.'));

// ---------- Annex B ----------
C.push(H1('Annex B. One-Page Replication Guide'));
C.push(...NUM([
  'Download the agency GTFS feed and extract station coordinates (stops.txt) and stop times (stop_times.txt).',
  'Estimate τ from the timetable (script umtp_stci_gtfs_tau.py) and obtain L from the agency annual profile in the NTD.',
  'Fill in the station parameter sheet with value, range, evidence level, source and date.',
  'Run audit/stci_check_v14.py with STCI_PAR=tcqsp (result, sensitivity, Monte Carlo and structural variants A to P) and umtp_stci_v14_speeds.py (variant Q and airport), with the access speeds of Table 6. Then audit/stci_credibility_dq.py (credibility grade by segment, FC, FA and data-quality index).',
  'Report the four numbers (STCI, segment furthest from reference, share in band, alerts that are binding criteria) with their range and evidence level, and the per-segment traffic light with its credibility grade and the DQ.',
  'Repeat every quarter with the public packets (drift monitor).',
], 'num3'));
C.push(P('**Companion material.** The procedures by stage (Annex F) and a visual-card application by the author, under development, which shows each step of Figure 4 with its formula and figures, accompany this kit. The application uses the same rules and results as the kit; it adds no results to this article. Installation, kit verification and opening the application are described in Annex I.'));
C.push(P('Table 12 identifies each file in the kit by its digital fingerprint, so that anyone who downloads it can confirm it is the same version.'));
C.push(...TCAP('**Table 12.** Replication-Kit Files and Their Digital Fingerprint.'));
C.push(TABLE(['File', 'SHA-256 hash, first 16 characters'], [
  ['umtp_stci_sunrail_run.py', '3d39161c51fa205e'],
  ['umtp_stci_l0_variants.py', '78b35c19b78a0fe3'],
  ['umtp_stci_access_variant.py', 'ba27f9f800507703'],
  ['umtp_stci_airport_sensitivity.py', '323c976a5ab3bbd6'],
  ['UMTP_STCI_node_parameter_sheet_v0.1.json (input of results v1.0)', '4d2ff004a9610ba4'],
  ['UMTP_STCI_sunrail_spacing_v1.0.json', 'cdf5d2b7e4f00a1b'],
  ['UMTP_STCI_node_parameter_sheet_v0.2.json (earlier sheet, speeds of 4, 15 and 20 mph)', 'd89f3dfe04990f28'],
  ['UMTP_STCI_node_parameter_sheet_v0.3.json (current sheet, Annex A)', sha('UMTP_STCI_node_parameter_sheet_v0.3.json')],
  ['umtp_stci_gtfs_tau.py (τ from the published timetable, Section 4)', sha('umtp_stci_gtfs_tau.py')],
  ['umtp_stci_article_figures.py (figures of this article)', sha('umtp_stci_article_figures.py')],
  ['umtp_stci_q_service_days_check.py (variant Q with 66 service days: Table 8 and Section 7.4)', sha('umtp_stci_q_service_days_check.py')],
  ['audit/stci_independent_check.py (independent recomputation; used by the previous file)', sha('audit/stci_independent_check.py')],
  ['audit/stci_check_v14.py (results with the published speeds: Sections 5, 6 and 8)', sha('audit/stci_check_v14.py')],
  ['umtp_stci_v14_speeds.py (variant Q, airport and examples in Section 7)', sha('umtp_stci_v14_speeds.py')],
  ['UMTP_STCI_L0_register_v1.0.json (car-access share for variants B, C, E, F and K; Annex D)', sha('UMTP_STCI_L0_register_v1.0.json')],
  ['audit/stci_credibility_dq.py (credibility grade, FC, FA and data-quality index: Sections 3 and 5, Annex E)', sha('audit/stci_credibility_dq.py')],
  ['umtp_stci_fig_config.py (Figures 4 and 9)', sha('umtp_stci_fig_config.py')],
  ['audit/stci_threshold_sensitivity.py (threshold sensitivity: Annex G)', sha('audit/stci_threshold_sensitivity.py')],
  ['audit/stci_corridor2_railrunner.py (second-corridor pilot: Annex H)', sha('audit/stci_corridor2_railrunner.py')],
  ['audit/stci_track_scaling_check.py (straight-line versus route: Section 9)', sha('audit/stci_track_scaling_check.py')],
  ['audit/stci_egress_q_variants.py (egress variants R and S; variant Q with bus: Sections 6 and 7.4, Annexes D and E)', sha('audit/stci_egress_q_variants.py')],
  ['verify_kit.py (one-step kit check: Annex I)', sha('verify_kit.py')],
], [5, 4]));
C.push(LEG([["SHA-256", "cryptographic hash function: if a single character of the file changes, the fingerprint changes"], [".py", "Python script"], [".json", "data file"], ["v0.1, v0.2, v1.0", "file version"]]));
C.push(SRC('own calculation of the SHA-256 hashes of the replication-kit files.'));
C.push(SMALL('The first six hashes were computed on October 21, 2026 from the project files (unchanged since); that of sheet v0.2 on November 28, 2026; those of sheet v0.3, the τ script and the figures script to December 10, 2026; those of umtp_stci_q_service_days_check.py and audit/stci_independent_check.py to December 5, 2026; those of audit/stci_check_v14.py and umtp_stci_v14_speeds.py to December 9, 2026; that of the L0 register (unchanged since October 21) was added on December 10, 2026; those of audit/stci_credibility_dq.py, umtp_stci_fig_config.py and audit/stci_threshold_sensitivity.py the same day, and those of audit/stci_corridor2_railrunner.py and audit/stci_egress_q_variants.py on December 11, 2026 (three scripts updated: 18 scenarios, P3 under both Q specifications); the figure scripts on December 17, 2026 (larger text, same numbers).'));

// ---------- Annex C ----------
C.push(H1('Annex C. Claim–Evidence Register'));
C.push(P('Table 13 links each main claim of the article to its evidence and the grade of that evidence.'));
C.push(...TCAP('**Table 13.** Claim–Evidence Register.'));
C.push(TABLE(['#', 'Claim', 'Evidence', 'Grade'], [
  ['C1', '17 stations, 16 segments, 61 route miles', 'FDOT/SunRail (2026); SunRail (n.d.)', 'Primary'],
  ['C2', 'τ = 3.0 min (2.3–3.8)', 'FDOT/SunRail (2026); script umtp_stci_gtfs_tau.py', 'Primary, derived'],
  ['C3', 'L = 16.8 mi (15.4–17.0); 2024: 17.14 mi', 'FTA (2014, 2022, 2023, 2024a)', 'Primary'],
  ['C4', 'STCI 41.8; 3/11/2; Monte Carlo 33.4–51.3', 'Results v1.4 (audit/stci_check_v14.py)', 'Derived'],
  ['C5', 'Calibrated value (41.8) outside the default-value range (49.1–59.0); 61.0 in archived version v0.4', 'Recalculation v1.4 (audit/stci_check_v14.py) and archived results v0.4 vs v1.0', 'Derived'],
  ['C6', 'Parking use and bus activity by station', 'CFCRC (2023, 2024, 2025)', 'Primary, read from charts ±2 pp'],
  ['C7', 'Variant Q 57.3', 'Variant script; C6 data', 'Derived, level L1'],
  ['C8', 'Airport: 115–132 boardings per day; STCI 41.8–43.6', 'CFCRC (2025); script umtp_stci_v14_speeds.py', 'Primary and derived'],
  ['C9', 'Optimal-spacing formula', 'Vuchic and Newell (1968); Wirasinghe and Ghoneim (1981)', 'Peer-reviewed literature'],
  ['C10', 'Sand Lake Road: bus/rail ratio 1.91 (476 ÷ 248.7)', 'CFCRC (2025); SunRail (2026a): 16,417 boardings in 66 service days', 'Derived'],
  ['C11', 'Optimization applied to an existing bus route: 400 m vs 200 m', 'Furth and Rahbee (2000)', 'Peer-reviewed literature'],
  ['C12', '90% occupancy threshold at 9 a.m.', 'National Academies (2012), TCRP Report 153', 'Primary (technical guide)'],
  ['C13', 'Boardings Jul–Sep 2025 by station (316,990 in total) and 66 service days', 'SunRail (2026a), matches CFCRC (2025)', 'Primary'],
  ['C14', 'B = 10 min: 10-minute walk and drive catchments at SunRail', 'MetroPlan Orlando and FSU (2018), Phase 1 survey', 'Secondary (survey with possible bias)'],
  ['C15', 'Mean of 3.1 mi per system (NTD 2016); guidelines of 2 to 10 mi; no large agency with its own guideline', 'AECOM and The Lakota Group (2019), Tables 2-5 and 2-6', 'Secondary (technical report)'],
  ['C16', 'Access from home (2016): traditional market 66% car, 17% walk, 17% bus; within the northern suburbs 61%, 23% and 15%', 'FTA (2019), Before-and-After Study, p. 7', 'Primary (corridor level, by market)'],
  ['C17', 'Seven Phase I parking lots with 1,972 spaces in total', 'FTA (2019), p. 2', 'Primary'],
  ['C18', 'Access speeds: walking 3 mph, bus 13.5 mph, car 26.6 mph; τ check between 1.9 and 4.1 min', 'National Academies (2026), pp. 4-20, 5-4 and 8-87; FTA (2024b); Bricka et al. (2024), Table 7-4', 'Primary'],
  ['C19', 'Eighteen structural scenarios: index 39.1 to 69.6 and 3 to 11 segments in band; with egress (R, S) 56.2 and 58.9', 'Own calculation (Annex D, Table 14; audit/stci_check_v14.py and audit/stci_egress_q_variants.py)', 'Derived, reproducible'],
  ['C20', 'Credibility grade: 3 robust, 1 probable, 11 conditional and 1 fragile; FC = 0.50; FA = 0.25', 'Own calculation (audit/stci_credibility_dq.py; Annex E, Table 16)', 'Derived, reproducible'],
  ['C21', 'Data quality: DQ = 0.56, limited by v; 0.75 with variant Q', 'Scale adapted from Weidema and Wesnæs (1996) and Edelen and Ingwersen (2018); own calculation (audit/stci_credibility_dq.py)', 'Derived; scores declared by the author'],
  ['C22', 'Sensitivity of the author\'s thresholds: conditional 8–13, FA 0.19–0.31; 3 in band under every severity cut-off; STCI 27.6–46.3 with e_max 0.15–0.30', 'Own calculation (audit/stci_threshold_sensitivity.py; Annex G, Table 19)', 'Derived, reproducible'],
  ['C23', 'Rail Runner pilot: STCI 35.8 (Monte Carlo 32.3–38.9); 4/8/2 of 14 in band, below and above; DQ = 0.50', 'Rio Metro Regional Transit District (2026), GTFS; FTA (2025), NTD 60111; own calculation (audit/stci_corridor2_railrunner.py; Annex H)', 'Derived, reproducible; pilot'],
], [0.5, 3.4, 3.4, 1.7], { size: 16 }));
C.push(LEG([["C1–C23", "register claims"], ["τ", "time lost per intermediate stop (min)"], ["L", "mean rail trip length (mi)"], ["STCI", "Spacing–Time Coherence Index, unitless score from 0 to 100"], ["3/11/2", "segments in band / below / above"], ["L1", "evidence level: regional or agency-wide public data"], ["pp", "percentage points"], ["p.", "page"], ["NTD", "National Transit Database of the FTA"], ["FDOT", "Florida Department of Transportation"], ["FTA", "Federal Transit Administration"], ["CFCRC", "Central Florida Commuter Rail Commission"], ["FSU", "Florida State University"], ["TCRP", "Transit Cooperative Research Program"]]));
C.push(SRC('author\'s elaboration; each row cites its evidence in the «Evidence» column.'));


// ---------- Annex D (patch am) ----------
C.push(H1('Annex D. Structural Variants'));
C.push(P('The eighteen scenarios in Section 6 (reference A, variants B to P and the egress variants R and S) change how access speed (v), trip length (L) and egress at the destination are specified, not only their size. The letter Q is not used here because it names the station-level access variant of Section 7.4. R and S were added after the meta-audit of December 11, 2026: the reference counts access at the origin only (Section 2.2), as in the case of a population travelling to one central point (Vuchic and Newell, 1968). All use τ = 3.0 min, B = 10 min and the speeds of Table 6. The variants are sensitivities: none replaces the reference or is averaged with it. B and C use the car-access share from the L0 register (UMTP_STCI_L0_register_v1.0.json), not the variant Q rule of Section 7.4, which estimates it from 2025 parking use bounded by the bus weight; that is why they give 66.2 and 62.3 while variant Q gives 57.8 and 57.3 with the same 2 and 3 mph paces.'));
C.push(...TCAP('**Table 14.** Structural Variants and Their Result.'));
C.push(TABLE(['Variant', 'What changes', 'STCI', 'Segments in band'], [
  ['A', 'Reference (Table 6): v by station size; L = 16.8 mi everywhere', '41.8', '3'],
  ['B', 'v by station: harmonic mean of car (26.6 mph), weighted by the car-access share estimated for 11 stations, and other modes at 2 mph; the rest by size', '66.2', '9'],
  ['C', 'As B, with other modes at 3 mph', '62.3', '8'],
  ['D', 'L by station: for stations three or more stops from Church Street, the line distance to Church Street; for the rest, the boardings-weighted mean of those distances', '51.1', '6'],
  ['E', 'C + D', '69.6', '9'],
  ['F', 'B + D', '68.7', '10'],
  ['G', 'L by station from a gravity model over all station pairs; attraction = boardings; decay β = 0 per mile', '41.2', '4'],
  ['H', 'As G, β = 0.03', '46.8', '6'],
  ['I', 'As G, β = 0.06', '51.2', '7'],
  ['J', 'As G, β = 0.10', '53.9', '7'],
  ['K', 'C + H', '69.4', '11'],
  ['L', 'As G, with equal attraction at every station (β = 0)', '42.1', '4'],
  ['M', 'As L, β = 0.03', '45.9', '6'],
  ['N', 'As L, β = 0.06', '51.1', '7'],
  ['O', 'As L, β = 0.10', '55.4', '7'],
  ['P', 'L by station from LODES 8 (2023) home–work flows, scaled to a mean of 16.8 mi', '39.1', '4'],
  ['R', 'Egress at the destination at the same speed as access: s* = √(2·v·L·τ)', '56.2', '8'],
  ['S', 'Egress at the destination on foot (3 mph): v replaced by 1 / (1/v + 1/3)', '58.9', '9'],
], [0.8, 6.2, 0.8, 1.2], { size: 16 }));
C.push(LEG([["v", "effective access speed to the station (mph)"], ["L", "mean rail trip length (mi)"], ["β", "distance decay in the gravity model (per mile)"], ["STCI", "Spacing–Time Coherence Index (0 to 100)"], ["LODES", "U.S. Census Bureau home–work flows"]]));
C.push(SRC('own reproducible calculation: script audit/stci_check_v14.py with STCI_PAR=tcqsp (variants A to P) and audit/stci_egress_q_variants.py (R and S); car-access share by station: UMTP_STCI_L0_register_v1.0.json; boardings July to September 2026: SunRail (2026b); flows: U.S. Census Bureau (n.d.), LODES 8. Range 39.1–69.6; three segments keep their band in all eighteen scenarios (Section 6).'));

C.push(H1('Annex E. Generic Configuration, Per-Segment Traffic Light and Credibility'));
C.push(P('The structure of the instrument is fixed: variables, equation, band, traffic light, STCI and scenarios. What changes from one city or year to another is the data that feeds each variable. Figure 4 (Section 3.1) shows the flow in four stages. Besides the plan–do–check–act cycle, the stages correspond to the Six Sigma DMAIC cycle: stage 1 to define and measure; stage 2 to analyze; stage 3 to improve, because it shows which data item reduces uncertainty first; and stage 4 to control (Montgomery, 2020). The palette is the author\'s choice, inspired by visual management (mieruka): navy and grey for structure; green, light green, amber and red for status only; grey for what is inconclusive.'));
C.push(SRC('author\'s elaboration; plan–do–check–act and DMAIC cycles: Montgomery (2020).'));
C.push(H2('E.1 Variables and Source Hierarchy'));
C.push(P('In s\\* = √(4·v·L·τ), a relative change in v, L or τ moves s\\* by half that change (elasticity ½: +10% in v gives +4.9% in s\\*). Table 15 lists each variable with its current data, the hierarchy for replacing it and the documented effect on SunRail.'));
C.push(SRC('direct derivation from the formula in Section 2.1.'));
C.push(...TCAP('**Table 15.** Instrument Variables, Source Hierarchy and Effect of Replacing Them.'));
C.push(TABLE(['Variable', 'Where it enters', 'Current data (level)', 'Hierarchy for replacing it: L0 → L1 → L2', 'Documented effect on SunRail'], [
  ['s, observed spacing', 's/s\\* ratio and coverage-gap alert', 'GTFS of FDOT/SunRail (2026), observed', 'Not replaced: measured on the network in force in the year of application', 'It is the measured object'],
  ['τ, time per stop', 's\\* ∝ τ^½', '3.0 min (2.3–3.8), published timetable (L1)', 'L0: capacity manual, 1.9–4.1 min → L1: regression on the timetable → L2: measured times per stop', 'Range 2.3–3.8: STCI from 48.8 to 33.7'],
  ['L, mean trip length', 's\\* ∝ L^½', '16.8 mi, agency NTD (L1)', 'L0: national mean (context only) → L1: agency NTD → L2: origin–destination matrix by station', 'Range 15.4–17.0: 44.3 to 41.4; L by station (scenarios D, G–P): 39.1 to 55.4'],
  ['v, access speed', 's\\* ∝ v^½', '3 / 13.5 / 26.6 mph by station size (L0)', 'L0: capacity manual, NTD and NHTS → L1: corridor access mix (FTA, 2019) → L2: by station (variant Q) or survey', '±30%: 50.4 to 32.7; variant Q: 57.3; scenarios B, C, E, F and K: 62.3 to 69.6'],
  ['v_cap and B, reach and budget', 'Coverage-gap alert only: s > 2·v_cap·B', '13.5 / 26.6 mph; 10 min (L1)', 'L0: capacity manual → L1: corridor survey (MetroPlan Orlando & FSU, 2018) → L2: reach measured by station', 'B ±30%: from 0 to 3 alerts; the STCI does not change'],
  ['Band, cut-offs and zero score', 'Classification and score c', '±5%; 5 / 10 / 15%; e = 25%', 'Method parameters: fixed once and not retuned by city (R6)', 'Zero score at 15%: 27.6'],
  ['Size rule', 'Chooses the v of each station', 'Straight-line distance to downtown', 'L0: distance → L2: observed access typology (Section 7.3)', 'Larger-size rule: 31.5'],
], [1.5, 1.3, 1.7, 2.8, 2.0], { size: 16 }));
C.push(LEG([['s, s\\*', 'actual and reference spacing (mi)'], ['τ', 'time lost per stop (min)'], ['L', 'mean trip length (mi)'], ['v', 'effective access speed (mph)'], ['v_cap', 'speed that sets the maximum access reach (mph)'], ['B', 'access time budget (min)'], ['∝', 'proportional to'], ['^½', 'square root'], ['e', 'additional time over the optimum, in the model'], ['c', 'segment score, from 0 to 1'], ['R6', 'recommendation 6 (Table 11)'], ['NTD, NHTS', 'National Transit Database; National Household Travel Survey'], ['FSU', 'Florida State University']]));
C.push(SRC('own calculation with the kit (Table 12); sources of each data item: Table 6 and Annex C; capacity manual: National Academies (2026), Exhibit 8-52, p. 8-87.'));
C.push(H2('E.2 Credibility by Segment'));
C.push(...TCAP('**Table 16.** Credibility Grade of Each Diagnosis.'));
C.push(TABLE(['Segment', 'Level and direction', 'P1', 'P2', 'P3', 'Grade'], [
  ['LYNX Central–Church Street', '3 ▼', '100%', '18/18', 'Holds', 'Robust'],
  ['Church Street–Orlando Health', '3 ▼', '100%', '18/18', 'Holds', 'Robust'],
  ['Orlando Health–Sand Lake Road', '2 ▲', '96%', '18/18', 'Holds', 'Robust'],
  ['Maitland–Winter Park', '0 (in band)', '93%', '16/18', 'Holds', 'Probable'],
  ['Meadow Woods–Tupperware', '3 ▼', '100%', '12/18', 'Holds', 'Conditional'],
  ['DeBary–Sanford', '3 ▼', '100%', '12/18', 'Changes', 'Conditional'],
  ['Sanford–Lake Mary', '3 ▼', '100%', '12/18', 'Changes', 'Conditional'],
  ['Tupperware–Kissimmee', '3 ▼', '100%', '11/18', 'Changes', 'Conditional'],
  ['Kissimmee–Poinciana', '3 ▼', '97%', '11/18', 'Changes', 'Conditional'],
  ['Longwood–Altamonte Springs', '0 (in band)', '93%', '17/18', 'Changes', 'Conditional'],
  ['DeLand–DeBary', '0 (in band)', '82%', '10/18', 'Changes', 'Conditional'],
  ['Lake Mary–Longwood', '2 ▼', '83%', '5/18', 'Changes', 'Conditional'],
  ['AdventHealth–LYNX Central', '3 ▼', '98%', '9/18', 'Holds', 'Conditional'],
  ['Altamonte Springs–Maitland', '2 ▼', '83%', '8/18', 'Holds', 'Conditional'],
  ['Sand Lake Road–Meadow Woods', '1 ▲', '75%', '13/18', 'Changes (bus)', 'Conditional'],
  ['Winter Park–AdventHealth', '1 ▼', '80%', '3/18', 'Holds', 'Fragile'],
], [2.7, 1.3, 0.8, 0.8, 1.3, 1.3], { size: 16, keep: false }));
C.push(LEG([['P1', '% of the 5,000 Monte Carlo simulations that keep the diagnosis'], ['P2', 'structural scenarios that keep it, out of 18 (Annex D)'], ['P3', 'holds with station-level access speed under both specifications of variant Q (Section 7.4); "Changes (bus)": changes only with bus at 13.5 mph'], ['▼, ▲', 'below or above the band'], ['Grade', 'rule of Section 3.1']]));
C.push(SRC('own calculation: script audit/stci_credibility_dq.py, with the results of audit/stci_check_v14.py, umtp_stci_v14_speeds.py and audit/stci_egress_q_variants.py (Table 12). Winter Park–AdventHealth sits at the 80% P1 limit (79.8%).'));
C.push(P('**Calibration and audit factors.** The calibration factor FC is the share of diagnoses that hold with station-level access data (P3): 8 of 16 = 0.50. The audit factor FA is the share of robust or probable diagnoses: 4 of 16 = 0.25. On the scale of Figure 9, FC is amber and FA red: the corridor result still depends mainly on assumptions rather than station-level data. Both are recomputed in each cycle; they improve with L2 access data for the 8 segments that change under either specification of variant Q. They are the author\'s proposal.'));
C.push(SRC('own calculation: script audit/stci_credibility_dq.py (Table 12).'));
C.push(H2('E.3 Range Scale'));
C.push(P('The color cut-offs are not invented: they are the method\'s level cut-offs (e = 5, 10 and 15%) carried to each scale with its formulas. In s/s\\* ratio, solving e = (r + 1/r)/2 − 1: 0.73 and 1.37; 0.64 and 1.56; 0.58 and 1.72. In the STCI, with c = 1 − e/0.25 on a corridor of uniform deviation: 80, 60 and 40. Because the STCI is a mean, an amber corridor can have red and green segments; that is why the corridor scale always comes with the per-segment scale (Figure 9). SunRail: 41.8, amber near the 40 cut-off, with a Monte Carlo range of 33.4 to 51.3 that crosses from red to amber; 3 segments green, 2 light green, 3 amber and 8 red. Assigning the color is one extra line in the kit, which already computes e and the STCI.'));
C.push(SRC('own calculation with the formulas of Section 2.2; results: Section 5.'));
C.push(...FIGURE('stci_fig8_scale', 6.2, '**Figure 9.** Range Scales: A, Spacing Ratio of Each Segment (Log Scale); B, Corridor STCI. The triangles mark the 16 SunRail segments and the reference STCI; the line, the Monte Carlo range. Source: own calculation with the formulas of Section 2.2 and the results of Section 5; script umtp_stci_fig_config.py (Table 12).'));
C.push(LEG([['s/s\\*', 'spacing ratio (1 = reference)'], ['e', 'additional time over the optimum, in the model'], ['STCI', 'Spacing–Time Coherence Index, from 0 to 100']]));
C.push(H2('E.4 Worked Example'));
C.push(...TCAP('**Table 17.** Reading the Traffic Light on Four Segments.'));
C.push(TABLE(['Segment', 's (mi)', 's\\* (mi)', 's/s\\*', 'e', 'Color', 'Time, in the model', 'Δt (min)', 'Grade', 'Reading'], [
  ['LYNX Central–Church Street', '0.67', '3.2', '0.21', '148.6%', 'Red ▼', '2.49×', '—', 'Robust', 'Citable finding; mandatory analysis of causes'],
  ['DeBary–Sanford', '3.29', '9.5', '0.35', '60.9%', 'Red ▼', '1.61×', '—', 'Conditional', 'Provisional; first, L2 access data at DeBary and Sanford'],
  ['Orlando Health–Sand Lake Road', '5.12', '3.2', '1.61', '11.6%', 'Amber ▲', '1.12×', '+3.7', 'Robust', 'Citable finding; review before committing capital; coverage-gap alert'],
  ['Maitland–Winter Park', '2.67', '3.2', '0.84', '1.5%', 'Green', '1.02×', '+0.5', 'Probable', 'Coherent with the model; recomputed in the cycle'],
], [1.7, 0.55, 0.55, 0.55, 0.75, 0.85, 0.85, 0.6, 1.25, 2.2], { size: 16, num: [1, 2, 3, 4, 6, 7] }));
C.push(LEG([['s, s\\*', 'actual and reference spacing (mi)'], ['e', 'additional time over the optimum, in the model'], ['Time, in the model', 'times the optimal access-plus-stops time (1 + e)'], ['Δt', 'additional minutes per passenger, in the model; indicative and only at levels 0 to 2'], ['▼, ▲', 'below or above the band'], ['L2', 'evidence level: station-level public data']]));
C.push(SRC('own calculation with the inputs of Table 6 and the geometry of FDOT/SunRail (2026); Tables 7 and 16; scripts of Table 12.'));
C.push(...BUL([
  '**LYNX Central–Church Street: robust red.** It is the segment furthest from the reference: 0.21 times the reference, with an access-plus-stops time of 2.49 times the optimum, in the model. It holds in every test and is reported as a finding. The mandatory analysis is not a closure proposal: it examines what the model does not see, such as LYNX Central\'s role as a bus transfer terminal (Table 8). It is not a binding criterion, because access speed is still at L0.',
  '**DeBary–Sanford: the same red, a different reading.** By color it equals the previous one and also holds in 100% of the simulations; with that test alone it would read as robust. P3 contradicts it: with station-level access speed (variant Q, other modes on foot) it moves into the band; with bus at 13.5 mph it stays below. The two specifications disagree. It is conditional, and the action is to first obtain L2 access data at DeBary and Sanford. This is the case that justifies reading color together with credibility: two identical reds, two different actions.',
  '**Orlando Health–Sand Lake Road: robust amber, above the band.** It is the only one in the example with stations further apart than the reference. Its deviation is moderate (1.12 times the optimum; +3.7 minutes per passenger, in the model, indicative) and it holds in every test, including the airport access-speed sweep (Section 7.5). It also triggers the coverage-gap alert, which depends on the size assigned to the station: its 5.12 miles exceed the 4.5-mile reach of a small station; the alert disappears with an access budget of 11.4 minutes or more (Section 5).',
  '**Maitland–Winter Park: probable green.** With s\\* alone it would have read "16% shorter"; with the traffic light, its time is 1.02 times the optimum, in the model (+0.5 minutes, indicative). It is probable rather than robust because 2 of the 18 scenarios take it out of the band.',
]));
C.push(SRC('Table 17; coverage-gap alert: Section 5; airport sweep: Section 7.5; station access: Table 8.'));
C.push(H2('E.5 Check Before Reporting a Color'));
C.push(...BUL([
  'Is the color reported with its direction (▼ or ▲), its credibility grade and the instrument DQ? A color without a grade is not reported.',
  'Is additional time described as "in the model", not as observed minutes? Δt only at levels 0 to 2, and as an indication.',
  'Is the s\\* used that of the segment station with the lower access speed?',
  'Are the critical inputs cited with their level (L0, L1 or L2)? A conditional red is reported with the missing data.',
  'Is reading the color as a judgment of the service or as a proposal to change stations avoided?',
  'Is the corridor STCI presented with the color distribution? An amber mean can hide red and green segments.',
]));
C.push(H1('Annex F. Procedures by Stage'));
C.push(P('Each stage of Figure 4 has a step-by-step standard operating procedure, with input, action, formula or rule, output and check, plus a procedure for loading another city\'s data. Table 18 summarizes them; the full document accompanies the replication kit (Annex B).'));
C.push(...TCAP('**Table 18.** Standard Operating Procedures by Stage.'));
C.push(TABLE(['ID', 'Stage', 'Question it answers', 'Output'], [
  ['SOP-E1', 'Configure: from data to variable', 'Which data for this city and year feed the model?', 'Parameters with digital fingerprint, evidence level and quality q of each input'],
  ['SOP-E2', 'Diagnose: from variable to traffic light', 'Where does spacing depart from the model optimum, and by how much?', 'Per-segment traffic light, coverage-gap alerts and STCI'],
  ['SOP-E3', 'Calibrate: from result to credibility', 'How far to trust each diagnosis?', 'Grade by segment, FC and DQ'],
    ['SOP-E4', 'Audit: from review to improvement', 'What is approved, what enters the history and which data to obtain first?', 'FA, checked report, session approved or rejected, history and next L2 data item'],
  ['SOP-A', 'Loading another city\'s data', 'How are data loaded, from which sources and with what log?', 'Traceable configuration with audit log'],
], [0.9, 2.2, 3.0, 3.0], { size: 16 }));
C.push(LEG([['SOP', 'standard operating procedure'], ['STCI', 'Spacing–Time Coherence Index, from 0 to 100'], ['FC, FA', 'calibration and audit factors (Annex E)'], ['DQ', 'data-quality index (Section 3.2)'], ['q', 'quality of one input, from 0 to 1'], ['L2', 'evidence level: station-level public data']]));
C.push(SRC('author\'s elaboration; steps and figures: Sections 2 to 5 and Annexes B, D and E.'));
C.push(H1('Annex G. Testing Thresholds and Antecedents'));
C.push(P('This annex addresses two weaknesses the article itself declares: the thresholds were proposed by the author (Section 9) and the review of antecedents is not systematic (Section 1.2).'));
C.push(H2('G.1 Threshold Sensitivity'));
C.push(P('Each threshold was varied within a plausible range, first one at a time and then across all consistent combinations. The question is whether any conclusion of the article changes, not whether the figures change.'));
C.push(...TCAP('**Table 19.** Sensitivity of the Thresholds Proposed by the Author.'));
C.push(TABLE(['Threshold', 'Article value', 'Range tested', 'Result', 'Does the conclusion change?'], [
  ['Credibility grade: P1 robust, probable and fragile', '95, 90 and 80%', '90–97.5, 85–95 and 75–85%', 'Robust 2–3; probable 0–3; conditional 8–13; fragile 0–3 (432 combinations)', 'No: most remain conditional'],
  ['Credibility grade: P2 robust, probable and fragile', '18, 13 and 9 of 18', '17–18, 12–14 and 8–10', 'Included in the row above; FA from 0.19 to 0.31', 'No: FA never exceeds 0.31'],
  ['Severity cut-offs of e', '5, 10 and 15%', '4/8/12, 6/12/18 and 5/10/20%', 'Levels 0 to 3: 3/2/3/8 (article); 3/1/4/8; 3/5/2/6; 3/2/5/6', 'No: 3 in band under every cut-off; level 3 ranges from 6 to 8'],
  ['Score e_max', '0.25', '0.15–0.30', 'STCI 27.6 (0.15), 35.7 (0.20), 41.8 (0.25), 46.3 (0.30)', 'Yes, the absolute value: compare results only with the same e_max'],
  ['DQ aggregation', 'Minimum', 'Geometric mean and mean', '0.56 / 0.75 / 0.77; with variant Q: 0.75 / 0.84 / 0.84', 'The minimum is the conservative option: the weakest input sets the result'],
  ['DQ ladder cut-offs', '0.40, 0.60 and 0.80', '±0.10', 'With the minimum: provisional (low), or provisional (high) if the cut-offs drop by 0.05 or more; never inconclusive', 'No: the traffic light is issued in every case'],
], [1.9, 1.2, 1.5, 2.6, 1.8], { size: 16 }));
C.push(LEG([['P1', '% of Monte Carlo draws with the same diagnosis'], ['P2', 'scenarios, of 16, with the same diagnosis'], ['FA', 'share of robust or probable segments'], ['e', 'extra time over the optimum, in the model (0.05 = 5%)'], ['e_max', 'excess at which the segment score reaches 0'], ['DQ', 'data-quality index (Section 3.2)'], ['STCI', 'Spacing–Time Coherence Index, from 0 to 100']]));
C.push(SRC('own calculation: script audit/stci_threshold_sensitivity.py (Table 12), with the results of audit/stci_credibility_dq.py and audit/stci_check_v14.py.'));
C.push(P('**Reading.** The qualitative conclusions (few firm diagnoses, 4 of 16 robust or probable; 3 segments in band, a provisional result because of the quality of v) hold across the whole range. What does not hold is the absolute STCI value against e_max; that is why the kit fixes e_max = 0.25 and any comparison between successive applications of the instrument must keep it.'));
C.push(SRC('Table 19.'));
C.push(H2('G.2 Documented Search for Antecedents'));
C.push(P('On December 10, 2026, ten searches in English were run with a general web search engine, and the results were reviewed in arXiv, DOAJ, university repositories and Transportation Research Board publications. Table 20 records the strings and what was found. It does not replace a systematic review in bibliographic databases (TRID, Scopus), which remains future work.'));
C.push(...TCAP('**Table 20.** Log of the Search for Antecedents.'));
C.push(TABLE(['Topic', 'Search strings (summary)', 'Relevant antecedent', 'Difference from this work'], [
  ['Evaluating existing lines against the optimum', 'evaluation of existing rail station spacing against optimal spacing; commuter rail station spacing square root formula; commuter rail station spacing assessment index', 'Vuchic and Newell (1968); Wu and Levinson (2021); AECOM and The Lakota Group (2019), already cited', 'Design models or range guidelines; no segment-level reading of a line in service'],
  ['Existing stops and open data', 'bus stop spacing audit existing network; empirical test square root law GTFS; actual stop spacing compared with optimal', 'Devunuri et al. (2024), already cited', 'Describes spacings; leaves optimization out of scope'],
  ['Data quality and uncertainty', 'pedigree matrix data quality transportation planning; NUSAP pedigree uncertainty traffic light', 'van der Sluijs et al. (2005), new', 'Crosses sensitivity and pedigree, with a traffic-light analogy, in environmental assessment; does not address spacing'],
  ['Dashboards with uncertainty', 'transit performance dashboard confidence rating data quality traffic light', 'None relevant', 'The dashboards found do not grade the data quality of each indicator'],
], [1.6, 3.0, 2.0, 2.4], { size: 16 }));
C.push(LEG([['GTFS', 'open format for public transit schedules and stops'], ['NUSAP', 'uncertainty notation system: numeral, unit, spread, assessment and pedigree'], ['TRID', 'bibliographic database of transportation research'], ['DOAJ', 'Directory of Open Access Journals']]));
C.push(SRC('own search of December 10, 2026; works cited in the References.'));
C.push(P('**Consequence for the contribution.** The claim is narrowed: the combination of segment ratio to the optimum, color by severity, credibility grade and data-quality gate was not found applied to the spacing of a line in service. The idea of joining result and pedigree with colors exists in environmental assessment (van der Sluijs et al., 2005), and this work acknowledges it as an antecedent.'));
C.push(SRC('Table 20 and Section 1.2.'));
C.push(H1('Annex H. Pilot in a Second Corridor'));
C.push(P('The New Mexico Rail Runner Express links Belen, Albuquerque and Santa Fe with 15 stations over 96 miles of track. The instrument was applied without changing any rule (recommendation R6): same formula, same band, same severity cut-offs, e_max = 0.25, the same access speeds by station size and the same size rule, using the nearest centre (Albuquerque or Santa Fe). It is a test of the method, not an evaluation of the service or its operator.'));
C.push(SRC('Rio Metro Regional Transit District (2026); own calculation: script audit/stci_corridor2_railrunner.py (Table 12).'));
C.push(H2('H.1 Inputs'));
C.push(P('Spacing s comes from the agency GTFS (level L2, q = 0.94). The time per stop τ = 4.73 min (range 4.44 to 5.02) is the intercept of the regression of scheduled run time on along-track miles, with 422 weekday legs; the schedule does not separate dwell, so the intercept includes it, and it may include slack for scheduled train crossings on single track (L1, q = 0.81). The mean trip length L = 49.6 mi is passenger miles divided by trips in the 2024 NTD profile (49.1 in 2023 and 49.7 in 2022; L1, q = 0.81). Access speed uses the SunRail set without local data (L0, other area, q = 0.50). With these inputs, s\\* = 6.85, 14.53 and 20.39 mi for small, medium and large stations, about twice SunRail\'s, mainly because the mean trip is three times longer.'));
C.push(SRC('Rio Metro Regional Transit District (2026); FTA (2025); speeds: Table 6; quality scores: Section 3.2.'));
C.push(...TCAP('**Table 21.** Per-Segment Traffic Light on the Rail Runner.'));
C.push(TABLE(['Segment', 's (mi)', 's\\* (mi)', 's/s\\*', 'Level', 'Band'], [
  ['Belen–Los Lunas', '9.56', '20.39', '0.47', '3', '▼'],
  ['Los Lunas–Isleta Pueblo', '10.79', '6.85', '1.57', '2', '▲'],
  ['Isleta Pueblo–Bernalillo County', '5.85', '6.85', '0.85', '0', '—'],
  ['Bernalillo County–Downtown Albuquerque', '3.72', '6.85', '0.54', '3', '▼'],
  ['Downtown Albuquerque–Montaño', '3.79', '6.85', '0.55', '3', '▼'],
  ['Montaño–Los Ranchos/Journal Center', '2.85', '6.85', '0.42', '3', '▼'],
  ['Los Ranchos/Journal Center–Sandia Pueblo', '2.61', '6.85', '0.38', '3', '▼'],
  ['Sandia Pueblo–Downtown Bernalillo', '7.04', '6.85', '1.03', '0', '—'],
  ['Downtown Bernalillo–Sandoval County/U.S. 550', '0.97', '20.39', '0.05', '3', '▼'],
  ['Sandoval County/U.S. 550–Kewa', '18.20', '20.39', '0.89', '0', '—'],
  ['Kewa–Santa Fe County/N.M. 599', '15.70', '6.85', '2.29', '3', '▲'],
  ['Santa Fe County/N.M. 599–Zia Road', '6.94', '6.85', '1.01', '0', '—'],
  ['Zia Road–South Capitol', '1.82', '6.85', '0.27', '3', '▼'],
  ['South Capitol–Santa Fe Depot', '1.02', '6.85', '0.15', '3', '▼'],
], [3.6, 0.9, 0.9, 0.9, 0.8, 0.8], { size: 16 }));
C.push(LEG([['s', 'actual straight-line spacing between consecutive stations (mi)'], ['s\\*', 'reference spacing, model optimum (mi)'], ['Level', 'severity level from 0 to 3 (Section 2.2)'], ['▼', 'below the band (closer together than the reference)'], ['▲', 'above the band (farther apart)'], ['—', 'in band (0.73 to 1.37)']]));
C.push(SRC('own calculation: script audit/stci_corridor2_railrunner.py with the GTFS of Rio Metro Regional Transit District (2026) and FTA (2025).'));
C.push(P('**Reading note.** s/s\\* = 0.47 means the segment is 0.47 times the model reference. These are not observed minutes lost by a passenger.'));
C.push(H2('H.2 Result and Comparison'));
C.push(...TCAP('**Table 22.** Rail Runner Versus SunRail With the Same Instrument.'));
C.push(TABLE(['Indicator', 'Rail Runner', 'SunRail'], [
  ['STCI (Monte Carlo range)', '35.8 (32.3–38.9)', '41.8 (33.4–51.3)'],
  ['Segments in band / below / above', '4 / 8 / 2 of 14', '3 / 11 / 2 of 16'],
  ['Segments by level 0 / 1 / 2 / 3', '4 / 0 / 1 / 9', '3 / 2 / 3 / 8'],
  ['Data-quality index (DQ)', '0.50, provisional (low); v limits', '0.56, provisional (low); v limits'],
  ['Sensitivity: v ×0.7 / ×1.3', '39.9 / 31.8; same bands', 'Section 6'],
  ['Sensitivity: L halved (assumption)', '45.1; 4 / 6 / 4', 'Not applicable'],
], [3.4, 2.8, 2.8], { size: 16 }));
C.push(LEG([['STCI', 'Spacing–Time Coherence Index, from 0 to 100'], ['DQ', 'data-quality index (Section 3.2)'], ['v', 'access speed'], ['L', 'mean trip length']]));
C.push(SRC('own calculation: script audit/stci_corridor2_railrunner.py; SunRail: Sections 5 and 6.'));
C.push(H2('H.3 What the Pilot Shows'));
C.push(...BUL([
  '**The method is portable.** A GTFS feed and an NTD profile yield the traffic light, the STCI, the DQ and the sensitivity without readjusting any rule.',
  '**The urban-core pattern recurs.** In Albuquerque and Santa Fe, 6 of the 14 segments fall below the band, and Downtown Bernalillo and Sandoval County/U.S. 550 are less than a mile apart. The reading is "closer together than the model reference", not "one station too many".',
  '**Access dominates again.** The size rule by distance to the centre classifies Santa Fe County/N.M. 599, a park-and-ride station beside a highway, as small, with walk access; that is why Kewa–N.M. 599 is red ▲ (2.29). It is the same weakness that variant Q corrects on SunRail, and it confirms recommendation R4.',
  '**L has more influence than on SunRail.** At 49.6 mi, the mean mixes Albuquerque–Santa Fe trips with short urban trips; at half that value, the STCI rises to 45.1 and the band split changes. A station-level L is the second data item worth obtaining.',
  '**Stable is not robust.** P1 ranges from 99 to 100% in every segment because the ranges of v, τ and L do not cross the bands; the real uncertainty is in the size rule, which the Monte Carlo does not vary. With DQ = 0.50 the result is provisional and no color is binding.',
]));
C.push(SRC('Tables 21 and 22; Sections 7 and 11.'));
C.push(P('**Pilot limits.** There are no structural variants, so P2, P3 and the credibility grade are not computed; there is no coverage-gap alert, because a local access budget B is missing; the 13.5 mph bus speed is Orlando\'s; and distances are straight-line, as on SunRail.'));
C.push(SRC('author\'s elaboration.'));
C.push(H1('Annex I. Installation and Run Guide'));
C.push(P('This annex takes the reader from downloading the replication kit to reproducing the article\'s figures and applying the instrument to a new corridor. It says what to install and what to run; the order in which each step is decided and checked is in the procedures by stage (Annex F, Table 18), which serve as the sequential instructions. The kit includes this same guide as a file (INSTALL_en.md and INSTALL_es.md).'));
C.push(SRC('replication kit (Table 12); procedures by stage v1.5 (Annex F).'));
C.push(H2('I.1 Requirements'));
C.push(P('The calculations use only the Python 3 standard library, with no additional packages; they were tested with versions 3.11, 3.12 and 3.13 in a clean environment. The cards application opens in any browser and works offline. Only redrawing the figures needs the matplotlib package, and only rebuilding the documents needs Node.js; neither is needed to reproduce the figures\' numbers.'));
C.push(SRC('author\'s test in a clean environment, December 17, 2026: kit unzipped from the deposit file and run with verify_kit.py.'));
C.push(H2('I.2 Steps'));
C.push(...TCAP('**Table 23.** Installing, checking and running the kit.'));
C.push(TABLE(['Step', 'What to do', 'Expected result', 'SOP'], [
  ['1', 'Download UMTP_STCI_kit_v1.3.zip from the deposit (DOI on the cover) and unzip it', 'Folder UMTP_STCI_kit_v1.3', '—'],
  ['2', 'Install Python 3 from python.org (on Windows, tick "Add python.exe to PATH")', 'py --version or python3 --version answers "Python 3.x"', '—'],
  ['3', 'Open a terminal in the kit folder and run py verify_kit.py (Windows) or python3 verify_kit.py', 'Matching fingerprints; STCI 41.8; 3/11/2; Monte Carlo 33.4–51.3; grades 3/1/11/1; FC 0.50; FA 0.25; DQ 0.56', 'E1–E3'],
  ['4', 'Download and unzip the Rail Runner GTFS and run verify_kit.py with that folder', 'STCI 35.8; 4/8/2; DQ 0.50 (Annex H)', 'A, E1–E2'],
  ['5', 'Run each stage separately: audit/stci_check_v14.py with STCI_PAR=tcqsp; audit/stci_egress_q_variants.py; audit/stci_credibility_dq.py; audit/stci_threshold_sensitivity.py', 'Result .json files in audit/', 'E2, E3, E4'],
  ['6', 'New corridor: copy audit/stci_corridor2_railrunner.py, edit its inputs (GTFS units, mode, centres, NTD, speeds, quality scores) and run it with the GTFS folder', 'Traffic light, STCI, Monte Carlo and DQ for the corridor', 'A, E1–E4'],
  ['7', 'Open app/UMTP_STCI_fichas_app_v0.5_en.html by double-clicking it', 'Cards by stage, A.1–A.7 wizard, history and export', 'A, E1–E4'],
], [0.6, 4.0, 3.2, 1.0], { size: 16 }));
C.push(LEG([['SOP', 'procedure by stage (Annex F, Table 18): A = loading another city\'s data; E1 Configure; E2 Diagnose; E3 Calibrate; E4 Audit'], ['GTFS', 'open timetable and stop format published by operators'], ['NTD', 'National Transit Database of the Federal Transit Administration'], ['STCI_PAR=tcqsp', 'published access-speed set (Table 6); fta = sensitivity with FTA, 2011'], ['3/11/2', 'segments in band, below and above'], ['3/1/11/1', 'robust, probable, conditional and fragile segments'], ['FC, FA, DQ', 'credibility and citable-finding fractions, and data-quality index (Section 3)']]));
C.push(SRC('author\'s test in a clean environment with the kit in Table 12 and the Rio Metro Regional Transit District (2026) GTFS; expected values: Sections 3 and 5 and Annex H.'));
C.push(H2('I.3 New Corridor and Cards Application'));
C.push(P('The Annex H pilot script serves as the template: it reads any GTFS, derives s and τ from it and saves the result under the script\'s name. Only the corridor\'s own inputs are edited, following SOP-A to gather the sources and SOP-E1 to declare each one\'s evidence level. Results are compared with other corridors only under the same thresholds and the same e_max (Annex G), because the absolute STCI depends on the type of corridor (Annex H).'));
C.push(P('The cards application (version 0.5) is a prototype by the author. It shows each step of Figure 4 with the SunRail kit figures and its variant Q, guides a session\'s data loading with the A.1 to A.7 wizard, and exports the history as CSV and the result as JSON. It does not compute the STCI from new data: those values come from the corridor script. The sample session is not kept after the browser closes.'));
C.push(SRC('replication kit (Table 12); procedures by stage v1.5 (Annex F); Annexes G and H.'));
C.push(PB());
C.push(H1('Glossary of Technical Terms'));
C.push(P('Technical terms, symbols, acronyms and uncommon words used in the document: model terms first, then data sources, then method terms. Each acronym is also defined at its first use in the text. The last column gives the pages where the term appears (the first three).'));
C.push(TABLE(['Term', 'Meaning in this document', 'Pages'], CL.gloss([
  ['Spacing s', 'Distance between two consecutive stations, in miles, measured from the coordinates the agency publishes.'],
  ['Reference spacing s*', 'Spacing that minimizes passenger time in the classical model, s* = √(4·v·L·τ).'],
  ['Spacing ratio s/s*', 'How the actual spacing compares with the reference. 1 = equal; 0.5 = stations twice as close as the model considers optimal.'],
  ['Time ratio 1 + e', 'Access-plus-stop time on the segment divided by the time at the optimum, in the model. e is the excess.'],
  ['v (effective access speed)', 'Average speed at which people reach the station (on foot, by bicycle, by bus or by car), in miles per hour.'],
  ['L (mean trip length)', 'Average miles a passenger rides the train.'],
  ['τ (time lost per stop)', 'Minutes added by each intermediate stop: dwell plus braking and acceleration.'],
  ['B (access budget)', 'Minutes a rider is assumed to accept to reach the station; it sets each station\'s maximum reach.'],
  ['GAP alert (coverage gap)', 'Raised when a segment is longer than twice the access reach of its station (s > 2·v_cap·B): the middle of the segment is beyond the reach of both stations.'],
  ['Hub-S, Hub-M, Hub-L', 'Station size (small, medium, large) that sets the default value of v. Assigned by distance from downtown Orlando. B is the same everywhere (10 minutes).'],
  ['Boardings and alightings', 'Passengers getting on or off a vehicle at a station.'],
  ['STCI', 'Spacing–Time Coherence Index: a unitless score from 0 to 100.'],
  ['Evidence levels L0–L3', 'L0 assumption or default; L1 regional or agency-wide public data; L2 station-level public data; L3 field observation.'],
  ['GTFS', 'General Transit Feed Specification: public format for a transit system\'s stops, schedules and coordinates.'],
  ['NTD', 'National Transit Database: the Federal Transit Administration (FTA) database of annual agency profiles.'],
  ['ACS', 'American Community Survey: continuous survey of the U.S. Census Bureau; here, population by census block group for walking coverage.'],
  ['LODES', 'LEHD Origin-Destination Employment Statistics: home-to-work flows from the U.S. Census Bureau.'],
  ['CFCRC', 'Central Florida Commuter Rail Commission: the commission that publishes SunRail\'s quarterly board packets.'],
  ['FDOT', 'Florida Department of Transportation, which publishes the SunRail GTFS feed.'],
  ['TCRP', 'Transit Cooperative Research Program: applied public-transit research program of the Transportation Research Board.'],
  ['LYNX', 'The bus transit authority for the Orlando area.'],
  ['Monte Carlo', 'Repeated simulation (5,000 runs) drawing the inputs at random within assumed ranges.'],
  ['DMAIC', 'Define, measure, analyze, improve and control: the Six Sigma process-improvement cycle (Montgomery, 2020, Ch. 2).'],
  ['DOI', 'Digital Object Identifier: a persistent identifier for a digital publication.'],
  ['FTA', 'Federal Transit Administration, the U.S. agency responsible for the NTD.'],
  ['SWOT', 'Analysis of strengths, weaknesses, opportunities and threats.'],
  ['Strategy matrix (SO, WO, ST, WT)', 'Crossing of the SWOT factors into strategies (Weihrich, 1982), also known as the TOWS matrix.'],
  ['Tolerance band', 'Spacings whose model time is within 5% of the optimum: s between 0.73 and 1.37 times s*.'],
  ['Excess e', 'e = (s/s\\* + s\\*/s)/2 − 1. Excess time of the segment over the optimum, in the model.'],
  ['Variant P / variant Q', 'Structural sensitivities: P spreads L by station with LODES 8; Q estimates v by station from CFCRC data. Variants A to P are listed in Annex D (Table 14).'],
  ['Stopping pattern', 'Which stations each train serves: all of them (local), by groups with a non-stop section (zone express) or alternately (skip-stop).'],
  ['Inheritance rule', 'A result inherits the lowest evidence level among its critical inputs.'],
  ['Per-segment traffic light', 'Color of each segment by severity level (green 0, light green 1, amber 2, red 3), with direction (▼ below, ▲ above) and fill by credibility grade (Section 3.1).', 'traffic light'],
  ['Credibility grade', 'Robust, probable, conditional or fragile, by P1 (% of simulations), P2 (scenarios, out of 18) and P3 (holds with station-level data under both specifications of variant Q) (Section 3.1).', 'credibility'],
  ['Data-quality index (DQ)', 'Minimum, among the traffic-light inputs, of the quality q (0 to 1) computed with four criteria: level, age, granularity and verifiability (Section 3.2).', 'data quality'],
  ['FC, FA', 'Calibration factor (diagnoses that hold with station-level data ÷ 16) and audit factor (robust or probable diagnoses ÷ 16) (Annex E).', 'audit factor'],
  ['FTA Circular C 4702.1B', 'FTA rule implementing Title VI of the Civil Rights Act of 1964: it requires service standards and their monitoring to prevent discrimination.'],
  ['UMTP', 'Urban Mobility Transformation Plan: the framework of which this article is the first stage.'],
], XR, XREG), [2.0, 6.1, 1.2], { keep: false }));

// ---------- Index of works cited (patch y) ----------
C.push(PB());
C.push(H1('Index of Works Cited'));
C.push(P('Each work in the References with its short citation, the type of source and the pages where it is cited, so the reader can locate which part of the analysis rests on it. Full details of each work are in the References.'));
C.push(TABLE(['Work (short citation)', 'Type of source', 'Pages where cited'], CL.works(REFLIST, 'en', XR, XREG), [3.0, 2.7, 3.6], { keep: false, size: 17 }));

// ---------- Legal notices (patch x; model: When Problems Collide v1.7) ----------
C.push(PB());
C.push(H1('Legal Notices and Intellectual Property'));
C.push(LH2('Copyright and Authorship'));
C.push(P('© 2026 Jorge R. Mendoza A. Some rights reserved under the license stated below. This English edition is the author\'s translation of the original Spanish edition, which was filed for registration with the U.S. Copyright Office on December 17, 2026 (case 1-15327299861; registration number pending); the accompanying computer program was filed the same day (case 1-15327228861). The author asserts the right to be identified as the author of this work and to object to derogatory treatment of it, to the extent such moral rights exist in the applicable jurisdiction.'));
C.push(P('**Scope of the claim.** Copyright protects the expression of this document: its text, its tables, its figures and the selection and arrangement of its content. It does not protect ideas, methods or systems, which anyone remains free to use: applying the method is free (17 U.S.C. §102(b)). The optimal-spacing formula is classical and is cited as such (Section 2.1). The STCI with its tolerance band and severity scale applied to a line in service, the evidence levels L0 to L3 with their inheritance rule and the drift monitor are described here as the author\'s formulation and are shared for use and adaptation under the license.'));
C.push(P('**Independent creation and prior work.** The instrument was developed independently by the author. Its lineage and closest prior work are acknowledged in Sections 1.2 and 2.1: spacing optimization for design, stop review on existing lines, the periodic monitoring of FTA Circular C 4702.1B, measurement with GTFS and the uncertainty grading of the TAG guidance. Any similarity to works not cited is unintentional; notices of relevant prior work are welcome.'));
C.push(LH2('License'));
C.push(P('The text, tables and figures of this work are distributed under the Creative Commons Attribution-NonCommercial 4.0 International License (CC BY-NC 4.0): https://creativecommons.org/licenses/by-nc/4.0/deed.en'));
C.push(P('You may copy, redistribute and adapt the work in any medium or format for noncommercial purposes, provided that you (a) give appropriate credit, (b) provide a link to the license, and (c) indicate whether changes were made. You may not suggest that the author endorses you or your use. This license applies to the text, tables and figures; it grants no rights over third-party marks or over the third-party works cited in the references. The license granted for a published version is irrevocable for that version. Works by the author cited here keep their own licenses (section "Relationship to Other Works by the Author").'));
C.push(P('The replication kit scripts and the software of the author\'s companion application are distributed under the PolyForm Noncommercial License 1.0.0: https://polyformproject.org/licenses/noncommercial/1.0.0. Copyright (c) 2026 Jorge R. Mendoza A. It permits use, modification and distribution of the software for noncommercial purposes; government bodies, educational institutions and public research organizations use it for a permitted purpose regardless of their source of funding. The software is provided "as is", without warranty of any kind.'));
C.push(LH2('Additional Permission for U.S. Public-Sector and Academic Use'));
C.push(P('In addition to those licenses, the author grants the following permissions, free of charge, over this work, the framework it describes and its software.'));
C.push(P('**1. Public bodies.** Any federal, state, tribal, territorial or local government body of the United States, including any public transit agency or public authority created by such a body ("Public Body"), and its employees acting in that capacity, may use, reproduce, adapt and share the work and its software for any public purpose, without fee or royalty.'));
C.push(P('**2. Academic institutions.** Any accredited college or university, or public research organization, in the United States may do the same for teaching, research and public-service work.'));
C.push(P('**3. Contractors.** A contractor or consultant may use the work only while providing services to a Public Body or an academic institution listed above, and only within the scope of those services. The contractor may charge for its own services, but not for the work: it may not charge a fee for the work, sublicense it, sell it, or incorporate it into a commercial product or a commercial software-as-a-service offering. Anything the contractor delivers that is based on the work remains under these same terms and must credit the author.'));
C.push(P('**4. Commercial versions.** Any commercial version, resale or paid license of the work or its software requires a prior written agreement with the author, including a commercial version that a Public Body wishes to buy from a third party. Any other commercial use, including the development of a product or service by a private company or entity, also requires that agreement. Contact for agreements: mendozaantich@outlook.com.'));
C.push(P('**5. Attribution.** Every use credits the author as author of both the theoretical work and the software, citing title, version and DOI as stated in "How to Cite". The work is provided "as is", without warranty of any kind. The operative text of this permission accompanies the replication kit (LICENSE file).'));
C.push(LH2('How to Cite'));
C.push(P('Jorge R. Mendoza A. (2026). *Spacing–time coherence on a commuter rail corridor: Calibrating a classical model with public data* (Version 1.3) [Draft]. DOI: https://doi.org/10.5281/zenodo.25361632. Author ORCID: https://orcid.org/0009-0002-7380-9532'));
C.push(P('In-text citation (APA 7): (Mendoza A., 2026) or Mendoza A. (2026); when cited together with other works by the author from the same year, a letter is added to the year (2026a, 2026b) following the citing author\'s reference list. Anyone using the replication kit also cites the file used and its digital fingerprint (Table 12) and keeps the PolyForm Noncommercial License 1.0.0 and additional-permission notices in copies of the scripts.'));
C.push(LH2('Spanish and English Editions'));
C.push(P('The Spanish edition is the original version. The English edition, *Spacing–Time Coherence on a Commuter Rail Corridor: Calibrating a Classical Model with Public Data*, is a translation by the author, made with the AI assistance declared in the author note, and is distributed under the same license. Both editions are reconciled in structure, figures, tables and numbers through an automated audit; if a discrepancy is found, the Spanish edition prevails and the discrepancy is corrected in the next version.'));
C.push(LH2('Use of Artificial Intelligence and Author Contributions'));
C.push(P('The work was conceived and directed by the author. A language model (Claude, by Anthropic) assisted with drafting, structuring, translation, formatting, computation scripts, figures and analytical reconciliation. The author reviewed the content and is solely responsible for it. The AI system is not an author or co-author. References were checked against publisher, DOI or repository records.'));
C.push(P('**Author contributions** (CRediT taxonomy; Brand et al., 2015). Jorge R. Mendoza A.: conceptualization, methodology, formal analysis, investigation, data curation, software (specification, review and acceptance), validation, visualization, writing of the original draft, review and editing, and project administration. AI assistance supported drafting, translation, formatting and code generation under the author\'s direction; it holds no contributor role.'));
C.push(LH2('Third-Party Works and Marks'));
C.push(P('Cited works are mentioned for attribution only, and no substantial part of them is reproduced. SunRail, LYNX, Votran and Metra are service names of their respective owners; "Claude" and "Anthropic" are marks of Anthropic PBC; other product, agency and company names belong to their owners. Their use here is descriptive and implies no affiliation or endorsement.'));
C.push(LH2('Disclaimer and Limitation of Liability'));
C.push(P('This document is provided "as is", without warranty of any kind, express or implied, including fitness for a particular purpose. It is a diagnostic and reference instrument; it does not constitute professional, legal, financial or engineering advice, nor an evaluation of the performance of any agency, operator or contractor (Table 10). The design values (tolerance, cut-offs and budgets) are starting values that each user must calibrate with their own data before relying on them. To the maximum extent permitted by law, the author is not liable for any loss or damage arising from the use of this document or from reliance on it. Nothing in this notice excludes a liability that cannot be excluded by law.'));
C.push(LH2('Data, Confidentiality and No Endorsement'));
C.push(P('**Data and code availability.** All data are public and cited with dates; the scripts and calculation files are identified by their digital fingerprint (Annex B, Table 12). No confidential or proprietary information of any organization is used.'));
C.push(P('**No institutional endorsement.** The views and methods expressed are solely the author\'s. They do not represent the official position of any institution, agency, company or body, and mention of any of them does not imply that it has reviewed, approved or endorsed this work.'));
C.push(P('**Interests and funding.** The author\'s interests are declared in the author note. This research did not receive any specific grant from funding agencies in the public, commercial or not-for-profit sectors.'));
C.push(LH2('Comments, Version and Registration'));
C.push(P('Comments, corrections and notices of misattribution or of relevant prior work are welcome and may be used to improve future versions without obligation; substantial contributions will be acknowledged, with their authors\' permission, in the next version.'));
C.push(P('Version 1.3 (draft for review) · November 23, 2026; revised December 17, 2026 · Public deposit: Zenodo, DOI https://doi.org/10.5281/zenodo.25361632 (reserved; publication pending) · Copyright registration: the original Spanish edition, of which this English edition is the author\'s translation, was filed with the U.S. Copyright Office on December 17, 2026 (case 1-15327299861; registration number pending), and the accompanying computer program the same day (case 1-15327228861). Rights in this document are granted only through the CC BY-NC 4.0 (text, tables and figures) and PolyForm Noncommercial 1.0.0 (software) licenses, with the additional permission stated under "License".'));
C.push(PB());
C.push(H1('About the Author'));
C.push(P('Jorge R. Mendoza A. is an operations and process improvement practitioner with more than 15 years of cross-sector experience in rail and transit maintenance, manufacturing, civil engineering, logistics and process consulting, in the United States, Spain and Venezuela. Lean Six Sigma Green Belt and Executive MBA, with further certification in data analytics, cybersecurity and enterprise technology platforms. ORCID: https://orcid.org/0009-0002-7380-9532.'));
C.push(P('His primary research line is the Urban Mobility Transformation Plan (UMTP), a modular framework to improve the efficiency and viability of public transportation in high-density U.S. metropolitan areas. Its core instrument, the STCI, is a reproducible diagnostic of transit station spacing that compares each corridor segment with a published reference band and grades how robust each finding is under alternative assumptions. It has been piloted on two commuter-rail corridors, SunRail (Central Florida) and Rail Runner Express (New Mexico), using public GTFS and ridership data. The documents and software are free to use for U.S. public agencies and academic institutions.'));
C.push(P('He also studies hybrid problems: disruptions that arise from the interaction of concurrent changes within an organization and for which no single owner is accountable. The resulting framework, *When Problems Collide*, sets out testable criteria for declaring a collision between problems, an ordinal sizing language usable by non-specialists, and traceable rules for escalation and ownership assignment. It is accompanied by a reference implementation in Python that reproduces every rule, table and figure from a fingerprinted rule set. The framework is a working paper, pre-validation: a retrospective pilot is specified in the text but has not yet been carried out.'));

const IDXC = [IDXHEAD('Contents'), ...REG.h.slice(H_FRONT).map(([l, t]) => IDX('', t, l)), PB(), IDXHEAD('List of tables'), ...REG.t.map(([a, t]) => IDX(a, t, 2)),
  new Paragraph({ spacing: { after: 80 }, children: [] }), IDXHEAD('List of figures'), ...REG.f.map(([a, t]) => IDX(a, t, 2)),
  new Paragraph({ spacing: { after: 80 }, children: [] }), IDXHEAD('Index of legal notices'), ...REG.l.map(t => IDX('', t, 2)),
  new Paragraph({ spacing: { before: 80 }, children: [new TextRun({ text: 'Page numbers refer to the delivered layout (US Letter). At the end of the document, before the legal notices, are the glossary of technical terms and the index of works cited, with the pages where each term and each work appears.', size: 16, color: '5B6B74', italics: true })] })];
C.splice(IDXPOS, 0, PB(), ...IDXC);   // patch bp: contents start on a new page
fs.writeFileSync(path.join(__dirname, 'stci_en_keys.json'), JSON.stringify({ h: REG.h.map(x => key(x[1])), o: [...REG.t.map(x => x[1]), ...REG.f.map(x => x[1]), ...REG.l].map(key) }));
fs.writeFileSync(path.join(__dirname, 'stci_en_xref_in.json'), JSON.stringify({ ...XREG, cut: { refs: [key('References'), key('Annex A. Station Parameter Sheet')], gloss: key('Glossary of Technical Terms'), works: key('Index of Works Cited'), legal: key('Legal Notices and Intellectual Property') } }));
build(L, C, path.join(__dirname, 'UMTP_STCI_article_v1.3_draft_en.docx'));
