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
