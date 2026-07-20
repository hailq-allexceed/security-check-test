// TD-014 / TC69: sử dụng eval() trực tiếp trên input không tin cậy
const express = require("express");
const router = express.Router();

router.post("/calculate", (req, res) => {
  // VULNERABLE: eval() trên input người dùng
  const result = eval(req.body.expression);
  res.json({ result });
});

module.exports = router;
