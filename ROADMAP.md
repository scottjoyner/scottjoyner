# Public research agenda

[Home](README.md) · [Case studies](CASE_STUDIES.md) · [Research inventory](RESEARCH.md)

This is a proposed research agenda, not a release schedule or a statement that experiments have already run. It identifies the next useful evidence for the public project family.

| Research question | Next experiment | Evidence required |
| --- | --- | --- |
| How much reasoning is enough? | Compare direct, retrieval-augmented and verification-assisted answers at matched task budgets | Held-out task accuracy, tokens, latency, abstentions and independent grading |
| Can agents improve through their own failures? | Compare successful-only training examples against verified corrective examples | Deduplicated train/test splits, matched base model, held-out task outcomes and regression analysis |
| When does quantized retrieval generalize? | Compare adaptive reranking policies against exact baselines on permission-reviewed public embeddings | Recall, p50/p95 latency, memory, setup costs and distribution-shift results |
| Which compact-model execution path is most useful? | Compare quality-matched CPU, GPU and NPU runs | Identical prompt set, model artifact identity, throughput, output quality, energy where measurable |
| How does model geometry relate to task behavior? | Extend layer-wise alignment analysis with independent prompt domains and behavioral metrics | Reproducible configuration, uncertainty estimates, negative controls and clear attribution |
| How reliable is multimodal graph retrieval? | Evaluate temporal and visual retrieval against independently labeled public or synthetic reference data | Ground-truth coverage, association errors, semantic relevance and provenance |
| How should distributed AI workloads be scheduled? | Compare static and resource-aware allocation in an isolated test environment | Completion rate, tail latency, resource pressure, recovery outcomes and repeatability |

## Publication criteria

A proposed result becomes a portfolio claim only when the evidence records the exact workload, baseline, software revision, environment, outcome and known limitations. Preserve failures; avoid conflating test success with deployment readiness. Release only data and artifacts cleared for public distribution.

For papers and proposals, verify author attribution and publication status before calling an artifact a published paper, patent or externally validated result.

## Public contribution opportunities

Useful contributions include independent replications, stronger test fixtures, comparisons using public datasets, documentation corrections, and issue reports that identify where a documented claim diverges from source or measured results.
