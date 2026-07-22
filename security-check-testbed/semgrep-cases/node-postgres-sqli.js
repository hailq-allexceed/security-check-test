// EXPECTED: node-postgres-sqli
const { Client } = require('pg');
const client = new Client();
const express = require('express');
const app = express();

app.get('/user', (req, res) => {
  const id = req.query.id;
  client.query('SELECT * FROM users WHERE id = ' + id).then((r) => res.send(r.rows));
});
