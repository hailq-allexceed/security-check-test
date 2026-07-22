// EXPECTED: detect-non-literal-regexp
const express = require('express');
const app = express();

app.get('/match', (req, res) => {
  const re = new RegExp(req.query.pattern);
  res.send(String(re.test(req.query.value)));
});
