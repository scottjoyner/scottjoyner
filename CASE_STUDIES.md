# Selected engineering and research case studies

[Home](README.md) · [Architecture](ARCHITECTURE.md) · [Skills and evidence](SKILLS.md)

These studies describe the problem, documented approach, available evidence and remaining limitations. They are grounded in already-public source material reviewed on December 12, 2026. Recorded results are not new benchmark runs.

## 1. Resource-efficient vector retrieval

**Problem:** How can a vector retrieval system reduce query latency without sacrificing the highest-ranked results?

**Approach:** Compare full float32 search with int8 candidate selection followed by exact float32 reranking. Test clustered data, temporal data, held-out seeds, different storage strategies and concurrency.

**Recorded evidence:**

| Measure | Result |
| --- | --- |
| Dataset | 32,768 synthetic vectors, 768 dimensions |
| Median full float32 query | 14.06 ms |
| Median int8 + float32 rerank query | 4.89 ms |
| Observed top-five recall | 100% on five tested seeds |
| Approximate median latency ratio | 2.88× |

The initial frozen retrieval policy missed a 99% recall target on both held-out distributions (98.67% and 98.33%). A revised policy was tested on a separate holdout and recorded 99.83% and 99.92%. The negative result is important: a synthetic calibration success is not a universal guarantee.

**Trade-offs:** One-time quantization cost, page-cache effects, data locality and the retained full-precision representation matter. This is CPU-only synthetic evidence, not a real-media or production database benchmark.

[Raw timed trials](benchmarks/results/2026-10-29-rerank-direct-32768-x1-370.json) · [Initial held-out study](benchmarks/results/2026-10-29-holdout-frozen-policy.json) · [Second holdout](benchmarks/results/2026-10-29-policy-v2-second-holdout.json) · [Source and methods](benchmarks/README.md)

## 2. Compact language-model representation geometry

**Problem:** To what extent do small language models learn similar internal representations, and how does that relationship change with layer and task domain?

**Approach:** Compare five compact models across a 1,200-prompt corpus, using centered kernel alignment (CKA), representational similarity analysis (RSA), nearest-neighbor overlap, bootstrap estimates and permutation tests.

**Recorded evidence:** The public observations report 50 pairwise rows, 300 domain-conditional rows, 200 bootstrap rows and 50 permutation rows. For one Qwen model pair, CKA varied from 0.9947 at layer 0 to 0.0610 at layer 4. This is evidence of layer dependence within the reported experiment, not a claim that model weights or representations are interchangeable.

**Trade-offs:** Model selection, prompt distribution, layer matching and metric selection constrain the conclusion. Manuscript author identity and arXiv publication status remain unverified in the public inventory.

[Toolkit](https://github.com/scottjoyner/llm-geometry) · [Observations](https://github.com/scottjoyner/llm-geometry/blob/main/docs/OBSERVATIONS_1200.md) · [Manuscript PDF](https://github.com/scottjoyner/llm-geometry/blob/main/docs/PAPER_1200.pdf) · [Attribution inventory](RESEARCH.md)

## 3. Compact-model inference on heterogeneous hardware

**Problem:** Can a small model serve useful interactive requests using a consumer NPU rather than relying on a discrete GPU?

**Approach:** Document LFM3-1.7B Q4 execution with FastFlowLM on an AMD NPU and compare a CPU ONNX execution path, including concurrent requests.

**Recorded evidence:** The public benchmark reports approximately 0.20 s time to first token and 26.6 tokens/s average decode speed on the NPU across five prompts. The CPU comparator averaged 10.7 s total response time but produced degraded, repetitive output. Both paths completed 16/16 requests in the recorded concurrency stress test; reported throughput was 0.4 versus 0.2 requests/s.

**Trade-offs:** Different execution paths and unequal output quality prevent interpreting these as a controlled hardware-only speedup. Prompt count is small; broader quality, energy and long-context evaluation remain necessary.

[Inference tooling](https://github.com/scottjoyner/lfm3-npu-tool) · [Benchmark report](https://github.com/scottjoyner/lfm3-npu-tool/blob/master/BENCHMARK_RESULTS.md)

## 4. Graph-backed orchestration for local AI agents

**Problem:** Distributed agents and inference runtimes can fail or become unavailable, making durable task ownership and recovery more important than simple dispatch.

**Approach:** Assign lifecycle authority to AssistX/Neo4j, use a separate inference gateway, and explicitly model execution ownership, evidence and operator approval. Keep application and evaluation responsibilities separate.

**Available evidence:** Public high-level design, implementation repository and test tree. The documentation distinguishes repository behavior from live production qualification. No uptime, scale or production reliability metric is asserted here.

[AssistX design](https://github.com/scottjoyner/auto-assist/blob/main/docs/HIGH_LEVEL_DESIGN.md) · [Implementation and tests](https://github.com/scottjoyner/auto-assist) · [Gateway](https://github.com/scottjoyner/auto-router) · [Architecture map](ARCHITECTURE.md)

## 5. Learning from agent work with controlled evaluation

**Problem:** Training on agent traces risks learning incorrect actions, duplicating examples, leaking private data or mistaking harness behavior for model skill.

**Approach:** Extract authorized sessions, clean and format training examples, train candidate adapters, and compare outcomes on frozen repository tasks. Separate current evidence schemas from legacy artifacts and retain attribution and revision information.

**Available evidence:** The public training pipeline describes extraction, cleaning, QLoRA and held-out evaluation. The real-task harness documents single-agent versus role-separated experiments and an offline fixture validation entry point. Its provenance registry specifically warns against attributing hardcoded fallback outputs to a model.

**Trade-offs:** An experiment completing does not establish generalization or release readiness. Model comparisons require matched task fixtures, budgets, source revisions and failure accounting. No unverified accuracy improvement is claimed.

[Training pipeline](https://github.com/scottjoyner/auto-finetune) · [Real-task harness](https://github.com/scottjoyner/agent-harness/blob/master/docs/REAL-TASK-BENCHMARK.md) · [Evidence provenance](https://github.com/scottjoyner/agent-harness/blob/master/EVIDENCE-PROVENANCE.md)

## 6. Location-aware multimodal knowledge graphs

**Problem:** Text-only search does not capture relationships among video scenes, speech, time and location.

**Approach:** Use frame descriptions, embeddings, graph relationships and timestamp-based association to support multimodal retrieval. Keep ingestion integrity and semantic relevance distinct.

**Available evidence:** Public ingestion code, visual retrieval pipeline and research inventory. The benchmark repository additionally contains a synthetic nearest-timestamp lookup experiment.

**Trade-offs:** Synthetic timestamp lookup does not establish GPS accuracy, correct clip-to-trip reconstruction or real visual search quality. Evaluation of private media requires a separately authorized and de-identified reference dataset.

[Ingestion implementation](https://github.com/scottjoyner/auto-ingest) · [Location-event ingestion](https://github.com/scottjoyner/phonelog) · [Research links](RESEARCH.md) · [Benchmark methods](benchmarks/README.md)

---

For all case studies, reported measurements remain scoped to their original conditions. [Future validation questions](ROADMAP.md).
