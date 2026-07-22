// EXPECTED: detect-non-literal-fs-filename
const fs = require('fs');
const express = require('express');
const app = express();

app.get('/read', (req, res) => {
  fs.readFile(req.query.path, (err, data) => {
    res.send(data);
  });
});
