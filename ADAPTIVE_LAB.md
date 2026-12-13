# Research Lab 008 — Budgeted graph-native reasoning

[Portfolio](README.md) · [Browser lab](docs/adaptive.html) · [Receipts](docs/adaptive-results.json)

## Experiment design

Synthetic directed graphs contain 40 named nodes, a query N0 → N1, planted paths of two to five edges for reachable seeds, and irrelevant or reachable distractors. Every fourth seed is constructed without an incoming edge to N1. A full-graph breadth-first search provides a reference label. Fixed retrieval scans shuffled edges in global order. Adaptive retrieval follows outgoing adjacency from reached nodes. Both stop on a verified path or exhaustion of the edge-read budget. Proof checking requires a contiguous directed path using only acquired edge IDs. No proof implies UNRESOLVED, not disproval.

The adaptive algorithm assumes a prebuilt adjacency index. The demonstration builds that index locally, but index construction and storage are excluded from logical retrieval cost; lookup count is tracked separately. The global scan comparator is a simple uninformed baseline, not optimized graph search. The synthetic fixture favors query-local access; the reachable-distractor variant increases search ambiguity. No latency, model quality or production graph-engine advantage is established.

## Executed experiment

96 seeds × 2 fixture families × 4 budgets = 768 matched scenarios. Each family has 72 reachable queries and 24 non-reachable queries per budget. The sweep checks budget adherence, acquired evidence identity and soundness of emitted paths. 7680 checks executed; all receipts are stored in the JSON. Five explicit proof edge checks also passed.

| Fixture | Budget | Fixed proved / reachable | Adaptive proved / reachable |
| --- | ---: | ---: | ---: |
| Mostly disconnected distractors | 4 | 0/72 | 0/72 |
| Mostly disconnected distractors | 8 | 0/72 | 1/72 |
| Mostly disconnected distractors | 16 | 0/72 | 22/72 |
| Mostly disconnected distractors | 32 | 1/72 | 44/72 |
| Reachable distractors | 4 | 0/72 | 0/72 |
| Reachable distractors | 8 | 0/72 | 0/72 |
| Reachable distractors | 16 | 0/72 | 0/72 |
| Reachable distractors | 32 | 3/72 | 15/72 |

Run `node tests/adaptive.test.cjs` to replay the sweep and proof checks, or `python3 -m http.server 8000 --directory docs` and open adaptive.html.

Related: [evidence decision lab](GRAPH_LAB.md), [receipt verification lab](RECEIPT_LAB.md), [revision-pinned engineering dossiers](FLAGSHIPS.md). This is a toy reachability solver, not Magnitude or Strata source and not LLM reasoning.

## Balanced indexed stress test

96 new seeds (1001–1096), 48 nodes, random directed edges plus explicit source outgoing and target incoming distractors. Non-reachable cases prevent edges crossing from the first half to the second half. Three policies share the same indexed access model: forward BFS, reverse BFS, and alternating expansion according to the smaller pending queue (ties forward). Each edge delivered by an adjacency lookup costs one read, including duplicates; acquired evidence is deduplicated for verification. Both indexes are built in the demonstration; index build/storage cost is excluded. This is a stronger comparison than the uninformed global scan, but not a competitive production graph benchmark.

| Edge budget | Forward proved / reachable | Reverse proved / reachable | Bidirectional proved / reachable |
| ---: | ---: | ---: | ---: |
| 8 | 3/72 | 3/72 | 7/72 |
| 16 | 21/72 | 24/72 | 45/72 |
| 32 | 52/72 | 50/72 | 72/72 |
| 64 | 72/72 | 72/72 | 72/72 |

384 matched scenarios and 5856 checks; receipts include lookup counts, repeated reads and unique evidence counts. No path is reported without verifying its directed chain against acquired evidence. The unresolved state remains distinct from non-reachability.
