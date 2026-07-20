// Stub kết nối DB — chỉ để các file trên import hợp lệ, không cần chạy thật
const mysql = require("mysql2");

const connection = mysql.createConnection({
  host: "localhost",
  user: "test",
  password: "test",
  database: "test_db",
});

module.exports = connection;
