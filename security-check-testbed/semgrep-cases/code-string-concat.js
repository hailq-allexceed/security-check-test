// EXPECTED: code-string-concat
const express = require('express');
const app = express();

app.post('/eval', (req, res) => {
  eval("var x = " + req.body.value);
  res.send('ok');
});
