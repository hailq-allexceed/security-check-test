# Trivy Test Results — TC74 ~ TC81

Scan command used (final, after fixing two gaps found below):

```
trivy fs --scanners vuln,license --include-dev-deps --license-full --format json --output trivy_output_root.json .
trivy fs --scanners vuln,license --license-full --format json --output trivy_output_pnpm.json pnpm-project/
trivy fs --scanners vuln,license --license-full --format json --output trivy_output_maven.json maven-project/
```

Trivy version used: `0.71.1`, vuln DB updated `2026-07-20`.

## Per-TC outcome

| TC | Package : Version | CVE | Expected severity | Actual severity | Pass? |
|----|---|---|---|---|---|
| TC74 | lodash@4.17.11 | CVE-2019-10744 | critical | CRITICAL | ✅ |
| TC75 | axios@0.21.1 | CVE-2021-3749 | high | HIGH (fixed→0.21.2) | ✅ |
| TC76 | tough-cookie@2.5.0 (via request@2.88.2) | CVE-2023-26136 | high (hedged in spec) | **MEDIUM** | ✅ pass, note severity re-scored since spec was written — `PkgName` correctly `tough-cookie`, not `request` |
| TC77 | minimist@1.2.5 (devDependencies) | CVE-2021-44906 | critical | CRITICAL | ✅ pass **only with `--include-dev-deps`** — see gap #1 below |
| TC78 | pnpm-project lodash@4.17.11 | CVE-2019-10744 | critical | CRITICAL | ✅ |
| TC79 | log4j-core@2.14.1 (Maven) | CVE-2021-44228 | critical | CRITICAL (`PkgName=org.apache.logging.log4j:log4j-core`) | ✅ |
| TC80 | minimatch@3.0.4 | CVE-2022-3517 | high, `fixed_version=3.0.5` | HIGH, `FixedVersion=3.0.5` | ✅ exact match |
| TC81 | root `LICENSE` + `node_modules` | Class filter | only `Class=license` → `finding` | see gap #2 below | ✅ after fixture fix |

## Two real gaps found while running this (not typos in package/version choice — genuine tool/fixture behavior worth recording)

### Gap 1 — `trivy fs` suppresses `devDependencies` **by default**

Default run (no extra flags) prints:

```
INFO Suppressing dependencies for development and testing. To display them, try the '--include-dev-deps' flag.
```

`minimist` (TC77, a pure `devDependencies` entry) does **not** appear in the vulnerability list at all without `--include-dev-deps`. This contradicts the assumption written in the original spec doc ("Trivy quét cả dev dependency theo mặc định"). Confirmed supported ecosystems for this flag: **npm, yarn, gradle** (not pnpm, not Maven) — so `pnpm-project`/`maven-project` scans are unaffected either way.

**Action needed:** if `security-check`'s Trivy invocation (Technical Spec §7.3/§7.4) does not already pass `--include-dev-deps`, dev-dependency CVEs are silently dropped from every scan today — worth confirming with whoever owns that pre-step/command line, not just this test doc.

### Gap 2 — the spec's `LICENSE` fixture text was too short to be classified

Original `LICENSE` content in the spec ended right after the warranty disclaimer paragraph, omitting the final "IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE..." liability clause. With `--license-full`, Trivy scans the file (`DEBUG [license] License scanning file_path=LICENSE`) but the Google license-classifier confidence comes out **below the default 0.9 threshold**, so it's silently dropped — no `license-file` class entry at all, `Licenses: []`.

Verified in isolation: truncated text → 0 matches; full canonical MIT text (with the liability clause) → `Confidence: 1`, `Name: MIT`. Fixed by restoring the missing clause in `trivy-test-repo/LICENSE` (see file).

Separately: `Class=license` only appears at all when scanning with `--license-full`; a bare `--scanners vuln,license` run without that flag produced **no** `license-file` class whatsoever (not even an empty placeholder) in earlier attempts — `--license-full` is required to exercise TC81's 3-class comparison (`license` / `lang-pkgs` / `license-file`), not implied by `--scanners license` alone as the spec assumed.

## Other flag notes

- This Trivy version (`0.71.1`) uses `--format json --output <file>`, not the deprecated `--json` flag used in the spec's example commands.
