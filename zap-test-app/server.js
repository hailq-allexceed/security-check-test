const express = require("express");
const cookieParser = require("cookie-parser");
const sqlite3 = require("sqlite3").verbose();
const fs = require("fs");
const path = require("path");

const app = express();
const db = new sqlite3.Database("./test.db");
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);
fs.writeFileSync(path.join(uploadsDir, "readme.txt"), "This is a public test file.");

app.use(cookieParser());

// Phục vụ openapi.yaml qua HTTP để zap-api-scan.py (-t http://.../openapi.yaml -f openapi) đọc được (TC88)
app.get("/openapi.yaml", (req, res) => {
  res.sendFile(path.join(__dirname, "openapi.yaml"));
});

// NOTE (TC84): không dùng helmet / không set X-Frame-Options, CSP — cố ý để ZAP
// phát hiện "Missing Security Header" baseline.

// Trang chủ — có link tới các endpoint để ZAP crawl mặc định tìm thấy
// (KHÔNG link tới /api/internal/reports (TC88) và /api/account/settings không có link cho phần cần login).
app.get("/", (req, res) => {
  res.send(`
    <html><body>
      <h1>ZAP Test App</h1>
      <ul>
        <li><a href="/api/products?id=1">Products (SQLi target)</a></li>
        <li><a href="/search?q=hello">Search (XSS target)</a></li>
        <li><a href="/redirect?url=/">Redirect (Open Redirect target)</a></li>
        <li><a href="/files?name=readme.txt">Files (Path Traversal target)</a></li>
        <li><a href="/api/data">Data (CORS target)</a></li>
        <li><a href="/api/account/settings">Account Settings (Auth target)</a></li>
      </ul>
    </body></html>
  `);
});

// TC82 / TD-027: SQL Injection — nối chuỗi trực tiếp vào câu SQL thật
app.get("/api/products", (req, res) => {
  const sql = `SELECT * FROM products WHERE id = ${req.query.id}`; // VULNERABLE
  db.all(sql, (err, rows) => {
    if (err) return res.status(500).send("DB error: " + err.message);
    res.json(rows);
  });
});

// TC83 / TD-028: XSS — echo input vào HTML không escape
app.get("/search", (req, res) => {
  res.send(`<html><body><h1>Results for: ${req.query.q}</h1></body></html>`); // VULNERABLE
});

// TC85 / TD-030: Open Redirect — redirect thẳng theo tham số, không whitelist domain
app.get("/redirect", (req, res) => {
  res.redirect(req.query.url); // VULNERABLE
});

// TC86 / TD-031: Path Traversal — đọc file theo tham số không chặn "../"
app.get("/files", (req, res) => {
  const filePath = path.join(uploadsDir, req.query.name); // VULNERABLE: không validate lại filePath có nằm trong uploadsDir không
  fs.readFile(filePath, (err, data) => {
    if (err) return res.status(404).send("Not found");
    res.send(data);
  });
});

// TC87 / TD-032: CORS Misconfiguration
app.get("/api/data", (req, res) => {
  res.set("Access-Control-Allow-Origin", "*");          // VULNERABLE
  res.set("Access-Control-Allow-Credentials", "true");   // VULNERABLE (tổ hợp rủi ro thật)
  res.json({ data: "sensitive-looking payload" });
});

// TC88 / TD-033: endpoint KHÔNG có link HTML nào trỏ tới — chỉ khai báo trong openapi.yaml
app.post("/api/internal/reports", (req, res) => {
  res.json({ status: "report generated", id: 42 });
});

// TC89 / TD-034: endpoint yêu cầu đăng nhập (cookie session)
app.get("/api/account/settings", (req, res) => {
  if (req.cookies.session !== "logged-in") {
    return res.status(401).json({ error: "unauthorized" });
  }
  res.json({ theme: "dark", notifications: true });
});

// Helper để test thủ công TC89 (không phải target của ZAP baseline, chỉ để set cookie khi cần test có-auth)
app.post("/login", (req, res) => {
  res.cookie("session", "logged-in");
  res.json({ status: "ok" });
});

// TC90 / TD-035: endpoint delay rất lâu để test timeout — set delay lớn hơn TOOL_TIMEOUT_ZAP đã cấu hình
app.get("/slow", (req, res) => {
  setTimeout(() => res.send("finally responded"), 10 * 60 * 1000); // 10 phút — thực tế sẽ vượt timeout trước khi tới đây
});

const PORT = process.env.PORT || 3002;
app.listen(PORT, '0.0.0.0', () => console.log(`zap-test-app listening on :${PORT}`));
