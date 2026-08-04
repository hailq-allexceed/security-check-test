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
