# Test Case cho Security-Check Pipeline (ScanCode / Semgrep CE / Trivy / OWASP ZAP)

## 1. Mục tiêu

Tài liệu này liệt kê đầy đủ các test case để kiểm tra khả năng phát hiện của 4 tool trong pipeline `security-check`, đồng thời cung cấp hướng dẫn cụ thể để Claude Code (hoặc dev) dựng source code test repo tương ứng. Mỗi test case cần đảm bảo:

- **Positive case**: chứa đúng pattern cần phát hiện, tool phải bắt được.
- **Traceable**: đặt tên file/thư mục theo tool + loại case để dễ đối chiếu kết quả scan với danh sách mong đợi (expected findings).
- **Isolated**: mỗi case nên nằm trong 1 file riêng (trừ khi test case yêu cầu kết hợp nhiều điều kiện) để tránh 1 file bị lỗi làm ảnh hưởng phát hiện của case khác.

## 2. Cấu trúc thư mục test repo đề xuất

```
security-check-testbed/
├── package.json                     # chứa các dependency version cũ cho Trivy CVE test
├── scancode-cases/
│   ├── licenses/
│   │   ├── gpl-1.0/LICENSE
│   │   ├── gpl-2.0/LICENSE
│   │   ├── ...
│   │   └── copyright-only/main.js   # có header copyright nhưng không kèm license
│   └── README.md
├── semgrep-cases/
│   ├── code-string-concat.js
│   ├── dangerous-spawn-shell.js
│   ├── ...
│   └── README.md
├── trivy-cases/
│   ├── package.json                 # direct + transitive vulnerable deps
│   └── README.md
└── zap-cases/
    ├── server.js                    # app Express/Node có endpoint lộ từng lỗ hổng
    ├── routes/
    │   ├── env-leak.js
    │   ├── sqli.js
    │   ├── xss-reflected.js
    │   ├── ...
    └── README.md
```

> Ghi chú: `zap-cases` cần là ứng dụng **chạy được** (không chỉ là source tĩnh) vì ZAP là dynamic scanner (DAST) — nó tấn công vào endpoint HTTP thật, không đọc code.

---

## 3. ScanCode — Test Case (License Detection)

ScanCode đọc **nội dung file license / header trong source** để nhận diện license theo SPDX ID. Mỗi case cần 1 thư mục con chứa file `LICENSE` (hoặc header comment trong file source) đúng chuẩn text của license đó.

### 3.1 Cách dựng source

Với mỗi license bên dưới, tạo:

