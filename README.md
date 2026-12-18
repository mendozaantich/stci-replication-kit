# STCI replication kit (v1.3) and cards application (v0.5)

**Spacing–Time Coherence Index (STCI):** an audit instrument that turns the classical optimal station-spacing result (Vuchic & Newell, 1968) into a per-segment traffic light with a credibility grade and a data-quality gate, in four stages: Configure, Diagnose, Calibrate, Audit.

Applied with public data only (GTFS and the National Transit Database) to SunRail, Orlando, Florida (16 segments; STCI 41.8, simulation range 33.4–51.3; data quality 0.56) and, as a transfer pilot, to the New Mexico Rail Runner Express (14 segments; STCI 35.8). Results are provisional: station access speed is the dominant input and is still at evidence level L0.

- **Article and record (version 1.3):** https://doi.org/10.5281/zenodo.25361632
- **All versions (always the latest):** https://doi.org/10.5281/zenodo.25361631
- **Author:** Jorge R. Mendoza A. · ORCID https://orcid.org/0009-0002-7380-9532

## Quick start

Python 3.11+ and the standard library only. From this folder:

```
python3 verify_kit.py      # Windows: py verify_kit.py
```

It checks every file against `MANIFEST_sha256.txt` and reproduces the article's headline results. Full guide: [INSTALL_en.md](INSTALL_en.md) · [INSTALL_es.md](INSTALL_es.md). The cards application is in [`app/`](app/) (open the HTML file in a browser; Spanish and English).

GTFS feeds are not redistributed; their URL, feed version and SHA-256 are in `fuentes_gtfs_manifest.json` (SunRail: see provenance below).

### SunRail GTFS provenance

Same text as the Notes of the Zenodo record:

> SunRail GTFS: identified as Mobility Database dataset mdb-626-202609290129 (archived 2026-09-29; service 2025-12-01 to 2026-12-31; SHA-256 7f8b62c9d356c0092399e7404f22db17ccc2406571d7788628f43e8c00202fd9), the only SunRail version archived between 2026-09-29 and 2026-12-15, which covers the October 2026 retrieval. Identified by retrieval date; the working copy was not retained, so byte identity is not verified. Supersedes "PENDING" in fuentes_gtfs_manifest.json; to be added to the manifest in v1.4.

Archived copy: https://files.mobilitydatabase.org/mdb-626/mdb-626-202609290129/mdb-626-202609290129.zip

## Licence

Not open source. **Software:** PolyForm Noncommercial License 1.0.0. **Documents:** CC BY-NC 4.0. Both carry an **Additional Permission** for free use by U.S. federal, state, tribal, territorial and local public bodies and U.S. academic institutions; contractors may use the work only within services to them and may not charge for the work itself. Any commercial version needs a prior written agreement with the author (mendozaantich@outlook.com). Full terms: [LICENSE](LICENSE). GitHub shows this licence as "Other" because PolyForm is not in its list.

## How to cite

Jorge R. Mendoza A. (2026). *Spacing–Time Coherence on a Commuter Rail Corridor: Calibrating a Classical Model with Public Data (SunRail, Orlando, Florida)* (Version 1.3) [Working paper]. Zenodo. https://doi.org/10.5281/zenodo.25361632

Or use GitHub's "Cite this repository" button (from `CITATION.cff`).

## Integrity

This repository holds the same files as `UMTP_STCI_kit_v1.3.zip` on Zenodo (md5 `175f340d0d410f4289e627b59e72c742`), plus this README and `.gitignore`, which are outside the SHA-256 manifest. Copyright registration of the software has been filed with the U.S. Copyright Office (2026). An AI language model (Claude, Anthropic) assisted with code, drafting and verification under the author's direction, as disclosed in the article.

---
*Español:* kit de réplica del STCI v1.3 y aplicación de fichas v0.5. Guía en [INSTALL_es.md](INSTALL_es.md); licencia y permiso adicional en [LICENSE](LICENSE).
