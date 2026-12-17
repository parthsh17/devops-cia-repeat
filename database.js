
const Database = require("better-sqlite3");
const fs = require("fs");
const path = require("path");

function createDatabase(dbPath) {
    const directory = path.dirname(dbPath);
    fs.mkdirSync(directory, { recursive: true });

    const db = new Database(dbPath);

    db.pragma("journal_mode = WAL");

    db.exec(`
        CREATE TABLE IF NOT EXISTS menu (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            price REAL NOT NULL
        );

        CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            item TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
    `);

    const count = db.prepare(
        "SELECT COUNT(*) AS total FROM menu"
    ).get();

    if (count.total === 0) {
        const insert = db.prepare(
            "INSERT INTO menu (name, price) VALUES (?, ?)"
        );

        insert.run("Masala Chai", 20);
        insert.run("Ginger Chai", 25);
        insert.run("Elaichi Chai", 30);
        insert.run("Chocolate Chai", 40);
    }

    return db;
}

module.exports = createDatabase;
