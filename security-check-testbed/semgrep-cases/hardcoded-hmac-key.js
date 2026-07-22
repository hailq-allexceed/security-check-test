// EXPECTED: hardcoded-hmac-key
const crypto = require('crypto');

function sign(message) {
  return crypto.createHmac('sha256', 'my-secret-key').update(message).digest('hex');
}

module.exports = { sign };
