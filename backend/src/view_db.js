import { DatabaseSync } from 'node:sqlite'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dbPath = path.join(__dirname, 'data', 'clarity.db')
const db = new DatabaseSync(dbPath)

console.log('\n========================================================================')
console.log('                 USER-WISE DATABASE REPORT                              ')
console.log('========================================================================\n')

const users = db.prepare('SELECT id, name, email FROM users').all()

if (users.length === 0) {
  console.log('No users found in database.')
}

for (const u of users) {
  console.log(`\n👤 USER: ${u.name} (${u.email}) [ID: ${u.id}]`)
  console.log('------------------------------------------------------------------------')

  // Categories
  const categories = db.prepare('SELECT id, name, type, color, icon FROM categories WHERE user_id = ?').all(u.id)
  const catMap = Object.fromEntries(categories.map((c) => [c.id, c.name]))

  console.log(`📂 Categories (${categories.length}):`)
  if (categories.length > 0) {
    console.table(categories.map((c) => ({ ID: c.id, Name: c.name, Type: c.type, Icon: c.icon })))
  } else {
    console.log('   (No categories)')
  }

  // Budgets
  const budgets = db.prepare('SELECT id, category_id, month, amount FROM budgets WHERE user_id = ?').all(u.id)
  console.log(`\n🎯 Budgets (${budgets.length}):`)
  if (budgets.length > 0) {
    console.table(budgets.map((b) => ({
      ID: b.id,
      Category: catMap[b.category_id] || b.category_id,
      Month: b.month,
      Amount: `₹${b.amount.toLocaleString('en-IN')}`
    })))
  } else {
    console.log('   (No budgets)')
  }

  // Transactions
  const transactions = db.prepare('SELECT id, category_id, type, amount, date, note FROM transactions WHERE user_id = ?').all(u.id)
  console.log(`\n💳 Transactions (${transactions.length}):`)
  if (transactions.length > 0) {
    console.table(transactions.map((t) => ({
      ID: t.id,
      Category: catMap[t.category_id] || t.category_id,
      Type: t.type.toUpperCase(),
      Amount: `₹${t.amount.toLocaleString('en-IN')}`,
      Date: t.date,
      Note: t.note || '-'
    })))
  } else {
    console.log('   (No transactions)')
  }

  console.log('\n========================================================================')
}

db.close()
