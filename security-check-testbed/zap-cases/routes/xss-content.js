const express = require('express');
const router = express.Router();

const comments = [];

// EXPECTED: 40012 XSS Reflected
router.get('/greet', (req, res) => {
  res.send('<div>' + req.query.name + '</div>');
});

// EXPECTED: 40014 XSS Persistent
router.post('/comments', (req, res) => {
  comments.push(req.body.comment);
  res.send('stored');
});
router.get('/comments', (req, res) => {
  res.send(comments.map((c) => '<p>' + c + '</p>').join(''));
});

// EXPECTED: 40003 CRLF Injection
router.get('/custom-header', (req, res) => {
  res.setHeader('X-Custom', req.query.value);
  res.send('ok');
});

// EXPECTED: 20019 External Redirect
router.get('/go', (req, res) => {
  res.redirect(req.query.url);
});

// EXPECTED: 10058 GET for POST -- destructive action reachable via GET
const users = { 1: 'alice', 2: 'bob' };
function deleteUser(req, res) {
  const id = req.query.id || (req.body && req.body.id);
  delete users[id];
  res.send('deleted ' + id);
}
router.get('/delete-user', deleteUser);
router.post('/delete-user', deleteUser);

module.exports = router;
