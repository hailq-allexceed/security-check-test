const express = require('express');
const ejs = require('ejs');
const crypto = require('crypto');
const vm = require('vm');

const router = express.Router();

// EXPECTED: 90035/90036 SSTI (+ Blind)
router.get('/render-template', (req, res) => {
  try {
    const output = ejs.render(req.query.tpl || '');
    res.send(output);
  } catch (e) {
    res.status(500).send(String(e));
  }
});

// EXPECTED: 40048 RCE (React2Shell) -- deserialize via eval/vm
router.get('/deserialize', (req, res) => {
  try {
    const result = vm.runInNewContext('(' + req.query.data + ')', {}, { timeout: 1000 });
    res.json(result);
  } catch (e) {
    res.status(500).send(String(e));
  }
});

// EXPECTED: 90024 Padding Oracle -- different error for invalid padding vs. invalid content
const key = crypto.scryptSync('fixed-demo-key', 'salt', 32);
router.get('/decrypt', (req, res) => {
  const token = req.query.token || '';
  const [ivHex, dataHex] = token.split(':');
  try {
    const iv = Buffer.from(ivHex, 'hex');
    const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
    const decrypted = Buffer.concat([decipher.update(Buffer.from(dataHex, 'hex')), decipher.final()]);
    res.send('decrypted: ' + decrypted.toString('utf8'));
  } catch (e) {
    if (String(e).includes('bad decrypt')) {
      return res.status(400).send('padding error');
    }
    res.status(400).send('generic decryption error');
  }
});

module.exports = router;
