const sqlite3 = require("sqlite3").verbose();
const db = new sqlite3.Database("./test.db");

db.serialize(() => {
  db.run("DROP TABLE IF EXISTS products");
  db.run("CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price REAL)");
  const stmt = db.prepare("INSERT INTO products (id, name, price) VALUES (?, ?, ?)");
  stmt.run(1, "Keyboard", 25.5);
  stmt.run(2, "Mouse", 12.0);
  stmt.run(3, "Monitor", 199.99);
  stmt.finalize();
});

db.close();
console.log("Seeded test.db with 3 products.");
