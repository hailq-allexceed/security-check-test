// TD-015 / TC70: secret hardcode trực tiếp trong source
// VULNERABLE: dùng jwt.sign() với secret literal — khớp đúng rule chính thức
// javascript.jsonwebtoken.security.jwt-hardcode (đã kiểm chứng, nằm trong --config auto).
const jwt = require("jsonwebtoken");
const AWS_SECRET_KEY = "AKIAIOSFODNN7EXAMPLE";
const DB_PASSWORD = "SuperSecretP@ssw0rd123";

function signSession(payload) {
  return jwt.sign(payload, "hardcoded-jwt-secret-key");
}

module.exports = { AWS_SECRET_KEY, DB_PASSWORD, signSession };
