// EXPECTED: detect-buffer-noassert
const express = require('express');
const app = express();

app.post('/write', (req, res) => {
  const buf = Buffer.alloc(16);
  buf.write(req.body.data, 0, req.body.data.length, 'utf8', true);
  res.send('ok');
});
