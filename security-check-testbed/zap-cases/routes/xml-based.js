const express = require('express');
const libxmljs = require('libxmljs2');
const { DOMParser } = require('@xmldom/xmldom');
const xpath = require('xpath');

const router = express.Router();
router.use(express.text({ type: '*/*' }));

// EXPECTED: 40044 Billion Laughs
router.post('/xml-billion-laughs', (req, res) => {
  try {
    const doc = libxmljs.parseXml(req.body, { noent: true, huge: true });
    res.send(doc.toString());
  } catch (e) {
    res.status(500).send(String(e));
  }
});

// EXPECTED: 90023 XXE
router.post('/xml-xxe', (req, res) => {
  try {
    const doc = libxmljs.parseXml(req.body, { noent: true });
    res.send(doc.toString());
  } catch (e) {
    res.status(500).send(String(e));
  }
});

// EXPECTED: 90017 XSLT Injection -- no XSLT engine wired up; document as
// unimplemented in README rather than faking a transform result.

// EXPECTED: 40009 Server Side Include
router.get('/ssi', (req, res) => {
  const content = req.query.content || '';
  const match = content.match(/<!--#exec cmd="([^"]+)"-->/);
  if (match) {
    const { execSync } = require('child_process');
    try {
      const out = execSync(match[1]).toString();
      return res.send(content.replace(match[0], out));
    } catch (e) {
      return res.status(500).send(String(e));
    }
  }
  res.send(content);
});

// EXPECTED: 90021 XPath Injection
const usersXml = `<users><user id="1" name="alice" secret="s1"/><user id="2" name="bob" secret="s2"/></users>`;
router.get('/xpath-user', (req, res) => {
  const doc = new DOMParser().parseFromString(usersXml, 'text/xml');
  const query = `//user[name='${req.query.name}']`;
  try {
    const nodes = xpath.select(query, doc);
    res.send(nodes.map((n) => n.toString()).join(''));
  } catch (e) {
    res.status(500).send(String(e));
  }
});

module.exports = router;
