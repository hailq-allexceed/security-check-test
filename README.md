Project này dùng để test tool security-check

## Bộ mẫu khai báo license (`license_formats.md`)

Các thư mục dưới đây là source fixtures minh họa từng format khai báo license
mô tả trong [license_formats.md](license_formats.md), để test khả năng detect
license của các tool (ScanCode, Trivy, ...).

| Thư mục | Format | File | Ghi chú |
|---|---|---|---|
| `01-spdx-identifier/` | 1. SPDX License Identifier | `single.js` | `MIT` |
| | | `dual-or.py` | `MIT OR Apache-2.0` |
| | | `and-combo.go` | `Apache-2.0 AND MIT` |
| | | `with-exception.c` | `GPL-2.0-only WITH Classpath-exception-2.0` |
| | | `parens.java` | `MIT AND (Apache-2.0 OR BSD-3-Clause)` |
| | | `licenseref-custom.rb` | `LicenseRef-Company-License` (custom) |
| `02-full-license-header/` | 2. Full License Header | `mit-header.js` | Toàn văn MIT copy vào đầu file |
| | | `apache-header.py` | Boilerplate notice chuẩn của Apache-2.0 |
| `03-short-license-notice/` | 3. Short License Notice | `mit-notice.ts`, `apache-notice.go`, `gplv3-notice.c` | Một dòng, không copy toàn văn |
| `04-license-reference/` | 4. License Reference | `see-license-file.js`, `see-copying.c`, `see-license-md.go` | Chỉ trỏ tới file LICENSE/COPYING |
| `05-license-url/` | 5. URL tới License | `apache-url.java`, `mit-url.rb` | Trỏ tới URL license chính thức |
| `06-custom-proprietary-notice/` | 6. Custom / Proprietary Notice | `all-rights-reserved.js`, `unauthorized-copying.py`, `confidential-proprietary.go` | Không phải SPDX, không phải open source |
| `manifests/` | Ngoài source code (khai báo trong manifest) | `package.json`, `pyproject.toml`, `Cargo.toml`, `pom.xml`, `composer.json`, `example.gemspec`, `Example.nuspec` | Mỗi file là 1 ecosystem |
| `license-files/` | Vị trí LICENSE ở root project | `LICENSE` (MIT, toàn văn), `COPYING` (GPL-3.0, toàn văn), `COPYRIGHT` (proprietary notice) | Toàn văn thật (không rút gọn) để tool detect chính xác |

Toàn văn MIT/Apache-2.0/GPL-3.0 lấy nguyên bản từ SPDX license-list-data và
gnu.org — không tự viết lại, tránh lỗi thiếu đoạn disclaimer làm tool detect
sai/rớt confidence (xem bài học ở Trivy test trước đó: LICENSE bị cắt ngắn thì
`trivy fs --license-full` không match).

## Bộ mẫu false positive (nhắc tên license nhưng không phải khai báo)

Thư mục `07-false-positive-non-license/` chứa các file vô tình có từ/cụm từ
trùng với license format (SPDX id, "See LICENSE", tên MIT/GPL/Apache, URL
license...) nhưng về ngữ nghĩa hoàn toàn KHÔNG phải là khai báo license của
chính file/project đó. Dùng để kiểm tra tool có báo false positive không.

| File | Bối cảnh gây nhầm | Vì sao không phải khai báo license |
|---|---|---|
| `license-plate.js` | từ "license" | Nghĩa là biển số xe, không liên quan bản quyền |
| `mit-institution.py` | từ "MIT" | Viết tắt Massachusetts Institute of Technology, không phải MIT License |
| `software-license-key.go` | từ "License", `ValidateLicense` | License key kích hoạt phần mềm thương mại, không phải license mã nguồn mở |
| `third-party-license-comparison.md` | liệt kê MIT/Apache-2.0/GPL-3.0 | Ghi chú so sánh license của các thư viện THỨ BA đang cân nhắc, không khai báo license của chính project |
| `spdx-parser-test.ts` | chuỗi SPDX expression (`MIT OR Apache-2.0`, `WITH Classpath-exception-2.0`) | Dữ liệu test cho hàm parser, không phải khai báo license của file test |
| `changelog-relicense-history.md` | "Relicensed from GPL-3.0 to MIT" | Ghi chép lịch sử ở changelog, không phản ánh license hiện tại |
| `tutorial-code-fence-example.md` | các dòng `SPDX-License-Identifier: ...` trong code fence | Ví dụ minh họa trong tài liệu hướng dẫn, không áp dụng cho chính file đó |
| `fictional-dialogue.json` | "Unauthorized copying prohibited", "See LICENSE" | Lời thoại nhân vật trong game, không phải thông báo pháp lý |
| `broken-link-checker-fixture.js` | URL `opensource.org/licenses/MIT` | Dữ liệu test cho link-checker, chỉ là 1 URL cần kiểm tra tồn tại, không phải khai báo license |
