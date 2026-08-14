import { Router } from 'express'
import { store, readStore, writeStore } from '../db.js'
import { uid, asyncHandler } from '../utils/helpers.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()
router.use(requireAuth)

// GET /api/categories
router.get(
  '/',
  asyncHandler(async (req, res) => {
    await readStore()
    res.json(store.data.categories.filter((c) => c.userId === req.user.id))
  })
)

// POST /api/categories — add a category later (e.g. a new spending area
// the user wants to start tracking). No amount is required here; set a
// budget for it separately via POST /api/budgets once the user decides one.
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { name, type, color, icon } = req.body
    if (!name || !type) {
      return res.status(400).json({ error: 'name and type are required.', code: 'VALIDATION_ERROR' })
    }
    if (!['income', 'expense'].includes(type)) {
      return res.status(400).json({ error: 'type must be "income" or "expense".', code: 'VALIDATION_ERROR' })
    }

    await readStore()
    const newCategory = { id: uid('c'), userId: req.user.id, name, type, color: color || '', icon: icon || '' }
    store.data.categories.push(newCategory)
    await writeStore()
    res.status(201).json(newCategory)
  })
)

// PUT /api/categories/:id
router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    await readStore()
    const category = store.data.categories.find((c) => c.id === req.params.id && c.userId === req.user.id)
    if (!category) return res.status(404).json({ error: 'Category not found.', code: 'NOT_FOUND' })

    const { name, type, color, icon } = req.body
    if (name !== undefined) category.name = name
    if (type !== undefined) category.type = type
    if (color !== undefined) category.color = color
    if (icon !== undefined) category.icon = icon

    await writeStore()
    res.json(category)
  })
)

// DELETE /api/categories/:id — also removes its transactions and budgets so
// the XML file never keeps orphaned entries under a category that's gone.
router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await readStore()
    const before = store.data.categories.length
    store.data.categories = store.data.categories.filter(
      (c) => !(c.id === req.params.id && c.userId === req.user.id)
    )
    if (store.data.categories.length === before) {
      return res.status(404).json({ error: 'Category not found.', code: 'NOT_FOUND' })
    }
    store.data.transactions = store.data.transactions.filter((t) => t.categoryId !== req.params.id)
    store.data.budgets = store.data.budgets.filter((b) => b.categoryId !== req.params.id)

    await writeStore()
    res.json({ ok: true })
  })
)

export default router
