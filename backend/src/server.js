import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import morgan from 'morgan'

import { initStore } from './db.js'
import authRoutes from './routes/auth.routes.js'
import userRoutes from './routes/users.routes.js'
import categoryRoutes from './routes/categories.routes.js'
import transactionRoutes from './routes/transactions.routes.js'
import budgetRoutes from './routes/budgets.routes.js'
import analyticsRoutes from './routes/analytics.routes.js'
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js'

const app = express()

app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' }))
app.use(express.json())
app.use(morgan('dev'))

app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/categories', categoryRoutes)
app.use('/api/transactions', transactionRoutes)
app.use('/api/budgets', budgetRoutes)
app.use('/api', analyticsRoutes) // /api/dashboard, /api/insights, /api/reports, /api/alerts

app.use(notFoundHandler)
app.use(errorHandler)

const PORT = process.env.PORT || 4000

initStore()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Clarity backend running on http://localhost:${PORT}`)
      console.log('Database Engine: SQLite (src/data/clarity.db)')
    })
  })
  .catch((err) => {
    console.error('Failed to initialize the data store:', err)
    process.exit(1)
  })
