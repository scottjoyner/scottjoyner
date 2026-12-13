# Persistent graph snapshots and reusable indexes — v0.2.0

[Engine](ENGINE.md) · [Portfolio](README.md)

Use `require("./engine/store.cjs").openStore(directory)` from the checkout or the package's engine subpath. Store a topology (ordered nodes and edges) using `store.put(graph)`; the returned SHA-256 digest identifies the exact normalized topology, independent of query endpoints. The store publishes a fully written and fsynced file using a no-overwrite hard link, then fsyncs the directory. This is intended for local POSIX filesystems supporting these operations, with a trusted writable directory. It is not a multi-host transactional database or a power-loss certification.

Stored requests have the same schema, policy, budget and task IDs/priorities as inline requests, but replace each task's graph with `snapshot`, `source` and `target`. Every referenced snapshot is read and digest-checked once per request, including on verification. The stored result is identical to the equivalent inline result, including request and graph digests. Snapshot files are immutable by convention; corrupt or missing snapshots fail closed. Writing modified topology yields a new snapshot without overwriting the original. No deletion, garbage collection or incremental edge mutation is implemented.

```sh
node engine/cli.cjs snapshot ./graph-store graph.json
node engine/cli.cjs run-stored ./graph-store stored-request.json > receipt.json
node engine/cli.cjs verify-stored ./graph-store stored-request.json receipt.json
```

The first command prints the digest to use as each relevant task's snapshot. Example topology and request construction in JavaScript:

```js
const {openStore}=require("./engine/store.cjs");
const store=openStore("./graph-store");
const snapshot=store.put({nodes:["A","B","C"],edges:[
  {id:"e1",from:"A",to:"B"},{id:"e2",from:"B",to:"C"}]});
const request={schema:1,policy:"uniform-bidirectional",budget:8,
  tasks:[{id:"q1",priority:1,snapshot,source:"A",target:"C"}]};
const receipt=store.run(request);
console.log(store.verify(request,receipt),store.stats());
```

The process-local LRU index cache defaults to 16 topologies, configurable from 1 to 64. Forward and reverse adjacency are prepared together once per cached topology; query endpoints are not part of the cache key. Restarts reload topology from disk and reconstruct the index on first use. The index is not persisted, and snapshot parsing/hash validation, query normalization and replay remain costs outside the logical edge-read budget. Counters measure index builds, hits and evictions, not elapsed speedup. Receipts are deterministic across cache hits and misses within the same engine version. Version 0.1 receipts require the earlier pinned implementation.

The test compares prepared and uncached traversal over 480 cases, checks storage and restart behavior, CLI parity, modified snapshot isolation, eviction and corruption rejection. No real fleet or model workload is measured.
