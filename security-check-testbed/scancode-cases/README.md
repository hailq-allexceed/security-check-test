# ScanCode Test Cases

30 license-detection fixtures under `licenses/<slug>/`. Each folder has a `LICENSE`
file with canonical text and an `index.js` (or `main.js` for the copyright-only case)
with an SPDX header comment.

## Run

    "/d/scancode-toolkit-v33.0.0rc1/scancode.bat" --license --copyright --json-pp scancode_output.json licenses

Compare `scancode_output.json` against `expected-findings.json`. Scanned with
ScanCode Toolkit 33.0.0rc1 (SPDX license list 3.28); the run scans 59 files
(30 `LICENSE`/`index.js`/`main.js` folders, one folder — `copyright-only` —
has only `main.js`) with 0 scan errors.

## Schema notes (ScanCode v33 real output)

Per-file entries live under the top-level `files` array. The fields that
matter for license/copyright assertions are, at the file level:

- `detected_license_expression` — ScanCode's internal license-key expression,
  e.g. `"gpl-3.0"`, `"wtfpl-2.0"`, `"mongodb-sspl-1.0"`. This is **not** the
  same string as the SPDX id (see below) — it's ScanCode's own key, lowercased
  and sometimes versioned differently (e.g. `wtfpl-2.0` vs SPDX `WTFPL`).
- `detected_license_expression_spdx` — the SPDX-style expression, e.g.
  `"GPL-3.0-only"`, `"WTFPL"`, `"SSPL-1.0"`. Compound expressions use
  `AND`/`WITH`, e.g. `"LGPL-3.0-only AND GPL-3.0-only"`.
- `license_detections[]` — one entry per distinct matched expression in the
  file, each with a `matches[]` array giving `matcher`, `score`,
  `match_coverage`, `start_line`/`end_line`, etc.
- `license_clues[]` — low-confidence license-related string hits that did
  **not** get promoted to a formal detection (`detected_license_expression`
  stays `null` even though a clue exists). Seen only in the `proprietary`
  case here.
- `copyrights[]` — each entry has a `copyright` string plus `start_line`/
  `end_line`. Note: this is **not** `copyrights[].copyright` nested under a
  detection — it's a flat array directly on the file entry, same level as
  `license_detections`.
- `holders[]` / `authors[]` — parsed out separately from `copyrights[]`.

`expected-findings.json` mirrors this with one row per scanned file (59 rows),
using `expected_license_expression` / `expected_license_expression_spdx` /
`expected_copyright_detected` (boolean, true if `copyrights[]` is non-empty).

## Results summary

All 26 canonical SPDX licenses matched cleanly and unambiguously — both the
`index.js` SPDX-header form (via ScanCode's `1-spdx-id` matcher) and the
`LICENSE` full-text form (via `1-hash` or `3-seq` matchers), all at 99.98–100
score. One canonical case has a non-trivial detail worth knowing:

- `lgpl-3.0/LICENSE` detects as compound `"lgpl-3.0 AND gpl-3.0"` (SPDX
  `"LGPL-3.0-only AND GPL-3.0-only"`), not a bare `lgpl-3.0`. This is expected:
  the canonical LGPL-3.0 license text itself embeds the full GPL-3.0 text as
  an addendum, so ScanCode correctly detects both. The `index.js` SPDX header
  for the same case detects as plain `lgpl-3.0`.

## Known expected-unknown / special cases (#27-30)

- `proprietary`: hand-written text, not an SPDX-listed license.
  - `LICENSE`: no license detection at all (`detected_license_expression`
    is `null`, no `license_clues` either) — confirmed as expected, not a bug.
  - `index.js`: `detected_license_expression` is `null`, but a
    `license_clues` entry (`proprietary-license`, `LicenseRef-scancode-proprietary-license`,
    score 100) is recorded — ScanCode recognizes the phrase "Proprietary
    License" as a clue but does not promote it to a formal detection.
- `commons-clause`: a compound expression, and it does **not** cleanly reduce
  to a single base license as the plan speculated:
  - `LICENSE`: `"(commons-clause AND apache-2.0) AND gpl-3.0"`. ScanCode
    matches the Commons Clause text, an incidental literal "Apache 2.0"
    string that appears in the license's fill-in-the-blank placeholder
    field (`License: [i.e. Apache 2.0]`), and the embedded GPL-3.0 full
    text — combining all three. Treat a partial match on `gpl-3.0` and
    `commons-clause` as pass; don't expect an exact string match on the
    whole expression.
  - `index.js`: the SPDX header `GPL-3.0-only WITH Commons-Clause` uses
    `Commons-Clause` as a `WITH` exception id, which ScanCode's SPDX parser
    doesn't recognize as a valid exception, so it reports
    `"gpl-3.0 WITH unknown-spdx"` instead of a clean compound. Treat partial
    match on `gpl-3.0` as pass.
- `wtfpl`: matched cleanly at 100 score, as expected — both `LICENSE` and
  `index.js` detect as `wtfpl-2.0` / SPDX `WTFPL` (note: SPDX id has no
  version suffix even though ScanCode's internal key is `wtfpl-2.0`).
- `copyright-only`: has only a copyright header, no license text at all.
  Confirmed result: `detected_license_expression: null` / no license
  detection, but `copyrights: [{"copyright": "Copyright (c) 2026 Company X."}]`
  — i.e. `copyright: detected`, `license: null`, exactly as expected.
