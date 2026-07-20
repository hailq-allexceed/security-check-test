// TD-012 / TC67: Command Injection — nối input người dùng trực tiếp vào command string
const express = require("express");
const { exec } = require("child_process");
const router = express.Router();

router.get("/ping", (req, res) => {
  // VULNERABLE: nối trực tiếp query param vào command shell
  exec("ping " + req.query.host, (err, stdout, stderr) => {
    if (err) return res.status(500).json({ error: err.message });
    res.send(stdout);
  });
});

module.exports = router;
