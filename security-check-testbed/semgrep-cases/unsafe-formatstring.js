// EXPECTED: unsafe-formatstring
const util = require('util');
const express = require('express');
const app = express();

app.get('/fmt', (req, res) => {
  res.send(util.format(req.query.template, req.query.arg));
});
