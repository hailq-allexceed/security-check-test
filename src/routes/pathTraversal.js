// TD-013 / TC68: Path Traversal — đọc file theo path người dùng cung cấp, không validate/normalize
const express = require("express");
const fs = require("fs");
const path = require("path");
const router = express.Router();

const baseDir = path.join(__dirname, "../../uploads");

router.get("/files", (req, res) => {
  // VULNERABLE: không kiểm tra "../" trong filename
  fs.readFile(path.join(baseDir, req.query.filename), (err, data) => {
    if (err) return res.status(404).json({ error: "not found" });
    res.send(data);
  });
});

module.exports = router;
