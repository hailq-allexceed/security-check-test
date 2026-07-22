// EXPECTED: detect-eval-with-expression
const express = require('express');
const app = express();

app.get('/calc', (req, res) => {
  const userExpression = req.query.expr;
  res.send(String(eval(userExpression)));
});
