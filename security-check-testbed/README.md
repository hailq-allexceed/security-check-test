# security-check-testbed

Fixtures exercising the 4 tools in the `security-check` pipeline. Each
subdirectory is independent and self-contained — see its own README for
run commands and known gaps:

- [`scancode-cases/`](scancode-cases/README.md) — 30 SPDX license-detection fixtures.
- [`semgrep-cases/`](semgrep-cases/README.md) — 30 SAST rule fixtures.
- [`trivy-cases/`](trivy-cases/README.md) — CVE + license fixtures (pnpm).
- [`zap-cases/`](zap-cases/README.md) — Express app (port 3003) for DAST scanning.

Design decisions and rationale: [design spec](../docs/superpowers/specs/2026-07-22-security-check-testbed-design.md).
Source spec: [test-cases spec](../docs/test-cases-spec.md).
