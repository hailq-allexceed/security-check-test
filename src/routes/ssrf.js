// TD-011 / TC66: SSRF — gọi HTTP request tới URL do người dùng cung cấp, không whitelist domain
const express = require("express");
const axios = require("axios");
const router = express.Router();

router.post("/fetch-preview", async (req, res) => {
  // VULNERABLE: gọi trực tiếp URL từ body, không kiểm tra whitelist domain
  const response = await axios.get(req.body.targetUrl);
  res.json({ data: response.data });
});

module.exports = router;
