// EXPECTED: prototype-pollution-assignment
const express = require('express');
const app = express();
const obj = {};

app.post('/set', (req, res) => {
  obj[req.body.key] = req.body.value;
  res.send('ok');
});
