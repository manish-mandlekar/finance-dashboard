import sqlite3 from 'sqlite3';
import path from 'path';
import bcrypt from 'bcrypt';

// For simplicity, we'll keep the database file in the project route or use an in-memory one.
// Let's use a persistent file to simulate real usage
const dbPath = path.resolve(__dirname, '../../database.sqlite');
const db = new (sqlite3.verbose()).Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database', err.message);
  } else {
    console.log('Connected to the SQLite database.');
  }
});

type SQLValue = string | number | null | undefined;

export const dbRun = (sql: string, params: SQLValue[] = []): Promise<{ id: number; changes: number }> => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) {
        console.error('dbRun error:', err.message, sql, params);
        reject(err);
      } else {
        resolve({ id: this.lastID, changes: this.changes });
      }
    });
  });
};

export const dbGet = <T>(sql: string, params: SQLValue[] = []): Promise<T | undefined> => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) {
        console.error('dbGet error:', err.message, sql, params);
        reject(err);
      } else {
        resolve(row as T);
      }
    });
  });
};

export const dbAll = <T>(sql: string, params: SQLValue[] = []): Promise<T[]> => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) {
        console.error('dbAll error:', err.message, sql, params);
        reject(err);
      } else {
        resolve(rows as T[]);
      }
    });
  });
};

export const initializeDatabase = async () => {
  // Create Users table
  await dbRun(`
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
  await dbRun(`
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
  const adminExists = await dbGet<{ id: number }>('SELECT id FROM users WHERE username = ?', ['admin']);
  if (!adminExists) {
    const hashedAdminPassword = await bcrypt.hash('admin123', 10);
    await dbRun('INSERT INTO users (username, password, role) VALUES (?, ?, ?)', ['admin', hashedAdminPassword, 'Admin']);
    console.log('Created default admin user: admin / admin123');
  }

  // Create an initial analyst user
  const analystExists = await dbGet<{ id: number }>('SELECT id FROM users WHERE username = ?', ['analyst']);
  if (!analystExists) {
    const hashedAnalystPassword = await bcrypt.hash('analyst123', 10);
    await dbRun('INSERT INTO users (username, password, role) VALUES (?, ?, ?)', ['analyst', hashedAnalystPassword, 'Analyst']);
    console.log('Created default analyst user: analyst / analyst123');
  }

  // Create an initial viewer user
  const viewerExists = await dbGet<{ id: number }>('SELECT id FROM users WHERE username = ?', ['viewer']);
  if (!viewerExists) {
    const hashedViewerPassword = await bcrypt.hash('viewer123', 10);
    await dbRun('INSERT INTO users (username, password, role) VALUES (?, ?, ?)', ['viewer', hashedViewerPassword, 'Viewer']);
    console.log('Created default viewer user: viewer / viewer123');
  }
};
