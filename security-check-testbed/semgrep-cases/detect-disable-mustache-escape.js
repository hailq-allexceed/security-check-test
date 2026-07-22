// EXPECTED: detect-disable-mustache-escape
const Handlebars = require('handlebars');
const express = require('express');
const app = express();

app.get('/render', (req, res) => {
  const unsafe = new Handlebars.SafeString(req.query.userInput);
  res.send(String(unsafe));
});
