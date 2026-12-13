# Flagship engineering dossiers

[Portfolio](README.md) · [Contribution index](CONTRIBUTIONS.md) · [Research labs](LAB.md) · [Machine-readable evidence](docs/flagships.json)

My engineering work centers on a single practical question: how can local intelligence systems produce useful outcomes while preserving resource accounting, evidence integrity and verifiable evaluation?

These dossiers connect that question to particular public source revisions. They describe observable engineering contributions, not unpublished internal milestones, independently verified production deployment, or sole authorship of upstream software.

## Durable inference evidence: Magnitude × AssistX

**Problem:** A completed inference request is not the same as an independently accepted engineering result. Historical execution observations need durable, unambiguous identity and replay behavior.

**Engineering approach:** The public integration documents a dedicated observation-ingestion boundary, unique receipt identity, immutable payload verification and acknowledgement after a durable commit. It explicitly separates historical observation from runtime admission and acceptance.

**Evidence:** A revision-pinned design document and committed integration, schema migration and tests. The documentation specifies replay and conflicting-payload behavior.

**Boundary:** No new integration test, live delivery, performance result or native Magnitude engine qualification is claimed here.

[Commit](https://github.com/scottjoyner/auto-assist/commit/098099412fd5ef1d21d83ef5f1385e12399d621e) · [Design and release boundary](https://github.com/scottjoyner/auto-assist/blob/098099412fd5ef1d21d83ef5f1385e12399d621e/docs/magnitude-publisher.md) · [Observation tests](https://github.com/scottjoyner/auto-assist/blob/098099412fd5ef1d21d83ef5f1385e12399d621e/tests/test_magnitude_execution_observations.py)

## Resource accounting: Strata × AssistX

**Problem:** A model being loaded, a request being in flight and a slot being occupied are distinct observations. Treating them as equivalent can produce inaccurate capacity estimates.

**Engineering approach:** The public change distinguishes in-flight requests from occupied execution slots. Regression fixtures exercise consistent and inconsistent runtime observations and keep configured capacity, observed capacity and admission separate.

**Evidence:** The commit message reports 84 focused regression tests passed; the pinned test source provides concrete examples of the decision contract.

**Boundary:** The 84-test result is commit-reported, not independently rerun here. No live availability or end-to-end performance claim.

[Commit](https://github.com/scottjoyner/auto-assist/commit/688d045f2281a0635130f50bea3d38ae7f05aa39) · [Regression fixtures](https://github.com/scottjoyner/auto-assist/blob/688d045f2281a0635130f50bea3d38ae7f05aa39/tests/test_native_runtime_slot_observation.py)

## Evaluation integrity: Agent Harness

**Problem:** Benchmark results lose meaning when the intended test inventory silently diverges from what the harness actually enumerates.

**Engineering approach:** The public change rejects duplicate fixture registry entries and adds regression coverage. It forms part of a broader effort to keep evaluation artifacts attributable to actual test definitions rather than informal labels.

**Evidence:** Pinned test source and a commit listing changes to the registry helper and its tests.

**Boundary:** Offline fixture/schema correctness does not establish model accuracy, live service behavior or performance.

[Commit](https://github.com/scottjoyner/agent-harness/commit/a98c03d2860b4ce0c838b8d2b2c29a07995a75a5) · [Offline regression suite](https://github.com/scottjoyner/agent-harness/blob/a98c03d2860b4ce0c838b8d2b2c29a07995a75a5/tests/test_mcp_smoke.py)

## Native-engine regression contracts: Neutronstar fork

**Problem:** A test that copies production decision logic can keep passing even after the real implementation changes.

**Engineering approach:** The committed standalone C regression harness couples mirrored predicate tests to source-contract checks that detect drift from the production text. This makes the limitations of isolated predicate testing explicit.

**Evidence:** Revision-pinned C harness covering context-accounting and stream-rendering decision predicates, with source-text guard.

**Boundary:** This is a contribution in an upstream fork, not authorship of the upstream engine. No GPU throughput, model quality or full engine execution was measured here.

[Commit](https://github.com/scottjoyner/neutronstar/commit/d55dff967c71c15ede181adef7ef9be34fd763a0) · [Source-guarded C harness](https://github.com/scottjoyner/neutronstar/blob/d55dff967c71c15ede181adef7ef9be34fd763a0/tests/r65_predicate_contract.c)

## What would advance these dossiers

- Publish controlled end-to-end inference and retrieval comparisons with matched model artifacts and budgets.
- Publish permission-reviewed evaluation datasets and independently reproducible failure analysis.
- Add public release artifacts for native engine and graph-native reasoning work only when ownership and disclosure are established.

The associated [research agenda](ROADMAP.md) distinguishes proposed work from completed evidence.