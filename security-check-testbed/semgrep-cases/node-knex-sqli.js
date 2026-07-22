// EXPECTED: node-knex-sqli
const knex = require('knex')({ client: 'pg' });
const express = require('express');
const app = express();

app.get('/user', (req, res) => {
  knex.raw('SELECT * FROM users WHERE id = ' + req.query.id).then((r) => res.send(r));
});
