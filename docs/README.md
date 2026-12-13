# Portfolio website

[Repository home](../README.md)

This directory contains a standalone, dependency-free static portfolio website. No build process, account credentials, remote scripts, tracking or live inference is required.

## Preview locally

From the repository root:

```sh
python3 -m http.server 8000 --directory docs
```

Open http://localhost:8000 in your browser. The site includes a searchable project catalog, direct evidence links and a print-ready professional brief. Project listings remain visible if JavaScript is disabled.

## Publish with GitHub Pages

The files are ready for GitHub Pages. If Pages is not already configured for this repository, an authorized maintainer can open repository Settings → Pages → Build and deployment, choose **Deploy from a branch**, select **main** and **/docs**, then save. Verify the resulting URL and rendered site before promoting the link. No Pages settings have been changed as part of this source update.

## Maintain the catalog

Update `projects.json` and the corresponding static project cards when public project scope changes. The JSON is a curated catalog, not a census. Historical numbers require source references and conditions. Do not add private projects, sensitive data or unsupported performance claims.

The professional brief intentionally does not invent job titles, employment dates, degrees or certifications.

## Research laboratory

Open `lab.html` in the local preview to explore recorded measurements and run a deterministic synthetic retrieval demonstration. See [methods](../LAB.md). The public lab does not execute models or access private records.

Open `geometry.html` for the compact-model geometry explorer and synthetic CKA demonstration. See [methods](../GEOMETRY_LAB.md). Run `node tests/geometry.test.cjs` from the repository root for mathematical and data validation.

Open `graph.html` for the provenance-aware evidence demonstration. Its synthetic fixtures are documented in [GRAPH_LAB.md](../GRAPH_LAB.md).

Open `allocation.html` for the static assignment experiment. See [methods](../ALLOCATION_LAB.md).

Open `learning.html` for the verified correction experiment. See [methods](../LEARNING_LAB.md).

Open `temporal.html` for clock calibration and multimodal association. See [methods](../TEMPORAL_LAB.md).

Open `receipt.html` on HTTPS or localhost for the reasoning receipt verifier. See [methods](../RECEIPT_LAB.md).

Open `adaptive.html` for the bounded graph retrieval and proof experiment. See [methods](../ADAPTIVE_LAB.md).

Open `native.html` for the native scoring explanation. Run `python3 tests/check_native.py --benchmark` from the repository root for native qualification and measured microbenchmarks.

Open `economics.html` for the integrated budget allocation experiment. Run `node tests/economics.test.cjs` for executable qualification.

For a structured qualification receipt across the full portfolio, see [reproduction instructions](../REPRODUCE.md).
