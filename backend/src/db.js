import { DatabaseSync } from 'node:sqlite'
import { mkdirSync, existsSync } from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import bcrypt from 'bcryptjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DB_DIR = path.join(__dirname, 'data')
export const DB_FILE = path.join(DB_DIR, 'clarity.db')

if (!existsSync(DB_DIR)) {
  mkdirSync(DB_DIR, { recursive: true })
}

export const db = new DatabaseSync(DB_FILE)
db.exec('PRAGMA foreign_keys = ON;')

// In-memory cache matching schema expected by Express routes
export const store = {
  data: {
    users: [],
    categories: [],
    budgets: [],
    transactions: []
  }
}

export function initDb() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      avatar_color TEXT
    );

    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('income', 'expense')),
      color TEXT,
      icon TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS budgets (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      category_id TEXT NOT NULL,
      month TEXT NOT NULL,
      amount REAL NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      category_id TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('income', 'expense')),
      amount REAL NOT NULL,
      date TEXT NOT NULL,
      status TEXT DEFAULT 'completed',
      note TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
    );
  `)

  seedDemoData()
  syncStoreFromDb()
}

function seedDemoData() {
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get().count
  if (userCount > 0) return

  const passwordHash = bcrypt.hashSync('Demo@1234', 10)
  const now = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  const currentMonth = `${now.getFullYear()}-${pad(now.getMonth() + 1)}`
  const d01Str = `${currentMonth}-01`
  const d02Str = `${currentMonth}-02`
  const d04Str = `${currentMonth}-04`
  const d05Str = `${currentMonth}-05`
  const d08Str = `${currentMonth}-08`
  const d12Str = `${currentMonth}-12`

  const insertUser = db.prepare(`
    INSERT INTO users (id, name, email, password_hash, avatar_color)
    VALUES (?, ?, ?, ?, ?)
  `)
  insertUser.run('u_demo', 'Demo User', 'demo@clarity.app', passwordHash, '#1B2A4A')

  const insertCategory = db.prepare(`
    INSERT INTO categories (id, user_id, name, type, color, icon)
    VALUES (?, ?, ?, ?, ?, ?)
  `)

  const categories = [
    ['c_salary', 'u_demo', 'Salary', 'income', '#1E8E6B', 'briefcase'],
    ['c_freelance', 'u_demo', 'Freelance', 'income', '#2C5AA0', 'wallet'],
    ['c_rent', 'u_demo', 'Rent & Housing', 'expense', '#1B2A4A', 'home'],
    ['c_food', 'u_demo', 'Food & Dining', 'expense', '#C97A2B', 'utensils'],
    ['c_transport', 'u_demo', 'Transport', 'expense', '#8A5FBF', 'car'],
    ['c_entertainment', 'u_demo', 'Shopping & Entertainment', 'expense', '#B8433C', 'shopping-bag'],
    ['c_utilities', 'u_demo', 'Utilities', 'expense', '#5B6472', 'zap']
  ]

  for (const c of categories) {
    insertCategory.run(...c)
  }

  const insertBudget = db.prepare(`
    INSERT INTO budgets (id, user_id, category_id, month, amount)
    VALUES (?, ?, ?, ?, ?)
  `)

  const budgets = [
    ['b_rent', 'u_demo', 'c_rent', currentMonth, 15000],
    ['b_food', 'u_demo', 'c_food', currentMonth, 2000],
    ['b_transport', 'u_demo', 'c_transport', currentMonth, 4000],
    ['b_entertainment', 'u_demo', 'c_entertainment', currentMonth, 6000],
    ['b_utilities', 'u_demo', 'c_utilities', currentMonth, 3500]
  ]

  for (const b of budgets) {
    insertBudget.run(...b)
  }

  const insertTx = db.prepare(`
    INSERT INTO transactions (id, user_id, category_id, type, amount, date, status, note)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `)

  const transactions = [
    ['t_inc1', 'u_demo', 'c_salary', 'income', 10000, d01Str, 'completed', 'Monthly Salary'],
    ['t_exp1', 'u_demo', 'c_food', 'expense', 2000, d05Str, 'completed', 'Food & Dining Expense']
  ]

  for (const t of transactions) {
    insertTx.run(...t)
  }
}

export function syncStoreFromDb() {
  const users = db.prepare('SELECT id, name, email, password_hash as passwordHash, avatar_color as avatarColor FROM users').all()
  const categories = db.prepare('SELECT id, user_id as userId, name, type, color, icon FROM categories').all()
  const budgets = db.prepare('SELECT id, user_id as userId, category_id as categoryId, month, amount FROM budgets').all()
  const transactions = db.prepare('SELECT id, user_id as userId, category_id as categoryId, type, amount, date, status, note FROM transactions').all()

  store.data = { users, categories, budgets, transactions }
  return store.data
}

export async function readStore() {
  return syncStoreFromDb()
}

export async function writeStore() {
  // Sync in-memory store.data back to SQLite tables transactionally
  db.exec('BEGIN;')
  try {
    db.prepare('DELETE FROM transactions').run()
    db.prepare('DELETE FROM budgets').run()
    db.prepare('DELETE FROM categories').run()
    db.prepare('DELETE FROM users').run()

    const insUser = db.prepare('INSERT INTO users (id, name, email, password_hash, avatar_color) VALUES (?, ?, ?, ?, ?)')
    for (const u of store.data.users) {
      insUser.run(u.id, u.name, u.email, u.passwordHash, u.avatarColor || '#1B2A4A')
    }

    const insCat = db.prepare('INSERT INTO categories (id, user_id, name, type, color, icon) VALUES (?, ?, ?, ?, ?, ?)')
    for (const c of store.data.categories) {
      insCat.run(c.id, c.userId, c.name, c.type, c.color || '', c.icon || '')
    }

    const insBgt = db.prepare('INSERT INTO budgets (id, user_id, category_id, month, amount) VALUES (?, ?, ?, ?, ?)')
    for (const b of store.data.budgets) {
      insBgt.run(b.id, b.userId, b.categoryId, b.month, Number(b.amount))
    }

    const insTx = db.prepare('INSERT INTO transactions (id, user_id, category_id, type, amount, date, status, note) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    for (const t of store.data.transactions) {
      insTx.run(t.id, t.userId, t.categoryId, t.type, Number(t.amount), t.date, t.status || 'completed', t.note || '')
    }
    db.exec('COMMIT;')
  } catch (err) {
    db.exec('ROLLBACK;')
    throw err
  }
}

export async function initStore() {
  initDb()
}
