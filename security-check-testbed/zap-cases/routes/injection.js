// security-check-testbed/zap-cases/routes/injection.js
const express = require('express');
const vm = require('vm');
const { exec } = require('child_process');
const util = require('util');

const router = express.Router();

// EXPECTED: 90019 Code Injection
router.get('/vm-eval', (req, res) => {
  try {
    const result = vm.runInNewContext(req.query.code, {}, { timeout: 1000 });
    res.send(String(result));
  } catch (e) {
    res.status(500).send(String(e));
  }
});

// EXPECTED: 90020 Remote OS Command Injection
router.get('/ping', (req, res) => {
  exec('ping ' + req.query.host, (err, stdout, stderr) => {
    res.send(stdout || stderr || String(err));
  });
});

// EXPECTED: 90037 RCE (Time Based)
router.get('/ping-timed', (req, res) => {
  exec('ping ' + req.query.host + ' && sleep 5', (err, stdout, stderr) => {
    res.send(stdout || stderr || String(err));
  });
});

// EXPECTED: 30002 Format String Error
router.get('/fmt', (req, res) => {
  res.send(util.format(req.query.fmt));
});

// EXPECTED: 7 Remote File Include
router.get('/include', async (req, res) => {
  try {
    const mod = require(req.query.moduleUrl);
    res.send(typeof mod);
  } catch (e) {
    res.status(500).send(String(e));
  }
});

module.exports = router;
