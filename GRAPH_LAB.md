# Research Lab 003 — provenance-aware evidence decisions

[Portfolio](README.md) · [Browser lab source](docs/graph.html) · [Retrieval lab](LAB.md) · [Geometry lab](GEOMETRY_LAB.md)

A standalone educational model of budgeted evidence acquisition. It is not an implementation or benchmark of a private graph engine, LLM or live control plane.

Seven fictional cases cover independent corroboration, duplicates, contradictions, stale observations, independent refutation, missing evidence and an internally inconsistent source. Each record has a source identity and acquisition cost. Copies share a source identity; source identity and cost are known in advance, while assertion and freshness are observed only on acquisition.

The resolver maintains independent supporting and opposing source sets. It reports conflict when current acquired assertions disagree, including disagreement within one source. Support or refutation requires two independent sources and no current opposition. Any unexamined record forces an unresolved final verdict, regardless of observed-only status. This is deliberately conservative, not a probabilistic trust score.

Two policies select affordable records: fixed order and a heuristic that prefers new sources, breaking ties by acquisition cost and record ID. Neither is claimed optimal.

## Verification

The sweep executed for this update covered 80 budget/policy/scenario combinations and passed **414 assertions** in the JavaScript evaluation environment. All seven expected full-budget outcomes were reproduced by both policies. A separate Node test includes two additional invalid-input assertions. The [synthetic receipts](docs/graph-results.json) record full and partial budget results. Browser rendering and CI execution remain separate.

```sh
node tests/graph.test.cjs
python3 -m http.server 8000 --directory docs
```

Open http://localhost:8000/graph.html. No external service or private data is needed.

## Related public work

[AssistX architecture](https://github.com/scottjoyner/auto-assist/blob/main/docs/HIGH_LEVEL_DESIGN.md) · [Agent Harness provenance](https://github.com/scottjoyner/agent-harness/blob/master/EVIDENCE-PROVENANCE.md) · [Research agenda](ROADMAP.md).
