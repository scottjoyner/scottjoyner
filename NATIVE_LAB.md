# Research Lab 009 — Native full-vocabulary target scoring

[Portfolio](README.md) · [Web explanation](docs/native.html) · [C implementation](native/scoring.c) · [Python qualification](tests/check_native.py)

For logits z and target index t, log P(t) = (z[t] - m) - log(sum(exp(z[i]-m))), with m = max(z). A shard stores a local maximum and exponential sum; merging two shards rescales both sums to their shared maximum before adding. The final result scores any requested target without materializing a probability vector.

This C kernel has no heap allocation or global state, consumes caller-provided double-precision logits, and rejects nonfinite inputs and out-of-range targets. Callers must provide valid nonoverlapping buffers of the declared lengths. It is an educational reference, not a production ABI, GPU kernel, model forward pass or claim about the native Magnitude implementation.

The baseline deliberately repeats normalization for each target. Shared normalization has 2N logit visits versus 2NK for K targets, excluding merge and output work. This analytic count is not a latency ratio and does not imply superiority over an already optimized log-softmax implementation.

## Reproduce

On Linux with GCC and Python 3:

```sh
python3 tests/check_native.py
python3 tests/check_native.py --benchmark
```

The independent Python reference uses math.fsum and tests four numerical distributions (ordinary, extreme, large common shift, equal logits), six vocabulary sizes, five shard widths, four target positions, and parity with repeated normalization. The optional benchmark alternates execution order over nine repetitions, using preallocated buffers and reporting median wall time. It is a CPU microbenchmark of this kernel and deliberately repeated baseline, not full model throughput or a representative inference serving workload. Timing depends on the runner.

Related public engineering: [flagship dossiers](FLAGSHIPS.md).

## Recorded native CPU run

[Successful CI run](https://github.com/scottjoyner/scottjoyner/actions/runs/49046756309) at source commit `d1f6554da65faae8819fba1d542ac2a3b54bf7d5`. 480 numerical comparisons and 7 invalid-input cases passed; maximum absolute difference 1.6342482922482304e-13 log-probability units.

| Vocabulary | Targets | Shared median ms | Repeated median ms | Observed ratio |
| ---: | ---: | ---: | ---: | ---: |
| 32,768 | 1 | 0.126 | 0.126 | 1.00× |
| 32,768 | 4 | 0.126 | 0.506 | 4.02× |
| 32,768 | 16 | 0.126 | 2.018 | 15.99× |
| 32,768 | 32 | 0.127 | 4.026 | 31.71× |
| 262,144 | 1 | 1.009 | 1.010 | 1.00× |
| 262,144 | 4 | 1.009 | 4.030 | 4.00× |
| 262,144 | 16 | 1.012 | 16.143 | 15.95× |
| 262,144 | 32 | 1.012 | 32.268 | 31.89× |

[Machine-readable runner receipt](docs/native-results.json). Single hosted CPU runner; median of nine repetitions; shared normalization vs deliberately repeated normalization on identical caller-provided logits; not full model inference or comparison with optimized log-softmax.

## Stronger baseline comparison

[Research report 002](RESEARCH_REPORT_002.md) compares the sharded kernel with global shared normalization. Both implementations pass numerical checks; latency is mixed. [Measurement receipt](docs/native-baseline-results.json).
