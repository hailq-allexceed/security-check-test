// EXPECTED: node-mysql-sqli
const mysql = require('mysql');
const connection = mysql.createConnection({});
const express = require('express');
const app = express();

app.get('/user', (req, res) => {
  const id = req.query.id;
  connection.query('SELECT * FROM users WHERE id = ' + id, (err, rows) => {
    res.send(rows);
  });
});
