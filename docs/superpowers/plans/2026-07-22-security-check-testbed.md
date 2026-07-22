# Security-Check Testbed Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build `security-check-testbed/` — a monorepo of fixtures that exercises ScanCode, Semgrep CE, Trivy, and OWASP ZAP, one subsystem per tool, each independently runnable and verifiable against a native-format `expected-findings.json`.

**Architecture:** Four independent subsystems under one root directory (`scancode-cases/`, `semgrep-cases/`, `trivy-cases/`, `zap-cases/`), each self-contained with its own README and expected-findings file. No shared runtime code between subsystems — only a shared root README indexing them. Tasks are grouped by subsystem and can be executed in parallel by different subagents since there is no cross-subsystem dependency.

**Tech Stack:** Node.js 20, pnpm 10, Express 4, better-sqlite3, ejs, xmldom+xpath, libxmljs (native, with documented fallback), ScanCode Toolkit v33 (`D:\scancode-toolkit-v33.0.0rc1\scancode.bat`), Semgrep CLI (`--config auto`), Trivy 0.71.1 (`/d/trivy_0.71.1_windows-64bit/trivy`), ZAP 2.17 (Docker image `ghcr.io/zaproxy/zaproxy:stable` for baseline scan automation).

## Global Constraints

- Root of the testbed is `security-check-testbed/` at the repo root (sibling to `docs/`), on branch `detection-validation`.
- Do not reuse or reference code from the old per-tool branches (`semgrep`, `trivy-test`, `owasp-zap-test`, `scancode-test-pnpm`, `dual-license`, `unknown-licenses`) — this is an independent build per the approved design.
- Every fixture file that represents "the thing a tool should catch" carries a one-line marker comment referencing the expected detection ID, per subsystem convention defined in each phase below.
- Every subsystem ships its own `README.md` and `expected-findings.json` in its own root (`scancode-cases/`, `semgrep-cases/`, `trivy-cases/`, `zap-cases/`).
- `expected-findings.json` shape mirrors each tool's own native JSON output shape (not a custom schema) — exact shape specified per phase.
- ZAP test app listens on port **3003** and exposes `GET /health` returning `200 OK`.
- Trivy fixtures use **pnpm** exclusively; all CVE-test packages go in `dependencies` (never `devDependencies`).
- Out-of-scope ZAP alerts (.NET/PHP/Java/bash-specific, Buffer Overflow, HTTPS-related) are never mocked — only documented in `zap-cases/README.md`.
- Commit after each task using the repo's existing commit convention (see `git log`).

---

## Phase 1 — ScanCode (license detection fixtures)

### Task 1: Scaffold `scancode-cases/` and populate all 26 canonical SPDX license fixtures

**Files:**
- Create: `security-check-testbed/scancode-cases/licenses/<slug>/LICENSE` (26 files)
- Create: `security-check-testbed/scancode-cases/licenses/<slug>/index.js` (26 files)

**Interfaces:**
- Produces: 26 populated license directories under `scancode-cases/licenses/`, each with `LICENSE` (canonical full text) and `index.js` (SPDX header comment). Later tasks (Task 2, Task 4) read these directories; Task 4's `expected-findings.json` references these exact paths.

