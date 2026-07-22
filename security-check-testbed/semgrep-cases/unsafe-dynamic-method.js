// EXPECTED: unsafe-dynamic-method
const express = require('express');
const app = express();

const obj = {
  foo() { return 'foo'; },
  bar() { return 'bar'; },
};

app.get('/call', (req, res) => {
  const result = obj[req.query.method]();
  res.send(result);
});
