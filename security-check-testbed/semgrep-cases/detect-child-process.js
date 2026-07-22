// EXPECTED: detect-child-process
const { exec } = require('child_process');
const express = require('express');
const app = express();

app.post('/run', (req, res) => {
  exec(req.body.cmd, (err, stdout) => {
    res.send(stdout);
  });
});
