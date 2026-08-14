import { Router } from 'express'
import { store, readStore, writeStore } from '../db.js'
import { uid, asyncHandler } from '../utils/helpers.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()
router.use(requireAuth)

// GET /api/budgets
router.get(
  '/',
  asyncHandler(async (req, res) => {
    await readStore()
    res.json(store.data.budgets.filter((b) => b.userId === req.user.id))
  })
)

// POST /api/budgets — set a category's planned amount for a given month
// (e.g. rolling a budget forward into a new month). `amount` is always
// supplied by the user; nothing here is inferred or defaulted.
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { categoryId, month, amount } = req.body
    if (!categoryId || !month || amount === undefined) {
      return res.status(400).json({ error: 'categoryId, month and amount are required.', code: 'VALIDATION_ERROR' })
    }

    await readStore()
    const category = store.data.categories.find((c) => c.id === categoryId && c.userId === req.user.id)
    if (!category) {
      return res.status(400).json({ error: 'categoryId does not reference a category you own.', code: 'INVALID_CATEGORY' })
    }

    const existing = store.data.budgets.find((b) => b.categoryId === categoryId && b.month === month && b.userId === req.user.id)
    if (existing) {
      return res.status(409).json({ error: 'A budget for this category and month already exists.', code: 'BUDGET_EXISTS' })
    }

    const newBudget = { id: uid('b'), userId: req.user.id, categoryId, month, amount: Number(amount) }
    store.data.budgets.push(newBudget)
    await writeStore()
    res.status(201).json(newBudget)
  })
)

// PUT /api/budgets/:id
router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    await readStore()
    const budget = store.data.budgets.find((b) => b.id === req.params.id && b.userId === req.user.id)
    if (!budget) return res.status(404).json({ error: 'Budget not found.', code: 'NOT_FOUND' })

    const { categoryId, month, amount } = req.body
    if (categoryId !== undefined) {
      const category = store.data.categories.find((c) => c.id === categoryId && c.userId === req.user.id)
      if (!category) {
        return res.status(400).json({ error: 'categoryId does not reference a category you own.', code: 'INVALID_CATEGORY' })
      }
      budget.categoryId = categoryId
    }
    if (month !== undefined) budget.month = month
    if (amount !== undefined) budget.amount = Number(amount)

    await writeStore()
    res.json(budget)
  })
)

// DELETE /api/budgets/:id
router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await readStore()
    const before = store.data.budgets.length
    store.data.budgets = store.data.budgets.filter((b) => !(b.id === req.params.id && b.userId === req.user.id))
    if (store.data.budgets.length === before) {
      return res.status(404).json({ error: 'Budget not found.', code: 'NOT_FOUND' })
    }
    await writeStore()
    res.json({ ok: true })
  })
)

export default router
