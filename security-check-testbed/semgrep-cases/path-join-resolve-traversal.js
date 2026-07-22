// EXPECTED: path-join-resolve-traversal
const path = require('path');
const fs = require('fs');
const express = require('express');
const app = express();

const basePath = __dirname;

app.get('/file/:file', (req, res) => {
  const p = path.join(basePath, req.params.file);
  fs.readFile(p, (err, data) => {
    res.send(data);
  });
});
