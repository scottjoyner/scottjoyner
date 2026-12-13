# Parallel native scoring — matched OpenMP teams

Research report 002, experiment extension · 2026-12-12 · not peer reviewed

[Main report](RESEARCH_REPORT_002.md) · [Raw timing receipt](docs/native-parallel-results.json) · [Kernel](native/scoring_parallel.c) · [Reproduction](tests/check_parallel_scoring.py)

## Comparison

Both implementations share normalization for all target tokens, use scalar double-precision exponentials, and run in a single OpenMP region per call. The global comparator reduces the maximum before reducing the exponential sum. The sharded implementation calculates local summaries and combines them after the parallel region. Each team partitions the same logits; output scoring is serial. Neither comparator uses a vectorized exp library.

Five vocabulary sizes (maximum 262,144), four distributions, three team sizes and four target positions gave 480 comparisons against an independent Python fsum reference, all within 1e-9. Maximum error 1.7053e-13 for both. Sixteen invalid-input cases returned failure without altering the sentinel output.

## Measured results

32 target tokens, 15 alternating-order samples of three calls each, identical preallocated buffers. Team size verified by a separate OpenMP probe. GCC 14.2.0, -O3 -fopenmp, x86-64 container; process affinity allows five logical CPUs and cgroup quota is four CPU equivalents. No pinning of individual threads or frequency control.

| Vocabulary | Threads | Global median ms | Sharded median ms | Global / sharded |
| ---: | ---: | ---: | ---: | ---: |
| 32768 | 1 | 0.1406 | 0.1401 | 1.004 |
| 32768 | 2 | 0.1343 | 0.1379 | 0.974 |
| 32768 | 4 | 0.8594 | 1.0316 | 0.833 |
| 262144 | 1 | 1.3148 | 1.2519 | 1.050 |
| 262144 | 2 | 1.1616 | 1.2724 | 0.913 |
| 262144 | 4 | 2.9787 | 3.0703 | 0.970 |
| 1048576 | 1 | 8.3303 | 8.2181 | 1.014 |
| 1048576 | 2 | 5.8834 | 6.9290 | 0.849 |
| 1048576 | 4 | 19.3049 | 22.7785 | 0.848 |

All 270 timing samples (810 timed calls) are retained as integer elapsed nanoseconds across three calls. No outliers removed. Two threads improve the largest case over one thread in both implementations, but four threads are slower for every vocabulary size. The global baseline has lower medians in every matched two- and four-thread configuration. Causes of poor scaling were not isolated; host contention, scheduling and synchronization are plausible explanations, not established findings. Numerical reference qualification stops at 262,144 logits; 1,048,576 is timing-only.

## Reproduction

```sh
python3 tests/check_parallel_scoring.py
python3 tests/check_parallel_scoring.py --benchmark
```

The result is a negative scaling finding in this environment, not a production or hardware-general speed claim. Next steps: fixed thread placement, controlled CPU quotas, larger repeated runs, vectorized baseline, and independent qualification at the largest vocabulary. No private engine code or fleet measurements are included.
