import type {
    LicenseCategory,
    Severity,
    ToolName,
} from './scan-execution.types';

export const SEVERITY_ORDER: readonly Severity[] = [
    'critical',
    'high',
    'medium',
    'low',
    'info',
] as const;

// Bảng quy đổi severity per-tool (02_Database_Design §5 / 03_Technical_Specification §8).
export const SEVERITY_MAP: Record<
    Exclude<ToolName, 'scancode'>,
    Record<string, Severity>
> = {
    trivy: {
        CRITICAL: 'critical',
        HIGH: 'high',
        MEDIUM: 'medium',
        LOW: 'low',
        UNKNOWN: 'info',
    },
    semgrep: { ERROR: 'high', WARNING: 'medium', INFO: 'info' },
    zap: { High: 'high', Medium: 'medium', Low: 'low', Informational: 'info' },
};

// Fallback khi severity gốc không khớp bảng.
export const SEVERITY_FALLBACK: Severity = 'info';

export const LICENSE_FAMILIES: ReadonlyArray<{
    test: RegExp;
    category: LicenseCategory;
}> = [
    // `python` — Python-2.0 (dùng bởi `argparse`...) là BSD-style permissive theo SPDX/ScanCode.
    // `blueoak` — BlueOak-1.0.0 (Blue Oak Council) tương đương MIT/ISC.
    // `wtfpl` — WTFPL là license permissive/public-domain-equivalent theo SPDX,
    // không phải license mơ hồ cần xếp `unknown` (from kadai
    // 2026-08-04-license-classification-and-cwe-catalog-gaps.md).
    {
        test: /^(mit|bsd|apache|isc|unlicense|zlib|python|blueoak|wtfpl)\b/i,
        category: 'permissive',
    },
    // `mpl` — MPL-2.0 là weak/file-level copyleft (khác GPL project-level)
    // nhưng vẫn thuộc nhóm copyleft trong thang phân loại hiện tại.
    { test: /^(gpl|agpl|lgpl|mpl)\b/i, category: 'copyleft' },
    // `proprietary-license` — key ScanCode dùng khi phát hiện text
    // all-rights-reserved/độc quyền trong source — tín hiệu compliance quan
    // trọng, không được gộp vào `unknown` như license thực sự chưa xác định.
    { test: /^proprietary\b/i, category: 'proprietary' },
    // CC0-1.0 (public domain dedication) tạm giữ `unknown` — chưa có category
    // "public-domain" riêng trong `LicenseCategory` (đổi cần migration DB).
    // Không nhầm với license thực sự chưa xác định: CC0 vẫn là license SPDX
    // hợp lệ, chỉ là hệ thống hiện chưa phân biệt được với "unknown" thật.
    //
    // `json` (ScanCode license key, SPDX "JSON") cũng rơi vào `unknown` — đây
    // là known false-positive của ScanCode, không phải quyết định thiếu sót:
    // đã xác nhận qua `docs/project/design/scancode_output.json` rằng key này
    // thường khớp với match_length cực ngắn (2 token) trong file metadata
    // (`package.json`), không phải license text thật trong source. Không lọc
    // bỏ (silent data-loss nếu có package dùng JSON License thật, dù hiếm) và
    // không xếp nhầm vào permissive/copyleft/proprietary — giữ `unknown` là
    // lựa chọn trung thực nhất trong 4 category hiện có.
];

// Ngưỡng tối thiểu `matched_length` (số token ScanCode khớp) để coi 1 license
// detection là đáng tin cậy — dưới ngưỡng này bị lọc khỏi report (không xoá
// khỏi DB, chỉ ẩn khỏi query hiển thị, xem scan-report.service.ts). Dùng
// `matched_length` (không phải `score`/`match_coverage`) vì 2 field này có
// thể = 100 (tối đa) cho match cực ngắn khi rule mẫu ScanCode dùng để so khớp
// cũng ngắn (case đã biết: license key "json", matched_length=2 nhưng
// score=100/match_coverage=100 — xem comment LICENSE_FAMILIES trên). Giá trị
// 5 xác nhận qua thực nghiệm chạy ScanCode thật (scancode-toolkit v33.0.0rc1)
// trên chính source/test code của security-check (false positive quan sát
// được: matched_length 1-5) so với 1 LICENSE file thật (lightningcss,
// MPL-2.0: matched_length 2371) — cách biệt rất lớn. Ngưỡng dựa trên mẫu nhỏ
// (4 file), có thể cần tinh chỉnh khi có thêm dữ liệu thực tế từ nhiều scan
// target khác (from /fix-spec-change Q5).
export const LICENSE_MATCH_MIN_CONFIDENT_LENGTH = 5;

export const OUTPUT_FILES: Record<ToolName, string> = {
    scancode: 'scan_output.json',
    semgrep: 'semgrep_output.json',
    trivy: 'trivy_output.json',
    zap: 'zap_api_report.json',
};

// Tạm hardcode số process song song cho ScanCode — sẽ config hoá khi cần.
export const SCANCODE_PARALLEL_PROCESSES = 5;

// Tên file setup dependency mà scan target có thể cung cấp ở root repo — chạy
// trước Trivy để cải thiện độ chính xác license/dependency detection. Chọn
// file theo OS của server đang chạy backend (không phải OS của repo/dev máy).
export const DEPENDENCY_SETUP_SCRIPT_FILENAME = {
    windows: 'security_dependencies_setup.bat',
    posix: 'security_dependencies_setup.sh',
} as const;

// Cap thời gian activeScan (phút) trong ZAP Automation Framework plan — job
// `report` chỉ chạy SAU KHI activeScan xong, nên phải nhỏ hơn TOOL_TIMEOUT_SEC
// (1200s = 20 phút) để chừa buffer cho job openapi/spider (setup) + report
// (ghi file). Không đặt 0 (unlimited) — xem
// docs/project/design/ScanExecution/features/2026-07-24-zap-autorun-migration.md § Risk Assessment.
export const ZAP_ACTIVE_SCAN_MAX_DURATION_MIN = 15;

// policyDefinition cố định cho MỌI scan target trong ZAP Automation Framework
// plan — tuning ở cấp rule (không hardcode route cụ thể của app nào), nên áp
// dụng an toàn cho mọi target: rule tự bỏ qua nếu route/param liên quan không
// tồn tại. Validated trên diff-doc/security-testbed — xem
// docs/project/design/ScanExecution/features/2026-07-24-zap-autorun-migration.md § QA Clarifications Q1.
export const ZAP_ACTIVE_SCAN_POLICY_RULES = [
    {
        id: 40022,
        name: 'SQL Injection - PostgreSQL (Time Based)',
        threshold: 'low',
        strength: 'high',
    },
    { id: 40026, name: 'Cross Site Scripting (DOM Based)', threshold: 'off' },
] as const;
