// security-check-testbed/zap-cases/routes/info-leak.js
const express = require('express');
const path = require('path');
const serveIndex = require('serve-index');

const router = express.Router();
const root = path.join(__dirname, '..');

// EXPECTED: 40034 .env Information Leak, 40032 .htaccess Information Leak,
// 40035 Hidden File Finder (.bak, .git/HEAD)
router.use(express.static(root, { dotfiles: 'allow' }));

// Fallback for /.git/HEAD: git refuses to track any path under a directory
// literally named ".git" (even with `git add -f` / `update-index --cacheinfo`),
// so the on-disk placeholder created for local testing is untracked and won't
// survive a fresh clone. This route guarantees the leak is reproducible
// regardless of whether the untracked placeholder file is present.
router.get('/.git/HEAD', (req, res) => {
  res.type('text/plain').send('ref: refs/heads/main\n');
});

// EXPECTED: 0 Directory Browsing
router.use('/browse', express.static(path.join(root, 'files')), serveIndex(path.join(root, 'files'), { icons: true }));

// EXPECTED: 20017/10045 Source Code Disclosure -- misconfigured error handler leaks stack trace
process.env.NODE_ENV = 'development';
router.get('/crash', (req, res, next) => {
  try {
    JSON.parse(req.query.payload);
    res.send('ok');
  } catch (e) {
    next(e);
  }
});
router.use((err, req, res, next) => {
  res.status(500).send(`<pre>${err.stack}</pre>`);
});

module.exports = router;
