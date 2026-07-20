// TD-015 / TC70: secret hardcode trực tiếp trong source
// VULNERABLE: API key/secret gán cứng dạng chuỗi cố định
const AWS_SECRET_KEY = "AKIAIOSFODNN7EXAMPLE";
const DB_PASSWORD = "SuperSecretP@ssw0rd123";

module.exports = { AWS_SECRET_KEY, DB_PASSWORD };
