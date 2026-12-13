# Research Lab 002 — Compact model representation geometry

[Portfolio](README.md) · [Browser lab source](docs/geometry.html) · [Retrieval laboratory](LAB.md)

## Recorded evidence

This laboratory presents a lossless numerical projection of five public CSV tables from the 1,200-prompt compact-model geometry study. It does not rerun model inference, verify authorship, or imply peer-reviewed publication.

Source repository: [llm-geometry at pinned revision](https://github.com/scottjoyner/llm-geometry/tree/5298c5c1fde213c3d9247d617c0567d44bb31c57).

| Source | Rows | Git blob |
| --- | ---: | --- |
| [pairwise_similarity.csv](https://github.com/scottjoyner/llm-geometry/blob/5298c5c1fde213c3d9247d617c0567d44bb31c57/outputs/reports_1200/pairwise_similarity.csv) | 50 | `0e21656cebc49f5c3a7a482ae8c3560e211d2f8e` |
| [domain_similarity.csv](https://github.com/scottjoyner/llm-geometry/blob/5298c5c1fde213c3d9247d617c0567d44bb31c57/outputs/reports_1200/domain_similarity.csv) | 300 | `8673da70f59f20e41c2e05a0f04bce6cd71e1f31` |
| [geometry_summary.csv](https://github.com/scottjoyner/llm-geometry/blob/5298c5c1fde213c3d9247d617c0567d44bb31c57/outputs/reports_1200/geometry_summary.csv) | 25 | `2fd537c95d9616174e797ecea454d9a54b87d363` |
| [pairwise_bootstrap_ci.csv](https://github.com/scottjoyner/llm-geometry/blob/5298c5c1fde213c3d9247d617c0567d44bb31c57/outputs/reports_1200/pairwise_bootstrap_ci.csv) | 200 | `f37c3e9c1d621ad01de4a719a2fe2b0c05048766` |
| [permutation_tests.csv](https://github.com/scottjoyner/llm-geometry/blob/5298c5c1fde213c3d9247d617c0567d44bb31c57/outputs/reports_1200/permutation_tests.csv) | 50 | `bad99beacbe5d380b7823d59ec1734992c81f99a` |

The data includes 625 records in total: 50 pairwise, 300 domain, 25 per-model geometry, 200 bootstrap and 50 permutation records. The explorer shows the original numerical values rounded for display; the [data file](docs/geometry-data.js) retains the parsed values. Bootstrap intervals and permutation p-values are reported as supplied, not recomputed. P-values are not corrected for multiple comparisons here.

## Mathematical experiment

For centered sample-by-feature matrices X and Y, linear CKA is

\[
\mathrm{CKA}(X,Y)=\frac{\lVert X^T Y\rVert_F^2}{\lVert X^T X\rVert_F\lVert Y^T Y\rVert_F}.
\]

The demo constructs 64 deterministic points and applies rotation, anisotropic stretch and bounded deterministic perturbation. It illustrates orthogonal, translation (through centering) and isotropic-scale invariance; anisotropic transformations need not preserve CKA. Zero centered variance and malformed matrices are rejected. The example is not a language-model benchmark.

## Reproduce

Run from repository root:

```sh
node tests/geometry.test.cjs
node tests/lab.test.cjs
python3 -m http.server 8000 --directory docs
```

Open localhost:8000/geometry.html for the interactive explorer. No external runtime or dataset is needed. The tests check record integrity, alignment, metric domains and mathematical invariance. Browser rendering and hosted deployment are separate qualifications.

## Evidence limitations

High alignment does not mean interchangeable model weights, equal reasoning performance or causal correspondence. Model architecture, layer selection and prompt-domain sampling remain important. The original source's research and attribution boundaries are documented in [RESEARCH.md](RESEARCH.md).
