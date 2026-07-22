# security-check-testbed

Fixtures exercising the 4 tools in the `security-check` pipeline. Each
subdirectory is independent and self-contained — see its own README for
run commands and known gaps:

- [`scancode-cases/`](scancode-cases/README.md) — 30 SPDX license-detection fixtures.
- [`semgrep-cases/`](semgrep-cases/README.md) — 30 SAST rule fixtures. Only 18/30 are caught by a rule specific to their intended vulnerability under plain `--config auto`; the other 10 only trip generic rules or nothing at all — see the README's coverage table before treating a "finding present" result as a pass.
- [`trivy-cases/`](trivy-cases/README.md) — CVE + license fixtures (pnpm).
- [`zap-cases/`](zap-cases/README.md) — Express app (port 3003) for DAST scanning.

Each subsystem's `expected-findings.json` is derived from a real tool run and kept in that tool's own output shape, so a comparison script has to normalize per subsystem (e.g. `semgrep-cases`' paths are forward-slash-normalized while its raw `semgrep_output.json` keeps Windows backslashes — see that README for the exact caveat).

Design decisions and rationale: [design spec](../docs/superpowers/specs/2026-07-22-security-check-testbed-design.md).
Source spec: [test-cases spec](../docs/test-cases-spec.md).
