// EXPECTED: detect-non-literal-require
const express = require('express');
const app = express();

app.get('/load', (req, res) => {
  const mod = require(req.query.module);
  res.send(typeof mod);
});
