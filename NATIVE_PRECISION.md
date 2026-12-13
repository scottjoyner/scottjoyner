# Precision budgets for native target scoring

Research report 002, numerical precision extension · 2026-12-12 · not peer reviewed

[Main report](RESEARCH_REPORT_002.md) · [Summary receipt](docs/native-precision-summary.json) · [Native kernel](native/scoring_precision.c) · [Reproduction](tests/check_precision.py)

## Design

All four kernels consume exactly the same FP32 logits and emit FP64 log probabilities. The four modes use (1) FP32 exponentials and naive FP32 accumulation, (2) FP32 exponentials and compensated FP32 accumulation, (3) FP32 exponentials and FP64 accumulation, and (4) FP64 subtraction, exponentials and accumulation. The first three modes use FP32 subtraction before exponentiation; the output target subtraction and logarithm use FP64 in every mode. The independent reference uses Python math.fsum with double-precision exponentials over the rounded FP32 inputs. A separate reference on original FP64 inputs isolates input representation error.

Four deterministic seeds, four vocabulary sizes (257, 4096, 32768, 262144) and five distributions (ordinary, wide, equal, dominant-first, large common shift) give 80 fixtures. Four target positions per fixture include the minimum original logit. Duplicate positions are possible. Across four modes this gives 1,280 target comparisons. All outputs were finite and the FP64 exponent/sum mode met its asserted 1e-9 tolerance. The lower precision modes are measured against error budgets, not asserted to meet them. Twenty-six invalid-input checks passed with the sentinel output unchanged.

## Results

Error is absolute log-probability discrepancy; a fixture meets a budget only if all four target outputs meet it.

| Mode | Maximum error | <= 1e-7 | <= 1e-6 | <= 1e-5 | <= 1e-4 |
| --- | ---: | ---: | ---: | ---: | ---: |
| fp32_naive | 1.0794e-2 | 27/80 | 36/80 | 48/80 | 60/80 |
| fp32_compensated | 6.7365e-8 | 80/80 | 80/80 | 80/80 | 80/80 |
| fp64_sum_expf | 1.7324e-8 | 80/80 | 80/80 | 80/80 | 80/80 |
| fp64_sum_exp | 1.8623e-11 | 80/80 | 80/80 | 80/80 | 80/80 |

The dominant-first fixture contains one zero logit followed by logits of -17. Naive FP32 accumulation can lose many small positive exponential contributions after the dominant term. Compensated summation and double accumulation substantially reduce the observed error. Equal-logit inputs are benign for all four modes in the tested sizes.

## Representation versus computation

The largest discrepancy caused by rounding the original logits to FP32, before any kernel computation, was 4.089028267937679 log-probability units. The large-shift fixture deliberately adds variation around 1e8, where FP32 spacing is coarse. Stable normalization cannot recover information already lost in the input representation. This is a constructed stress case, not evidence that actual model logits exhibit such shifts.

## Interpretation

Compensated FP32 and FP64 accumulation with FP32 exponentials met the 1e-7 budget in this sweep. This is not a universal bound or an established performance benefit: no timings were collected, and finite-precision behavior depends on input ranges, summation order and implementation. An adaptive precision policy would need separately qualified decision criteria and disjoint fixtures; no such policy is claimed here.

## Reproduction

```sh
python3 tests/check_precision.py > precision-results.json
```

The script prints all fixture rows and summaries. The committed summary preserves the observed maxima and budget counts from one isolated Linux run with GCC 14.2.0 and -O3 (no fast-math). It is not a fleet or native production-engine benchmark.
