# Verified Graph Research Engine 0.2.0

[Portfolio](README.md) · [Research methods](ECONOMICS_LAB.md) · [Reproduce](REPRODUCE.md)

A dependency-free, local Node.js research engine implementing bounded directed graph retrieval, priority-weighted batch allocation and independently checked path receipts. It reuses the existing Lab 008 and Lab 010 algorithms rather than duplicating them.

## Quick start

Requires Node.js 20 or newer.

```sh
node engine/cli.cjs run examples/engine-request.json > receipt.json
node engine/cli.cjs verify examples/engine-request.json receipt.json
```

Package locally with `npm pack` and install the resulting tarball using `npm install --offline --ignore-scripts --no-audit --no-fund ./scottjoyner-verified-graph-research-0.2.0.tgz`. The local binary is `node_modules/.bin/verified-graph`. This is a private-marked npm package for local testing, not a registry release or grant of reuse rights; no license is selected.

## Interface

The JSON request has schema 1, an allocation policy, a shared edge budget and a list of tasks. Each task has a unique ID, positive integer priority and a directed graph with node IDs, ordered edges (unique edge ID, from, to) and distinct source and target. Input order is preserved for deterministic retrieval. The five policies match the public economics experiment; their calibration is from synthetic graphs, not adapted to arbitrary user workloads. The package exports `run(request)`, `verify(request, receipt)`, version and limits.

The result contains a SHA-256 digest of the normalized request and calibration table, per-task graph digests, reserved budget, actual reads, lookups, path evidence and priority utility. It does not include full-graph reachability labels. PROVED denotes an independently checked directed path; UNRESOLVED means no proof was acquired within the policy; DEFERRED means no budget was assigned. Neither latter state proves non-reachability.

Verification requires the caller's original request, checks the path against acquired evidence, and replays the deterministic execution to compare the entire receipt. SHA-256 binds normalized content but does not authenticate an author or external event. Graphs are supplied locally by the caller; their truth is not established. This is an experimental engine, not an LLM, native inference runtime, signed attestation, or production scheduling service.

## Bounds

32 tasks, 512 nodes and 4,096 edges per task, shared budget at most 2,048, priority at most 1,000, CLI input files at most 8 MiB. Index construction, synthetic calibration and verification replay are outside the logical edge budget. Unused reservations are not recycled. No network access or runtime dependencies are required. Tests check malformed requests, modified receipts, budget invariants, all five policies and command-line execution. CI also tests packing and installing the archive into a fresh directory.

## Persistent topology and reusable indexes

See [storage and session API](STORE.md). Version 0.2.0 supports content-addressed snapshots and bounded in-process index reuse. Prior-version receipts are verified using the original version.
