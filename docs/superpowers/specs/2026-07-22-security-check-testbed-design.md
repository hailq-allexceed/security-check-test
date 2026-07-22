# Security-Check Testbed — Design

## 1. Mục tiêu & phạm vi

Dựng 1 monorepo `security-check-testbed/` trên branch `detection-validation`, chứa fixture cho cả 4 tool (ScanCode, Semgrep CE, Trivy, OWASP ZAP) theo danh sách test case đầy đủ trong [`docs/test-cases-spec.md`](../../test-cases-spec.md).

Đây là nỗ lực **độc lập, không tái sử dụng** 6 branch cũ (`semgrep`, `trivy-test`, `owasp-zap-test`, `scancode-test-pnpm`, `dual-license`, `unknown-licenses`) — các branch đó giữ nguyên làm tham khảo lịch sử, không merge/cherry-pick vào đây.

Tài liệu này chỉ ghi lại các **quyết định** và **điểm lệch so với spec gốc**; danh sách chi tiết từng case (30 license, 30 rule Semgrep, bảng CVE Trivy, bảng alert ZAP) vẫn lấy nguyên từ `docs/test-cases-spec.md` mục 3–6.

## 2. Cấu trúc thư mục

```
security-check-testbed/
├── scancode-cases/
│   ├── licenses/<30 thư mục theo bảng mục 3 của spec>/
│   │   ├── LICENSE       # nguyên văn từ SPDX/choosealicense
│   │   └── index.js       # header // SPDX-License-Identifier: <ID>
│   └── README.md
├── semgrep-cases/
│   ├── <30 file .js, tên = rule file đổi đuôi, theo bảng mục 4>
│   └── README.md
├── trivy-cases/
│   ├── package.json        # pnpm, mọi CVE-test package nằm trong "dependencies"
│   ├── pnpm-lock.yaml      # sinh bằng `pnpm install --lockfile-only`
│   ├── fixtures/fake-<slug>/package.json   # license giả lập (field "license"), link qua "file:" trong deps của package.json gốc
│   ├── expected-findings.json
│   └── README.md
├── zap-cases/
│   ├── server.js            # Express, PORT=3003, có route /health
│   ├── routes/              # 1 route/alert theo bảng mục 6
│   ├── expected-findings.json
│   └── README.md
└── README.md                 # tổng quan, cách chạy từng tool trỏ vào testbed
```

Gộp về 1 vị trí duy nhất cho package.json của Trivy (bản spec gốc liệt kê cả root `package.json` lẫn `trivy-cases/package.json` — chỉ giữ `trivy-cases/package.json`).

## 3. Quyết định theo tool

### ScanCode
- Giữ nguyên 30 case license + case `copyright-only` như spec mục 3.
- Case #27–29 (Proprietary, Commons-Clause, WTFPL) và #30 (copyright-only): README ghi rõ kỳ vọng "ScanCode có thể trả về `unknown`/`no-license-found`" — không tính là bug nếu không match SPDX chính xác.
- **Commons-Clause (#28)**: license nền dùng **GPL-3.0** (khác gợi ý Apache-2.0 của spec gốc).

### Semgrep CE
- Giữ nguyên 30 rule/file theo bảng mục 4, mỗi file có comment `// EXPECTED: <rule-id>` ở đầu.

### Trivy
- Package manager: **pnpm** (không dùng npm/yarn). Lock file sinh bằng `pnpm install --lockfile-only`.
- Tất cả package CVE-test (mục 5.1 direct + 5.2 transitive) khai báo trong `dependencies`, **không dùng `devDependencies`** — vì pnpm không được Trivy hỗ trợ flag `--include-dev-deps` (chỉ npm/yarn/gradle), nên để trong dev sẽ luôn bị ẩn mặc định và case vô nghĩa.
- License fixture (mục 5.3): tạo `fixtures/fake-<slug>/package.json` với field `"license"`, link vào `trivy-cases/package.json` qua `"file:./fixtures/fake-<slug>"`. **Cần verify thực tế** khi dựng: `pnpm install --lockfile-only` có resolve đúng `file:` deps vào `pnpm-lock.yaml` theo cách Trivy đọc được field `license` hay không — nếu không, cần tìm cách khác (vd copy trực tiếp vào `node_modules` giả).
- Lệnh Trivy chạy verify phải bật license scanner (`--scanners vuln,license --license-full`), theo đúng gap đã ghi nhận trước đây.

### OWASP ZAP
- App Express chạy tại **port 3003**, có route `/health`.
- Case SQL Injection (40018): dùng **sqlite qua `better-sqlite3`** (không cần Docker/service ngoài) làm DB thật để active scan phát hiện lỗi thật qua string concat.
- Case XXE (90023) và Billion Laughs (40044): thử **`libxmljs`** trước (đúng theo spec). Nếu build native addon fail trên môi trường Windows của Hai, báo lại để đổi sang thư viện thay thế (vd WASM-based XML parser) — không tự ý đổi trước khi thử.
- **Out of scope — loại hẳn, không mock, chỉ ghi chú trong README `zap-cases/README.md`:**
  - Đặc thù .NET/PHP/Java/bash cũ: Heartbleed (20015), ELMAH (40028), Log4Shell (40043), Spring4Shell (40045), Spring Actuators (40042), ShellShock (10048), Trace.axd (40029), RCE CVE-2012-1823 (20018).
  - Buffer Overflow (30001) — khó test thật với Node, không mock.
  - HTTPS-liên-quan: HTTPS Content via HTTP (10047), HTTP Only Site (10106) — app chỉ chạy HTTP thuần trên port 3003, không dựng thêm HTTPS listener/self-signed cert.

## 4. Verification / expected-findings.json

Mỗi tool có 1 file `expected-findings.json` bám theo **format JSON gốc của tool đó** (không phải schema tự định nghĩa), để giảm công transform khi viết script so sánh tự động với output thật của pipeline `security-check` sau này:
- `scancode-cases/expected-findings.json`: theo shape output ScanCode toolkit (license detections + file paths).
- `semgrep-cases/expected-findings.json`: mảng object rút gọn theo shape finding gốc của Semgrep JSON output (`check_id`, `path`), map 1-1 với comment `// EXPECTED: <rule-id>` trong từng file.
- `trivy-cases/expected-findings.json`: theo shape `trivy ... --format json` (Results[].Vulnerabilities / Licenses).
- `zap-cases/expected-findings.json`: theo shape ZAP alert JSON (pluginId, alert, risk).

## 5. Rủi ro kỹ thuật đã biết trước (không phải quyết định cần hỏi thêm, ghi nhận để xử lý khi build)
- pnpm không hỗ trợ `--include-dev-deps` của Trivy — đã né bằng cách dồn hết vào `dependencies` (mục 3).
- `libxmljs` có thể fail build trên Windows — có kế hoạch fallback (mục 3).
- Chưa xác nhận `file:` deps trong `pnpm-lock.yaml` có được Trivy đọc field `license` hay không — cần verify thực nghiệm trong lúc build, ghi kết quả vào README nếu phát hiện gap.
