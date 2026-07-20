// TD-009 / TC64: SQL Injection — nối chuỗi trực tiếp input người dùng vào câu SQL
const express = require("express");
const router = express.Router();
const db = require("../db/connection");
// require("mysql2") literal cần thiết trong cùng file để Semgrep official rule
// javascript.lang.security.audit.sqli.node-mysql-sqli nhận diện (taint sink
// yêu cầu require/import mysql|mysql2 cùng file với lời gọi db.query()).
const mysql2 = require("mysql2");

// VULNERABLE: `id` là tham số hàm trần được nối chuỗi trực tiếp vào SQL —
// đúng shape mà taint rule của Semgrep coi là "nguồn" (bare function parameter),
// khác với việc nối `req.query.id` thẳng trong route handler.
function getUserById(id) {
  return db.query("SELECT * FROM users WHERE id = " + id, (err, results) => {
    if (err) throw err;
    return results;
  });
}

router.get("/users", (req, res) => {
  const results = getUserById(req.query.id);
  res.json(results);
});

module.exports = router;
