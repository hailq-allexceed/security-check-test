// TD-009 / TC64: SQL Injection — nối chuỗi trực tiếp input người dùng vào câu SQL
const express = require("express");
const router = express.Router();
const db = require("../db/connection");
// require("mysql") literal cần thiết trong cùng file để rule SQLi (njsscan node_sqli_injection)
// nhận diện đúng ngữ cảnh — rule dùng pattern-inside chỉ khớp trong cùng file AST.
const mysql = require("mysql");

router.get("/users", (req, res) => {
  // VULNERABLE: string concatenation trực tiếp từ query param vào SQL
  db.query("SELECT * FROM users WHERE id = " + req.query.id, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

module.exports = router;
