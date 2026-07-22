// EXPECTED: detect-pseudoRandomBytes
const crypto = require('crypto');

function generateToken() {
  return crypto.pseudoRandomBytes(16).toString('hex');
}

module.exports = { generateToken };
