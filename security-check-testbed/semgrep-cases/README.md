# Semgrep Test Cases

30 fixtures under this directory, one JS vulnerability pattern per file, each
starting with `// EXPECTED: <rule-stem>`.

## Run

    semgrep --config auto --json --output semgrep_output.json security-check-testbed/semgrep-cases

(run from the repo root; ran with semgrep 1.168.0, 200 registry rules applied
to the 30 JS files, exit code 0)

Compare `semgrep_output.json`'s `results[].check_id` / `results[].path` against
`expected-findings.json`.

`expected-findings.json` paths are forward-slash-normalized relative to the
repo root, while `semgrep_output.json` (raw semgrep output) stores paths with
Windows backslashes — normalize separators before diffing the two.

## Result summary

- 30 fixture files scanned, 60 raw findings, 59 distinct (path, check_id) pairs.
- 28 / 30 files produced at least one real finding.
- 2 / 30 files produced **no** finding at all (see "Known gaps" below).
- Of the 28 files that did produce a finding, only **18** were caught by a rule
  specific to the vulnerability class the fixture demonstrates. The other
  **10** only matched one or both of two generic, project-wide Express rules
  (`express-check-csurf-middleware-usage`, `xss.direct-response-write`) that
  fire on almost any Express handler lacking CSRF middleware / writing
  request-derived data to the response — not a rule aimed at the fixture's
  specific pattern. See "Generic-only matches" below.
- Each entry in `expected-findings.json` now carries a `"specific"` boolean:
  `true` when that entry's own `check_id` is not one of the two generic rules
  above, `false` when it is. This is entry-level (a pattern-specific file can
  still have a `false` entry alongside its `true` one), so a diffing script
  can tell "intended vulnerability confirmed" from "generic rule noise" per
  finding, not just per file.

## Known gaps (no `--config auto` finding at all)

- `detect-no-csrf-before-method-override.js`: the fixture actually calls
  `app.use(csrf())`, so the generic "missing CSRF middleware" rule correctly
  does not fire. The real bug is *ordering* — `methodOverride()` runs before
  `csrf()`, letting an attacker flip the HTTP method to dodge CSRF checks for
  state-changing verbs. No rule in `--config auto` checks express middleware
  *order*, only presence/absence, so this ordering vulnerability is
  structurally invisible to it.
- `prototype-pollution-loop.js`: a bare `for (const k in src) target[k] =
  src[k]` merge helper with no HTTP/Express taint source in the file at all.
  Semgrep's prototype-pollution rule in this registry set
  (`remote-property-injection`, see below) is taint-mode and requires a
  `req.*` source reaching the sink; a source-less generic recursive-merge
  pattern isn't covered by any of the 200 rules that ran.

## Generic-only matches (intended pattern not specifically caught)

These 10 files produced a Semgrep finding, but only via the two broad
Express-hygiene rules above, not a rule for the specific vulnerability class
named in the file's `EXPECTED` comment:

- `detect-buffer-noassert.js`: `Buffer.write(..., noAssert=true)` with
  attacker-controlled length has no dedicated rule in this rule set.
- `detect-disable-mustache-escape.js`: `new Handlebars.SafeString(userInput)`
  (which disables Handlebars' auto-escaping) isn't recognized by any
  Handlebars-specific rule.
- `detect-non-literal-fs-filename.js`: `fs.readFile(req.query.path, ...)` —
  no `fs`-with-tainted-path rule fired (only the CSRF-middleware check).
- `detect-redos.js`: `/(a+)+$/` — Semgrep pattern-matches regex syntax and
  cannot analyze regex-internal backtracking complexity; this is a genuine
  `--config auto` limitation, not a fixture bug.
- `incomplete-sanitization.js`: `.replace('<script>', '')` (single-pass,
  bypassable blocklist) has no dedicated "incomplete sanitization" rule.
- `node-mssql-sqli.js`, `node-mysql-sqli.js`, `node-postgres-sqli.js`: string
  concatenation of `req.query.id` into a SQL string. Only `node-knex-sqli`
  has a driver-specific taint rule in this registry set; `mssql`, `mysql`,
  and `pg` have none, so these three classic SQLi fixtures go undetected by
  a SQLi-specific rule.
- `unsafe-dynamic-method.js`: `obj[req.query.method]()` (attacker-chosen
  method invocation) has no dedicated rule.
- `unsafe-formatstring.js`: `util.format(req.query.template, ...)` with a
  fully attacker-controlled format string has no dedicated rule.

## Files matched by a pattern-specific rule (18)

`code-string-concat`, `dangerous-spawn-shell`, `detect-child-process`,
`detect-eval-with-expression`, `detect-insecure-websocket`,
`detect-non-literal-regexp`, `detect-non-literal-require`,
`detect-pseudoRandomBytes`, `hardcoded-hmac-key`, `html-in-template-string`,
`insecure-object-assign`, `md5-used-as-password`, `node-knex-sqli`,
`path-join-resolve-traversal`, `prototype-pollution-assignment`,
`spawn-git-clone`, `spawn-shell-true`, `unknown-value-with-script-tag`.

## Naming surprise vs. the task brief

The brief guessed bare filename-stem `check_id`s (e.g. `code-string-concat`).
Real registry IDs are namespaced and often longer/duplicated, e.g.
`javascript.lang.security.audit.code-string-concat.code-string-concat` or
`javascript.express.security.audit.express-check-csurf-middleware-usage.express-check-csurf-middleware-usage`.
Several fixtures also picked up a second, unrelated `check_id` from the two
generic rules above in addition to (or instead of) a pattern-specific one.
