# Scott Joyner

**Data scientist and AI systems engineer | Resource-efficient local intelligence, graph retrieval and agent learning**

I build systems that coordinate local AI agents, retrieve evidence from multimodal knowledge graphs, and evaluate whether learning from agent work actually improves task completion. My research connects resource-efficient inference, retrieval and model evaluation. The common question is how to make useful intelligence more reliable and efficient under real compute constraints.

This is the public starting point for my work — a curated portfolio of code, technical research, experiments and reproducible benchmarks.

[Selected projects](#selected-public-projects) · [Research](#research-and-technical-writing) · [Benchmark evidence](#selected-benchmark-results) · [Collaboration](#collaboration)

## Start here

**[Verified Graph Research Engine 0.2.0](ENGINE.md)** — a local, dependency-free package with calibrated batch planning, bounded graph retrieval and replay-verified receipts. [Example request](examples/engine-request.json) · [Implementation](engine/index.cjs) · [Persistent graph snapshots](STORE.md).

**[Reproduce the portfolio](REPRODUCE.md)** — one command executes 17 qualification suites and produces a structured report with source revision, outcome and output digests. [Runner](research/qualify.py) · [Manifest](research/qualification.json).

**[Native precision-budget study](NATIVE_PRECISION.md)** — 80 synthetic fixtures distinguish input rounding from accumulation error; compensated FP32 met the 1e-7 budget in all observed fixtures.

**[Parallel native scoring extension](NATIVE_PARALLEL.md)** — matched OpenMP teams, 480 numerical comparisons and 270 raw timing samples, including negative scaling results.

**[Research report 002 — shared native normalization](RESEARCH_REPORT_002.md)** — stronger scalar baseline, 512 reference comparisons and 12 measured configurations; sharding is not consistently faster.

**[Research report 001 — resource-bounded intelligence](RESEARCH_REPORT_001.md)** — exploratory paired-seed analysis of graph retrieval, verified learning and multimodal association, with numerical kernel evidence and explicit negative results. [Analysis receipt](docs/paired-analysis.json) · [Independent replay](tests/check_paired.py). Repository-hosted draft, not peer reviewed.

**[Research evidence registry](EVIDENCE_REGISTRY.md)** — ten laboratories with explicit evidence classes, 30 pinned method/data/test artifacts, twelve checked project sources and a verified CI snapshot. [Web index](docs/evidence.html) · [JSON registry](docs/evidence-registry.json).

**[Flagship engineering dossiers](FLAGSHIPS.md)** — inspect the concrete public source behind Magnitude receipt integration, Strata resource accounting, Agent Harness evaluation integrity and native-engine regression contracts. [Web edition](docs/flagships.html) · [Machine-readable evidence](docs/flagships.json).

[**Selected public engineering contributions**](CONTRIBUTIONS.md) — revision-pinned examples of actual repository changes, including inference integration, resource accounting and evaluation reliability.

**Research Lab 010 — verified intelligence economics:** [web edition](docs/economics.html) · [integrated graph workload](research/economics.cjs) · [methods](ECONOMICS_LAB.md) · [executed receipts](docs/economics-results.json). Five policies share a budget, with calibration-separated planning and independently verified paths.

**Research Lab 009 — native inference scoring:** [web explanation](docs/native.html) · [native C kernel](native/scoring.c) · [independent Python qualification](tests/check_native.py) · [methods](NATIVE_LAB.md). Stable sharded full-vocabulary normalization shared across arbitrary target tokens.

**Research Lab 008 — adaptive graph reasoning:** [interactive experiment](docs/adaptive.html) · [methods](ADAPTIVE_LAB.md) · [receipts](docs/adaptive-results.json). Compare budgeted directed graph traversal with a fixed global scan and validate paths against acquired evidence.

**Research Lab 007 — reasoning receipt verification:** [interactive demonstration](docs/receipt.html) · [methods](RECEIPT_LAB.md) · [pinned fixture](docs/receipt-fixture.json). Distinguish SHA-256 Merkle inclusion from independent arithmetic correctness.

**Research Lab 006 — multimodal temporal association:** [interactive experiment](docs/temporal.html) · [methods](TEMPORAL_LAB.md) · [receipts](docs/temporal-results.json). Compare raw nearest time, calibrated nearest time and multimodal association with abstention over 288 fictional scenarios.

**Research Lab 005 — verified learning from failures:** [interactive experiment](docs/learning.html) · [methods](LEARNING_LAB.md) · [receipts](docs/learning-results.json). Compare raw, success-only and verified corrective training examples on matched synthetic held-out episodes.

**Research Lab 004 — resource-aware inference:** [interactive solver](docs/allocation.html) · [methodology](ALLOCATION_LAB.md) · [receipts](docs/allocation-results.json). Compare exact allocation and two baselines over 192 synthetic scenarios.

**Research Lab 003 — evidence decisions:** [browser lab source](docs/graph.html) · [decision contract and tests](GRAPH_LAB.md) · [synthetic receipts](docs/graph-results.json). Seven fictional scenarios demonstrate independent-source counting, conflict, stale data, budgeted acquisition and abstention.

**Research Lab 002 — representation geometry:** [interactive explorer source](docs/geometry.html) · [mathematical methods](GEOMETRY_LAB.md) · [regression tests](tests/geometry.test.cjs). Explore 625 reported records from the 1,200-prompt compact-model study, then test linear CKA invariance using a deterministic synthetic experiment.

**Research Lab 001 — vector retrieval:** [runnable browser lab source](docs/lab.html) · [methods and reproduction](LAB.md) · [deterministic algorithm tests](tests/lab.test.cjs). Explore 50 recorded retrieval trials and 72 concurrency groups or generate a new synthetic experiment with an adjustable shortlist. No private data or model endpoint required.

**Portfolio website source:** [browse the static site](docs/index.html) · [professional brief](docs/profile.html) · [project catalog (JSON)](docs/projects.json) · [preview and publishing instructions](docs/README.md). Website hosting status is separate from the published repository source.

| If you want to understand… | Read |
| --- | --- |
| What I have built and investigated | [Six engineering and research case studies](CASE_STUDIES.md) |
| How the systems relate | [Architecture and component boundaries](ARCHITECTURE.md) |
| My technical capabilities | [Skills backed by public artifacts](SKILLS.md) |
| Research results and reproducibility | [Research inventory](RESEARCH.md) · [Benchmark highlights](BENCHMARK_HIGHLIGHTS.md) |
| What I intend to investigate next | [Public research agenda](ROADMAP.md) |

**Featured evidence:** [2.88× median latency ratio in a synthetic vector retrieval study](CASE_STUDIES.md#1-resource-efficient-vector-retrieval) · [1,200-prompt compact-model geometry experiment](CASE_STUDIES.md#2-compact-language-model-representation-geometry) · [26.6 tokens/s reported compact-model NPU decode speed](CASE_STUDIES.md#3-compact-model-inference-on-heterogeneous-hardware). See each case study for workload and limitations.

## What I work on

- **AI infrastructure and local inference:** resource-aware model serving, heterogeneous compute, offline orchestration and agent execution.
- **Knowledge and retrieval systems:** graph-backed memory, vector search, quantization, temporal/geospatial linkage and multimodal RAG.
- **Agent learning and evaluation:** turning authorized coding-session traces into training data, measuring real task completion, and separating candidate improvements from deployment approval.
- **Applied software and data engineering:** ingestion pipelines, service APIs, automation, operational reliability and reproducible analytics.

## Selected public projects

### AI systems, agents and model engineering

| Project | What it does |
| --- | --- |
| [AssistX / auto-assist](https://github.com/scottjoyner/auto-assist) | Graph-backed control plane for offline AI agents: task allocation, execution fencing, recovery and operator-reviewed improvement candidates. |
| [auto-router](https://github.com/scottjoyner/auto-router) | OpenAI-compatible offline inference gateway with route provenance, runtime validation, admission control and backpressure. |
| [auto-finetune](https://github.com/scottjoyner/auto-finetune) | Coding-agent trace extraction, dataset cleaning, QLoRA training, held-out evaluation and agentic task benchmarks. |
| [agent-harness](https://github.com/scottjoyner/agent-harness) | Real repository-task benchmark harness for comparing single-agent and bounded multi-agent execution, with evidence provenance. |
| [lfm3-npu-tool](https://github.com/scottjoyner/lfm3-npu-tool) | CPU and NPU inference tooling for compact LiquidAI ONNX models. |
| [clustered-compute](https://github.com/scottjoyner/clustered-compute) | Templates and automation for heterogeneous distributed compute using K3s, Ray, Ansible and shared storage. |

### Knowledge graphs, research and applications

| Project | What it does |
| --- | --- |
| [auto-ingest](https://github.com/scottjoyner/auto-ingest) | Distributed multimodal ingestion for video, audio and transcripts, linked to a Neo4j knowledge graph; includes visual retrieval and temporal/geospatial research. |
| [llm-geometry](https://github.com/scottjoyner/llm-geometry) | Representation-geometry research toolkit for compact language models, including a 1,200-prompt benchmark and follow-up drift experiments. |
| [PhoneLog](https://github.com/scottjoyner/phonelog) | Location-event ingestion with FastAPI, Neo4j, idempotent upserts and write-ahead-log replay. |
| [Kipnerter](https://github.com/scottjoyner/kipnerter) | Web/API control-plane development for AI-enabled applications, with controlled adapters to underlying services. |
| [Sophia](https://github.com/scottjoyner/Sophia) | Voice-agent development spanning speech recognition, synthesis, intent routing and graph integration. |
| [Vitrial API](https://github.com/scottjoyner/vitrial-api) | Connected operations backend with FastAPI, PostgreSQL, versioned sync contracts and evidence storage. |

These are public source repositories, not a claim that every component is deployed or production-ready. See each project's README, tests and release history for its current scope.

### Upstream exploration

I also explore inference-engine and AI tooling through public forks, including [Strata](https://github.com/scottjoyner/strata) and [Neutronstar](https://github.com/scottjoyner/neutronstar). These are upstream-derived repositories, not claims of original authorship of the upstream engines; their histories identify the respective contributions.

## Research and technical writing

My public research interests include compact language-model representation geometry, efficient vector retrieval, and location-aware multimodal knowledge graphs.

| Research area | Start here |
| --- | --- |
| Compact LLM geometry | [1,200-prompt manuscript (PDF)](https://github.com/scottjoyner/llm-geometry/blob/main/docs/PAPER_1200.pdf) · [Source and experiments](https://github.com/scottjoyner/llm-geometry) |
| Vector embeddings, compression and RAG | [LaTeX manuscript](https://github.com/scottjoyner/generated_text/blob/main/latex/embeddings.tex) |
| Visual RAG and dashcam embeddings | [Pipeline design](https://github.com/scottjoyner/auto-ingest/blob/main/DASHCAM_VISION_PIPELINE.md) · [YOLO embedding code](https://github.com/scottjoyner/auto-ingest/blob/main/auto_ingest/dashcam/yolo_embeddings.py) |
| Geospatial and temporal graph linkage | [Location association](https://github.com/scottjoyner/auto-ingest/blob/main/patch_missing_locationsv2.py) · [Trip reconstruction](https://github.com/scottjoyner/auto-ingest/blob/main/scripts/link_clips_to_trips.py) |

[**Complete research and manuscript inventory**](RESEARCH.md) · [Machine-readable source and attribution inventory](RESEARCH_INVENTORY.json)

The linked materials include public drafts, proposals, implementation artifacts and experiments. The research inventory records attribution limitations; no independently verified arXiv publication or peer-reviewed status is claimed here.

## Selected benchmark results

Recorded October 29, 2026. The following are **synthetic CPU experiments** with source, raw measurements and stated limitations.

| Experiment | Recorded result | Evidence |
| --- | --- | --- |
| Vector reranking at 768 dimensions, 32,768 clustered vectors | Median 4.89 ms vs 14.06 ms for full float32 search; 100% observed top-5 recall across five tested seeds | [10 timed trials](benchmarks/results/2026-10-29-rerank-direct-32768-x1-370.json) |
| Frozen-policy held-out retrieval | Initial 99% recall target missed; revised policy reached 99.83% / 99.92% on a separate holdout | [Initial study](benchmarks/results/2026-10-29-holdout-frozen-policy.json) · [Second holdout](benchmarks/results/2026-10-29-policy-v2-second-holdout.json) |
| Shared-index concurrency | Approximately 656–666 QPS and 14.7–14.8 ms client p95 with four workers and eight clients | [72 synchronized groups](benchmarks/results/2026-10-29-shared-server-uds.json) · [Overload receipts](benchmarks/results/2026-10-29-shared-server-overload.json) |

These results do not establish real-world embedding quality, production database performance or GPU throughput. Quantization setup and cache effects are documented separately. I retain negative results as well as improvements.

[**Reproduction instructions, source and raw results**](benchmarks/README.md) · [Full benchmark highlights](BENCHMARK_HIGHLIGHTS.md)

## Technical focus

| Area | Technologies and methods |
| --- | --- |
| Data science and analytics | Python, SQL, SAS, statistical analysis, benchmarking and evaluation |
| AI and machine learning | LLM inference, RAG, embeddings, PyTorch ecosystem, QLoRA, ONNX, agent evaluation |
| Data and backend systems | Neo4j, Cypher, PostgreSQL, SQLite, FastAPI, REST APIs |
| Systems and infrastructure | Rust and C/C++ systems work, Linux, Docker, Kubernetes/K3s, Ray, Ansible, CPU/GPU/NPU compute |
| Engineering practices | Version control, reproducible experiments, provenance, regression testing, privacy-aware data handling and controlled releases |

## Collaboration

I'm interested in collaborating on efficient local AI, graph-native reasoning and retrieval, agent learning, model evaluation and practical data engineering.

For technical questions or contributions, open an issue or pull request in the relevant public repository. For a broader overview, start with this profile and the research inventory.

[GitHub profile](https://github.com/scottjoyner) · [All public repositories](https://github.com/scottjoyner?tab=repositories) · [Portfolio changelog](CHANGELOG.md)

---

**Evidence policy:** This portfolio links to public source and documented research. Private datasets, credentials, personal records and internal deployment details are not part of this public reference. A benchmark result, prototype or successful test should not be confused with production qualification.
