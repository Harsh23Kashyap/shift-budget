# Shift Budget

[Application](https://harsh23kashyap.github.io/shift-budget/) · [Paper](https://storage.googleapis.com/gweb-research2023-media/pubtools/6926.pdf) · [Findings](FINDINGS.md) · [Prospective protocol](PROTOCOL.md)

An exact small-instance reference for the daily capacity limits suggested by Rodriguez-Diaz and colleagues in their flexible-budget restless-bandit paper. The study has 24 authored cases, 72 case-calendar comparisons, independent rational and integer calculations, and a policy inspection desk.

The mean gain over clipping an unrestricted plan is 0.0277 expected good-state steps out of a maximum of 12. Eighteen case averages improve and six tie. This measures a small planning difference on synthetic inputs. It does not reproduce the paper's scalable PDSG algorithm or establish a clinical outcome.

## Run locally

Python 3.12 or newer and Node 24. No Python dependencies, model downloads or paid services.

```sh
python verify_release.py
python study.py results/recheck
python check.py results/recheck
python -m http.server 4619 --directory website
```

Open the server URL in your browser. The site loads a compact 668 KB projection. It lets you choose a saved case and calendar, inspect actions at any machine state and remaining budget, compare recorded rewards, save a local note and export a receipt.

## Evidence

The original policy tables and forward state distributions are retained in `results/first` and `results/fresh`. Every one of the 34,560 projected actions is checked before publication.

`FREEZE.json` binds the prospective protocol, inputs and programs. `results/reproduction-proof.json` binds both collections. `publication-manifest.json` and `WEBSITE_RELEASE.json` bind the served files. GitHub Actions verifies these before publishing.

Native browser checks and manual coverage gaps are documented in FINDINGS. A successful build does not imply a complete accessibility audit.

Original programs and authored data are MIT licensed. The paper is linked and attributed, not redistributed. Private contact records, source captures and QA files are excluded from the public repository.
