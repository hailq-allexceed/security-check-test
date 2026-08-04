Nếu ý bạn là **license được khai báo trực tiếp trong source code** (để các tool như ScanCode, FOSSology, Licensee, REUSE, GitHub... detect), thì trên thực tế có khoảng **6 format phổ biến**.

---

## 1. SPDX License Identifier (Khuyến nghị hiện nay ⭐⭐⭐⭐⭐)

Đây là chuẩn phổ biến nhất hiện nay.

```java
// SPDX-License-Identifier: MIT
```

```python
# SPDX-License-Identifier: Apache-2.0
```

```c
/* SPDX-License-Identifier: GPL-2.0-only */
```

Hoặc nhiều license:

```text
// SPDX-License-Identifier: MIT OR Apache-2.0
```

```text
// SPDX-License-Identifier: GPL-2.0-only WITH Classpath-exception-2.0
```

Ưu điểm

* Machine-readable
* Rất ngắn
* ScanCode detect gần như tuyệt đối
* GitHub, REUSE, Linux Kernel đều dùng

Đây là format mà SPDX khuyến nghị sử dụng. ([spdx.dev][1])

---

## 2. Full License Header

Toàn bộ nội dung license được copy vào đầu file.

Ví dụ MIT:

```text
Copyright (c) 2025 John Doe

Permission is hereby granted, free of charge,
to any person obtaining a copy...
...
```

Hoặc Apache 2.0

```text
Licensed under the Apache License, Version 2.0
you may not use this file except in compliance...
...
```

Đây là cách cũ nhưng vẫn rất phổ biến.

ScanCode match bằng text fingerprint.

---

## 3. Short License Notice

Không copy toàn bộ license.

Ví dụ

```text
Licensed under the MIT License.
```

hoặc

```text
Released under Apache License 2.0.
```

hoặc

```text
This program is free software under GPLv3.
```

Độ chính xác thấp hơn SPDX.

---

## 4. License Reference

Chỉ tham chiếu đến file LICENSE.

Ví dụ

```text
See LICENSE file.
```

hoặc

```text
See COPYING.
```

hoặc

```text
For license terms see LICENSE.md
```

Rất nhiều project chỉ có dòng này.

---

## 5. URL tới License

Ví dụ

```text
Licensed under the Apache License 2.0

https://www.apache.org/licenses/LICENSE-2.0
```

hoặc

```text
https://opensource.org/licenses/MIT
```

ScanCode cũng nhận diện được khá tốt.

---

## 6. Custom / Proprietary Notice

Ví dụ

```text
Copyright (c) ABC Corporation

All Rights Reserved.
```

hoặc

```text
Unauthorized copying prohibited.
```

hoặc

```text
Confidential and Proprietary.
```

Đây không phải SPDX.

ScanCode thường detect thành:

* Proprietary
* Commercial
* Unknown License
* LicenseRef...

tùy rule.

---

# SPDX Expression

Riêng SPDX còn hỗ trợ nhiều kiểu expression khác nhau.

Ví dụ

License đơn:

```text
MIT
```

Dual License

```text
MIT OR Apache-2.0
```

Nhiều license cùng áp dụng

```text
Apache-2.0 AND MIT
```

Có Exception

```text
GPL-2.0-only WITH Classpath-exception-2.0
```

Có ngoặc

```text
MIT AND (Apache-2.0 OR BSD-3-Clause)
```

Custom License

```text
LicenseRef-Company-License
```

Đây đều là SPDX License Expressions hợp lệ. ([Hướng Dẫn Sử Dụng Bao Bì Python][2])

---

# Ngoài source code

License còn có thể được khai báo ở rất nhiều nơi khác trong project:

| Vị trí                      | Ví dụ                                  |
| --------------------------- | -------------------------------------- |
| LICENSE                     | `LICENSE`, `COPYING`, `COPYRIGHT`      |
| package.json                | `"license": "MIT"`                     |
| pyproject.toml              | `license = "MIT"` hoặc SPDX expression |
| Cargo.toml                  | `license = "MIT OR Apache-2.0"`        |
| pom.xml                     | `<licenses>`                           |
| composer.json               | `"license"`                            |
| gemspec                     | `spec.license`                         |
| NuGet `.nuspec`             | `<license>`                            |
| Header của từng source file | SPDX hoặc full header                  |

---

### Đối với ScanCode

ScanCode thực tế không chỉ detect **một format**. Nó kết hợp nhiều kỹ thuật cùng lúc, bao gồm:

* ✅ SPDX License Identifier (`SPDX-License-Identifier`)
* ✅ Full license text matching
* ✅ License notice matching (ví dụ: "Licensed under the Apache License...")
* ✅ Reference matching ("See LICENSE")
* ✅ URL matching
* ✅ Proprietary notice matching ("All Rights Reserved")
* ✅ Custom rule matching (các rule YAML như bạn đang nghiên cứu)

Đó là lý do ScanCode có thể phát hiện license ngay cả khi source **không hề có dòng `SPDX-License-Identifier`**, miễn là có các đoạn văn bản hoặc thông báo đủ đặc trưng để khớp với cơ sở dữ liệu rule của nó.

[1]: https://spdx.dev/learn/handling-license-info/?utm_source=chatgpt.com "Handling License Info – SPDX"
[2]: https://packaging.python.org/en/latest/specifications/license-expression/?utm_source=chatgpt.com "License Expression - Python Packaging User Guide"
