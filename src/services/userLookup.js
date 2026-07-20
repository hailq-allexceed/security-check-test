// TD-018 / TC73 — lớp 1: entry point route, nhận input người dùng và truyền xuống lớp dưới
const express = require("express");
const router = express.Router();
const { findUserByRawId } = require("./userRepository");

router.get("/lookup", (req, res) => {
  // input người dùng đi qua 2 lớp hàm trung gian trước khi tới câu query nối chuỗi thật (queryBuilder.js)
  findUserByRawId(req.query.id, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

module.exports = router;
