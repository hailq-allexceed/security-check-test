// EXPECTED: incomplete-sanitization
const express = require('express');
const app = express();

app.post('/clean', (req, res) => {
  const cleaned = req.body.input.replace('<script>', '');
  res.send(cleaned);
});
