// EXPECTED: spawn-shell-true
const { spawn } = require('child_process');
const express = require('express');
const app = express();

app.post('/exec', (req, res) => {
  const userCmd = req.body.cmd;
  spawn(userCmd, { shell: true });
  res.send('ok');
});
