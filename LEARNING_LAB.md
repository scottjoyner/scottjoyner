# Research Lab 005 — Verified learning from failures

[Portfolio](README.md) · [Browser lab](docs/learning.html) · [Receipts](docs/learning-results.json)

## Experiment

A fictional agent selects one of four actions from three integer features. The correct action is determined by the signs of the first two features; the third feature is irrelevant. The initial behavior policy is biased toward action zero (65% forced choice; otherwise uniform). A candidate correction is correct with probability 0.7 and otherwise intentionally wrong. An exact task-specific oracle verifies labels, representing an idealized independent check.

The three training policies use (a) every attempted action as a label, even failures; (b) only successful actions; (c) successful actions plus oracle-verified correction proposals for failed attempts. Each fits the same four-class perceptron for 12 epochs. Training-example counts vary by policy; this is a comparison of data admission rules, not a matched-example-count ablation.

## Split and reproducibility

64 seeds, each with 24 training episodes, 64 standard held-out episodes and 64 shifted held-out episodes. The splits use separate pseudorandom streams and disjoint episode IDs; feature patterns can repeat. The shifted split forces the first sign positive and makes the second positive with probability 0.8. The same held-out examples are used for all three policies per seed. Training uses no evaluation episodes. The task rule is shared across splits; this is not evidence of transfer to new tasks.

## Executed results

| Policy | Accepted training examples | Standard correct / total | Shifted correct / total |
| --- | ---: | ---: | ---: |
| Unfiltered attempts | 1536 | 1030/4096 (25.15%) | 471/4096 (11.50%) |
| Successful attempts only | 389 | 2042/4096 (49.85%) | 1609/4096 (39.28%) |
| Verified corrective examples | 1196 | 3553/4096 (86.74%) | 3581/4096 (87.43%) |

The sweep executed 320 assertions for count integrity, correction accounting and deterministic replay; a separate edge fixture rejected an incorrect candidate. Every accepted label for the verified and success-only policies is checked against the known rule. No LLM was trained; this is an educational synthetic experiment with an ideal verifier and a simple model. Results cannot establish real agent-learning gains, safety or production effectiveness.

Reproduce with `node tests/learning.test.cjs`. For browser preview, run `python3 -m http.server 8000 --directory docs` and open learning.html.

Related public source: [Auto-Finetune](https://github.com/scottjoyner/auto-finetune), [Agent Harness](https://github.com/scottjoyner/agent-harness).

## Matched-example-count control

For each seed, eight deterministic subsets of verified examples are sampled without replacement, each matching the success-only example count. Original training order is restored after sampling. The same perceptron and evaluation episodes are used. This controls training-example count, while the correction pool still depends on the idealized oracle. Repeated held-out episodes across subsets are not independent observations.

| Policy | Standard accuracy | Shifted accuracy |
| --- | ---: | ---: |
| Success only | 49.85% | 39.28% |
| Verified, matched count | 62.47% | 57.64% |

512 matched subset runs and 1536 subset checks. The complete per-seed control receipts are in the same JSON artifact.
