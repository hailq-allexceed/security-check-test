// TD-018 / TC73 — lớp 3: nơi thực sự build câu SQL (nối chuỗi trực tiếp)
const db = require("./connection");

function runUserQuery(rawId, callback) {
  // VULNERABLE thật sự nằm ở đây, nhưng bị che bởi 2 lớp gọi gián tiếp phía trên
  const sql = "SELECT * FROM users WHERE id = " + rawId;
  db.query(sql, callback);
}

module.exports = { runUserQuery };
