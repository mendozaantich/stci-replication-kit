# STCI: Standard Operating Procedures by Stage (step-by-step recipe with the card app)

**Version 1.5 (English translation of the Spanish v1.5; P2 with 18 scenarios, including egress at the destination; P3 under both specifications of variant Q; v1.4: four-stage method, session approval, curated line and export) · December 11, 2026 · Generic-configuration flowchart (Figure 4 of the rebuilt article) · DQ from the article, Section 3.2 · Card app v0.4**

These SOPs take the user through the instrument stage by stage, like a recipe. Each step points to its interactive card, where the formula, the chart and the SunRail example can be seen, so the theory can be checked against what the app computes. Example figures come from the replication kit (audit/stci_check_v14.py and audit/stci_credibility_dq.py, STCI_PAR=tcqsp). With another city's data the structure does not change; the values do.

**Relation to the general SOP (knowledge/claude/UMTP_STCI_SOP_es.md, v1.1).** That document manages the full chain, from data to the delivered article. These stage SOPs cover the use of the instrument. Where a step already has a detailed procedure, it is cited (SOP-STCI-xx) and not duplicated.

**How to read each table.** Each step has six fields:
- **Input:** what it needs.
- **Action:** what the user or the app does.
- **Formula or rule:** what it applies.
- **Card:** where to see it in the app.
- **Output:** what it produces.
- **Check:** how to confirm it is right.

**Usage mode.** Everything below is conventional mode, the default. Advanced mode allows the changes marked ◇, and the result carries the flag "non-standard configuration" (wizard v0.4, Section 6bis).

## Index

| ID | Stage | Question it answers | Cards | Stage output |
|---|---|---|---|---|
| SOP-E1 | Configure: from data to variable | Which data for this city and year feed the model? | 1.0 to 1.7, C.2 | Fingerprinted parameter set, with evidence level and q of each input |
| SOP-E2 | Diagnose: from variable to traffic light | Where does spacing depart from the model optimum, and by how much? | 2.0 to 2.4 | Per-segment traffic light, coverage-gap alerts and STCI |
| SOP-E3 | Calibrate: from result to credibility | How far to trust each diagnosis? | 3.0 to 3.5, C.2 | Grade by segment, FC and DQ |
| SOP-E4 | Audit: from review to improvement | What is approved, what enters the history, and which data to obtain first? | 4.0 to 4.3, C.1, C.3 to C.5 | FA, checked report, approved or rejected session, history and next L2 data item |
| SOP-A | Loading another city's data | How are data loaded, from which sources and with what log? | A.1 to A.7 | Traceable configuration with audit log |

```
SOP-A (loading and permissions) ──► SOP-E1 Configure ──► SOP-E2 Diagnose ──► SOP-E3 Calibrate ──► SOP-E4 Audit
                                          ▲                                                             │
                                          └──── approved: feeds back into the base · C.1: next L2 data ◄┘
```

---

## SOP-E1 Configure: from data to variable

**When.** When applying the instrument to a new city or year, or when a new data item arrives.
**Minimum role.** Analyst; off-catalog data are loaded by the data owner with a delegated permission (SOP-A).
**Output.** A fingerprinted parameter set (SOP-STCI-07), with level, 1:1 source and q for each input.

| Step | Input | Action | Formula or rule | Card | Output | Check |
|---|---|---|---|---|---|---|
| E1.1 | Operator GTFS in force | Load the feed and read the station coordinates | s = distance between consecutive stations, straight line or along the track (declared) | 1.2 | s by segment; number of segments | The feed calendar covers the application year; all stations in service are present. SunRail: 16 segments, 57.5 mi straight line |
| E1.2 | Published timetable (GTFS) or observed times per stop | Calibrate τ (SOP-STCI-03) | Regression of running time on distance; check against TCQSM, Exh. 8-52 | 1.3 | Central τ and range, with its level | The value falls within the TCQSM check (1.9–4.1 min). SunRail: 3.0 min (2.3–3.8), L1 |
| E1.3 | Agency annual NTD profile or origin–destination data | Calibrate L (SOP-STCI-04) | L = passenger miles ÷ unlinked trips, same year and mode | 1.4 | L and range | The division reproduces. SunRail: 16.8 mi (15.4–17.0), L1 |
| E1.4 | Speeds by mode (TCQSM, NTD, NHTS) and, where available, station-level access data | Assign each station's size and its v; with station-level data, compute variant Q (SOP-STCI-05) | v by size (S, M, L); s* = √(4·v·L·τ); elasticity ½ | 1.5 | v by station, with its level | The size rule is declared. SunRail: 3 / 13.5 / 26.6 mph → s* 3.17 / 6.73 / 9.45 mi |
| E1.5 | v_cap by size and access budget B (corridor survey) | Set each station's reach | reach = 2·v_cap·B | 1.6 | Reach by station | Source of B declared. SunRail: 4.5 mi (S) and 8.86 mi (M, L) with B = 10 min |
| E1.6 | The inputs above | Declare level, year, granularity and verifiability of each (SOP-STCI-06) | Score from 1 to 5 per dimension; q = mean of (5 − score)/4 | 1.1, C.2 | q by input | Each input has an APA citation with a locator. SunRail: q of v 0.56 (the lowest) |
| E1.7 | — | Confirm the method parameters ◇ | Band ±5%; cut-offs 5/10/15%; e_max 0.25; grade rules | 1.7 | Standard parameters | The app header does not show the "non-standard configuration" banner |
| E1.8 | All of the above | Pin the parameter set (SOP-STCI-07) | Fingerprint of the set | 1.0 | Configuration ready to run | The fingerprint is recorded in the log (SOP-A, step A.7) |

