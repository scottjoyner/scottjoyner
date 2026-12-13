# Reproduce the research portfolio

[Portfolio](README.md) · [Evidence registry](EVIDENCE_REGISTRY.md) · [Qualification manifest](research/qualification.json)

Run the public numerical and evidence checks from a fresh checkout on Linux with Python 3, Node.js, GCC and OpenMP support. No model endpoint, private data or runtime download is needed.

```sh
python3 research/qualify.py --list
python3 research/qualify.py --output qualification.json
```

The runner invokes 17 explicit repository-local suites, including eleven Node regression programs and six Python checks. Each process gets a bounded timeout (120 seconds by default). Failures and blocked processes produce a nonzero overall exit status; there is no silent skipping. A structured receipt records the revision, tracked-file cleanliness, manifest SHA-256, platform, individual command outcomes, elapsed time and output digests with bounded diagnostic tails. The report is not a signed attestation or comprehensive dependency lock.

To reproduce only a selected component:

```sh
python3 research/qualify.py --suite economics --suite native-precision --output partial.json
```

Partial reports are explicitly marked. A passed suite confirms the stated fixture/test contract; it does not establish model quality, production readiness or reproducibility on arbitrary hardware. Native timing is runner-specific. The archived evidence registry distinguishes historical measurements, synthetic experiments and actual compiled CPU kernels. The workflow also separately parses browser scripts and tests the orchestration utility itself. Browser execution and live hosting are not verified by this command.

The full run may take substantial CPU time. Do not run on a resource-constrained inference host without checking available capacity.
