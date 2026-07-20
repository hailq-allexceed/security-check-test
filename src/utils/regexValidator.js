// TD-016 / TC71: regex dễ gây catastrophic backtracking áp dụng lên input người dùng
const express = require("express");
const router = express.Router();

// VULNERABLE: pattern (a+)+ kinh điển gây catastrophic backtracking
const re = /(a+)+$/;

router.get("/validate", (req, res) => {
  const isValid = re.test(req.query.input);
  res.json({ isValid });
});

module.exports = router;
