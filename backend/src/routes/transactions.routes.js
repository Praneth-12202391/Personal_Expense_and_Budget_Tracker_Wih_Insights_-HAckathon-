import { Router } from 'express'
import { store, readStore, writeStore } from '../db.js'
import { uid, asyncHandler, monthKeyOf, budgetStatusFor } from '../utils/helpers.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()
router.use(requireAuth)

// GET /api/transactions — newest first
router.get(
  '/',
  asyncHandler(async (req, res) => {
    await readStore()
    const txns = store.data.transactions
      .filter((t) => t.userId === req.user.id)
      .sort((a, b) => (a.date < b.date ? 1 : -1))
    res.json(txns)
  })
)

// POST /api/transactions/import — bulk CSV / transaction history upload
router.post(
  '/import',
  asyncHandler(async (req, res) => {
    const { items } = req.body
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Array of transaction items is required.', code: 'VALIDATION_ERROR' })
    }

    await readStore()
    const userId = req.user.id
    const userCategories = store.data.categories.filter((c) => c.userId === userId)
    let categoriesCreatedCount = 0
    const importedTxns = []

    const PALETTE = ['#1B2A4A', '#2C5AA0', '#C97A2B', '#B8433C', '#1E8E6B', '#8A5FBF', '#5B6472']

    for (const item of items) {
      const type = (item.type || 'expense').toLowerCase() === 'income' ? 'income' : 'expense'
      const amount = Number(item.amount)
      if (!amount || amount <= 0) continue // skip invalid amounts

      const rawCatName = (item.category || item.categoryName || (type === 'income' ? 'Salary' : 'General')).trim()
      let category = store.data.categories.find(
        (c) => c.userId === userId && c.name.toLowerCase() === rawCatName.toLowerCase()
      )

      if (!category) {
        // Auto-create missing category
        category = {
          id: uid('c'),
          userId,
          name: rawCatName,
          type,
          color: PALETTE[store.data.categories.length % PALETTE.length],
          icon: type === 'income' ? 'briefcase' : 'shopping-bag'
        }
        store.data.categories.push(category)
        userCategories.push(category)
        categoriesCreatedCount++
      }

      const dateStr = item.date && !isNaN(Date.parse(item.date)) ? new Date(item.date).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10)

      const newTxn = {
        id: uid('t'),
        userId,
        type,
        amount,
        categoryId: category.id,
        date: dateStr,
        note: item.note || item.description || 'Imported via CSV',
        status: 'completed'
      }

      store.data.transactions.unshift(newTxn)
      importedTxns.push(newTxn)
    }

    await writeStore()

    res.status(201).json({
      ok: true,
      importedCount: importedTxns.length,
      categoriesCreatedCount,
      transactions: importedTxns
    })
  })
)

// POST /api/transactions
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { type, amount, categoryId, date, note, status } = req.body
    if (!type || !amount || !categoryId || !date) {
      return res.status(400).json({ error: 'type, amount, categoryId and date are required.', code: 'VALIDATION_ERROR' })
    }
    if (!['income', 'expense'].includes(type)) {
      return res.status(400).json({ error: 'type must be "income" or "expense".', code: 'VALIDATION_ERROR' })
    }

    await readStore()
    const category = store.data.categories.find((c) => c.id === categoryId && c.userId === req.user.id)
    if (!category) {
      return res.status(400).json({ error: 'categoryId does not reference a category you own.', code: 'INVALID_CATEGORY' })
    }

    const newTxn = {
      id: uid('t'),
      userId: req.user.id,
      type,
      amount: Number(amount),
      categoryId,
      date,
      note: note || '',
      status: status || 'completed'
    }
    store.data.transactions.unshift(newTxn)
    await writeStore()

    const budgetAlert =
      type === 'expense'
        ? budgetStatusFor({
            categoryId,
            month: monthKeyOf(date),
            transactions: store.data.transactions.filter((t) => t.userId === req.user.id),
            budgets: store.data.budgets.filter((b) => b.userId === req.user.id)
          })
        : null

    res.status(201).json({
      transaction: newTxn,
      budgetAlert: budgetAlert && budgetAlert.level !== 'ok' ? budgetAlert : null
    })
  })
)

// PUT /api/transactions/:id
router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    await readStore()
    const txn = store.data.transactions.find((t) => t.id === req.params.id && t.userId === req.user.id)
    if (!txn) return res.status(404).json({ error: 'Transaction not found.', code: 'NOT_FOUND' })

    const { type, amount, categoryId, date, note, status } = req.body

    if (categoryId !== undefined) {
      const category = store.data.categories.find((c) => c.id === categoryId && c.userId === req.user.id)
      if (!category) {
        return res.status(400).json({ error: 'categoryId does not reference a category you own.', code: 'INVALID_CATEGORY' })
      }
      txn.categoryId = categoryId
    }
    if (type !== undefined) txn.type = type
    if (amount !== undefined) txn.amount = Number(amount)
    if (date !== undefined) txn.date = date
    if (note !== undefined) txn.note = note
    if (status !== undefined) txn.status = status

    await writeStore()

    const budgetAlert =
      txn.type === 'expense'
        ? budgetStatusFor({
            categoryId: txn.categoryId,
            month: monthKeyOf(txn.date),
            transactions: store.data.transactions.filter((t) => t.userId === req.user.id),
            budgets: store.data.budgets.filter((b) => b.userId === req.user.id)
          })
        : null

    res.json({
      transaction: txn,
      budgetAlert: budgetAlert && budgetAlert.level !== 'ok' ? budgetAlert : null
    })
  })
)

// DELETE /api/transactions/:id
router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await readStore()
    const before = store.data.transactions.length
    store.data.transactions = store.data.transactions.filter(
      (t) => !(t.id === req.params.id && t.userId === req.user.id)
    )
    if (store.data.transactions.length === before) {
      return res.status(404).json({ error: 'Transaction not found.', code: 'NOT_FOUND' })
    }
    await writeStore()
    res.json({ ok: true })
  })
)

export default router
