# Research Lab 007 — Reasoning receipt verification

[Portfolio](README.md) · [Browser lab](docs/receipt.html) · [Fixture](docs/receipt-fixture.json)

## Security and semantic boundaries

The verifier accepts a trusted descriptor (context, leaf count, root) from outside the receipt. This is an explicit trust assumption, not a signature, identity attestation, authorization or freshness guarantee. A malicious publisher can commit false claims. The arithmetic checker therefore runs only after inclusion verification and reports a separate outcome. This educational demonstration is not the Magnitude or Strata production implementation.

Records are five-element arrays: ASCII ID, operation (add or mul), two integer operands and integer result. All integers are bounded to ±1,000,000. Leaf preimage is UTF-8 `leaf:v1:` followed by compact JSON array [context, ...record]. Internal preimage is UTF-8 `node:v1:` followed by the left and right lowercase 64-character hex digests. This format is versioned and domain-separated. The tree uses a power-of-two count up to 1024; index and proof depth are checked against the trusted descriptor. This is a deliberately narrow schema, not a generic canonical-JSON standard.

## Independent reference

Python hashlib produced the pinned four-leaf fixture root `5fbb80f96da2d87d79e22f2f7ba1b8ab90461c41917bdb4765d7d7705a89bc32` and first inclusion proof. One deliberately false committed arithmetic claim (8 + 6 = 15) passes integrity and fails semantics. The browser implementation uses standard Web Crypto SHA-256; Node tests use node:crypto Web Crypto and cross-check the Python fixture.

Tests cover all leaves in trees of sizes 1–64, modified claims, wrong contexts, counts, indices, proof depths, sibling hashes and wrong trusted roots. The same trusted root is never taken from the submitted receipt. Test results must be read from CI; no production performance or cryptographic authentication is claimed.

Run `node tests/receipt.test.cjs` from the root. Use `python3 -m http.server 8000 --directory docs` and open localhost:8000/receipt.html. Web Crypto requires a secure context (HTTPS or localhost).

Related public evidence: [flagship engineering dossiers](FLAGSHIPS.md), [Agent Harness](https://github.com/scottjoyner/agent-harness).
