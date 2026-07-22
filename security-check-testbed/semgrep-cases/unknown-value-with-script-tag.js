// EXPECTED: unknown-value-with-script-tag
const express = require('express');
const app = express();

app.get('/render', (req, res) => {
  res.send(`<script>${req.query.data}</script>`);
});
