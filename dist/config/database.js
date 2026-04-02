"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.initializeDatabase = exports.dbAll = exports.dbGet = exports.dbRun = void 0;
const sqlite3_1 = __importDefault(require("sqlite3"));
const path_1 = __importDefault(require("path"));
// For simplicity, we'll keep the database file in the project route or use an in-memory one.
// Let's use a persistent file to simulate real usage
const dbPath = path_1.default.resolve(__dirname, '../../database.sqlite');
const db = new (sqlite3_1.default.verbose()).Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database', err.message);
    }
    else {
        console.log('Connected to the SQLite database.');
    }
});
const dbRun = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.run(sql, params, function (err) {
            if (err) {
                console.error('dbRun error:', err.message, sql, params);
                reject(err);
            }
            else {
                resolve({ id: this.lastID, changes: this.changes });
            }
        });
    });
};
exports.dbRun = dbRun;
const dbGet = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.get(sql, params, (err, row) => {
            if (err) {
                console.error('dbGet error:', err.message, sql, params);
                reject(err);
            }
            else {
                resolve(row);
            }
        });
    });
};
exports.dbGet = dbGet;
const dbAll = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
            if (err) {
                console.error('dbAll error:', err.message, sql, params);
                reject(err);
            }
            else {
                resolve(rows);
            }
        });
    });
};
exports.dbAll = dbAll;
const initializeDatabase = async () => {
    // Create Users table
    await (0, exports.dbRun)(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('Viewer', 'Analyst', 'Admin')),
      status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'inactive')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
    // Create Financial Records table
    await (0, exports.dbRun)(`
    CREATE TABLE IF NOT EXISTS records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      amount REAL NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('income', 'expense')),
      category TEXT NOT NULL,
      date TEXT NOT NULL,
      notes TEXT,
      created_by INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(created_by) REFERENCES users(id) ON DELETE CASCADE
    )
  `);
    // Create an initial admin user if no users exist
    const adminExists = await (0, exports.dbGet)('SELECT id FROM users WHERE username = ?', ['admin']);
    if (!adminExists) {
        // In a real app password should be hashed. Using plain text for mock
        await (0, exports.dbRun)('INSERT INTO users (username, password, role) VALUES (?, ?, ?)', ['admin', 'admin123', 'Admin']);
        console.log('Created default admin user: admin / admin123');
    }
    // Create an initial analyst user
    const analystExists = await (0, exports.dbGet)('SELECT id FROM users WHERE username = ?', ['analyst']);
    if (!analystExists) {
        await (0, exports.dbRun)('INSERT INTO users (username, password, role) VALUES (?, ?, ?)', ['analyst', 'analyst123', 'Analyst']);
        console.log('Created default analyst user: analyst / analyst123');
    }
    // Create an initial viewer user
    const viewerExists = await (0, exports.dbGet)('SELECT id FROM users WHERE username = ?', ['viewer']);
    if (!viewerExists) {
        await (0, exports.dbRun)('INSERT INTO users (username, password, role) VALUES (?, ?, ?)', ['viewer', 'viewer123', 'Viewer']);
        console.log('Created default viewer user: viewer / viewer123');
    }
};
exports.initializeDatabase = initializeDatabase;
