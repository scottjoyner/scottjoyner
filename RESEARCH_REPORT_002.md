# Research report 002 — Stable target scoring with shared normalization

Technical report draft v0.1 · 2026-12-12 · not peer reviewed

[Research report 001](RESEARCH_REPORT_001.md) · [Native lab](NATIVE_LAB.md) · [Machine-readable measurement receipt](docs/native-baseline-results.json)

## Abstract

A previous native C experiment demonstrated that one vocabulary normalization can be reused across multiple targets, eliminating redundant normalization. That experiment deliberately repeated normalization in the comparator. We now compare the sharded implementation against a stronger scalar baseline that also computes one normalization for all targets. Both match an independent Python reference, and latency results are mixed. The principal contribution is mergeable normalization, not a demonstrated universal CPU acceleration.

## Methods

Given finite logits, each shard stores a maximum and sum of exponentials after subtracting that maximum. Combining two shards rescales their sums to the larger maximum. A target score subtracts the resulting log normalizer from the target logit. The global baseline uses a single maximum and a single exponential sum, without shard merging. Both perform two scans of N logits and K output computations, excluding shard merge overhead. In exact arithmetic the normalizers agree; floating-point summation order can change rounding.

Both kernels were compiled together using GCC 14.2.0, C11, -O3, and no fast-math. Qualification used four vocabulary sizes, four distributions (ordinary, extreme, large common shift, equal), four shard widths and four target positions, including the minimum-logit target. Both implementations were compared against Python math.fsum, with absolute tolerance 1e-9.

The benchmark used identical preallocated input/output buffers, two vocabulary sizes, two target counts and three shard widths. Each of 21 alternating-order samples averaged five calls. The medians were measured in one isolated x86-64 Linux container, not a fleet machine. Affinity and CPU frequency were not controlled; raw individual samples were not retained. The earlier hosted-runner results must not be combined with these timings as if from the same environment.

## Results

512 reference comparisons and 14 invalid-input cases passed. Both kernels' maximum absolute reference discrepancy was 1.6342482922482304e-13.

| Vocabulary | Targets | Shard width | Sharded median ms | Global median ms | Global / sharded |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 32768 | 1 | 256 | 0.225 | 0.191 | 0.846 |
| 32768 | 1 | 4096 | 0.164 | 0.161 | 0.984 |
| 32768 | 1 | 32768 | 0.140 | 0.162 | 1.158 |
| 32768 | 32 | 256 | 0.376 | 0.365 | 0.971 |
| 32768 | 32 | 4096 | 0.280 | 0.188 | 0.673 |
| 32768 | 32 | 32768 | 0.173 | 0.159 | 0.916 |
| 262144 | 1 | 256 | 1.946 | 1.884 | 0.968 |
| 262144 | 1 | 4096 | 1.708 | 1.966 | 1.151 |
| 262144 | 1 | 262144 | 1.969 | 1.805 | 0.917 |
| 262144 | 32 | 256 | 1.802 | 1.729 | 0.960 |
| 262144 | 32 | 4096 | 1.679 | 1.840 | 1.096 |
| 262144 | 32 | 262144 | 1.681 | 1.792 | 1.066 |

The sharded kernel had lower observed median latency in 4/12 configurations. The global kernel had lower observed median latency in 8/12. Neither is consistently faster. These are descriptive timings rather than statistically established speed differences. The global baseline is stronger than repeated normalization, but is not an optimized vectorized library implementation.

## Interpretation and next work

The earlier approximately 32x ratio for 32 targets reflects avoiding deliberate repeated work; it is not a speedup over an implementation that already shares normalization. Sharding is potentially useful when logits are produced or stored in separate partitions. This serial experiment does not measure parallel shard execution, communication, memory bandwidth, SIMD, GPU kernels or full model inference.

Next experiments should retain individual timings, control CPU placement, compare a vectorized baseline, and test parallel normalization under matched thread counts. No production Magnitude or Strata qualification is implied.

## Reproduce

```sh
python3 tests/check_native_baseline.py --benchmark
```

The receipt records the exact Git blob IDs of all three executed source files. This report is an AI-assisted repository-hosted draft; formal attribution and publication require review.

## Parallel extension

[Matched OpenMP teams](NATIVE_PARALLEL.md) extends the scalar comparison with parallel global and sharded reductions, raw timing samples and negative scaling evidence.

## Precision extension

[Precision budgets](NATIVE_PRECISION.md) separates FP32 representation loss from exponential and accumulation error across four numerical modes.