**Errors it prevents.**
- Mixing different networks in an L range, for example profiles from before and after a station opening.
- Using default τ values far from the timetable.
- Averaging sources of different year or type.

---

## SOP-E2 Diagnose: from variable to traffic light

**When.** After SOP-E1, or when recomputing with a new data item.
**Minimum role.** Analyst.
**Output.** Per-segment traffic light with direction, coverage-gap alerts and corridor STCI.

| Step | Input | Action | Formula or rule | Card | Output | Check |
|---|---|---|---|---|---|---|
| E2.1 | v, L and τ of each station | Compute the model optimum | T(s) = s/(4v) + L·τ/s; s* = √(4·v·L·τ) | 2.1 | s* by station | On card 2.1, the curve minimum coincides with s*. SunRail S: 3.17 mi |
| E2.2 | s and s* | Compute each segment's ratio, using the s* of the station with the lower access speed | r = s/s* | 2.2 (step ①) | r by segment | 0 < r; the reference station is declared |
| E2.3 | r | Compute the excess in time | e = (r + 1/r)/2 − 1 | 2.2 (step ②) | e by segment | Band: e ≤ 5% equals r between 0.73 and 1.37. SunRail, Maitland–Winter Park: r 0.84 → e 1.5% |
| E2.4 | e | Assign level and color ◇ | Level 0 if e ≤ 5%; 1 if ≤ 10%; 2 if ≤ 15%; 3 if > 15%; a value equal to a cut-off takes the lower level | 2.2 (step ③) | Color by segment | SunRail mix: 3 green, 2 light green, 3 amber, 8 red |
| E2.5 | r and level | Assign direction and action | ▼ if r < 1, ▲ if r > 1; action from the severity scale (in band, monitor, review before committing capital, mandatory analysis) | 2.2 (step ④) | Direction and action | SunRail: 11 ▼, 2 ▲, 3 in band |
| E2.6 | s and reach | Evaluate the coverage-gap alert | gap if s > 2·v_cap·B; threshold B = s/(2·v_cap) | 2.3 | Alerts and their threshold B | SunRail: 3 alerts (threshold B 12.8 / 11.4 / 10.3 min) |
| E2.7 | e of every segment | Compute the STCI ◇ | c = max(0, 1 − e/0.25); STCI = 100 × mean of c | 2.4 | STCI and its color on the 40/60/80 scale | App and kit give the same figure. SunRail: 41.8, amber |
| E2.8 | Traffic light and STCI | Review the joint reading | The STCI is always shown with the color mix | 2.0, 2.4 | Corridor board | No report shows the STCI without the color mix |

**Errors it prevents.**
- Reading "X% shorter than the optimum" as a problem. That reading looks at distance, not time (card 2.2, Maitland–Winter Park).
- Presenting the corridor average without the colors it hides.

---

## SOP-E3 Calibrate: from result to credibility

**When.** Always before reporting a color or the STCI.
**Minimum role.** Analyst.
**Output.** Credibility grade by segment, FC and DQ.

