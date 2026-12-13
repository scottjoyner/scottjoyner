# Research Lab 006 — Multimodal temporal association

[Portfolio](README.md) · [Browser lab](docs/temporal.html) · [Receipts](docs/temporal-results.json)

## Setup

Fictional events have timestamp, two-dimensional position and a categorical marker. Synthetic observations introduce clock offset, linear drift, timestamp and position noise, category corruption, missing observations and unmatched distractors. Six early paired calibration anchors are separate from the later association candidates. All methods receive the same scenario.

The raw baseline chooses the nearest event in uncorrected time. The clock baseline fits a linear least-squares map from local to reference time using the anchors, then chooses nearest time. The fusion policy uses the calibrated timestamp, a time gate of 7, a Euclidean position gate of 7, score = time difference / 3 + distance / 3 + 0.65 × categorical mismatch. It abstains if no candidate passes the gates, best score exceeds 3.2 or best and second-best scores differ by less than 0.35. Units are arbitrary. Thresholds are illustrative, not learned from real data.

## Executed qualification

96 seeds × 3 distortion levels = 288 matched scenarios. The sweep executes 3744 checks of outcome accounting and fusion label independence. Ground-truth IDs are used only in evaluation. There is no enforced one-to-one assignment; repeated observations may associate with the same event.

| Policy | Correct | Wrong | Abstained | Link precision | Positive recall |
| --- | ---: | ---: | ---: | ---: | ---: |
| Raw nearest time | 722 | 7563 | 0 | 8.71% | 10.22% |
| Calibrated nearest time | 6974 | 1311 | 0 | 84.18% | 98.75% |
| Calibrated multimodal + abstention | 7053 | 0 | 1232 | 100.00% | 99.87% |

Precision is correct emitted links divided by all emitted links; positive recall is correct emitted links divided by observations with a true event. Rejecting unmatched distractors is not counted as a correct link. Abstention can reduce false associations but can also miss true events. The archived JSON includes every seed and distortion level, so results can be stratified. This is an educational synthetic experiment, not a claim of actual GPS, video, speech, identity or production sensor association accuracy.

Reproduce with `node tests/temporal.test.cjs`; browser preview via `python3 -m http.server 8000 --directory docs`, then open temporal.html.

Related public repositories: [Auto-Ingest](https://github.com/scottjoyner/auto-ingest), [PhoneLog](https://github.com/scottjoyner/phonelog).

## Frozen-policy overlap stress test

96 new seeds (1001–1096), closer event times (1–5 units) and positions (0–9 per axis), larger noise and 25% near-event unmatched distractors. These unmatched observations can be indistinguishable from genuine observations, so perfect classification is not expected. Original fusion policy is unchanged. The added time-only abstention comparator rejects candidates outside a 7-unit time gate and nearest-time gaps below 1.05 units. This helps separate the effects of abstention and multimodal evidence, but its thresholds are not optimized for equal coverage.

| Policy | Correct | Wrong | Abstained | Precision | Positive recall |
| --- | ---: | ---: | ---: | ---: | ---: |
| Raw nearest | 81 | 2989 | 0 | 2.64% | 3.27% |
| Calibrated nearest | 1547 | 1523 | 0 | 50.39% | 62.51% |
| Calibrated time + abstention | 1034 | 786 | 1250 | 56.81% | 41.78% |
| Multimodal + abstention | 2070 | 587 | 413 | 77.91% | 83.64% |

1344 checks passed. The stress fixture exposes failure modes hidden by the first fixture's distant negatives; no production accuracy claim follows.