- `scancode-cases/licenses/<slug>/LICENSE`: copy **nguyên văn** license text chuẩn (lấy từ [SPDX license list](https://spdx.org/licenses/) hoặc [choosealicense.com](https://choosealicense.com/appendix/)) — ScanCode match theo nội dung thật, không thể giả lập bằng text rút gọn.
- `scancode-cases/licenses/<slug>/index.js`: 1 file code ngắn có comment header ghi `// SPDX-License-Identifier: <ID>` để test luôn khả năng detect qua header (không chỉ qua file LICENSE).

| #   | License (SPDX ID)                       | Thư mục test                | Ghi chú dựng source                                                                                                                                                                                                                               |
| --- | --------------------------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | GPL-1.0                                 | `licenses/gpl-1.0/`         | Full text GPLv1                                                                                                                                                                                                                                   |
| 2   | GPL-2.0                                 | `licenses/gpl-2.0/`         | Full text GPLv2                                                                                                                                                                                                                                   |
| 3   | GPL-3.0                                 | `licenses/gpl-3.0/`         | Full text GPLv3                                                                                                                                                                                                                                   |
| 4   | AGPL-1.0                                | `licenses/agpl-1.0/`        | Bản AGPL đầu tiên (Affero)                                                                                                                                                                                                                        |
| 5   | AGPL-3.0                                | `licenses/agpl-3.0/`        | Full text AGPLv3                                                                                                                                                                                                                                  |
| 6   | LGPL-2.0                                | `licenses/lgpl-2.0/`        | Full text LGPLv2                                                                                                                                                                                                                                  |
| 7   | LGPL-2.1                                | `licenses/lgpl-2.1/`        | Full text LGPLv2.1                                                                                                                                                                                                                                |
| 8   | LGPL-3.0                                | `licenses/lgpl-3.0/`        | Full text LGPLv3                                                                                                                                                                                                                                  |
| 9   | MPL-1.0                                 | `licenses/mpl-1.0/`         | Full text MPL 1.0                                                                                                                                                                                                                                 |
| 10  | MPL-1.1                                 | `licenses/mpl-1.1/`         | Full text MPL 1.1                                                                                                                                                                                                                                 |
| 11  | MPL-2.0                                 | `licenses/mpl-2.0/`         | Full text MPL 2.0                                                                                                                                                                                                                                 |
| 12  | BUSL-1.1                                | `licenses/busl-1.1/`        | Business Source License (MariaDB/HashiCorp style)                                                                                                                                                                                                 |
| 13  | SSPL-1.0                                | `licenses/sspl-1.0/`        | Server Side Public License (MongoDB)                                                                                                                                                                                                              |
| 14  | Elastic-2.0                             | `licenses/elastic-2.0/`     | Elastic License 2.0                                                                                                                                                                                                                               |
| 15  | CC-BY-NC-1.0                            | `licenses/cc-by-nc-1.0/`    | Creative Commons NC                                                                                                                                                                                                                               |
| 16  | CC-BY-NC-2.0                            | `licenses/cc-by-nc-2.0/`    |                                                                                                                                                                                                                                                   |
| 17  | CC-BY-NC-3.0                            | `licenses/cc-by-nc-3.0/`    |                                                                                                                                                                                                                                                   |
| 18  | CC-BY-NC-4.0                            | `licenses/cc-by-nc-4.0/`    |                                                                                                                                                                                                                                                   |
| 19  | CC-BY-NC-SA-1.0                         | `licenses/cc-by-nc-sa-1.0/` |                                                                                                                                                                                                                                                   |
| 20  | CC-BY-NC-SA-2.0                         | `licenses/cc-by-nc-sa-2.0/` |                                                                                                                                                                                                                                                   |
| 21  | CC-BY-NC-SA-3.0                         | `licenses/cc-by-nc-sa-3.0/` |                                                                                                                                                                                                                                                   |
| 22  | CC-BY-NC-SA-4.0                         | `licenses/cc-by-nc-sa-4.0/` |                                                                                                                                                                                                                                                   |
| 23  | CC-BY-NC-ND-1.0                         | `licenses/cc-by-nc-nd-1.0/` |                                                                                                                                                                                                                                                   |
| 24  | CC-BY-NC-ND-2.0                         | `licenses/cc-by-nc-nd-2.0/` |                                                                                                                                                                                                                                                   |
| 25  | CC-BY-NC-ND-3.0                         | `licenses/cc-by-nc-nd-3.0/` |                                                                                                                                                                                                                                                   |
| 26  | CC-BY-NC-ND-4.0                         | `licenses/cc-by-nc-nd-4.0/` |                                                                                                                                                                                                                                                   |
| 27  | Proprietary                             | `licenses/proprietary/`     | Text tự viết kiểu "All rights reserved. Unauthorized copying..."                                                                                                                                                                                  |
| 28  | Commons-Clause                          | `licenses/commons-clause/`  | Text chuẩn Commons Clause (thường đi kèm 1 license nền, vd Apache-2.0)                                                                                                                                                                            |
| 29  | WTFPL                                   | `licenses/wtfpl/`           | Full text WTFPL (rất ngắn, dễ copy nguyên văn)                                                                                                                                                                                                    |
| 30  | Copyright header nhưng không có license | `licenses/copyright-only/`  | Chỉ có dòng `// Copyright (c) 2026 Company X. All rights reserved.` — không kèm bất kỳ license text/SPDX nào. Test case này để xác nhận ScanCode trả về `license: null` nhưng `copyright: detected`, phục vụ mục "Unknown license" trong báo cáo. |

**Lưu ý quan trọng khi dựng case #27–29 và #30**: đây là các case ScanCode có thể *không* match theo SPDX chuẩn (vì Proprietary/Commons-Clause không phải license text cố định 100%). Nên ghi chú rõ trong README kỳ vọng: "case này dùng để kiểm tra ScanCode có báo `unknown`/`no-license-found` đúng như thiết kế hay không", tránh hiểu nhầm là bug nếu ScanCode không match được tên chính xác.

---

## 4. Semgrep CE — Test Case (SAST Rule Detection)

Mỗi rule cần 1 file `.js` chứa đoạn code **vi phạm chính xác pattern** mà rule đó nhắm tới. Semgrep match theo AST pattern nên code phải đúng cấu trúc cú pháp (biến/tên hàm không quan trọng, nhưng cấu trúc gọi hàm/toán tử phải khớp).

| #   | Rule file                                    | Pattern cần match                                            | Gợi ý code test (đặt trong file cùng tên, đổi đuôi `.js`)                              |
| --- | -------------------------------------------- | ------------------------------------------------------------ | -------------------------------------------------------------------------------------- |
| 1   | `code-string-concat.yaml`                    | `eval()`/`new Function()` nối string user input              | `eval("var x = " + req.body.value);` hoặc `new Function('return ' + req.query.expr)()` |
| 2   | `dangerous-spawn-shell.yaml`                 | `child_process.spawn(cmd, {shell: true})`                    | `spawn(req.body.cmd, { shell: true });`                                                |
| 3   | `detect-non-literal-fs-filename.yaml`        | `fs.readFile` với path động                                  | `fs.readFile(req.query.path, cb);`                                                     |
| 4   | `detect-non-literal-regexp.yaml`             | `new RegExp(userInput)`                                      | `new RegExp(req.query.pattern);`                                                       |
| 5   | `detect-non-literal-require.yaml`            | `require(userInput)`                                         | `require(req.query.module);`                                                           |
| 6   | `detect-redos.yaml`                          | regex pattern `(a+)+` (catastrophic backtracking)            | `const re = /(a+)+$/;`                                                                 |
| 7   | `hardcoded-hmac-key.yaml`                    | HMAC key hardcode                                            | `crypto.createHmac('sha256', 'my-secret-key');`                                        |
| 8   | `incomplete-sanitization.yaml`               | `.replace()` không dùng flag global                          | `input.replace('<script>', '');` (thiếu `/g`)                                          |
| 9   | `md5-used-as-password.yaml`                  | hash password bằng MD5                                       | `crypto.createHash('md5').update(password).digest('hex');`                             |
| 10  | `path-join-resolve-traversal.yaml`           | `path.join(base, req.params.file)` không validate            | `const p = path.join(basePath, req.params.file); fs.readFile(p, cb);`                  |
| 11  | `prototype-pollution-assignment.yaml`        | `obj[key] = value` với key = `__proto__`                     | `obj[req.body.key] = req.body.value;` (key không kiểm tra `__proto__`)                 |
| 12  | `prototype-pollution-loop.yaml`              | merge object bằng loop không check `__proto__`/`constructor` | `for (const k in src) { target[k] = src[k]; }`                                         |
| 13  | `spawn-shell-true.yaml`                      | tương tự #2, khác biến thể                                   | `child_process.spawn(userCmd, { shell: true });`                                       |
| 14  | `node-knex-sqli.yaml`                        | raw query knex string concat                                 | `knex.raw('SELECT * FROM users WHERE id = ' + req.query.id);`                          |
| 15  | `node-mssql-sqli.yaml`                       | raw query mssql string concat                                | `request.query('SELECT * FROM users WHERE id = ' + id);`                               |
| 16  | `node-mysql-sqli.yaml`                       | raw query mysql string concat                                | `connection.query('SELECT * FROM users WHERE id = ' + id);`                            |
| 17  | `node-postgres-sqli.yaml`                    | raw query pg string concat                                   | `client.query('SELECT * FROM users WHERE id = ' + id);`                                |
| 18  | `unknown-value-with-script-tag.yaml`         | render HTML chèn thẳng biến vào `<script>`                   | ``res.send(`<script>${req.query.data}</script>`);``                                    |
| 19  | `unsafe-dynamic-method.yaml`                 | gọi method động theo tên từ input                            | `obj[req.query.method]();`                                                             |
| 20  | `unsafe-formatstring.yaml`                   | `util.format(userInput)`                                     | `util.format(req.query.template, arg);`                                                |
| 21  | `detect-buffer-noassert.yaml`                | `buffer.write(..., noAssert=true)`                           | `buf.write(data, offset, length, 'utf8', true);` (tuỳ API version có tham số noAssert) |
| 22  | `detect-child-process.yaml`                  | dùng `child_process.exec`                                    | `exec(req.body.cmd);`                                                                  |
| 23  | `detect-disable-mustache-escape.yaml`        | tắt escaping Mustache/Handlebars                             | `Handlebars.SafeString(userInput);` hoặc `{{{unescaped}}}` trong template              |
| 24  | `detect-eval-with-expression.yaml`           | `eval(expr)` với expr không phải literal                     | `eval(userExpression);`                                                                |
| 25  | `detect-insecure-websocket.yaml`             | dùng `ws://`                                                 | `const ws = new WebSocket('ws://example.com');`                                        |
| 26  | `detect-no-csrf-before-method-override.yaml` | middleware order sai (method-override trước csrf)            | `app.use(methodOverride()); app.use(csrf());` (thứ tự sai)                             |
| 27  | `detect-pseudoRandomBytes.yaml`              | `crypto.pseudoRandomBytes()` cho token                       | `const token = crypto.pseudoRandomBytes(16).toString('hex');`                          |
| 28  | `html-in-template-string.yaml`               | nối HTML string trực tiếp từ input                           | ``const html = `<div>${userInput}</div>`; res.send(html);``                            |
| 29  | `insecure-object-assign.yaml`                | `Object.assign({}, userInput)`                               | `Object.assign({}, req.body);`                                                         |
| 30  | `spawn-git-clone.yaml`                       | `git clone` với URL từ input                                 | `spawn('git', ['clone', req.body.repoUrl]);`                                           |

**Gợi ý dựng source cho Claude Code**: mỗi file nên có comment `// EXPECTED: <rule-id>` ở đầu file để khi đối chiếu kết quả Semgrep JSON output, có thể tự động map `finding.check_id` với file test tương ứng (dùng cho automation validate coverage sau này).

---

## 5. Trivy — Test Case

Trivy hoạt động trên **file dependency manifest** (`package.json`/`package-lock.json`) chứ không đọc source code trực tiếp, nên test case tập trung vào `trivy-cases/package.json`.

### 5.1 CVE Detection — Direct package

Thêm các dependency version cũ vào `dependencies` của `package.json`:

| Package (version cũ) | CVE            | Severity                       |
| -------------------- | -------------- | ------------------------------ |
| `lodash@4.17.15`     | CVE-2020-8203  | HIGH (Prototype Pollution)     |
| `minimist@1.2.5`     | CVE-2021-44906 | CRITICAL (Prototype Pollution) |
| `axios@0.21.0`       | CVE-2020-28168 | MEDIUM (SSRF)                  |
| `node-fetch@2.6.0`   | CVE-2022-0235  | MEDIUM (Info exposure)         |
| `qs@6.5.2`           | CVE-2022-24999 | HIGH (DoS)                     |

### 5.2 CVE Detection — Transitive package

Các package này cần được kéo vào qua dependency cha (không khai trực tiếp), Trivy phải scan xuyên `package-lock.json` để lần ra:

| Dependency cha                                  | Transitive package | CVE            | Depth (chain)                                     |
| ----------------------------------------------- | ------------------ | -------------- | ------------------------------------------------- |
| `yargs@15.x` (cũ)                               | `y18n`             | CVE-2020-7774  | `yargs → y18n`                                    |
| `chokidar@2.x` (cũ)                             | `glob-parent`      | CVE-2020-28469 | `chokidar → glob-parent`                          |
| `webpack@4.x` (cũ)                              | `postcss`          | CVE-2021-23368 | `webpack → ... → postcss`                         |
| `config@1.x` (hoặc bất kỳ package dùng `rc`)    | `ini`              | CVE-2020-7788  | `config → rc → ini`                               |
| `request` (deprecated)                          | `json-schema`      | CVE-2021-3918  | `request → http-signature → jsprim → json-schema` |
| package CLI dùng `union-value`/`extend-shallow` | `set-value`        | CVE-2021-23440 | `... → union-value → set-value`                   |
| package dùng `chalk`/`wrap-ansi` cũ             | `ansi-regex`       | CVE-2021-3807  | `chalk → ... → ansi-regex`                        |

**Gợi ý dựng source**: viết `package.json` với các version cũ ở trên trong `dependencies`, sau đó chạy `npm install --package-lock-only` (không cần `node_modules` thật) để sinh `package-lock.json` đầy đủ transitive tree — Trivy chỉ cần lock file để phân tích, không cần cài thật.

### 5.3 License Detection (Trivy)

Trivy cũng có thể quét license của các package qua field `license` trong `package.json` của từng dependency (đọc từ `node_modules/<pkg>/package.json` hoặc từ metadata registry). Dùng lại đúng danh sách 26 SPDX ID ở mục 3 để test, nhưng lần này set trực tiếp field `"license"` trong `package.json` giả lập của 1 vài package con, ví dụ:

```json
{
  "name": "fake-gpl-lib",
  "version": "1.0.0",
  "license": "GPL-3.0"
}
```

Tạo các package giả (`trivy-cases/fixtures/fake-<slug>/package.json`) và link vào qua `file:` protocol trong `dependencies` để Trivy đọc được field license khi resolve.

> Lưu ý workflow của Hai: nhớ đảm bảo lệnh `trivy` chạy có flag license scanning bật (`--scanners license` hoặc tương đương), nếu không các case này sẽ luôn cho kết quả 0 finding — đúng như gap đã phát hiện trước đó khi review Trivy/ScanCode output.

---

## 6. OWASP ZAP — Test Case (DAST)

ZAP tấn công vào **HTTP endpoint thật đang chạy**, nên `zap-cases` phải là 1 Express app khởi động được (`node server.js`), mỗi alert cần 1 route riêng cố ý cấu hình sai để expose lỗ hổng tương ứng.

| Alert ID    | Tên                         | Route gợi ý & cách dựng                                                                                                                         |
| ----------- | --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| 40034       | .env Information Leak       | `express.static('.')` serve luôn thư mục gốc chứa file `.env`                                                                                   |
| 40032       | .htaccess Information Leak  | serve static thư mục chứa file `.htaccess`                                                                                                      |
| 30001       | Buffer Overflow             | endpoint dùng native addon nhận buffer không giới hạn độ dài (khó test thật, có thể mock response header để ZAP passive-scan nhận diện pattern) |
| 90034       | Cloud Metadata Attack       | endpoint `/fetch?url=` dùng `axios.get(req.query.url)` không validate, cho phép SSRF tới `169.254.169.254`                                      |
| 90019       | Code Injection              | endpoint PHP/ASP `eval` input — nếu stack là Node, mô phỏng bằng route dùng `vm.runInNewContext(req.query.code)`                                |
| 90020       | Remote OS Command Injection | `exec('ping ' + req.query.host)`                                                                                                                |
| 90037       | RCE (Time Based)            | `exec('ping ' + req.query.host + ' && sleep 5')` — blind injection dùng sleep để detect                                                         |
| 40012       | XSS Reflected               | `res.send('<div>' + req.query.name + '</div>')`                                                                                                 |
| 40014       | XSS Persistent              | lưu `req.body.comment` vào mảng in-memory, render lại không escape ở route khác (GET `/comments`)                                               |
| 40003       | CRLF Injection              | `res.setHeader('X-Custom', req.query.value)` không sanitize `\r\n`                                                                              |
| 0           | Directory Browsing          | `express.static(dir, { index: false })` sai cấu hình → bật autoindex qua thư viện `serve-index`                                                 |
| 40028       | ELMAH Information Leak      | route giả `/elmah.axd` trả về nội dung log giả (case đặc thù .NET, mock để test detection pattern)                                              |
| 40044       | Billion Laughs              | endpoint parse XML dùng parser không disable entity expansion (`libxmljs` với option mặc định)                                                  |
| 20019       | External Redirect           | `res.redirect(req.query.url)` không whitelist domain                                                                                            |
| 30002       | Format String Error         | `console.log(util.format(req.query.fmt))`                                                                                                       |
| 10058       | GET for POST                | route `/delete-user` chấp nhận cả GET để thực hiện hành động ghi/xoá                                                                            |
| 20015       | Heartbleed                  | mock, thường cần OpenSSL version cũ ở tầng TLS — có thể skip hoặc note "cần môi trường TLS riêng"                                               |
| 40035       | Hidden File Finder          | để lộ file `.bak`, `.git/`, `config.old` trong thư mục static                                                                                   |
| 10106       | HTTP Only Site              | server không redirect HTTP→HTTPS (chạy HTTP thuần, không có middleware force HTTPS)                                                             |
| 10047       | HTTPS Content via HTTP      | serve cùng nội dung ở cả 2 port HTTP/HTTPS                                                                                                      |
| 40043       | Log4Shell                   | endpoint log input chứa chuỗi `${jndi:ldap://...}` (mock cho Node, ghi rõ đây là simulate vì Log4Shell là Java-specific)                        |
| 90024       | Padding Oracle              | endpoint decrypt trả lỗi khác nhau giữa padding invalid/valid                                                                                   |
| 40008       | Parameter Tampering         | route `/checkout` tin tưởng `req.body.price` từ client thay vì tính lại server-side                                                             |
| 6           | Path Traversal              | `fs.readFile('./files/' + req.query.name)` không validate `../`                                                                                 |
| 40048       | RCE (React2Shell)           | endpoint deserialize input bằng `eval`/`vm`                                                                                                     |
| 20018       | RCE CVE-2012-1823           | case cụ thể PHP-CGI, note "chỉ áp dụng môi trường PHP, có thể skip nếu testbed Node-only"                                                       |
| 7           | Remote File Include         | route include file từ URL: `require(req.query.moduleUrl)` hoặc fetch rồi eval                                                                   |
| 40009       | Server Side Include         | endpoint render template cho phép cú pháp SSI `<!--#exec cmd="..."-->`                                                                          |
| 90035/90036 | SSTI (+ Blind)              | dùng template engine (ejs/handlebars) render trực tiếp `req.query.tpl`                                                                          |
| 10048       | ShellShock                  | case cụ thể bash version cũ, note "cần môi trường bash cũ, khó tái tạo an toàn — có thể skip"                                                   |
| 20017/10045 | Source Code Disclosure      | route lỗi config trả stack trace/source khi bật `NODE_ENV=development`                                                                          |
| 40045       | Spring4Shell                | chỉ áp dụng Java Spring, note "skip nếu stack không có service Java"                                                                            |
| 40042       | Spring Actuators            | tương tự, chỉ áp dụng nếu có service Spring Boot                                                                                                |
| 40018       | SQL Injection               | endpoint query DB bằng string concat (dùng sqlite/pg driver thật để ZAP active scan phát hiện)                                                  |
| 40019–40027 | SQLi Time Based             | endpoint dùng câu query có thể inject `SLEEP()`/`WAITFOR DELAY` tuỳ DBMS                                                                        |
| 40029       | Trace.axd                   | chỉ áp dụng .NET, note "skip nếu stack Node"                                                                                                    |
| 10104       | User Agent Fuzzer           | passive scan, không cần route riêng — ZAP tự test khi crawl                                                                                     |
| 90021       | XPath Injection             | endpoint query XML bằng XPath ghép string từ input                                                                                              |
| 90017       | XSLT Injection              | endpoint áp dụng XSLT transform với input không sanitize                                                                                        |
| 90023       | XXE                         | endpoint parse XML bật external entity (`libxmljs` với `noent: true`)                                                                           |

**Lưu ý dựng source cho Claude Code**:

- Các case đánh dấu "chỉ áp dụng .NET/PHP/Java" nên tách riêng thành mục "Out of scope cho Node testbed" trong README, không cố ép dựng bằng Node vì sẽ cho kết quả giả (false test).
- App cần chạy thật (`npm start` → cổng cố định, ví dụ `3000`), rồi cấu hình ZAP baseline/full scan trỏ vào `http://localhost:3000`.
- Nên có 1 route `/health` để pipeline xác nhận app đã start xong trước khi ZAP bắt đầu scan (tránh false negative do scan lúc app chưa sẵn sàng).

---

## 7. Hướng dẫn tổng thể cho Claude Code khi dựng source

Khi đưa file này cho Claude Code để sinh testbed thực tế, nên kèm theo các yêu cầu sau trong prompt:

1. **Tạo đúng cấu trúc thư mục** ở mục 2.
2. **Với ScanCode**: lấy license text chuẩn từ nguồn công khai (SPDX/choosealicense), không tự bịa nội dung license — nếu bịa, ScanCode sẽ không match được và case vô nghĩa.
3. **Với Semgrep**: giữ code tối giản, đúng 1 pattern/file, có comment `EXPECTED: <rule-id>` để dễ đối chiếu.
4. **Với Trivy**: sinh `package-lock.json` bằng `npm install --package-lock-only`, không cần cài `node_modules` thật (tiết kiệm thời gian, đủ để Trivy scan).
5. **Với ZAP**: app phải chạy được thật, có route `/health`, và README ghi rõ case nào "out of scope" (đặc thù .NET/PHP/Java) để không tính là false negative khi ZAP không detect được.
6. **Mỗi tool có 1 file `expected-findings.json`** liệt kê case + kết quả kỳ vọng (ID/CVE/rule/license), để sau này viết script so sánh output thật của pipeline `security-check` với kỳ vọng này — phục vụ đo coverage/accuracy của từng tool.
