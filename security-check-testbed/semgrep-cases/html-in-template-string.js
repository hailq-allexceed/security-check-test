// EXPECTED: html-in-template-string
const express = require('express');
const app = express();

app.get('/render', (req, res) => {
  const userInput = req.query.name;
  const html = `<div>${userInput}</div>`;
  res.send(html);
});
