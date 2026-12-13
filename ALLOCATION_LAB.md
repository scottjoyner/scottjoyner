# Research Lab 004 — Resource-aware inference assignment

[Portfolio](README.md) · [Browser lab](docs/allocation.html) · [Receipts](docs/allocation-results.json) · [Flagship engineering](FLAGSHIPS.md)

This standalone synthetic experiment isolates static admission and placement: six simultaneous tasks, three fictional node classes, memory and slot capacities, capability matching, positive priorities and assumed decode rates. It is not a live inference benchmark or a private scheduler implementation.

Fastest-first uses input order and picks the fastest feasible node. Priority-first sorts by priority then memory demand. The exact reference enumerates feasible assignments, maximizing admitted priority sum, then task count, then minimizing summed estimated durations. Unassigned tasks are deferred. There is no model of arrivals, shared throughput, loading, energy, fairness or wall-clock makespan. The solver is exponential and bounded to small instances.

## Executed qualification

64 seeds × 3 memory-pressure levels = 192 matched scenarios. 960 sweep assertions and four explicit edge assertions passed.

| Policy | Priority sum | Admitted tasks |
| --- | ---: | ---: |
| fastest | 2274 | 746 |
| priority | 2611 | 748 |
| exact | 2851 | 845 |

Exact assignment improved priority in 163 scenarios over fastest-first and 110 over priority-first. This is optimal only within the declared synthetic objective, not a claim about production performance.

Run `node tests/allocation.test.cjs` to reproduce receipts, or `python3 -m http.server 8000 --directory docs` and open allocation.html.

Related real engineering: [AssistX design](https://github.com/scottjoyner/auto-assist/blob/main/docs/HIGH_LEVEL_DESIGN.md), [Auto-Router](https://github.com/scottjoyner/auto-router). See [flagship dossiers](FLAGSHIPS.md) for revision-pinned contributions.
