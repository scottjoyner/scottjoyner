# Research lab: vector retrieval

[Portfolio](README.md) · [Browser lab source](docs/lab.html) · [Case studies](CASE_STUDIES.md)

This is a runnable public demonstration of the portfolio's retrieval research, with two clearly distinct evidence families.

## Historical measurements

The lab includes a compact projection of 50 retrieval trial records and 72 concurrency groups from three original committed JSON artifacts. Each source is pinned to commit `43ab71a0df1ae01374f2cdfe334a8f2ed1a91622` and its Git blob ID is retained in [the derived data](docs/lab-data.js). No original source artifact is changed. No new historical hardware measurements are claimed.

The retrieval explorer uses median of trial-level p50 latencies and an unweighted mean of equal-size trial recall values. The worst-seed recall is shown separately. The concurrency explorer uses medians of group-level QPS, p95 and ready-state process RSS, not pooled query-level latency. For exact methods see [benchmark documentation](benchmarks/README.md).

## Browser experiment

The demonstration generates synthetic normalized vectors and 16 queries using a deterministic seeded pseudo-random generator. For each query it compares exact dot-product search, fixed-scale int8 search, and full-precision reranking of the selected shortlist. Ties use ascending vector ID. All computation is in the browser; the demo does not require a model endpoint, external service, or private dataset.

This pedagogical implementation is deliberately not optimized: it computes full exact scores as the reference and uses JavaScript arrays and full sorting. Its raw payload figures are theoretical packed storage, not measured browser memory. Keeping float32 plus int8 for reranking costs 125% of the float32-only raw vector payload.

## Run locally

```sh
python3 -m http.server 8000 --directory docs
```

Open `http://localhost:8000/lab.html`. For deterministic algorithm checks, using Node.js:

```sh
node tests/lab.test.cjs
```

The test covers exact full-shortlist parity, nested candidate recall, deterministic replay, packed payload accounting and invalid arguments. Browser rendering and deployment are separate checks.

## Evidence boundaries

The laboratory is a public technical demonstration, not a commercial service, a GPU benchmark, a real-media evaluation or proof of a production deployment. The source data comes from synthetic CPU experiments recorded October 29, 2026. New browser-generated outcomes must not be mixed with those historical measurements.
