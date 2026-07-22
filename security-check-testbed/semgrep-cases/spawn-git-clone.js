// EXPECTED: spawn-git-clone
const { spawn } = require('child_process');
const express = require('express');
const app = express();

app.post('/clone', (req, res) => {
  spawn('git', ['clone', req.body.repoUrl]);
  res.send('ok');
});
