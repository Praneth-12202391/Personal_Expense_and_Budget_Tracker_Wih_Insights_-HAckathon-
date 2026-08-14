import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { store, readStore, writeStore } from '../db.js'
import { asyncHandler, publicUser } from '../utils/helpers.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()
router.use(requireAuth)

function findOwnUserOr403(req, res) {
  if (req.params.id !== req.user.id) {
    res.status(403).json({ error: 'You can only modify your own profile.', code: 'FORBIDDEN' })
    return null
  }
  const user = store.data.users.find((u) => u.id === req.user.id)
  if (!user) {
    res.status(404).json({ error: 'User not found.', code: 'NOT_FOUND' })
    return null
  }
  return user
}

// PUT /api/users/:id — update profile (name, email, avatarColor)
router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    await readStore()
    const user = findOwnUserOr403(req, res)
    if (!user) return

    const { name, email, avatarColor } = req.body
    if (email && email.toLowerCase() !== user.email.toLowerCase()) {
      const taken = store.data.users.some(
        (u) => u.id !== user.id && u.email.toLowerCase() === email.toLowerCase()
      )
      if (taken) {
        return res.status(409).json({ error: 'An account with this email already exists.', code: 'EMAIL_TAKEN' })
      }
    }

    if (name !== undefined) user.name = name
    if (email !== undefined) user.email = email
    if (avatarColor !== undefined) user.avatarColor = avatarColor

    await writeStore()
    res.json(publicUser(user))
  })
)

// PUT /api/users/:id/password — change password
router.put(
  '/:id/password',
  asyncHandler(async (req, res) => {
    await readStore()
    const user = findOwnUserOr403(req, res)
    if (!user) return

    const { currentPassword, newPassword } = req.body
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'currentPassword and newPassword are required.', code: 'VALIDATION_ERROR' })
    }

    const valid = await bcrypt.compare(currentPassword, user.passwordHash)
    if (!valid) {
      return res.status(401).json({ error: 'Current password is incorrect.', code: 'WRONG_PASSWORD' })
    }

    user.passwordHash = await bcrypt.hash(newPassword, 10)
    await writeStore()
    res.json({ ok: true })
  })
)

export default router