| Step | Input | Action | Formula or rule | Card | Output | Check |
|---|---|---|---|---|---|---|
| E3.1 | Ranges of τ, v, L and B | Run the Monte Carlo (SOP-STCI-08) | P1 = % of 5,000 simulations that keep the base band | 3.1 | P1 by segment; STCI P5/P50/P95 | Seed and number of runs declared. SunRail: 33.4 / 42.4 / 51.3 |
| E3.2 | Structural variants of v and L | Run the 18 scenarios (Annex D: A to P, plus R and S with egress at the destination) | P2 = scenarios, of 18, that keep the base band | 3.2 | P2 by segment; STCI range | SunRail: 39.1–69.6 from A to P; R 56.2 and S 58.9; 3 segments with the same band in all 18 |
| E3.3 | Station-level access data | Run variant Q in both specifications (other modes on foot; bus at 13.5 mph) | P3 = 1 if the band changes under neither | 3.3 | P3 by segment | SunRail: Q 57.3 (7 of 16 change); Q with bus 47.0; P3 yes in 8 of 16 |
| E3.4 | P1, P2 and P3 | Assign the grade ◇ | Robust: P1 ≥ 95, P2 = 18, P3. Probable: P1 ≥ 90, P2 ≥ 13, P3. Fragile: P1 < 80 and P2 < 9. Conditional: the rest | 3.4 | Grade by segment | SunRail: 3 R, 1 P, 11 C, 1 F. Solid = R or P; hatched = C; dashed outline = F |
| E3.5 | q of each input | Compute the DQ ◇ | DQ = minimum q over s, τ, L and v; the coverage-gap alert uses s, v_cap and B | C.2 | DQ and its band | If DQ < 0.40, the traffic light is shown in grey and not issued. SunRail: 0.56, provisional (low) |
| E3.6 | P3 | Compute FC | FC = n(P3 yes)/n | 3.5 | FC with its color | SunRail: FC 8/16 = 0.50 (amber) |

**Errors it prevents.**
- Calling "robust" a diagnosis that is only stable in the simulation. Example: DeBary–Sanford, 100% in the Monte Carlo but conditional on P3.
- Reporting a color without its grade.
- Using grey for anything other than DQ < 0.40.


## SOP-E4 Audit: from review to improvement

**When.** After SOP-E3, before reporting, and whenever a new run arrives.
**Minimum role.** Analyst to prepare; an authorized user other than the signer approves the session (SOP-A).
**Output.** FA, checked report, approved or rejected session, history (general and curated) and next L2 data item.

| Step | Input | Action | Formula or rule | Card | Output | Check |
|---|---|---|---|---|---|---|
| E4.1 | Grades (E3.4) | Compute FA | FA = n(Robust or Probable)/n | 4.1 | FA with its color | SunRail: FA 4/16 = 0.25 (red) |
| E4.2 | Color, grade, input levels and DQ | Write the reading | Color × grade matrix; without L2 there is no binding alert | 2.2, 4.2 | Report by segment | Card 4.2 check: color with direction and grade; "extra time, in the model"; input levels; no judgment on the service |
| E4.3 | Signed session and checked report | Review and approve, categorize or discard the session | What is approved or categorized (not discarded) enters the curated line and feeds back into the base; the rest stays only in the general history with its status. The signer does not approve. "Approve or categorize sessions" faculty (moderator, delegable) | 4.3 | Session status; curated line | Every decision goes to the log (A.7). SunRail, sample session: 3 of 4 runs in the curated line |
| E4.4 | Failing tests | Choose the next L2 data item | If P3 fails: station-level access; if P2 fails: structural assumptions; if P1 fails: input ranges. Order by impact on the STCI | C.1 | Data item to obtain and return to SOP-E1 | SunRail: 1st station-level v, 2nd observed τ, 3rd L by station |
| E4.5 | Published quarterly data | Drift monitor (SOP-STCI-15) | Review if 2 or more segments change color or the STCI drops by more than 5 points | C.1 | Review decision | Recorded under SOP-STCI-17 |
| E4.6 | Signed run (A.6) | Record the run in the history and compare it with the current reference | Store date, configuration, fingerprint, e_max, severity and grade cuts, DQ, STCI, colors and grades. Compare only runs with the same e_max and the same cuts (article, Annex G, Table 19); if they differ, "not comparable". Each change carries its cause: new data, configuration or corridor | C.3 | History row, ΔSTCI, ΔDQ, color changes and drift-monitor decision | A change is favorable if the DQ, FC or FA rises or an input moves to a verifiable source; the STCI is reported, not graded. SunRail: v13 36.1 → TCQSP 41.8 (7 color changes); variant Q 57.3, DQ 0.56 → 0.75 |
| E4.7 | History or segments of the current reference | Place the points on the quadrant matrix and read their levers ◇ | Quadrant = (X ≥ cut_X, Y ≥ cut_Y); default cuts from the method (STCI 60, DQ 0.60, c 0.60, P1 90, P2 11). Another cut only in advanced mode, with the "non-standard configuration" mark and a log row | C.4 | Quadrant by point, path and levers with kit-computed effect | Quadrants sort review signals; they do not grade the service. SunRail: TCQSP in "weak signal: improve the data"; with variant Q, "deviation with sufficient data: review" |
| E4.8 | History (C.3) and set reading criteria | Analyze the history: scatter of the current point against previous runs, variables that move it, correlation and probability | Planes of 2 axes (4 quadrants) or 4 axes (2 planes); Spearman ρ; P(STCI ≥ cut) bounded by the Monte Carlo P5 and P95. Axes and cuts only with the "set reading criteria" faculty (moderator or delegated); every change in the log | C.5 | Quadrant of the current point, chronological path, input that moves the STCI most, correlations and probabilistic reading | Across runs, any statistic with n < 8 is marked "inconclusive"; no forecast without the series. SunRail: n = 4 (inconclusive); v is the input that moves the STCI most (32.7–50.4); 5 of 15 segment-variable pairs with \|ρ\| ≥ 0.503; the most informative does not come from the formula: P1 with c (−0.87), large deviations are the firmest diagnoses |
| E4.9 | Result, history and reading criteria | Export, print or share | History CSV and result JSON with metadata (app, city, date, user and role, standard or non-standard configuration, fingerprint, signature, line, DQ, license); print with metadata; team link with card, filters and criteria. Downloading requires the "download results and history" faculty | All | File, printout or link | Non-public values are never exported: only their fingerprint. Every export goes to the log |

