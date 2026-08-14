import { DatabaseSync } from 'node:sqlite'
import path from 'path'
import { fileURLToPath } from 'url'
import readline from 'readline'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dbPath = path.join(__dirname, 'data', 'clarity.db')
const db = new DatabaseSync(dbPath)

console.clear()
console.log('========================================================================')
console.log('                 CLARITY SQLITE DATABASE SHELL                          ')
console.log('========================================================================')
console.log(`Database Location: ${dbPath}\n`)
console.log('Quick Shortcuts:')
console.log('  [1] users         - View all registered users')
console.log('  [2] categories    - View all expense/income categories')
console.log('  [3] budgets       - View all monthly budgets')
console.log('  [4] transactions  - View all transactions')
console.log('  [5] report        - View full formatted user-wise report')
console.log('  Or type ANY SQL query (e.g. SELECT * FROM transactions LIMIT 5;)')
console.log('  Type "exit" or "quit" to close.')
console.log('========================================================================\n')

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  prompt: 'clarity-db> '
})

rl.prompt()

rl.on('line', (line) => {
  const query = line.trim()
  if (!query) {
    rl.prompt()
    return
  }

  if (query.toLowerCase() === 'exit' || query.toLowerCase() === 'quit') {
    console.log('Closing database shell. Goodbye!')
    db.close()
    process.exit(0)
  }

  if (query === '1' || query.toLowerCase() === 'users') {
    const rows = db.prepare('SELECT id, name, email, avatar_color FROM users').all()
    console.log(`\n--- USERS (${rows.length}) ---`)
    console.table(rows)
    console.log()
    rl.prompt()
    return
  }

  if (query === '2' || query.toLowerCase() === 'categories') {
    const rows = db.prepare('SELECT c.id, u.name as user, c.name as category, c.type, c.icon FROM categories c JOIN users u ON c.user_id = u.id').all()
    console.log(`\n--- CATEGORIES (${rows.length}) ---`)
    console.table(rows)
    console.log()
    rl.prompt()
    return
  }

  if (query === '3' || query.toLowerCase() === 'budgets') {
    const rows = db.prepare(`
      SELECT b.id, u.name as user, c.name as category, b.month, b.amount 
      FROM budgets b 
      JOIN users u ON b.user_id = u.id 
      JOIN categories c ON b.category_id = c.id
    `).all()
    console.log(`\n--- BUDGETS (${rows.length}) ---`)
    console.table(rows.map(r => ({ ...r, amount: `₹${Number(r.amount).toLocaleString('en-IN')}` })))
    console.log()
    rl.prompt()
    return
  }

  if (query === '4' || query.toLowerCase() === 'transactions') {
    const rows = db.prepare(`
      SELECT t.id, u.name as user, c.name as category, t.type, t.amount, t.date, t.note 
      FROM transactions t 
      JOIN users u ON t.user_id = u.id 
      JOIN categories c ON t.category_id = c.id
      ORDER BY t.date DESC
    `).all()
    console.log(`\n--- TRANSACTIONS (${rows.length}) ---`)
    console.table(rows.map(r => ({ ...r, amount: `₹${Number(r.amount).toLocaleString('en-IN')}` })))
    console.log()
    rl.prompt()
    return
  }

  if (query === '5' || query.toLowerCase() === 'report') {
    const users = db.prepare('SELECT id, name, email FROM users').all()
    for (const u of users) {
      console.log(`\n👤 USER: ${u.name} (${u.email}) [ID: ${u.id}]`)
      console.log('------------------------------------------------------------------------')
      const categories = db.prepare('SELECT id, name, type, icon FROM categories WHERE user_id = ?').all(u.id)
      console.log(`📂 Categories (${categories.length}):`)
      if (categories.length) console.table(categories)
      const budgets = db.prepare('SELECT id, category_id, month, amount FROM budgets WHERE user_id = ?').all(u.id)
      console.log(`🎯 Budgets (${budgets.length}):`)
      if (budgets.length) console.table(budgets)
      const txs = db.prepare('SELECT id, category_id, type, amount, date, note FROM transactions WHERE user_id = ?').all(u.id)
      console.log(`💳 Transactions (${txs.length}):`)
      if (txs.length) console.table(txs)
    }
    console.log()
    rl.prompt()
    return
  }

  if (query.toLowerCase() === '.tables') {
    const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all()
    console.log('\nTables:', tables.map(t => t.name).join(', '), '\n')
    rl.prompt()
    return
  }

  // Execute raw SQL query
  try {
    const sql = query.endsWith(';') ? query.slice(0, -1) : query
    const stmt = db.prepare(sql)
    if (/^\s*(SELECT|PRAGMA|EXPLAIN)/i.test(sql)) {
      const results = stmt.all()
      console.log(`\nQuery Results (${results.length} rows):`)
      if (results.length > 0) {
        console.table(results)
      } else {
        console.log('Empty result set.')
      }
    } else {
      const info = stmt.run()
      console.log('\nQuery executed successfully:', info)
    }
    console.log()
  } catch (err) {
    console.error(`\nSQL Error: ${err.message}\n`)
  }

  rl.prompt()
})
