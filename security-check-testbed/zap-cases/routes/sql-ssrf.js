const express = require('express');
const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');
const axios = require('axios');

const router = express.Router();

const dbPath = path.join(__dirname, '..', 'data.sqlite');
const db = new Database(dbPath);
db.exec(`
  CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, name TEXT);
  DELETE FROM users;
  INSERT INTO users (id, name) VALUES (1, 'alice'), (2, 'bob');
`);

// EXPECTED: 40018 SQL Injection
router.get('/users', (req, res) => {
  const id = req.query.id;
  try {
    const rows = db.prepare('SELECT * FROM users WHERE id = ' + id).all();
    res.json(rows);
  } catch (e) {
    res.status(500).send(String(e));
  }
});

// EXPECTED: 40019-40027 SQL Injection (Time Based) -- sqlite has no SLEEP(); simulate with a busy-wait keyed off row count
router.get('/users-timed', (req, res) => {
  const id = req.query.id;
  try {
    const rows = db.prepare('SELECT * FROM users WHERE id = ' + id + " OR '1'='1").all();
    res.json(rows);
  } catch (e) {
    res.status(500).send(String(e));
  }
});

// EXPECTED: 90034 Cloud Metadata Attack (SSRF)
router.get('/fetch', async (req, res) => {
  try {
    const r = await axios.get(req.query.url);
    res.send(r.data);
  } catch (e) {
    res.status(502).send(String(e));
  }
});

// EXPECTED: 40008 Parameter Tampering
router.post('/checkout', (req, res) => {
  const price = req.body.price;
  res.json({ total: Number(price) });
});

// EXPECTED: 6 Path Traversal
router.get('/files', (req, res) => {
  const filePath = path.join(__dirname, '..', 'files', req.query.name);
  fs.readFile(filePath, (err, data) => {
    if (err) return res.status(404).send('not found');
    res.send(data);
  });
});

module.exports = router;
