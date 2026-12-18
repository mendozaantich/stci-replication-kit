# STCI v1.3: installation and run guide for the replication kit

This guide matches Annex I of the article (Mendoza A., 2026). It takes the reader from download to reproducing the article's figures and applying the instrument to a new corridor. The work sequence for each stage is in the procedures by stage (UMTP_STCI_SOP_by_stage_v1.5_en.md, in this folder): this guide says what to install and what to run; the SOPs say in what order each step is decided and how it is checked.

## 1. What you need

- **Python 3** (tested with 3.11, 3.12 and 3.13). The calculations use only the standard library: no packages to install.
- **A web browser** (Chrome, Edge, Firefox or Safari) to open the cards application.
- Optional, only to redraw the figures: the matplotlib package (`pip install matplotlib`). Not needed to reproduce the figures' numbers.
- No internet connection is needed to run the kit, except to download a corridor's GTFS.

## 2. Download the kit

1. Open the article's Zenodo record (DOI on the article cover) and download `UMTP_STCI_kit_v1.3.zip`.
2. Unzip it. You get a folder `UMTP_STCI_kit_v1.3`. Everything below runs from that folder.

## 3. Install Python

- **Windows:** download the installer from https://www.python.org/downloads/ and, on the first screen, tick "Add python.exe to PATH". The command is `py`.
- **macOS:** download the installer from the same page. The command is `python3`.
- **Linux:** usually preinstalled. The command is `python3`.

Check: open a terminal and type `py --version` (Windows) or `python3 --version`. It should answer "Python 3.x".

## 4. Open a terminal in the kit folder

- **Windows:** open the `UMTP_STCI_kit_v1.3` folder in File Explorer, type `cmd` in the address bar and press Enter.
- **macOS:** right-click the folder → Services → "New Terminal at Folder".
- **Linux:** right-click inside the folder → "Open in Terminal".

## 5. Check the kit in one step

```
py verify_kit.py          (Windows)
python3 verify_kit.py     (macOS and Linux)
```

The script checks each file's SHA-256 fingerprint against `MANIFEST_sha256.txt`, recomputes SunRail and the credibility grades, and compares them with the article. Expected output:

```
1. Huellas / fingerprints (MANIFEST_sha256.txt)
  [OK] archivos que coinciden / matching files (…): 0
2. SunRail (sección 5 / section 5)
  [OK] STCI: 41.8
  [OK] en banda / debajo / encima (in / below / above): (3, 11, 2)
  [OK] Monte Carlo P5–P95: (33.4, 51.3)
3. Credibilidad y calidad del dato / credibility and data quality (sección 3 / section 3)
  [OK] grados R/P/C/F: (3, 1, 11, 1)
  [OK] FC, FA: (0.5, 0.25)
  [OK] DQ: 0.56
RESULTADO / RESULT: el kit reproduce el artículo / the kit reproduces the article
```

It takes a few seconds. If a line says DIFFERENT, see section 10.

## 6. Reproduce the Rail Runner pilot (Annex H)

1. Download the GTFS from the address in `fuentes_gtfs_manifest.json` and unzip it into a folder, for example `gtfs_railrunner`.
2. Run `py verify_kit.py gtfs_railrunner` (or `python3 …`). In addition to the above, it should show STCI 35.8, bands (4, 8, 2) and DQ 0.5.

Agencies replace their GTFS over time. If the results differ, check the ZIP's SHA-256 against the manifest; if it does not match, use an archived copy of that version (for example, on the Wayback Machine).

## 7. Run each stage separately (with the SOPs)

| Stage (SOP) | What to run | What it produces |
|---|---|---|
| 1 Configure (SOP-E1) | Review `UMTP_STCI_node_parameter_sheet_v0.3.json` (inputs by station) and `UMTP_STCI_L0_register_v1.0.json` | Variables with their evidence level |
| 2 Diagnose (SOP-E2) | `STCI_PAR=tcqsp python3 audit/stci_check_v14.py` (on Windows: `set STCI_PAR=tcqsp`, then `py audit\stci_check_v14.py`) | Traffic light, STCI, Monte Carlo and variants A–P in `audit/stci_check_tcqsp.json` |
| 3 Calibrate (SOP-E3) | `python3 audit/stci_egress_q_variants.py` and `python3 audit/stci_credibility_dq.py` | P1, P2, P3, grade, FC and DQ |
| 4 Audit (SOP-E4) | `python3 audit/stci_threshold_sensitivity.py`; then the cards application (section 9) | FA, threshold sensitivity, review and history |

For the sensitivity with the FTA (2011) speeds, use `STCI_PAR=fta`.

## 8. Apply the instrument to a new corridor

1. Follow SOP-A ("Loading another city's data") to gather the sources: the operator's GTFS, the agency's annual National Transit Database (NTD) profile and access speeds.
2. Copy `audit/stci_corridor2_railrunner.py` under another name, for example `audit/stci_corridor_mycorridor.py`. It is the template: it reads any GTFS. The result is saved under the script's name with a .json extension.
3. In the copy, edit only these lines:
   - units of `shape_dist_traveled` (line with `/ 1.609344`: remove the division if the feed is already in miles);
   - `route_type == '2'` (2 = rail; change it for another mode);
   - `CEN`: coordinates of the corridor's centre or centres (used to assign each station's size tier);
   - `NTD`: passenger-miles and unlinked trips by year, from the agency's NTD profile (L comes from these);
   - `V`: access speeds by tier (walk, bus and car; the bus speed from the local agency's NTD profile);
   - `q`: data-quality scores of each input (article section 3.2);
   - the `feed=` text with the GTFS version.
4. Run `python3 audit/stci_corridor_mycorridor.py gtfs_folder`.
5. Read the result with SOP-E2 to SOP-E4. Compare with other corridors only under the same thresholds and the same e_max (Annex G); the absolute STCI depends on the type of corridor (Annex H).

## 9. Open the cards application

1. Open `app/UMTP_STCI_fichas_app_v0.5_en.html` (or `_es.html`) by double-clicking it. It works offline; without a connection it uses the system font.
2. Choose Technical, Board or Capture mode. Each card names its SOP step ("Recipe").
3. The A.1 to A.7 wizard guides a session's data loading following SOP-A.

It is a prototype (version 0.4): it shows the SunRail kit figures and its variant Q. It does not compute the STCI from new data (it marks it with ⟳): those values come from the script in section 8. The sample session is not kept after the browser closes; export it with the CSV or JSON buttons.

## 10. Common problems

- **"python is not recognized as a command":** on Windows use `py`; if that fails too, reinstall Python ticking "Add python.exe to PATH".
- **"No such file or directory" or "FileNotFoundError":** the terminal is not in the kit folder (section 4).
- **A fingerprint does not match:** the file changed after publication; download the kit again.
- **Different Rail Runner figures:** another GTFS version (section 6).

## License and citation

Software: PolyForm Noncommercial 1.0.0; documents: CC BY-NC 4.0; both with the Additional Permission for free use by the U.S. public sector and academia (LICENSE file). Citation: Jorge R. Mendoza A. (2026). *Spacing–time coherence on a commuter rail corridor: Calibrating a classical model with public data* (Version 1.3). Contact: mendozaantich@outlook.com.
