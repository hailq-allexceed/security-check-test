# license-test

A reproducible benchmark for license-detection tools (ScanCode Toolkit, Trivy,
`license-checker`, FOSSA, etc.). It fakes 24 npm packages, each exercising one
license-metadata edge case, and installs them into a real `node_modules` tree
via npm `file:` dependencies — so scanners see them exactly as if they were
installed from the registry, with no registry lookups required.

## Layout

```
license-test/
├── packages/           # 24 fake packages, one per edge case (generated)
├── app/                # consumer project; package.json depends on every
│   │                   # fixture via "file:../packages/<name>"
│   └── node_modules/   # populated by `npm install` / `pnpm install`
├── scripts/
│   ├── generate.js         # regenerates packages/ and app/package.json
│   └── license-texts/      # canonical SPDX license texts (from
│                            # spdx/license-list-data), used verbatim as
│                            # fixture LICENSE files
└── expected.json       # ground truth: what each package's license SHOULD
                         # resolve to, and why the case is interesting
```

## Regenerating fixtures

Edit the `PACKAGES` array in `scripts/generate.js` (add/remove edge cases,
tweak content) then:

```bash
node scripts/generate.js
```

This wipes and rebuilds `packages/` and `app/package.json` from scratch. It's
deterministic and takes no network access — the SPDX texts are vendored
locally under `scripts/license-texts/`.

## Installing

```bash
cd app
npm install     # or: pnpm install
```

## Running scanners against it

```bash
# ScanCode Toolkit
scancode --license --json-pp results-scancode.json app/

# Trivy (filesystem scan, license detection)
trivy fs --scanners license --license-full app/

# npm's own license-checker
npx license-checker --start app/ --json > results-license-checker.json
```

Then diff the tool's output against `expected.json` to see which edge cases
it got right, got wrong, or silently dropped.

## What each fixture tests

See `expected.json` for the full list with per-package notes. Categories
covered:

- **Standard SPDX ids** with a matching LICENSE file: MIT, Apache-2.0,
  BSD-2-Clause, BSD-3-Clause, ISC, GPL-3.0-only, LGPL-3.0-only,
  AGPL-3.0-only, MPL-2.0, CC0-1.0, WTFPL.
- **Public domain vs. npm's "no license" marker** — `pkg-unlicense-spdx`
  (the real SPDX `Unlicense`) vs. `pkg-unlicensed` (npm's `"UNLICENSED"`
  string, meaning "all rights reserved") — these are easy to conflate and a
  good test of whether a scanner treats them as the same thing.
- **Missing/implicit license**: no field and no file (`pkg-no-license`), or
  a license only asserted in README prose (`pkg-license-in-readme`).
- **Deprecated package.json shapes**: the `license: {type, url}` object
  (`pkg-license-object`) and the plural `licenses: [...]` array
  (`pkg-licenses-array`), both dropped from the npm docs years ago but still
  seen in the wild.
- **`SEE LICENSE IN <file>`** pointing at a fully custom, non-SPDX license
  (`pkg-see-license`).
- **Non-SPDX strings**: `"Commercial"`, `"Proprietary"`, and `"Apache 2.0"`
  (missing the required dash — `pkg-nonstandard-spdx`).
- **SPDX license expressions**: disjunctive `(MIT OR Apache-2.0)`
  (`pkg-dual-or`) and conjunctive `(MIT AND Apache-2.0)` (`pkg-dual-and`).
- **Metadata/file conflict**: `pkg-mismatched` declares `MIT` in
  package.json but ships the full Apache-2.0 text as its LICENSE file —
  tests whether a scanner cross-checks declared vs. detected license rather
  than trusting either blindly.

## Adding more edge cases

Append an entry to `PACKAGES` in `scripts/generate.js` with a `dir`,
`pkgJson`, optional `files`, and a `note` describing the expected result,
then re-run the generator. Ideas not yet covered: unicode/BOM-prefixed
LICENSE files, a license file nested in a subdirectory instead of the
package root, or a monorepo-style package with per-file SPDX headers that
contradict the top-level `license` field.
