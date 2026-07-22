// EXPECTED: node-mssql-sqli
const sql = require('mssql');
const express = require('express');
const app = express();

app.get('/user', async (req, res) => {
  const request = new sql.Request();
  const id = req.query.id;
  const result = await request.query('SELECT * FROM users WHERE id = ' + id);
  res.send(result);
});
