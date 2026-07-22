// EXPECTED: detect-redos
const express = require('express');
const app = express();

const re = /(a+)+$/;

app.get('/check', (req, res) => {
  res.send(String(re.test(req.query.value)));
});