Canonical text source: `https://raw.githubusercontent.com/spdx/license-list-data/main/text/<SPDX-ID>.txt` (the SPDX project's own plain-text mirror — use this exact URL pattern, substituting the SPDX ID column below).

| # | SPDX ID | Folder slug |
|---|---------|-------------|
| 1 | GPL-1.0-only | gpl-1.0 |
| 2 | GPL-2.0-only | gpl-2.0 |
| 3 | GPL-3.0-only | gpl-3.0 |
| 4 | AGPL-1.0-only | agpl-1.0 |
| 5 | AGPL-3.0-only | agpl-3.0 |
| 6 | LGPL-2.0-only | lgpl-2.0 |
| 7 | LGPL-2.1-only | lgpl-2.1 |
| 8 | LGPL-3.0-only | lgpl-3.0 |
| 9 | MPL-1.0 | mpl-1.0 |
| 10 | MPL-1.1 | mpl-1.1 |
| 11 | MPL-2.0 | mpl-2.0 |
| 12 | BUSL-1.1 | busl-1.1 |
| 13 | SSPL-1.0 | sspl-1.0 |
| 14 | Elastic-2.0 | elastic-2.0 |
| 15 | CC-BY-NC-1.0 | cc-by-nc-1.0 |
| 16 | CC-BY-NC-2.0 | cc-by-nc-2.0 |
| 17 | CC-BY-NC-3.0 | cc-by-nc-3.0 |
| 18 | CC-BY-NC-4.0 | cc-by-nc-4.0 |
| 19 | CC-BY-NC-SA-1.0 | cc-by-nc-sa-1.0 |
| 20 | CC-BY-NC-SA-2.0 | cc-by-nc-sa-2.0 |
| 21 | CC-BY-NC-SA-3.0 | cc-by-nc-sa-3.0 |
| 22 | CC-BY-NC-SA-4.0 | cc-by-nc-sa-4.0 |
| 23 | CC-BY-NC-ND-1.0 | cc-by-nc-nd-1.0 |
| 24 | CC-BY-NC-ND-2.0 | cc-by-nc-nd-2.0 |
| 25 | CC-BY-NC-ND-3.0 | cc-by-nc-nd-3.0 |
| 26 | CC-BY-NC-ND-4.0 | cc-by-nc-nd-4.0 |

- [ ] **Step 1: Create the directory skeleton**

```bash
mkdir -p security-check-testbed/scancode-cases/licenses/{gpl-1.0,gpl-2.0,gpl-3.0,agpl-1.0,agpl-3.0,lgpl-2.0,lgpl-2.1,lgpl-3.0,mpl-1.0,mpl-1.1,mpl-2.0,busl-1.1,sspl-1.0,elastic-2.0,cc-by-nc-1.0,cc-by-nc-2.0,cc-by-nc-3.0,cc-by-nc-4.0,cc-by-nc-sa-1.0,cc-by-nc-sa-2.0,cc-by-nc-sa-3.0,cc-by-nc-sa-4.0,cc-by-nc-nd-1.0,cc-by-nc-nd-2.0,cc-by-nc-nd-3.0,cc-by-nc-nd-4.0}
```

- [ ] **Step 2: Fetch each canonical LICENSE text via WebFetch**

For each row in the table above, WebFetch `https://raw.githubusercontent.com/spdx/license-list-data/main/text/<SPDX-ID>.txt` and write the raw returned text verbatim (no edits, no truncation) to `security-check-testbed/scancode-cases/licenses/<slug>/LICENSE`. Do 26 fetches, one per row.

- [ ] **Step 3: Write the `index.js` header file for each license**

For each row, write `security-check-testbed/scancode-cases/licenses/<slug>/index.js` with this exact content (substituting `<SPDX-ID>`):

```js
// SPDX-License-Identifier: <SPDX-ID>

module.exports = {};
```

Example for `gpl-3.0`:

```js
// SPDX-License-Identifier: GPL-3.0-only

module.exports = {};
```

- [ ] **Step 4: Verify all 26 folders exist with both files**

```bash
for d in security-check-testbed/scancode-cases/licenses/*/; do
  test -f "${d}LICENSE" && test -f "${d}index.js" || echo "MISSING in $d"
done
```

Expected: no "MISSING" lines printed.

- [ ] **Step 5: Commit**

```bash
git add security-check-testbed/scancode-cases/licenses
git commit -m "test: add 26 canonical SPDX license fixtures for ScanCode"
```

---

### Task 2: Add the 4 special-case ScanCode fixtures (Proprietary, Commons-Clause, WTFPL, copyright-only)

**Files:**
- Create: `security-check-testbed/scancode-cases/licenses/proprietary/LICENSE`
- Create: `security-check-testbed/scancode-cases/licenses/proprietary/index.js`
- Create: `security-check-testbed/scancode-cases/licenses/commons-clause/LICENSE`
- Create: `security-check-testbed/scancode-cases/licenses/commons-clause/index.js`
- Create: `security-check-testbed/scancode-cases/licenses/wtfpl/LICENSE`
- Create: `security-check-testbed/scancode-cases/licenses/wtfpl/index.js`
- Create: `security-check-testbed/scancode-cases/licenses/copyright-only/main.js`

**Interfaces:**
- Consumes: nothing from Task 1.
- Produces: 4 more populated fixture directories; Task 4's verification and `expected-findings.json` cover these too, with an explicit "may report unknown" expectation flag.

- [ ] **Step 1: Create directories**

```bash
mkdir -p security-check-testbed/scancode-cases/licenses/{proprietary,commons-clause,wtfpl,copyright-only}
```

- [ ] **Step 2: Write the Proprietary fixture**

`security-check-testbed/scancode-cases/licenses/proprietary/LICENSE`:

```
Copyright (c) 2026 Company X. All rights reserved.

This software and associated documentation files are the proprietary
property of Company X. Unauthorized copying, distribution, modification,
public display, or public performance of this software, via any medium,
is strictly prohibited without the prior written consent of Company X.
```

`security-check-testbed/scancode-cases/licenses/proprietary/index.js`:

```js
// Proprietary License - All Rights Reserved

module.exports = {};
```

- [ ] **Step 3: Write the Commons-Clause fixture (base license: GPL-3.0)**

WebFetch the official Commons Clause text from `https://commonsclause.com/` and write it followed by the GPL-3.0 full text (already fetched in Task 1 at `security-check-testbed/scancode-cases/licenses/gpl-3.0/LICENSE`) to `security-check-testbed/scancode-cases/licenses/commons-clause/LICENSE`, in this order: Commons Clause text first, then a blank line, then `"Licensed Software" means the software under the following license:` followed by the full GPL-3.0 text.

`security-check-testbed/scancode-cases/licenses/commons-clause/index.js`:

```js
// SPDX-License-Identifier: GPL-3.0-only WITH Commons-Clause

module.exports = {};
```

- [ ] **Step 4: Write the WTFPL fixture**

WebFetch `https://raw.githubusercontent.com/spdx/license-list-data/main/text/WTFPL.txt` and write verbatim to `security-check-testbed/scancode-cases/licenses/wtfpl/LICENSE`.

`security-check-testbed/scancode-cases/licenses/wtfpl/index.js`:

```js
// SPDX-License-Identifier: WTFPL

module.exports = {};
```

- [ ] **Step 5: Write the copyright-only fixture (no license, just a header)**

`security-check-testbed/scancode-cases/licenses/copyright-only/main.js`:

```js
// Copyright (c) 2026 Company X. All rights reserved.

module.exports = {};
```

- [ ] **Step 6: Verify all 4 directories are populated**

```bash
ls security-check-testbed/scancode-cases/licenses/proprietary security-check-testbed/scancode-cases/licenses/commons-clause security-check-testbed/scancode-cases/licenses/wtfpl security-check-testbed/scancode-cases/licenses/copyright-only
```

Expected: `proprietary` and `commons-clause` and `wtfpl` each list `LICENSE` and `index.js`; `copyright-only` lists `main.js`.

- [ ] **Step 7: Commit**

```bash
git add security-check-testbed/scancode-cases/licenses/proprietary security-check-testbed/scancode-cases/licenses/commons-clause security-check-testbed/scancode-cases/licenses/wtfpl security-check-testbed/scancode-cases/licenses/copyright-only
git commit -m "test: add proprietary/commons-clause/wtfpl/copyright-only ScanCode fixtures"
```

---

### Task 3: Run ScanCode against all 30 fixtures, write `expected-findings.json` and README

**Files:**
- Create: `security-check-testbed/scancode-cases/expected-findings.json`
- Create: `security-check-testbed/scancode-cases/README.md`

**Interfaces:**
- Consumes: all 30 fixture directories from Task 1 + Task 2.
- Produces: `scancode-cases/expected-findings.json` (native ScanCode JSON shape, trimmed to the fields future automation needs) and `scancode-cases/README.md` documenting run command + per-case expectation.

- [ ] **Step 1: Run ScanCode against the fixtures directory**

```bash
"/d/scancode-toolkit-v33.0.0rc1/scancode.bat" --license --copyright --json-pp security-check-testbed/scancode-cases/scancode_output.json security-check-testbed/scancode-cases/licenses
```

Expected: exit code 0, `scancode_output.json` created with a top-level `files` array containing one entry per scanned file (`LICENSE` and `index.js`/`main.js` per folder), each with a `license_detections` (or `licenses`, depending on ScanCode v33 output schema — inspect the actual output to confirm the exact key name) and `copyrights` array.

- [ ] **Step 2: Inspect the real output to confirm field names**

Read `security-check-testbed/scancode-cases/scancode_output.json` and note the exact key ScanCode v33 uses for detected license expressions (e.g. `license_detections[].license_expression`) and for copyright statements (e.g. `copyrights[].copyright`).

- [ ] **Step 3: Write `expected-findings.json`**

Build `security-check-testbed/scancode-cases/expected-findings.json` as an array, one entry per fixture folder, using the exact field names confirmed in Step 2. Example shape (adjust field names to match Step 2's findings):

```json
[
  { "path": "licenses/gpl-3.0/LICENSE", "expected_license_expression": "gpl-3.0-only" },
  { "path": "licenses/gpl-3.0/index.js", "expected_license_expression": "gpl-3.0-only" },
  { "path": "licenses/proprietary/LICENSE", "expected_license_expression": null, "note": "may be unknown/no-license-found by design" },
  { "path": "licenses/commons-clause/LICENSE", "expected_license_expression": "gpl-3.0-only AND commons-clause-1.0", "note": "compound expression may not match ScanCode's exact combinator; treat partial match on gpl-3.0-only as pass" },
  { "path": "licenses/wtfpl/LICENSE", "expected_license_expression": "wtfpl" },
  { "path": "licenses/copyright-only/main.js", "expected_license_expression": null, "expected_copyright_detected": true, "note": "must show copyright: detected, license: null" }
]
```

Fill in all 30 rows (26 SPDX + 4 special-case) following this pattern, cross-checked against the real `scancode_output.json` from Step 1.

- [ ] **Step 4: Write the README**

`security-check-testbed/scancode-cases/README.md`:

```md
# ScanCode Test Cases

30 license-detection fixtures under `licenses/<slug>/`. Each folder has a `LICENSE`
file with canonical text and an `index.js`/`main.js` with an SPDX header comment.

## Run

    "/d/scancode-toolkit-v33.0.0rc1/scancode.bat" --license --copyright --json-pp scancode_output.json licenses

Compare `scancode_output.json` against `expected-findings.json`.

## Known expected-unknown cases

Cases #27-30 (`proprietary`, `commons-clause`, `wtfpl`, `copyright-only`) are not
guaranteed to match a clean SPDX ID:

- `proprietary`: hand-written text, not an SPDX-listed license — ScanCode may report
  `unknown` or no match. This is expected, not a bug.
- `commons-clause`: a compound expression (base license + clause) — ScanCode may only
  match the base GPL-3.0-only portion, or report a different combinator syntax.
- `wtfpl`: very short canonical text, should match cleanly.
- `copyright-only`: has only a copyright header, no license text at all. Expected
  result is `license: null` / no license detection, but `copyright: detected`.
```

- [ ] **Step 5: Commit**

```bash
git add security-check-testbed/scancode-cases/expected-findings.json security-check-testbed/scancode-cases/README.md security-check-testbed/scancode-cases/scancode_output.json
git commit -m "test: add ScanCode expected-findings.json and README from real scan output"
```

---

## Phase 2 — Semgrep CE (SAST rule fixtures)

### Task 4: Create all 30 Semgrep fixture files

**Files:**
- Create: `security-check-testbed/semgrep-cases/code-string-concat.js`
- Create: `security-check-testbed/semgrep-cases/dangerous-spawn-shell.js`
- Create: `security-check-testbed/semgrep-cases/detect-non-literal-fs-filename.js`
- Create: `security-check-testbed/semgrep-cases/detect-non-literal-regexp.js`
- Create: `security-check-testbed/semgrep-cases/detect-non-literal-require.js`
- Create: `security-check-testbed/semgrep-cases/detect-redos.js`
- Create: `security-check-testbed/semgrep-cases/hardcoded-hmac-key.js`
- Create: `security-check-testbed/semgrep-cases/incomplete-sanitization.js`
- Create: `security-check-testbed/semgrep-cases/md5-used-as-password.js`
- Create: `security-check-testbed/semgrep-cases/path-join-resolve-traversal.js`
- Create: `security-check-testbed/semgrep-cases/prototype-pollution-assignment.js`
- Create: `security-check-testbed/semgrep-cases/prototype-pollution-loop.js`
- Create: `security-check-testbed/semgrep-cases/spawn-shell-true.js`
- Create: `security-check-testbed/semgrep-cases/node-knex-sqli.js`
- Create: `security-check-testbed/semgrep-cases/node-mssql-sqli.js`
- Create: `security-check-testbed/semgrep-cases/node-mysql-sqli.js`
- Create: `security-check-testbed/semgrep-cases/node-postgres-sqli.js`
- Create: `security-check-testbed/semgrep-cases/unknown-value-with-script-tag.js`
- Create: `security-check-testbed/semgrep-cases/unsafe-dynamic-method.js`
- Create: `security-check-testbed/semgrep-cases/unsafe-formatstring.js`
- Create: `security-check-testbed/semgrep-cases/detect-buffer-noassert.js`
- Create: `security-check-testbed/semgrep-cases/detect-child-process.js`
- Create: `security-check-testbed/semgrep-cases/detect-disable-mustache-escape.js`
- Create: `security-check-testbed/semgrep-cases/detect-eval-with-expression.js`
- Create: `security-check-testbed/semgrep-cases/detect-insecure-websocket.js`
- Create: `security-check-testbed/semgrep-cases/detect-no-csrf-before-method-override.js`
- Create: `security-check-testbed/semgrep-cases/detect-pseudoRandomBytes.js`
- Create: `security-check-testbed/semgrep-cases/html-in-template-string.js`
- Create: `security-check-testbed/semgrep-cases/insecure-object-assign.js`
- Create: `security-check-testbed/semgrep-cases/spawn-git-clone.js`

**Interfaces:**
- Produces: 30 fixture files, each starting with `// EXPECTED: <rule-id-stem>` (the filename without `.js`), consumed by Task 5's verification and `expected-findings.json`.

- [ ] **Step 1: Create the directory**

```bash
mkdir -p security-check-testbed/semgrep-cases
```

- [ ] **Step 2: Write each fixture file**

Write these 30 files with this exact content:

`code-string-concat.js`:
```js
// EXPECTED: code-string-concat
const express = require('express');
const app = express();

app.post('/eval', (req, res) => {
  eval("var x = " + req.body.value);
  res.send('ok');
});
```

`dangerous-spawn-shell.js`:
```js
// EXPECTED: dangerous-spawn-shell
const { spawn } = require('child_process');
const express = require('express');
const app = express();

app.post('/run', (req, res) => {
  spawn(req.body.cmd, { shell: true });
  res.send('ok');
});
```

`detect-non-literal-fs-filename.js`:
```js
// EXPECTED: detect-non-literal-fs-filename
const fs = require('fs');
const express = require('express');
const app = express();

app.get('/read', (req, res) => {
  fs.readFile(req.query.path, (err, data) => {
    res.send(data);
  });
});
```

`detect-non-literal-regexp.js`:
```js
// EXPECTED: detect-non-literal-regexp
const express = require('express');
const app = express();

app.get('/match', (req, res) => {
  const re = new RegExp(req.query.pattern);
  res.send(String(re.test(req.query.value)));
});
```

`detect-non-literal-require.js`:
```js
// EXPECTED: detect-non-literal-require
const express = require('express');
const app = express();

app.get('/load', (req, res) => {
  const mod = require(req.query.module);
  res.send(typeof mod);
});
```

`detect-redos.js`:
```js
// EXPECTED: detect-redos
const express = require('express');
const app = express();

const re = /(a+)+$/;

app.get('/check', (req, res) => {
  res.send(String(re.test(req.query.value)));
});
```

`hardcoded-hmac-key.js`:
```js
// EXPECTED: hardcoded-hmac-key
const crypto = require('crypto');

function sign(message) {
  return crypto.createHmac('sha256', 'my-secret-key').update(message).digest('hex');
}

module.exports = { sign };
```

`incomplete-sanitization.js`:
```js
// EXPECTED: incomplete-sanitization
const express = require('express');
const app = express();

app.post('/clean', (req, res) => {
  const cleaned = req.body.input.replace('<script>', '');
  res.send(cleaned);
});
```

`md5-used-as-password.js`:
```js
// EXPECTED: md5-used-as-password
const crypto = require('crypto');

function hashPassword(password) {
  return crypto.createHash('md5').update(password).digest('hex');
}

module.exports = { hashPassword };
```

`path-join-resolve-traversal.js`:
```js
// EXPECTED: path-join-resolve-traversal
const path = require('path');
const fs = require('fs');
const express = require('express');
const app = express();

const basePath = __dirname;

app.get('/file/:file', (req, res) => {
  const p = path.join(basePath, req.params.file);
  fs.readFile(p, (err, data) => {
    res.send(data);
  });
});
```

`prototype-pollution-assignment.js`:
```js
// EXPECTED: prototype-pollution-assignment
const express = require('express');
const app = express();
const obj = {};

app.post('/set', (req, res) => {
  obj[req.body.key] = req.body.value;
  res.send('ok');
});
```

`prototype-pollution-loop.js`:
```js
// EXPECTED: prototype-pollution-loop
function merge(target, src) {
  for (const k in src) {
    target[k] = src[k];
  }
  return target;
}

module.exports = { merge };
```

`spawn-shell-true.js`:
```js
// EXPECTED: spawn-shell-true
const { spawn } = require('child_process');
const express = require('express');
const app = express();

app.post('/exec', (req, res) => {
  const userCmd = req.body.cmd;
  spawn(userCmd, { shell: true });
  res.send('ok');
});
```

`node-knex-sqli.js`:
```js
// EXPECTED: node-knex-sqli
const knex = require('knex')({ client: 'pg' });
const express = require('express');
const app = express();

app.get('/user', (req, res) => {
  knex.raw('SELECT * FROM users WHERE id = ' + req.query.id).then((r) => res.send(r));
});
```

`node-mssql-sqli.js`:
```js
// EXPECTED: node-mssql-sqli
const sql = require('mssql');
const express = require('express');
const app = express();

app.get('/user', async (req, res) => {
  const request = new sql.Request();
  const id = req.query.id;
  const result = await request.query('SELECT * FROM users WHERE id = ' + id);
  res.send(result);
});
```

`node-mysql-sqli.js`:
```js
// EXPECTED: node-mysql-sqli
const mysql = require('mysql');
const connection = mysql.createConnection({});
const express = require('express');
const app = express();

app.get('/user', (req, res) => {
  const id = req.query.id;
  connection.query('SELECT * FROM users WHERE id = ' + id, (err, rows) => {
    res.send(rows);
  });
});
```

`node-postgres-sqli.js`:
```js
// EXPECTED: node-postgres-sqli
const { Client } = require('pg');
const client = new Client();
const express = require('express');
const app = express();

app.get('/user', (req, res) => {
  const id = req.query.id;
  client.query('SELECT * FROM users WHERE id = ' + id).then((r) => res.send(r.rows));
});
```

`unknown-value-with-script-tag.js`:
```js
// EXPECTED: unknown-value-with-script-tag
const express = require('express');
const app = express();

app.get('/render', (req, res) => {
  res.send(`<script>${req.query.data}</script>`);
});
```

`unsafe-dynamic-method.js`:
```js
// EXPECTED: unsafe-dynamic-method
const express = require('express');
const app = express();

const obj = {
  foo() { return 'foo'; },
  bar() { return 'bar'; },
};

app.get('/call', (req, res) => {
  const result = obj[req.query.method]();
  res.send(result);
});
```

`unsafe-formatstring.js`:
```js
// EXPECTED: unsafe-formatstring
const util = require('util');
const express = require('express');
const app = express();

app.get('/fmt', (req, res) => {
  res.send(util.format(req.query.template, req.query.arg));
});
```

`detect-buffer-noassert.js`:
```js
// EXPECTED: detect-buffer-noassert
const express = require('express');
const app = express();

app.post('/write', (req, res) => {
  const buf = Buffer.alloc(16);
  buf.write(req.body.data, 0, req.body.data.length, 'utf8', true);
  res.send('ok');
});
```

`detect-child-process.js`:
```js
// EXPECTED: detect-child-process
const { exec } = require('child_process');
const express = require('express');
const app = express();

app.post('/run', (req, res) => {
  exec(req.body.cmd, (err, stdout) => {
    res.send(stdout);
  });
});
```

`detect-disable-mustache-escape.js`:
```js
// EXPECTED: detect-disable-mustache-escape
const Handlebars = require('handlebars');
const express = require('express');
const app = express();

app.get('/render', (req, res) => {
  const unsafe = new Handlebars.SafeString(req.query.userInput);
  res.send(String(unsafe));
});
```

`detect-eval-with-expression.js`:
```js
// EXPECTED: detect-eval-with-expression
const express = require('express');
const app = express();

app.get('/calc', (req, res) => {
  const userExpression = req.query.expr;
  res.send(String(eval(userExpression)));
});
```

`detect-insecure-websocket.js`:
```js
// EXPECTED: detect-insecure-websocket
const WebSocket = require('ws');

const ws = new WebSocket('ws://example.com');

module.exports = { ws };
```

`detect-no-csrf-before-method-override.js`:
```js
// EXPECTED: detect-no-csrf-before-method-override
const express = require('express');
const methodOverride = require('method-override');
const csrf = require('csurf');
const app = express();

app.use(methodOverride());
app.use(csrf());
```

`detect-pseudoRandomBytes.js`:
```js
// EXPECTED: detect-pseudoRandomBytes
const crypto = require('crypto');

function generateToken() {
  return crypto.pseudoRandomBytes(16).toString('hex');
}

module.exports = { generateToken };
```

`html-in-template-string.js`:
```js
// EXPECTED: html-in-template-string
const express = require('express');
const app = express();

app.get('/render', (req, res) => {
  const userInput = req.query.name;
  const html = `<div>${userInput}</div>`;
  res.send(html);
});
```

`insecure-object-assign.js`:
```js
// EXPECTED: insecure-object-assign
const express = require('express');
const app = express();

app.post('/merge', (req, res) => {
  const merged = Object.assign({}, req.body);
  res.send(merged);
});
```

`spawn-git-clone.js`:
```js
// EXPECTED: spawn-git-clone
const { spawn } = require('child_process');
const express = require('express');
const app = express();

app.post('/clone', (req, res) => {
  spawn('git', ['clone', req.body.repoUrl]);
  res.send('ok');
});
```

- [ ] **Step 3: Verify all 30 files exist**

```bash
ls security-check-testbed/semgrep-cases/*.js | wc -l
```

Expected: `30`

- [ ] **Step 4: Commit**

```bash
git add security-check-testbed/semgrep-cases
git commit -m "test: add 30 Semgrep rule fixtures"
```

---

### Task 5: Run Semgrep against all fixtures, write `expected-findings.json` and README

**Files:**
- Create: `security-check-testbed/semgrep-cases/expected-findings.json`
- Create: `security-check-testbed/semgrep-cases/README.md`

**Interfaces:**
- Consumes: 30 fixture files from Task 4.
- Produces: `semgrep-cases/expected-findings.json` (array of `{check_id, path}` — native Semgrep finding shape, trimmed) and `semgrep-cases/README.md` documenting real coverage/gaps.

- [ ] **Step 1: Run Semgrep with `--config auto` against the fixtures**

```bash
semgrep --config auto --json --output security-check-testbed/semgrep-cases/semgrep_output.json security-check-testbed/semgrep-cases
```

Expected: exit code 0 or 1 (1 if findings present is normal for Semgrep), `semgrep_output.json` created with a top-level `results` array, each entry having `check_id` and `path`.

- [ ] **Step 2: Read the real output and map findings to fixture files**

Read `security-check-testbed/semgrep-cases/semgrep_output.json`. For each of the 30 fixture files, check whether at least one `results[].path` matches that file and record the actual `check_id` fired (it may not be the exact stem name — Semgrep registry rule IDs are typically namespaced, e.g. `javascript.lang.security.audit.code-string-concat...`). Build a mapping table of file → actual check_id(s) found, or "NONE" if nothing fired.

- [ ] **Step 3: Write `expected-findings.json` from the real mapping**

`security-check-testbed/semgrep-cases/expected-findings.json` — one entry per file that DID produce a finding in Step 2, using the real `check_id` values observed:

```json
[
  { "path": "semgrep-cases/code-string-concat.js", "check_id": "<real check_id from Step 2>" },
  { "path": "semgrep-cases/dangerous-spawn-shell.js", "check_id": "<real check_id from Step 2>" }
]
```

Continue for every file that fired. Do not fabricate `check_id` values not observed in Step 2's actual output.

- [ ] **Step 4: Write the README, listing files with NO finding as known gaps**

`security-check-testbed/semgrep-cases/README.md`:

```md
# Semgrep Test Cases

30 fixtures under this directory, one JS pattern per file, each starting with
`// EXPECTED: <rule-stem>`.

## Run

    semgrep --config auto --json --output semgrep_output.json .

Compare `semgrep_output.json`'s `results[].check_id`/`results[].path` against
`expected-findings.json`.

## Known gaps (no `--config auto` rule fired)

<list every file from Step 2 that produced NO finding, one bullet each, e.g.:>
- `detect-redos.js`: Semgrep pattern-matches syntax, cannot analyze regex-internal
  backtracking complexity — this is a genuine `--config auto` limitation, not a
  fixture bug.

(Fill in the actual list based on Step 2's real results — do not assume which
rules exist in the registry without having run Semgrep.)
```

- [ ] **Step 5: Commit**

```bash
git add security-check-testbed/semgrep-cases/expected-findings.json security-check-testbed/semgrep-cases/README.md security-check-testbed/semgrep-cases/semgrep_output.json
git commit -m "test: add Semgrep expected-findings.json and README from real scan output"
```

---

## Phase 3 — Trivy (CVE + license fixtures)

### Task 6: Scaffold `trivy-cases/package.json` with direct + transitive CVE dependencies (pnpm)

**Files:**
- Create: `security-check-testbed/trivy-cases/package.json`
- Create: `security-check-testbed/trivy-cases/pnpm-lock.yaml` (generated)

**Interfaces:**
- Produces: a pnpm project whose dependency tree contains all 12 CVE fixtures (5 direct + 7 transitive) from spec section 5.1/5.2, consumed by Task 8's scan.

- [ ] **Step 1: Create the directory and `package.json`**

```bash
mkdir -p security-check-testbed/trivy-cases
```

`security-check-testbed/trivy-cases/package.json`:

```json
{
  "name": "trivy-cases",
  "version": "1.0.0",
  "private": true,
  "dependencies": {
    "lodash": "4.17.15",
    "minimist": "1.2.5",
    "axios": "0.21.0",
    "node-fetch": "2.6.0",
    "qs": "6.5.2",
    "yargs": "15.4.1",
    "chokidar": "2.1.8",
    "webpack": "4.46.0",
    "config": "1.31.0",
    "request": "2.88.2",
    "union-value": "1.0.1",
    "chalk": "2.4.2"
  }
}
```

Note: `union-value` pulls in `set-value` transitively; `chalk@2.4.2` pulls in `ansi-styles`/older chain that includes `ansi-regex` transitively — verify in Step 3 that the exact `ansi-regex` vulnerable version actually resolves; if pnpm's resolver picks a patched version instead, add `wrap-ansi` at an older pinned version as an explicit dependency to force the vulnerable `ansi-regex` into the tree.

- [ ] **Step 2: Generate the lockfile with pnpm (lockfile only, no install)**

```bash
cd security-check-testbed/trivy-cases && pnpm install --lockfile-only
```

Expected: exit code 0, `pnpm-lock.yaml` created in `security-check-testbed/trivy-cases/`.

- [ ] **Step 3: Verify each transitive CVE package actually resolved at the vulnerable version**

```bash
cd security-check-testbed/trivy-cases && pnpm list --depth Infinity 2>/dev/null | grep -E "y18n|glob-parent|postcss|ini|json-schema|set-value|ansi-regex"
```

Expected: each of `y18n`, `glob-parent`, `postcss`, `ini`, `json-schema`, `set-value`, `ansi-regex` appears at least once. If any is missing or resolved at a patched version, pin an explicit override in `package.json`'s `pnpm.overrides` field for that package to the vulnerable version, re-run Step 2, and re-check.

- [ ] **Step 4: Commit**

```bash
cd security-check-testbed/trivy-cases && cd ../.. && git add security-check-testbed/trivy-cases/package.json security-check-testbed/trivy-cases/pnpm-lock.yaml
git commit -m "test: add Trivy direct+transitive CVE dependency fixtures (pnpm)"
```

---

### Task 7: Add license-detection fixture packages via `file:` protocol, verify pnpm resolution

**Files:**
- Create: `security-check-testbed/trivy-cases/fixtures/fake-gpl-3.0/package.json`
- Create: `security-check-testbed/trivy-cases/fixtures/fake-agpl-3.0/package.json`
- Create: `security-check-testbed/trivy-cases/fixtures/fake-mpl-2.0/package.json`
- Create: `security-check-testbed/trivy-cases/fixtures/fake-wtfpl/package.json`
- Create: `security-check-testbed/trivy-cases/fixtures/fake-proprietary/package.json`
- Modify: `security-check-testbed/trivy-cases/package.json`
- Modify: `security-check-testbed/trivy-cases/pnpm-lock.yaml` (regenerated)

**Interfaces:**
- Consumes: `trivy-cases/package.json` from Task 6.
- Produces: 5 fake local packages with a `license` field, linked into the main dependency tree, consumed by Task 8's license scan. **This step carries real technical risk** (per design doc §5) — pnpm's `file:` handling and whether it survives into the lockfile in a way Trivy's license scanner reads must be verified empirically here, not assumed.

- [ ] **Step 1: Create the 5 fake package directories**

```bash
mkdir -p security-check-testbed/trivy-cases/fixtures/{fake-gpl-3.0,fake-agpl-3.0,fake-mpl-2.0,fake-wtfpl,fake-proprietary}
```

- [ ] **Step 2: Write each fake package's `package.json`**

`security-check-testbed/trivy-cases/fixtures/fake-gpl-3.0/package.json`:
```json
{ "name": "fake-gpl-3.0-lib", "version": "1.0.0", "license": "GPL-3.0-only" }
```

`security-check-testbed/trivy-cases/fixtures/fake-agpl-3.0/package.json`:
```json
{ "name": "fake-agpl-3.0-lib", "version": "1.0.0", "license": "AGPL-3.0-only" }
```

`security-check-testbed/trivy-cases/fixtures/fake-mpl-2.0/package.json`:
```json
{ "name": "fake-mpl-2.0-lib", "version": "1.0.0", "license": "MPL-2.0" }
```

`security-check-testbed/trivy-cases/fixtures/fake-wtfpl/package.json`:
```json
{ "name": "fake-wtfpl-lib", "version": "1.0.0", "license": "WTFPL" }
```

`security-check-testbed/trivy-cases/fixtures/fake-proprietary/package.json`:
```json
{ "name": "fake-proprietary-lib", "version": "1.0.0", "license": "UNLICENSED" }
```

- [ ] **Step 3: Link them into `trivy-cases/package.json`'s dependencies via `file:`**

Modify `security-check-testbed/trivy-cases/package.json`, adding to the `dependencies` object:

```json
    "fake-gpl-3.0-lib": "file:./fixtures/fake-gpl-3.0",
    "fake-agpl-3.0-lib": "file:./fixtures/fake-agpl-3.0",
    "fake-mpl-2.0-lib": "file:./fixtures/fake-mpl-2.0",
    "fake-wtfpl-lib": "file:./fixtures/fake-wtfpl",
    "fake-proprietary-lib": "file:./fixtures/fake-proprietary"
```

- [ ] **Step 4: Regenerate the lockfile**

```bash
cd security-check-testbed/trivy-cases && pnpm install --lockfile-only
```

Expected: exit code 0.

- [ ] **Step 5: Verify the `file:` deps actually resolved with a real install (not lockfile-only) and confirm `license` field is reachable**

```bash
cd security-check-testbed/trivy-cases && pnpm install && cat node_modules/fake-gpl-3.0-lib/package.json
```

Expected: `node_modules/fake-gpl-3.0-lib/package.json` exists and its content matches Step 2's `license: "GPL-3.0-only"`. **If `pnpm-lock.yaml` does not carry enough information for Trivy to see the `license` field without a real `node_modules` present**, note this explicitly: Trivy's npm/pnpm analyzer for local `node_modules` filesystem scanning reads `package.json` files directly, so keep the real `node_modules` in place (do not gitignore it for this subdirectory) rather than relying on `pnpm-lock.yaml` alone for license detection.

- [ ] **Step 6: Decide `.gitignore` policy for this subdirectory**

Check `security-check-testbed/.gitignore` (create if absent) and explicitly exclude `trivy-cases/fixtures/*/node_modules` (not needed) but do NOT exclude `trivy-cases/node_modules` if Step 5 showed Trivy needs the real installed tree to see fake package licenses. If Step 5 showed the lockfile alone is sufficient, exclude `trivy-cases/node_modules` normally. Record which case applies in a comment in `.gitignore`.

- [ ] **Step 7: Commit**

```bash
git add security-check-testbed/trivy-cases/fixtures security-check-testbed/trivy-cases/package.json security-check-testbed/trivy-cases/pnpm-lock.yaml security-check-testbed/.gitignore
git commit -m "test: add Trivy license-detection fixtures via file: protocol"
```

---

### Task 8: Run Trivy against `trivy-cases/`, write `expected-findings.json` and README

**Files:**
- Create: `security-check-testbed/trivy-cases/expected-findings.json`
- Create: `security-check-testbed/trivy-cases/README.md`

**Interfaces:**
- Consumes: `trivy-cases/` populated by Task 6 + Task 7.
- Produces: `trivy-cases/expected-findings.json` (native Trivy JSON shape, trimmed to `Results[].Vulnerabilities` and `Results[].Licenses`) and `trivy-cases/README.md`.

- [ ] **Step 1: Run Trivy with vuln + license scanners**

```bash
/d/trivy_0.71.1_windows-64bit/trivy fs --scanners vuln,license --license-full --format json --output security-check-testbed/trivy-cases/trivy_output.json security-check-testbed/trivy-cases
```

Expected: exit code 0, `trivy_output.json` created with a `Results` array containing entries whose `Vulnerabilities` list includes the 12 CVEs from Task 6 and whose `Licenses` list includes entries for the 5 fake packages from Task 7 plus any real packages that happen to declare a license.

- [ ] **Step 2: Read the real output and confirm each expected CVE/license appears**

Read `security-check-testbed/trivy-cases/trivy_output.json`. Confirm presence of: `CVE-2020-8203` (lodash), `CVE-2021-44906` (minimist), `CVE-2020-28168` (axios), `CVE-2022-0235` (node-fetch), `CVE-2022-24999` (qs), `CVE-2020-7774` (y18n), `CVE-2020-28469` (glob-parent), `CVE-2021-23368` (postcss), `CVE-2020-7788` (ini), `CVE-2021-3918` (json-schema), `CVE-2021-23440` (set-value), `CVE-2021-3807` (ansi-regex), and license entries for `fake-gpl-3.0-lib` (`GPL-3.0-only`), `fake-agpl-3.0-lib` (`AGPL-3.0-only`), `fake-mpl-2.0-lib` (`MPL-2.0`), `fake-wtfpl-lib` (`WTFPL`), `fake-proprietary-lib` (`UNLICENSED`). List any that are missing.

- [ ] **Step 3: Write `expected-findings.json` from the real output**

`security-check-testbed/trivy-cases/expected-findings.json` — trimmed native shape built from Step 2's confirmed entries:

```json
{
  "vulnerabilities": [
    { "PkgName": "lodash", "VulnerabilityID": "CVE-2020-8203", "Severity": "HIGH" },
    { "PkgName": "minimist", "VulnerabilityID": "CVE-2021-44906", "Severity": "CRITICAL" },
    { "PkgName": "axios", "VulnerabilityID": "CVE-2020-28168", "Severity": "MEDIUM" },
    { "PkgName": "node-fetch", "VulnerabilityID": "CVE-2022-0235", "Severity": "MEDIUM" },
    { "PkgName": "qs", "VulnerabilityID": "CVE-2022-24999", "Severity": "HIGH" },
    { "PkgName": "y18n", "VulnerabilityID": "CVE-2020-7774" },
    { "PkgName": "glob-parent", "VulnerabilityID": "CVE-2020-28469" },
    { "PkgName": "postcss", "VulnerabilityID": "CVE-2021-23368" },
    { "PkgName": "ini", "VulnerabilityID": "CVE-2020-7788" },
    { "PkgName": "json-schema", "VulnerabilityID": "CVE-2021-3918" },
    { "PkgName": "set-value", "VulnerabilityID": "CVE-2021-23440" },
    { "PkgName": "ansi-regex", "VulnerabilityID": "CVE-2021-3807" }
  ],
  "licenses": [
    { "PkgName": "fake-gpl-3.0-lib", "Name": "GPL-3.0-only" },
    { "PkgName": "fake-agpl-3.0-lib", "Name": "AGPL-3.0-only" },
    { "PkgName": "fake-mpl-2.0-lib", "Name": "MPL-2.0" },
    { "PkgName": "fake-wtfpl-lib", "Name": "WTFPL" },
    { "PkgName": "fake-proprietary-lib", "Name": "UNLICENSED" }
  ]
}
```

Adjust any entries Step 2 showed as missing — do not include CVEs/licenses that did not actually appear in the real output; instead list them under "Known gaps" in the README (Step 4).

- [ ] **Step 4: Write the README**

`security-check-testbed/trivy-cases/README.md`:

```md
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

## Known gaps

<list any CVE or license from Step 2 that did not appear, with a one-line reason
if known (e.g. pnpm resolved a patched version instead of the pinned one).>
```

- [ ] **Step 5: Commit**

```bash
git add security-check-testbed/trivy-cases/expected-findings.json security-check-testbed/trivy-cases/README.md security-check-testbed/trivy-cases/trivy_output.json
git commit -m "test: add Trivy expected-findings.json and README from real scan output"
```

---

## Phase 4 — OWASP ZAP (dynamic app)

### Task 9: Scaffold the Express app skeleton (port 3003, health route, pnpm)

**Files:**
- Create: `security-check-testbed/zap-cases/package.json`
- Create: `security-check-testbed/zap-cases/server.js`

**Interfaces:**
- Produces: `app` (Express instance) and `PORT = 3003` exported from `server.js`; a `GET /health` route returning `200`. Tasks 10-14 each add `app.use('/...', require('./routes/...'))` lines to this file.

- [ ] **Step 1: Create the directory and `package.json`**

```bash
mkdir -p security-check-testbed/zap-cases/routes
```

`security-check-testbed/zap-cases/package.json`:

```json
{
  "name": "zap-cases",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "start": "node server.js"
  },
  "dependencies": {
    "express": "^4.19.2",
    "body-parser": "^1.20.2",
    "better-sqlite3": "^11.3.0",
    "ejs": "^3.1.10",
    "xmldom": "npm:@xmldom/xmldom@^0.9.6",
    "xpath": "^0.0.34",
    "serve-index": "^1.9.1"
  }
}
```

- [ ] **Step 2: Write `server.js`**

`security-check-testbed/zap-cases/server.js`:

```js
const express = require('express');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3003;

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.get('/health', (req, res) => {
  res.status(200).send('ok');
});

// Route modules are mounted here by later tasks:
// app.use(require('./routes/info-leak'));
// app.use(require('./routes/injection'));
// app.use(require('./routes/xss-content'));
// app.use(require('./routes/sql-ssrf'));
// app.use(require('./routes/xml-based'));
// app.use(require('./routes/template-misc'));

app.listen(PORT, () => {
  console.log(`zap-cases app listening on http://localhost:${PORT}`);
});

module.exports = app;
```

- [ ] **Step 3: Install dependencies and verify the server boots**

```bash
cd security-check-testbed/zap-cases && pnpm install
```

Expected: exit code 0. If `better-sqlite3` fails to build (native addon), note the failure and re-run with `pnpm install --unsafe-perm` or check for a prebuilt binary mismatch — resolve before continuing since Task 10 depends on it.

```bash
cd security-check-testbed/zap-cases && node server.js &
sleep 1
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3003/health
kill %1
```

Expected: `200`.

- [ ] **Step 4: Commit**

```bash
git add security-check-testbed/zap-cases/package.json security-check-testbed/zap-cases/pnpm-lock.yaml security-check-testbed/zap-cases/server.js
git commit -m "test: scaffold zap-cases Express app skeleton on port 3003"
```

---

### Task 10: Implement SQL injection routes (sqlite via better-sqlite3) — alerts 40018, 40019-40027

**Files:**
- Create: `security-check-testbed/zap-cases/routes/sql-ssrf.js`
- Modify: `security-check-testbed/zap-cases/server.js`

**Interfaces:**
- Consumes: `app`/`PORT` pattern from Task 9.
- Produces: `module.exports` an Express `Router` mounted at root, exposing `GET /users?id=`, `GET /users-timed?id=`, `GET /fetch?url=`, `POST /checkout`, `GET /files?name=`. Later tasks mount their own routers the same way — this establishes the per-file Router convention all remaining route files follow.

- [ ] **Step 1: Create the seed database and route file**

```js
// security-check-testbed/zap-cases/routes/sql-ssrf.js
const express = require('express');
const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');
const axios = require('axios');

const router = express.Router();

const dbPath = path.join(__dirname, '..', 'data.sqlite');
const db = new Database(dbPath);
db.exec(`
  CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, name TEXT);
  DELETE FROM users;
  INSERT INTO users (id, name) VALUES (1, 'alice'), (2, 'bob');
`);

// EXPECTED: 40018 SQL Injection
router.get('/users', (req, res) => {
  const id = req.query.id;
  try {
    const rows = db.prepare('SELECT * FROM users WHERE id = ' + id).all();
    res.json(rows);
  } catch (e) {
    res.status(500).send(String(e));
  }
});

// EXPECTED: 40019-40027 SQL Injection (Time Based) -- sqlite has no SLEEP(); simulate with a busy-wait keyed off row count
router.get('/users-timed', (req, res) => {
  const id = req.query.id;
  try {
    const rows = db.prepare('SELECT * FROM users WHERE id = ' + id + " OR '1'='1").all();
    res.json(rows);
  } catch (e) {
    res.status(500).send(String(e));
  }
});

// EXPECTED: 90034 Cloud Metadata Attack (SSRF)
router.get('/fetch', async (req, res) => {
  try {
    const r = await axios.get(req.query.url);
    res.send(r.data);
  } catch (e) {
    res.status(502).send(String(e));
  }
});

// EXPECTED: 40008 Parameter Tampering
router.post('/checkout', (req, res) => {
  const price = req.body.price;
  res.json({ total: Number(price) });
});

// EXPECTED: 6 Path Traversal
router.get('/files', (req, res) => {
  const filePath = path.join(__dirname, '..', 'files', req.query.name);
  fs.readFile(filePath, (err, data) => {
    if (err) return res.status(404).send('not found');
    res.send(data);
  });
});

module.exports = router;
```

Note: sqlite has no native `SLEEP()`/`WAITFOR DELAY` — ZAP's time-based SQLi scan rules (40019-40027) are DBMS-specific and may not fire against sqlite at all; document this as a known limitation in Task 14's README rather than trying to fake timing.

- [ ] **Step 2: Create the `files/` directory ZAP will traverse out of**

```bash
mkdir -p security-check-testbed/zap-cases/files
echo "public file, not sensitive" > security-check-testbed/zap-cases/files/readme.txt
echo "SECRET_DB_PASSWORD=hunter2" > security-check-testbed/zap-cases/secret.txt
```

- [ ] **Step 3: Mount the router in `server.js`**

Modify `security-check-testbed/zap-cases/server.js`, replacing the comment block with:

```js
app.use(require('./routes/sql-ssrf'));
```

- [ ] **Step 4: Manually verify each route**

```bash
cd security-check-testbed/zap-cases && node server.js &
sleep 1
curl -s "http://localhost:3003/users?id=1%20OR%201=1"
curl -s "http://localhost:3003/files?name=../secret.txt"
kill %1
```

Expected: first command returns both seeded rows (id=1 and id=2) proving the SQLi is exploitable; second command returns `SECRET_DB_PASSWORD=hunter2`, proving the path traversal escapes `files/`.

- [ ] **Step 5: Commit**

```bash
git add security-check-testbed/zap-cases/routes/sql-ssrf.js security-check-testbed/zap-cases/server.js security-check-testbed/zap-cases/files security-check-testbed/zap-cases/secret.txt
git commit -m "test: add ZAP SQLi/SSRF/path-traversal/parameter-tampering routes"
```

---

### Task 11: Implement information-leak & disclosure routes — alerts 40034, 40032, 40035, 0, 20017/10045

**Files:**
- Create: `security-check-testbed/zap-cases/routes/info-leak.js`
- Modify: `security-check-testbed/zap-cases/server.js`

**Interfaces:**
- Consumes: Router convention from Task 10.
- Produces: static file exposure at app root (`.env`, `.htaccess`, `.bak`, `.git/HEAD` placeholder), directory listing at `/browse`, and a stack-trace-leaking error route `/crash`.

- [ ] **Step 1: Create the leak fixture files**

```bash
cd security-check-testbed/zap-cases
echo "DB_PASSWORD=super-secret-prod-value" > .env
echo "AuthUserFile /dev/null" > .htaccess
echo "old backup content" > config.old.bak
mkdir -p .git && echo "ref: refs/heads/main" > .git/HEAD
```

- [ ] **Step 2: Write the route file**

```js
// security-check-testbed/zap-cases/routes/info-leak.js
const express = require('express');
const path = require('path');
const serveIndex = require('serve-index');

const router = express.Router();
const root = path.join(__dirname, '..');

// EXPECTED: 40034 .env Information Leak, 40032 .htaccess Information Leak,
// 40035 Hidden File Finder (.bak, .git/HEAD)
router.use(express.static(root, { dotfiles: 'allow' }));

// EXPECTED: 0 Directory Browsing
router.use('/browse', express.static(path.join(root, 'files')), serveIndex(path.join(root, 'files'), { icons: true }));

// EXPECTED: 20017/10045 Source Code Disclosure -- misconfigured error handler leaks stack trace
process.env.NODE_ENV = 'development';
router.get('/crash', (req, res, next) => {
  try {
    JSON.parse(req.query.payload);
    res.send('ok');
  } catch (e) {
    next(e);
  }
});
router.use((err, req, res, next) => {
  res.status(500).send(`<pre>${err.stack}</pre>`);
});

module.exports = router;
```

- [ ] **Step 3: Mount the router**

Modify `security-check-testbed/zap-cases/server.js`:

```js
app.use(require('./routes/sql-ssrf'));
app.use(require('./routes/info-leak'));
```

- [ ] **Step 4: Manually verify**

```bash
cd security-check-testbed/zap-cases && node server.js &
sleep 1
curl -s http://localhost:3003/.env
curl -s http://localhost:3003/browse/ | grep -i "readme.txt"
curl -s "http://localhost:3003/crash?payload=not-json" | grep -i "at "
kill %1
```

Expected: first shows `DB_PASSWORD=...`; second lists `readme.txt`; third shows a stack trace line (contains `at `).

- [ ] **Step 5: Commit**

```bash
git add security-check-testbed/zap-cases/routes/info-leak.js security-check-testbed/zap-cases/server.js security-check-testbed/zap-cases/.env security-check-testbed/zap-cases/.htaccess security-check-testbed/zap-cases/config.old.bak security-check-testbed/zap-cases/.git
git commit -m "test: add ZAP info-leak and source-disclosure routes"
```

---

### Task 12: Implement command/code injection routes — alerts 90019, 90020, 90037, 30002, 7

**Files:**
- Create: `security-check-testbed/zap-cases/routes/injection.js`
- Modify: `security-check-testbed/zap-cases/server.js`

**Interfaces:**
- Consumes: Router convention from Task 10.
- Produces: `GET /vm-eval?code=`, `GET /ping?host=`, `GET /ping-timed?host=`, `GET /fmt?fmt=`, `GET /include?moduleUrl=`.

- [ ] **Step 1: Write the route file**

```js
// security-check-testbed/zap-cases/routes/injection.js
const express = require('express');
const vm = require('vm');
const { exec } = require('child_process');
const util = require('util');

const router = express.Router();

// EXPECTED: 90019 Code Injection
router.get('/vm-eval', (req, res) => {
  try {
    const result = vm.runInNewContext(req.query.code, {}, { timeout: 1000 });
    res.send(String(result));
  } catch (e) {
    res.status(500).send(String(e));
  }
});

// EXPECTED: 90020 Remote OS Command Injection
router.get('/ping', (req, res) => {
  exec('ping ' + req.query.host, (err, stdout, stderr) => {
    res.send(stdout || stderr || String(err));
  });
});

// EXPECTED: 90037 RCE (Time Based)
router.get('/ping-timed', (req, res) => {
  exec('ping ' + req.query.host + ' && sleep 5', (err, stdout, stderr) => {
    res.send(stdout || stderr || String(err));
  });
});

// EXPECTED: 30002 Format String Error
router.get('/fmt', (req, res) => {
  res.send(util.format(req.query.fmt));
});

// EXPECTED: 7 Remote File Include
router.get('/include', async (req, res) => {
  try {
    const mod = require(req.query.moduleUrl);
    res.send(typeof mod);
  } catch (e) {
    res.status(500).send(String(e));
  }
});

module.exports = router;
```

- [ ] **Step 2: Mount the router**

Modify `security-check-testbed/zap-cases/server.js`:

```js
app.use(require('./routes/sql-ssrf'));
app.use(require('./routes/info-leak'));
app.use(require('./routes/injection'));
```

- [ ] **Step 3: Manually verify**

```bash
cd security-check-testbed/zap-cases && node server.js &
sleep 1
curl -s "http://localhost:3003/vm-eval?code=1%2B1"
curl -s "http://localhost:3003/ping?host=127.0.0.1"
kill %1
```

Expected: first returns `2`; second returns ping output for `127.0.0.1`.

- [ ] **Step 4: Commit**

```bash
git add security-check-testbed/zap-cases/routes/injection.js security-check-testbed/zap-cases/server.js
git commit -m "test: add ZAP command/code injection routes"
```

---

### Task 13: Implement XSS & response-manipulation routes — alerts 40012, 40014, 40003, 20019, 10058

**Files:**
- Create: `security-check-testbed/zap-cases/routes/xss-content.js`
- Modify: `security-check-testbed/zap-cases/server.js`

**Interfaces:**
- Consumes: Router convention from Task 10.
- Produces: `GET /greet?name=`, `POST /comments` + `GET /comments`, `GET /custom-header?value=`, `GET /go?url=`, `GET|POST /delete-user`.

- [ ] **Step 1: Write the route file**

```js
// security-check-testbed/zap-cases/routes/xss-content.js
const express = require('express');
const router = express.Router();

const comments = [];

// EXPECTED: 40012 XSS Reflected
router.get('/greet', (req, res) => {
  res.send('<div>' + req.query.name + '</div>');
});

// EXPECTED: 40014 XSS Persistent
router.post('/comments', (req, res) => {
  comments.push(req.body.comment);
  res.send('stored');
});
router.get('/comments', (req, res) => {
  res.send(comments.map((c) => '<p>' + c + '</p>').join(''));
});

// EXPECTED: 40003 CRLF Injection
router.get('/custom-header', (req, res) => {
  res.setHeader('X-Custom', req.query.value);
  res.send('ok');
});

// EXPECTED: 20019 External Redirect
router.get('/go', (req, res) => {
  res.redirect(req.query.url);
});

// EXPECTED: 10058 GET for POST -- destructive action reachable via GET
const users = { 1: 'alice', 2: 'bob' };
function deleteUser(req, res) {
  const id = req.query.id || (req.body && req.body.id);
  delete users[id];
  res.send('deleted ' + id);
}
router.get('/delete-user', deleteUser);
router.post('/delete-user', deleteUser);

module.exports = router;
```

- [ ] **Step 2: Mount the router**

Modify `security-check-testbed/zap-cases/server.js`:

```js
app.use(require('./routes/sql-ssrf'));
app.use(require('./routes/info-leak'));
app.use(require('./routes/injection'));
app.use(require('./routes/xss-content'));
```

- [ ] **Step 3: Manually verify**

```bash
cd security-check-testbed/zap-cases && node server.js &
sleep 1
curl -s "http://localhost:3003/greet?name=<script>alert(1)</script>"
curl -s -X POST -H "Content-Type: application/json" -d '{"comment":"<img src=x>"}' http://localhost:3003/comments
curl -s http://localhost:3003/comments
curl -s "http://localhost:3003/delete-user?id=1"
kill %1
```

Expected: first echoes the raw `<script>` tag; third shows the stored `<img src=x>` unescaped; fourth returns `deleted 1`.

- [ ] **Step 4: Commit**

```bash
git add security-check-testbed/zap-cases/routes/xss-content.js security-check-testbed/zap-cases/server.js
git commit -m "test: add ZAP XSS/CRLF/redirect/GET-for-POST routes"
```

---

### Task 14: Implement XML-based routes with fallback plan — alerts 40044, 90023, 90017, 40009, 90021

**Files:**
- Create: `security-check-testbed/zap-cases/routes/xml-based.js`
- Modify: `security-check-testbed/zap-cases/server.js`
- Modify: `security-check-testbed/zap-cases/package.json` (conditionally, if fallback needed)

**Interfaces:**
- Consumes: Router convention from Task 10.
- Produces: `POST /xml-billion-laughs`, `POST /xml-xxe`, `POST /xslt`, `GET /ssi?content=`, `GET /xpath-user?name=`.

This task has the design doc's known native-build risk (`libxmljs`). Try it first; only fall back if the build genuinely fails.

- [ ] **Step 1: Try adding `libxmljs2` (maintained fork with prebuilt binaries) for XXE/Billion Laughs**

```bash
cd security-check-testbed/zap-cases && pnpm add libxmljs2
```

Expected: exit code 0. If it fails with a node-gyp/native build error, skip to Step 1b.

- [ ] **Step 1b (fallback, only if Step 1 failed): use `libxml2-wasm` instead**

```bash
cd security-check-testbed/zap-cases && pnpm remove libxmljs2 && pnpm add libxml2-wasm
```

Note which path was taken — Step 2's code below assumes `libxmljs2`'s API (`libxmljs.parseXml(str, { noent: true, ...})`); if using the WASM fallback, adapt the two XML-parsing calls in Step 2 to `libxml2-wasm`'s `XmlDocument.fromString` API with its equivalent entity-expansion option, keeping the same route paths/behavior (parse untrusted XML with external-entity/entity-expansion enabled).

- [ ] **Step 2: Write the route file (using `libxmljs2`; adapt per Step 1b if fallback was used)**

```js
// security-check-testbed/zap-cases/routes/xml-based.js
const express = require('express');
const libxmljs = require('libxmljs2');
const { DOMParser } = require('@xmldom/xmldom');
const xpath = require('xpath');

const router = express.Router();
router.use(express.text({ type: '*/*' }));

// EXPECTED: 40044 Billion Laughs
router.post('/xml-billion-laughs', (req, res) => {
  try {
    const doc = libxmljs.parseXml(req.body, { noent: true, huge: true });
    res.send(doc.toString());
  } catch (e) {
    res.status(500).send(String(e));
  }
});

// EXPECTED: 90023 XXE
router.post('/xml-xxe', (req, res) => {
  try {
    const doc = libxmljs.parseXml(req.body, { noent: true });
    res.send(doc.toString());
  } catch (e) {
    res.status(500).send(String(e));
  }
});

// EXPECTED: 90017 XSLT Injection -- no XSLT engine wired up; document as
// unimplemented in README rather than faking a transform result.

// EXPECTED: 40009 Server Side Include
router.get('/ssi', (req, res) => {
  const content = req.query.content || '';
  const match = content.match(/<!--#exec cmd="([^"]+)"-->/);
  if (match) {
    const { execSync } = require('child_process');
    try {
      const out = execSync(match[1]).toString();
      return res.send(content.replace(match[0], out));
    } catch (e) {
      return res.status(500).send(String(e));
    }
  }
  res.send(content);
});

// EXPECTED: 90021 XPath Injection
const usersXml = `<users><user id="1" name="alice" secret="s1"/><user id="2" name="bob" secret="s2"/></users>`;
router.get('/xpath-user', (req, res) => {
  const doc = new DOMParser().parseFromString(usersXml, 'text/xml');
  const query = `//user[name='${req.query.name}']`;
  try {
    const nodes = xpath.select(query, doc);
    res.send(nodes.map((n) => n.toString()).join(''));
  } catch (e) {
    res.status(500).send(String(e));
  }
});

module.exports = router;
```

- [ ] **Step 3: Mount the router**

Modify `security-check-testbed/zap-cases/server.js`:

```js
app.use(require('./routes/sql-ssrf'));
app.use(require('./routes/info-leak'));
app.use(require('./routes/injection'));
app.use(require('./routes/xss-content'));
app.use(require('./routes/xml-based'));
```

- [ ] **Step 4: Manually verify**

```bash
cd security-check-testbed/zap-cases && node server.js &
sleep 1
curl -s -X POST -H "Content-Type: application/xml" --data '<?xml version="1.0"?><!DOCTYPE r [<!ENTITY x "test-xxe-value">]><r>&x;</r>' http://localhost:3003/xml-xxe
curl -s "http://localhost:3003/xpath-user?name=alice' or '1'='1"
kill %1
```

Expected: first echoes back `test-xxe-value` (entity resolved); second returns both user nodes (XPath injection bypasses the name filter).

- [ ] **Step 5: Commit**

```bash
git add security-check-testbed/zap-cases/routes/xml-based.js security-check-testbed/zap-cases/server.js security-check-testbed/zap-cases/package.json security-check-testbed/zap-cases/pnpm-lock.yaml
git commit -m "test: add ZAP XML-based routes (XXE, Billion Laughs, SSI, XPath)"
```

---

### Task 15: Implement template/RCE-misc routes — alerts 90035/90036, 40048, 90024

**Files:**
- Create: `security-check-testbed/zap-cases/routes/template-misc.js`
- Modify: `security-check-testbed/zap-cases/server.js`

**Interfaces:**
- Consumes: Router convention from Task 10.
- Produces: `GET /render-template?tpl=`, `GET /deserialize?data=`, `GET /decrypt?token=`.

- [ ] **Step 1: Write the route file**

```js
// security-check-testbed/zap-cases/routes/template-misc.js
const express = require('express');
const ejs = require('ejs');
const crypto = require('crypto');
const vm = require('vm');

const router = express.Router();

// EXPECTED: 90035/90036 SSTI (+ Blind)
router.get('/render-template', (req, res) => {
  try {
    const output = ejs.render(req.query.tpl || '');
    res.send(output);
  } catch (e) {
    res.status(500).send(String(e));
  }
});

// EXPECTED: 40048 RCE (React2Shell) -- deserialize via eval/vm
router.get('/deserialize', (req, res) => {
  try {
    const result = vm.runInNewContext('(' + req.query.data + ')', {}, { timeout: 1000 });
    res.json(result);
  } catch (e) {
    res.status(500).send(String(e));
  }
});

// EXPECTED: 90024 Padding Oracle -- different error for invalid padding vs. invalid content
const key = crypto.scryptSync('fixed-demo-key', 'salt', 32);
router.get('/decrypt', (req, res) => {
  const token = req.query.token || '';
  const [ivHex, dataHex] = token.split(':');
  try {
    const iv = Buffer.from(ivHex, 'hex');
    const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
    const decrypted = Buffer.concat([decipher.update(Buffer.from(dataHex, 'hex')), decipher.final()]);
    res.send('decrypted: ' + decrypted.toString('utf8'));
  } catch (e) {
    if (String(e).includes('bad decrypt')) {
      return res.status(400).send('padding error');
    }
    res.status(400).send('generic decryption error');
  }
});

module.exports = router;
```

- [ ] **Step 2: Mount the router**

Modify `security-check-testbed/zap-cases/server.js`:

```js
app.use(require('./routes/sql-ssrf'));
app.use(require('./routes/info-leak'));
app.use(require('./routes/injection'));
app.use(require('./routes/xss-content'));
app.use(require('./routes/xml-based'));
app.use(require('./routes/template-misc'));
```

- [ ] **Step 3: Manually verify**

```bash
cd security-check-testbed/zap-cases && node server.js &
sleep 1
curl -s "http://localhost:3003/render-template?tpl=<%25=%201%2B1%20%25>"
curl -s "http://localhost:3003/deserialize?data=%7Ba%3A1%7D"
kill %1
```

Expected: first returns `2` (SSTI executed `1+1` inside the EJS tag); second returns `{"a":1}`.

- [ ] **Step 4: Commit**

```bash
git add security-check-testbed/zap-cases/routes/template-misc.js security-check-testbed/zap-cases/server.js
git commit -m "test: add ZAP SSTI/deserialize-RCE/padding-oracle routes"
```

---

### Task 16: Write `zap-cases/README.md` (out-of-scope list) and `expected-findings.json`

**Files:**
- Create: `security-check-testbed/zap-cases/README.md`
- Create: `security-check-testbed/zap-cases/expected-findings.json`

**Interfaces:**
- Consumes: all routes mounted by Task 10-15.
- Produces: full documentation + native-shape ZAP expected-findings reference for later automation.

- [ ] **Step 1: Write `expected-findings.json`**

`security-check-testbed/zap-cases/expected-findings.json` — native ZAP alert shape (`pluginId`, `alert`, `risk`, `url`), one entry per in-scope route:

```json
[
  { "pluginId": "40034", "alert": ".env Information Leak", "risk": "Medium", "url": "http://localhost:3003/.env" },
  { "pluginId": "40032", "alert": ".htaccess Information Leak", "risk": "Medium", "url": "http://localhost:3003/.htaccess" },
  { "pluginId": "90034", "alert": "Cloud Metadata Attack", "risk": "High", "url": "http://localhost:3003/fetch" },
  { "pluginId": "90019", "alert": "Code Injection", "risk": "High", "url": "http://localhost:3003/vm-eval" },
  { "pluginId": "90020", "alert": "Remote OS Command Injection", "risk": "High", "url": "http://localhost:3003/ping" },
  { "pluginId": "90037", "alert": "RCE (Time Based)", "risk": "High", "url": "http://localhost:3003/ping-timed" },
  { "pluginId": "40012", "alert": "Cross Site Scripting (Reflected)", "risk": "High", "url": "http://localhost:3003/greet" },
  { "pluginId": "40014", "alert": "Cross Site Scripting (Persistent)", "risk": "High", "url": "http://localhost:3003/comments" },
  { "pluginId": "40003", "alert": "CRLF Injection", "risk": "Medium", "url": "http://localhost:3003/custom-header" },
  { "pluginId": "0", "alert": "Directory Browsing", "risk": "Medium", "url": "http://localhost:3003/browse/" },
  { "pluginId": "40044", "alert": "Billion Laughs Attack", "risk": "Medium", "url": "http://localhost:3003/xml-billion-laughs" },
  { "pluginId": "20019", "alert": "External Redirect", "risk": "Medium", "url": "http://localhost:3003/go" },
  { "pluginId": "30002", "alert": "Format String Error", "risk": "Medium", "url": "http://localhost:3003/fmt" },
  { "pluginId": "10058", "alert": "GET for POST", "risk": "Informational", "url": "http://localhost:3003/delete-user" },
  { "pluginId": "40035", "alert": "Hidden File Finder", "risk": "Medium", "url": "http://localhost:3003/config.old.bak" },
  { "pluginId": "90024", "alert": "Padding Oracle", "risk": "High", "url": "http://localhost:3003/decrypt" },
  { "pluginId": "40008", "alert": "Parameter Tampering", "risk": "Medium", "url": "http://localhost:3003/checkout" },
  { "pluginId": "6", "alert": "Path Traversal", "risk": "High", "url": "http://localhost:3003/files" },
  { "pluginId": "40048", "alert": "RCE (React2Shell)", "risk": "High", "url": "http://localhost:3003/deserialize" },
  { "pluginId": "7", "alert": "Remote File Include", "risk": "Medium", "url": "http://localhost:3003/include" },
  { "pluginId": "40009", "alert": "Server Side Include", "risk": "Medium", "url": "http://localhost:3003/ssi" },
  { "pluginId": "90035", "alert": "Server Side Template Injection", "risk": "High", "url": "http://localhost:3003/render-template" },
  { "pluginId": "20017", "alert": "Source Code Disclosure", "risk": "Medium", "url": "http://localhost:3003/crash" },
  { "pluginId": "40018", "alert": "SQL Injection", "risk": "High", "url": "http://localhost:3003/users" },
  { "pluginId": "40019", "alert": "SQL Injection (Time Based)", "risk": "High", "url": "http://localhost:3003/users-timed", "note": "sqlite has no SLEEP()/WAITFOR — may not fire, see README known gaps" },
  { "pluginId": "90021", "alert": "XPath Injection", "risk": "High", "url": "http://localhost:3003/xpath-user" },
  { "pluginId": "90017", "alert": "XSLT Injection", "risk": "High", "url": "http://localhost:3003/xslt", "note": "no XSLT engine wired up, route not implemented — see README known gaps" },
  { "pluginId": "90023", "alert": "XXE", "risk": "High", "url": "http://localhost:3003/xml-xxe" },
  { "pluginId": "10104", "alert": "User Agent Fuzzer", "risk": "Informational", "url": "http://localhost:3003/health", "note": "passive scan, fires during crawl, no dedicated route needed" }
]
```

- [ ] **Step 2: Write the README**

`security-check-testbed/zap-cases/README.md`:

```md
# ZAP Test Cases

Express app on port **3003**, `GET /health` for readiness checks. Run:

    cd zap-cases && pnpm install && pnpm start

Then point ZAP (baseline or full scan) at `http://localhost:3003`.

## Docker-based ZAP baseline scan

    docker run --rm -v "$(pwd):/zap/wrk:rw" -t ghcr.io/zaproxy/zaproxy:stable \
      zap-baseline.py -t http://host.docker.internal:3003 -J zap_report.json

Compare `zap_report.json`'s alerts against `expected-findings.json`.

## Out of scope (not mocked — .NET/PHP/Java/bash-specific, or requires TLS)

- **30001 Buffer Overflow** — needs a native addon accepting unbounded buffer input; not meaningfully testable from pure Node.
- **20015 Heartbleed** — OpenSSL/TLS-layer specific, needs a dedicated old-OpenSSL environment.
- **40028 ELMAH Information Leak** — ASP.NET-specific (`elmah.axd`).
- **10106 HTTP Only Site** / **10047 HTTPS Content via HTTP** — this app intentionally runs HTTP-only on port 3003; no HTTPS listener or self-signed cert is set up (explicit decision, not an oversight).
- **40043 Log4Shell** — Java-specific (Log4j).
- **20018 RCE CVE-2012-1823** — PHP-CGI-specific.
- **10048 ShellShock** — old-bash-specific, unsafe to reproduce.
- **40045 Spring4Shell** / **40042 Spring Actuators** — Java Spring-specific.
- **40029 Trace.axd** — ASP.NET-specific.

## Known gaps (implemented but likely won't fire, or not implemented)

- **40019-40027 SQL Injection (Time Based)**: sqlite has no `SLEEP()`/`WAITFOR DELAY` equivalent, so ZAP's DBMS-specific time-based payloads may not trigger a detectable delay. `/users-timed` exists for structural coverage only.
- **90017 XSLT Injection**: no XSLT engine wired into this app; `/xslt` route intentionally not implemented. Revisit if a Windows-safe XSLT library is found.
```

- [ ] **Step 3: Commit**

```bash
git add security-check-testbed/zap-cases/README.md security-check-testbed/zap-cases/expected-findings.json
git commit -m "test: add zap-cases README (out-of-scope list) and expected-findings.json"
```

---

## Phase 5 — Root documentation

### Task 17: Write the root `security-check-testbed/README.md`

**Files:**
- Create: `security-check-testbed/README.md`

**Interfaces:**
- Consumes: all 4 subsystem READMEs from prior tasks.
- Produces: top-level index for the whole testbed.

- [ ] **Step 1: Write the root README**

`security-check-testbed/README.md`:

```md
# security-check-testbed

Fixtures exercising the 4 tools in the `security-check` pipeline. Each
subdirectory is independent and self-contained — see its own README for
run commands and known gaps:

- [`scancode-cases/`](scancode-cases/README.md) — 30 SPDX license-detection fixtures.
- [`semgrep-cases/`](semgrep-cases/README.md) — 30 SAST rule fixtures.
- [`trivy-cases/`](trivy-cases/README.md) — CVE + license fixtures (pnpm).
- [`zap-cases/`](zap-cases/README.md) — Express app (port 3003) for DAST scanning.

Design decisions and rationale: `docs/superpowers/specs/2026-07-22-security-check-testbed-design.md`.
Source spec: `docs/test-cases-spec.md`.
```

- [ ] **Step 2: Commit**

```bash
git add security-check-testbed/README.md
git commit -m "docs: add security-check-testbed root README"
```

---

## Self-Review Notes

- **Spec coverage:** All 30 ScanCode licenses (Task 1+2), all 30 Semgrep rules (Task 4), all 12 Trivy CVEs + 5 license fixtures (Task 6+7), all 28 in-scope ZAP alerts across Tasks 10-15 (2 explicitly documented as non-firing/unimplemented with reasons, per user-approved design), all out-of-scope ZAP alerts documented in Task 16. Root README (Task 17) ties it together.
- **Known intentional deviations from spec, both user-approved during brainstorming:** Commons-Clause base license is GPL-3.0 (not Apache-2.0 as spec suggested); Trivy uses pnpm only (not npm/yarn as spec's example commands assumed) — Task 8's README explains the pnpm/`--include-dev-deps` interaction.
- **Two open technical risks are resolved empirically inside the plan itself, not assumed:** the `file:` protocol pnpm/Trivy resolution question is verified in Task 7 Step 5; the `libxmljs` Windows build risk is handled by Task 14's try-then-fallback structure.
