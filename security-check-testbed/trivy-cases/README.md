# Trivy Test Cases

`package.json` (pnpm) declares 5 direct-CVE and 7 transitive-CVE dependencies
(section 5.1/5.2 of `docs/test-cases-spec.md`), plus 5 `file:`-linked fake
packages under `fixtures/` for license detection (section 5.3).

All CVE-test packages are declared in `dependencies` (never `devDependencies`)
because Trivy's `--include-dev-deps` flag only supports npm/yarn/gradle, not
pnpm — putting them in devDependencies would make them invisible by default.

## Run

    trivy fs --scanners vuln,license --license-full --format json --output trivy_output.json .

License scanning requires both `--scanners license` (or `vuln,license`) AND
`--license-full` — without `--license-full`, `Class=license-file` entries
never appear at all, regardless of scanners flag.

Compare `trivy_output.json` against `expected-findings.json`.

## Results

11 of the 12 target CVEs were confirmed present in `trivy_output.json` with
correct `PkgName` and `InstalledVersion` (see `expected-findings.json` ->
`vulnerabilities`): lodash, minimist, axios, node-fetch, qs, y18n, postcss,
ini, json-schema, set-value, ansi-regex. One (`glob-parent` /
`CVE-2020-28469`) did not appear — see "Known gaps" below.

License scanning works correctly for normal (registry-resolved) packages —
e.g. `axios@0.21.0`, `lodash@4.17.15`, and `minimist@1.2.5` all correctly
show `Licenses: ["MIT"]` sourced from `pnpm-lock.yaml`. This is positive
evidence the license scanner itself functions as expected; the gap below is
specific to `file:`-protocol dependencies.

## Known gaps

### 1. `glob-parent` / `CVE-2020-28469` not detected (vuln scanner)

`glob-parent@3.1.0` (pulled in transitively via `chokidar@2.1.8`, per
`docs/test-cases-spec.md` section 5.2) is well below the patched `5.1.2`
and does appear in the scan's package listing — but no vulnerability entry
for it appears anywhere in `trivy_output.json`. Trivy's vulnerability DB
(Version 2, downloaded same day as the scan) simply has no advisory record
tying this CVE to `glob-parent@3.1.0` at scan time. This looks like an
advisory-DB coverage gap rather than a fixture or configuration issue —
nothing under our control (flags, lockfile, node_modules) would change it.

### 2. License detection never works for `file:`-protocol / local-directory pnpm deps (license scanner)

**Confirmed root cause (via an isolated minimal repro outside this repo,
independent of any config on our side):** Trivy 0.71.1's pnpm lockfile
parser discards/blanks the resolved version for `file:`-protocol
dependencies. In `pnpm-lock.yaml`, these packages get entries like:

    fake-gpl-3.0-lib:
      specifier: file:./fixtures/fake-gpl-3.0
      version: file:fixtures/fake-gpl-3.0

instead of a real semver (e.g. `1.0.0`). Trivy's license scanner correlates
on-disk `node_modules/<pkg>/package.json` license data back to lockfile
packages using a **name + version** lookup key. Because the version field
for these packages is never a usable semver, that join silently fails and
no `Licenses` entry is ever produced for the package — regardless of
`--license-full`, regardless of what the fixture's `package.json` declares,
and regardless of the real `node_modules` content being present on disk
(confirmed present for all 5 fixtures, e.g.
`node_modules/fake-gpl-3.0-lib/package.json` correctly declares
`"license": "GPL-3.0-only"`).

This reproduced exactly as expected in this scan: all 5 fake packages
(`fake-gpl-3.0-lib`, `fake-agpl-3.0-lib`, `fake-mpl-2.0-lib`,
`fake-wtfpl-lib`, `fake-proprietary-lib`) appear in the `Class=lang-pkgs`
package listing in `trivy_output.json` (each with no `Version` field at
all, unlike registry-resolved packages), but **none** of them appear in the
`Class=license` `Licenses` array.

This is a genuine upstream Trivy limitation, not a fixable configuration
issue — it cannot be worked around with CLI flags, package.json changes, or
node_modules content. The 5 fake-package fixtures are kept as-is
specifically to demonstrate this gap (see `expected-findings.json` ->
`license_gap` for full detail), the same way this project documents other
real, empirically-confirmed tool limitations elsewhere (e.g. Semgrep's
ReDoS/generic-rule gaps, ZAP's lack of time-based SQLi support against the
sqlite fixture).
