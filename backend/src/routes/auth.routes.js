import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { store, readStore, writeStore } from '../db.js'
import { uid, asyncHandler, publicUser, currentMonthKey } from '../utils/helpers.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

function signToken(user) {
  return jwt.sign({ sub: user.id, email: user.email }, process.env.JWT_SECRET || 'clarity-secret-key-12345', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  })
}

export function validatePasswordComplexity(password) {
  if (!password || password.length < 8) {
    return 'Password must be at least 8 characters long.'
  }
  if (!/[a-z]/.test(password)) {
    return 'Password must contain at least one lowercase letter (a-z).'
  }
  if (!/[A-Z]/.test(password)) {
    return 'Password must contain at least one uppercase letter (A-Z).'
  }
  if (!/[0-9]/.test(password)) {
    return 'Password must contain at least one number (0-9).'
  }
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    return 'Password must contain at least one special character (!@#$%^&*...).'
  }
  return null
}

const PALETTE = ['#1B2A4A', '#2C5AA0', '#C97A2B', '#B8433C', '#1E8E6B', '#8A5FBF', '#5B6472', '#C98A2C']
function colorFor(index, provided) {
  return provided || PALETTE[index % PALETTE.length]
}

// POST /api/auth/register
router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const { name, email, password, categories } = req.body

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'name, email and password are required.', code: 'VALIDATION_ERROR' })
    }

    const passErr = validatePasswordComplexity(password)
    if (passErr) {
      return res.status(400).json({ error: passErr, code: 'WEAK_PASSWORD' })
    }

    await readStore()
    const exists = store.data.users.some((u) => u.email.toLowerCase() === email.toLowerCase())
    if (exists) {
      return res.status(409).json({ error: 'An account with this email already exists.', code: 'EMAIL_TAKEN' })
    }

    const passwordHash = await bcrypt.hash(password, 10)
    const newUser = { id: uid('u'), name, email, passwordHash, avatarColor: req.body.avatarColor || PALETTE[0] }
    store.data.users.push(newUser)

    const month = currentMonthKey()
    const today = new Date().toISOString().slice(0, 10)
    const createdCategories = []
    const createdBudgets = []
    const createdTransactions = []

    const userCategories = Array.isArray(categories) && categories.length > 0 ? categories : [
      { name: 'Monthly Salary', type: 'income', amount: Number(req.body.incomeAmount) || 50000, icon: 'briefcase' },
      { name: 'Food & Dining', type: 'expense', amount: 10000, icon: 'utensils' },
      { name: 'Rent & Housing', type: 'expense', amount: 15000, icon: 'home' },
      { name: 'Utilities', type: 'expense', amount: 4000, icon: 'zap' },
      { name: 'Transport', type: 'expense', amount: 3000, icon: 'car' },
      { name: 'Shopping & Entertainment', type: 'expense', amount: 5000, icon: 'shopping-bag' }
    ]

    for (const [i, c] of userCategories.entries()) {
      if (c.name && ['income', 'expense'].includes(c.type)) {
        const category = {
          id: uid('c'),
          userId: newUser.id,
          name: c.name,
          type: c.type,
          color: colorFor(i, c.color),
          icon: c.icon || (c.type === 'income' ? 'briefcase' : 'utensils')
        }
        store.data.categories.push(category)
        createdCategories.push(category)

        const parsedAmount = Number(c.amount)
        if (!isNaN(parsedAmount) && parsedAmount > 0) {
          if (c.type === 'expense') {
            const budget = { id: uid('b'), userId: newUser.id, categoryId: category.id, month, amount: parsedAmount }
            store.data.budgets.push(budget)
            createdBudgets.push(budget)
          } else if (c.type === 'income') {
            const transaction = {
              id: uid('t'),
              userId: newUser.id,
              categoryId: category.id,
              type: 'income',
              amount: parsedAmount,
              date: today,
              status: 'completed',
              note: `${c.name} (Initial Setup)`
            }
            store.data.transactions.push(transaction)
            createdTransactions.push(transaction)
          }
        }
      }
    }

    await writeStore()

    const token = signToken(newUser)

    res.status(201).json({
      ok: true,
      token,
      user: publicUser(newUser),
      categories: createdCategories,
      budgets: createdBudgets,
      transactions: createdTransactions
    })
  })
)

// POST /api/auth/login
router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { email, password } = req.body
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.', code: 'VALIDATION_ERROR' })
    }

    await readStore()
    const user = store.data.users.find((u) => u.email.toLowerCase() === email.toLowerCase())
    const valid = user ? await bcrypt.compare(password, user.passwordHash) : false

    if (!user || !valid) {
      return res.status(401).json({ error: 'Invalid email or password.', code: 'INVALID_CREDENTIALS' })
    }

    const token = signToken(user)
    res.json({ userId: user.id, name: user.name, email: user.email, avatarColor: user.avatarColor, token })
  })
)

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  res.json({ ok: true })
})

// GET /api/auth/me
router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    await readStore()
    const user = store.data.users.find((u) => u.id === req.user.id)
    if (!user) return res.status(404).json({ error: 'User not found.', code: 'NOT_FOUND' })
    res.json(publicUser(user))
  })
)

export default router