**Mistakes it prevents.**
- Letting an unreviewed session into the curated line and contaminating the series.
- Comparing runs with different e_max or cuts.
- Exporting non-public values.

---

## SOP-A Loading another city's data

**Question.** How are data loaded, from which sources and with what log?
**When.** When configuring a city in the app, loading a data item or changing permissions (access control).
**Reference.** Wizard v0.4: Sections 2 (steps), 3 (catalog), 6 (roles) and 6bis (modes).

| Step | Input | Action | Formula or rule | Card or view | Output | Check |
|---|---|---|---|---|---|---|
| A.1 | Institution's org chart | The moderator assigns roles and delegates permissions | Five predefined roles; atomic permissions | A.7 | Users with role and permissions | Each delegation records who, when and validity |
| A.2 | User role | Choose the route: public (L0 and L1) or agency (adds L2) | Conventional mode applies unless the advanced-mode permission is granted | A.1 | Sources visible in the catalog | The header shows the mode |
| A.3 | GTFS | Load the corridor | The only mandatory input | A.2 | Segments | SOP-E1, step E1.1 |
| A.4 | Catalog source, or off-catalog source with the permission | Load each variable on its card | The app pre-recommends data type, source and format. Off-catalog: declare the evidence and accept the risks; ◆ mark; segregation of duties (whoever loads does not approve) | A.3 | Value with level, citation, fingerprint and q | Validity is checked: unit, definition, station coverage and declared source |
| A.5 | — | Review the method parameters | Read only in conventional mode; editable in advanced mode, with flag and differential | A.4, 1.7 | Confirmed parameters | No "non-standard configuration" banner, or the banner with its justification |
| A.6 | Configuration | View the quality board and the "which data to obtain first" list | DQ by variable and aggregate | A.5, C.2 | Data priorities | The order matches SOP-E4, step E4.4 |
| A.7 | Approved configuration | View the result and export | Cards 2.2, 2.4, 3.4 and 3.5; 16:9 PNG in Capture mode | A.6 | Cards and PNGs | Non-public values appear on no card and in no PNG |
| A.8 | Every action | Log it | Immutable log (wizard v0.4, Section 6.5) | A.7 | Audit log | The auditor reproduces the result from the fingerprint |

---

## Step → card map (for the app)

| Card | SOP steps that use it |
|---|---|
| 0.0 | All (navigation) |
| 1.0 | E1.8 |
| 1.1 | E1.6 |
| 1.2 | E1.1, A.3 |
| 1.3 | E1.2 |
| 1.4 | E1.3 |
| 1.5 | E1.4 |
| 1.6 | E1.5 |
| 1.7 | E1.7, A.5 |
| 2.0 | E2.8 |
| 2.1 | E2.1 |
| 2.2 | E2.2 to E2.5, E4.2 |
| 2.3 | E2.6 |
| 2.4 | E2.7, E2.8 |
| 3.0 | E3 (overview) |
| 3.1 | E3.1 |
| 3.2 | E3.2 |
| 3.3 | E3.3 |
| 3.4 | E3.4 |
| 3.5 | E3.6 |
| 4.0 | E4 (overview) |
| 4.1 | E4.1 |
| 4.2 | E4.2 |
| 4.3 | E4.3 |
| C.1 | E4.4, E4.5 |
| C.3 | E4.6 |
| C.4 | E4.7 |
| C.5 | E4.8 |
| C.2 | E1.6, E3.5, A.6 |
| A.1 | A.2 |
| A.2 | A.3 |
| A.3 | A.4 |
| A.4 | A.5 |
| A.5 | A.6 |
| A.6 | A.7 |
| A.7 | A.1, A.8 |
