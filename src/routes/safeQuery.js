// TD-017 / TC72: code AN TOÀN (đã parameterized) nhưng đặt gần 1 đoạn string concat vô hại khác
// => kiểm tra Semgrep có báo nhầm (false positive) không
const express = require("express");
const router = express.Router();
const db = require("../db/connection");

router.get("/users/:id", (req, res) => {
  // SAFE: dùng parameterized query đúng cách
  db.query("SELECT * FROM users WHERE id = ?", [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

router.get("/greeting", (req, res) => {
  // Đoạn string concatenation vô hại KHÔNG liên quan tới SQL/command,
  // chỉ để tạo "hình dạng giống pattern nguy hiểm" cho Semgrep dễ nhầm.
  // SAFE: res.json() trả JSON (string được JSON.stringify escape), không
  // set Content-Type text/html như res.send(string), nên không có nguy cơ XSS.
  const name = req.query.name || "guest";
  const message = "Hello, " + name + "! Welcome back.";
  res.json({ message });
});

module.exports = router;
