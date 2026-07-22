// EXPECTED: insecure-object-assign
const express = require('express');
const app = express();

app.post('/merge', (req, res) => {
  const merged = Object.assign({}, req.body);
  res.send(merged);
});
