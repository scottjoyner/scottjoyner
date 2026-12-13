# Resource-bounded intelligence: evidence acquisition, verified learning and numerical efficiency

**Technical research report · draft v0.1 · 2026-12-12**

Repository-hosted research report for review. Not peer reviewed, not an arXiv submission, and not a claim of qualification of a deployed inference system. Author attribution and formal publication require maintainer review.

[Research registry](EVIDENCE_REGISTRY.md) · [Machine-readable analysis](docs/paired-analysis.json) · [Independent reproduction](tests/check_paired.py)

## Abstract

Resource-constrained intelligence systems require explicit trade-offs among evidence acquisition, admissible work, trustworthy learning examples and numerical computation. This report synthesizes separate deterministic experiments and a measured native CPU kernel from the public portfolio. We reanalyze four matched comparisons at the seed level, preserving within-seed dependence, and document failures and comparator limits. The evidence supports scoped algorithmic hypotheses, not end-to-end LLM performance or generalization to real workloads.

## 1. Design thesis

Treat resource budget, provenance, verification and abstention as first-class quantities rather than optimizing a single aggregate success score. This connects the public engineering dossiers with testable research questions: can query-directed retrieval discover proofs under limited reads; can verified corrective examples outperform success-only examples at equal count; can calibrated multimodal association improve recall under overlap; and can shared numerical computation avoid redundant normalization?

## 2. Evidence and methods

All input artifacts are pinned to [snapshot 1be8d406cb26e8e69d4028a105987dd6ec1c80a2](https://github.com/scottjoyner/scottjoyner/commit/1be8d406cb26e8e69d4028a105987dd6ec1c80a2). Each comparison uses the existing committed per-seed records, not newly generated model outputs. We computed the per-seed difference in percentage points (candidate minus comparator), then the arithmetic mean of those differences. For graph proof discovery we restrict to reachable queries at a fixed 32-read budget. For learning we average the eight count-matched subsets within each seed before computing the difference on the same 64 evaluation episodes. For temporal association we calculate per-seed positive recall under overlap stress, excluding any zero-positive seed. These estimands are deliberately distinct from pooled event-weighted metrics.

The descriptive 95% bootstrap interval resamples whole paired seeds 10,000 times with replacement using a deterministic 32-bit generator; endpoints are empirical order statistics 250 and 9750. This is sensitivity to the recorded synthetic seed sample, not a guarantee of external validity, a pre-registered hypothesis test or a simultaneous confidence region. All four comparisons were selected after inspecting the public results.

## 3. Secondary paired analysis

| Comparison | Seeds | Mean difference (pp) | Descriptive 95% interval (pp) | Positive/tied/negative seeds |
| --- | ---: | ---: | ---: | ---: |
| Bidirectional versus forward proof discovery, budget 32 | 72 | 27.78 | [18.06, 38.89] | 20/52/0 |
| Verified correction versus success-only, count matched, standard split | 64 | 12.62 | [9.34, 15.90] | 49/2/13 |
| Verified correction versus success-only, count matched, shifted split | 64 | 18.35 | [10.30, 26.43] | 42/1/21 |
| Multimodal versus gated-time positive recall, overlap stress | 96 | 41.87 | [39.70, 44.01] | 96/0/0 |

The paired analysis was executed during this publication update. The complete seed-level deltas and source Git blob identifiers are included in [the analysis receipt](docs/paired-analysis.json). An independent Python replay reconstructs the deltas and deterministic intervals from the original local JSON.

## 4. Other quantitative evidence

**Static resource assignment.** The exact bounded reference achieved total admitted priority 2851 versus 2274 (fastest-first) and 2611 (priority-first), across 192 matched scenarios. It is exponential and only optimal under the declared static objective. No live scheduler speed or fairness was measured.

**Native numerical scoring.** The archived hosted-CPU run reports 480 reference comparisons and maximum absolute discrepancy 1.634e-13. At 262,144 logits and 32 targets, shared normalization took 1.012 ms versus 32.268 ms for deliberately repeated normalization. This is not a comparison against an optimized vectorized log-softmax or full-model inference.

**Negative results.** In the graph experiment, neither fixed nor adaptive retrieval proved any reachable query at budget 4 in either fixture family. In the balanced indexed stress case all three traversal policies prove 72/72 reachable queries at budget 64, limiting the observed advantage to constrained budgets. In temporal overlap stress, the fusion policy emits 587 wrong links and abstains 413 times, despite zero wrong links in the easier original fixture. The learning study uses an idealized correction verifier and a simple perceptron; equal training count does not eliminate all data-distribution differences.

## 5. Limitations and next tests

The studies share a design theme, not a common evaluation unit. Do not combine their effects into one score. Synthetic graphs, labels and sensor events are constructed; index construction, memory costs and real compute are not jointly accounted for. The native result is one hosted CPU environment and a deliberately simple comparator. The analysis is exploratory and the bootstrap intervals do not quantify uncertainty across hardware, tasks or real deployments.

Next: predeclare comparison protocols, add competitive baselines (including optimized normalization and established graph search), account for index and verification overhead, vary independent task families, and obtain independent replication before any production or model-level claim.

## 6. Reproduce

From the repository root:

```sh
python3 tests/check_paired.py
```

The original laboratory methods and replay commands are in [the registry](EVIDENCE_REGISTRY.md). Source artifacts: [docs/adaptive-results.json](https://github.com/scottjoyner/scottjoyner/blob/1be8d406cb26e8e69d4028a105987dd6ec1c80a2/docs/adaptive-results.json) · [docs/learning-results.json](https://github.com/scottjoyner/scottjoyner/blob/1be8d406cb26e8e69d4028a105987dd6ec1c80a2/docs/learning-results.json) · [docs/temporal-results.json](https://github.com/scottjoyner/scottjoyner/blob/1be8d406cb26e8e69d4028a105987dd6ec1c80a2/docs/temporal-results.json) · [docs/native-results.json](https://github.com/scottjoyner/scottjoyner/blob/1be8d406cb26e8e69d4028a105987dd6ec1c80a2/docs/native-results.json) · [docs/allocation-results.json](https://github.com/scottjoyner/scottjoyner/blob/1be8d406cb26e8e69d4028a105987dd6ec1c80a2/docs/allocation-results.json).

## Disclosure

This report is an evidence-bounded synthesis drafted with AI assistance. It does not claim peer review, verified authorship of earlier manuscripts, exclusive ownership of upstream software, or private fleet measurements.
