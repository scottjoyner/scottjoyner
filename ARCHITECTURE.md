# Engineering portfolio | System architecture

[Home](README.md) · [Case studies](CASE_STUDIES.md) · [Skills and evidence](SKILLS.md) · [Research agenda](ROADMAP.md)

The central engineering question across these projects is how to make useful AI systems operate under real constraints: limited compute, unreliable workers, large datasets, uncertain model outputs and human approval requirements.

This is a conceptual map of the public project family, not a live network diagram or an assertion that every depicted integration is deployed.

## Local AI execution and evaluation

```mermaid
flowchart TD
    A[Applications and operators] --> B[AssistX: task and lifecycle authority]
    B <--> C[(Neo4j: durable task state)]
    B --> D[Agent execution]
    D --> E[auto-router: inference gateway]
    E --> F[Approved local model runtimes]
    D -. authorized traces .-> G[auto-finetune: dataset preparation and training]
    G --> H[Candidate model]
    H --> I[agent-harness: controlled evaluation]
    I --> J[Evidence and operator review]
    J -. approved changes only .-> B
```

| Component | Responsibility | Public design reference |
| --- | --- | --- |
| AssistX | Durable task identity, allocation, execution lifecycle and recovery | [High-level design](https://github.com/scottjoyner/auto-assist/blob/main/docs/HIGH_LEVEL_DESIGN.md) |
| auto-router | Offline model protocol normalization, admission and request forwarding | [Role and boundaries](https://github.com/scottjoyner/auto-router) |
| auto-finetune | Authorized trace extraction, dataset preparation, training and evaluation | [Pipeline overview](https://github.com/scottjoyner/auto-finetune) |
| agent-harness | Frozen task comparisons, evaluation artifacts and provenance | [Benchmark design](https://github.com/scottjoyner/agent-harness/blob/master/docs/REAL-TASK-BENCHMARK.md) |
| lfm3-npu-tool | Experiments with compact models on CPU/NPU execution paths | [Recorded benchmarks](https://github.com/scottjoyner/lfm3-npu-tool/blob/master/BENCHMARK_RESULTS.md) |
| clustered-compute | Heterogeneous compute provisioning templates | [Repository overview](https://github.com/scottjoyner/clustered-compute) |

The dashed connections describe a proposed or documented workflow boundary, not a verified automatic production feedback loop. Evaluation does not confer promotion authority.

## Multimodal knowledge and retrieval

```mermaid
flowchart LR
    A[Authorized media] --> B[Extraction and normalization]
    B --> C[Descriptions and embeddings]
    B --> D[Temporal and geographic association]
    C --> E[(Knowledge graph)]
    D --> E
    F[Authorized location events] --> D
    E --> G[Semantic and graph retrieval]
    G --> H[Evidence for applications]
```

The [auto-ingest](https://github.com/scottjoyner/auto-ingest) repository documents video and audio ingestion, while [PhoneLog](https://github.com/scottjoyner/phonelog) documents location-event ingestion. The [research inventory](RESEARCH.md) links to the associated embedding, visual retrieval and trip-association implementation. Original media, location history and personal records are not portfolio datasets.

## Application interfaces

[Kipnerter](https://github.com/scottjoyner/kipnerter) describes an application-facing web/API layer; [Sophia](https://github.com/scottjoyner/Sophia) explores voice interaction. [Vitrial API](https://github.com/scottjoyner/vitrial-api) is a separate connected-operations backend with versioned synchronization and evidence storage. The latter is not implied to depend on the AI execution architecture.

## Engineering principles

- Assign each durable decision to one authoritative component.
- Separate model output, independent evaluation and approval.
- Measure throughput together with quality, latency, resource costs and failure behavior.
- Prefer reproducible and privacy-reviewed evidence to broad performance claims.
- Keep public architectural explanations separate from private operational configuration.

[Explore the evidence behind these designs](CASE_STUDIES.md).
