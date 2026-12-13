# Research evidence registry

[Portfolio](README.md) · [Web index](docs/evidence.html) · [Machine-readable registry](docs/evidence-registry.json)

Snapshot: [7a2597ae0ae29075251848a1c85b547076eae3f2](https://github.com/scottjoyner/scottjoyner/commit/7a2597ae0ae29075251848a1c85b547076eae3f2). [Portfolio integrity CI passed](https://github.com/scottjoyner/scottjoyner/actions/runs/49049073037) at this snapshot. This is not a hosted-site or deployed-system qualification.

| Lab | Evidence type | Scope | Methods and test |
| --- | --- | --- | --- |
| 001 — [Vector retrieval](docs/lab.html) | Recorded synthetic CPU measurements + synthetic browser experiment | 122 historical trial/group records; browser experiment separate | [Methods](https://github.com/scottjoyner/scottjoyner/blob/7a2597ae0ae29075251848a1c85b547076eae3f2/LAB.md) · [Tests](https://github.com/scottjoyner/scottjoyner/blob/7a2597ae0ae29075251848a1c85b547076eae3f2/tests/lab.test.cjs) |
| 002 — [Representation geometry](docs/geometry.html) | Recorded study + synthetic mathematical experiment | 625 historical records from five public tables; 1,200-prompt study | [Methods](https://github.com/scottjoyner/scottjoyner/blob/7a2597ae0ae29075251848a1c85b547076eae3f2/GEOMETRY_LAB.md) · [Tests](https://github.com/scottjoyner/scottjoyner/blob/7a2597ae0ae29075251848a1c85b547076eae3f2/tests/geometry.test.cjs) |
| 003 — [Evidence decisions](docs/graph.html) | Synthetic logic | 80 scenario/policy/budget combinations; 414 sweep assertions | [Methods](https://github.com/scottjoyner/scottjoyner/blob/7a2597ae0ae29075251848a1c85b547076eae3f2/GRAPH_LAB.md) · [Tests](https://github.com/scottjoyner/scottjoyner/blob/7a2597ae0ae29075251848a1c85b547076eae3f2/tests/graph.test.cjs) |
| 004 — [Resource-aware assignment](docs/allocation.html) | Synthetic optimization | 192 matched scenarios; 960 sweep assertions | [Methods](https://github.com/scottjoyner/scottjoyner/blob/7a2597ae0ae29075251848a1c85b547076eae3f2/ALLOCATION_LAB.md) · [Tests](https://github.com/scottjoyner/scottjoyner/blob/7a2597ae0ae29075251848a1c85b547076eae3f2/tests/allocation.test.cjs) |
| 005 — [Verified learning from failures](docs/learning.html) | Synthetic learning | 64 matched seed receipts; 512 matched-count subset runs | [Methods](https://github.com/scottjoyner/scottjoyner/blob/7a2597ae0ae29075251848a1c85b547076eae3f2/LEARNING_LAB.md) · [Tests](https://github.com/scottjoyner/scottjoyner/blob/7a2597ae0ae29075251848a1c85b547076eae3f2/tests/learning.test.cjs) |
| 006 — [Temporal association](docs/temporal.html) | Synthetic multimodal association | 288 matched scenarios + 96 overlap stress scenarios | [Methods](https://github.com/scottjoyner/scottjoyner/blob/7a2597ae0ae29075251848a1c85b547076eae3f2/TEMPORAL_LAB.md) · [Tests](https://github.com/scottjoyner/scottjoyner/blob/7a2597ae0ae29075251848a1c85b547076eae3f2/tests/temporal.test.cjs) |
| 007 — [Receipt verification](docs/receipt.html) | Synthetic cryptographic and semantic fixture | Four committed arithmetic records, including a semantic failure | [Methods](https://github.com/scottjoyner/scottjoyner/blob/7a2597ae0ae29075251848a1c85b547076eae3f2/RECEIPT_LAB.md) · [Tests](https://github.com/scottjoyner/scottjoyner/blob/7a2597ae0ae29075251848a1c85b547076eae3f2/tests/receipt.test.cjs) |
| 008 — [Adaptive graph reasoning](docs/adaptive.html) | Synthetic graph traversal | 768 matched scenarios + 384 balanced indexed comparisons | [Methods](https://github.com/scottjoyner/scottjoyner/blob/7a2597ae0ae29075251848a1c85b547076eae3f2/ADAPTIVE_LAB.md) · [Tests](https://github.com/scottjoyner/scottjoyner/blob/7a2597ae0ae29075251848a1c85b547076eae3f2/tests/adaptive.test.cjs) |
| 009 — [Native target scoring](docs/native.html) | Standalone native numerical kernel | Independent Python reference across four distributions, six vocabulary sizes and five shard widths | [Methods](https://github.com/scottjoyner/scottjoyner/blob/7a2597ae0ae29075251848a1c85b547076eae3f2/NATIVE_LAB.md) · [Tests](https://github.com/scottjoyner/scottjoyner/blob/7a2597ae0ae29075251848a1c85b547076eae3f2/tests/check_native.py) |
| 010 — [Verified intelligence economics](docs/economics.html) | Integrated synthetic graph workload | 192 calibration graphs, 576 evaluation graphs, 288 matched batches/budgets, five policies | [Methods](https://github.com/scottjoyner/scottjoyner/blob/7a2597ae0ae29075251848a1c85b547076eae3f2/ECONOMICS_LAB.md) · [Tests](https://github.com/scottjoyner/scottjoyner/blob/7a2597ae0ae29075251848a1c85b547076eae3f2/tests/economics.test.cjs) |

## Evidence boundaries

- **001:** No production search or GPU performance claim.
- **002:** No new model inference or verified manuscript authorship.
- **003:** Conservative toy decision rules, not model reasoning accuracy.
- **004:** Static fictional tasks and nodes, not real scheduler throughput.
- **005:** Ideal label oracle and simple learner, no LLM training.
- **006:** Fictional events; no real media or production accuracy.
- **007:** Trusted root is assumed; not signature, authorization or production identity.
- **008:** Synthetic directed reachability, not LLM reasoning.
- **009:** Standalone C kernel, not native Magnitude runtime qualification or GPU speedup.
- **010:** Logical edge costs; no production inference, monetary or wall-clock claim.

The JSON registry retains 30 immutable artifact URLs and their Git blob identities, plus twelve branch-based project-source URLs retrieved on the review date. The latter are mutable and their observed blob identifiers document the inspection, not a perpetual guarantee. No new hardware or model benchmark was run during this indexing update. The older manuscript attribution inventory remains separate in [RESEARCH.md](RESEARCH.md).
