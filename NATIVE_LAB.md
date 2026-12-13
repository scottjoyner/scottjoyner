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
