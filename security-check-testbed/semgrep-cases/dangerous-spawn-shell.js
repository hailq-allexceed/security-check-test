// EXPECTED: dangerous-spawn-shell
const { spawn } = require('child_process');
const express = require('express');
const app = express();

app.post('/run', (req, res) => {
  spawn(req.body.cmd, { shell: true });
  res.send('ok');
});
