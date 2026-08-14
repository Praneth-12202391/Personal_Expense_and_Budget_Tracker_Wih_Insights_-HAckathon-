// ---------------------------------------------------------------------------
// API service layer — connected directly to Express / SQLite backend
// ---------------------------------------------------------------------------
const API_BASE = 'http://localhost:4000/api'
const TOKEN_KEY = 'clarity_token'
const SESSION_KEY = 'clarity_session'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

export function getSession() {
  const raw = localStorage.getItem(SESSION_KEY)
  return raw ? JSON.parse(raw) : null
}

export function setSession(session) {
  if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  else localStorage.removeItem(SESSION_KEY)
}

async function request(path, options = {}) {
  const token = getToken()
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  })

  let data = null
  try {
    data = await res.json()
  } catch {
    data = null
  }

  if (!res.ok) {
    const errorMsg = data?.error || data?.message || `Request failed with status ${res.status}`
    const error = new Error(errorMsg)
    error.status = res.status
    error.code = data?.code
    throw error
  }

  return data
}

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------
export async function login(email, password) {
  const data = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  })

  const session = {
    userId: data.userId,
    name: data.name,
    email: data.email,
    avatarColor: data.avatarColor,
    token: data.token
  }

  setToken(data.token)
  setSession(session)
  return session
}

export async function register({ name, email, password, categories }) {
  const data = await request('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password, categories })
  })
  return data
}

export async function logout() {
  try {
    await request('/auth/logout', { method: 'POST' })
  } catch {
    // Ignore network errors on logout
  } finally {
    setToken(null)
    setSession(null)
  }
  return { ok: true }
}

export async function getCurrentUser() {
  return request('/auth/me')
}

export async function updateProfile(userId, updates) {
  const updatedUser = await request(`/users/${userId}`, {
    method: 'PUT',
    body: JSON.stringify(updates)
  })
  const current = getSession()
  if (current) {
    const nextSession = { ...current, name: updatedUser.name, email: updatedUser.email, avatarColor: updatedUser.avatarColor }
    setSession(nextSession)
  }
  return updatedUser
}

export async function changePassword(userId, currentPassword, newPassword) {
  return request(`/users/${userId}/password`, {
    method: 'PUT',
    body: JSON.stringify({ currentPassword, newPassword })
  })
}

// ---------------------------------------------------------------------------
// Categories
// ---------------------------------------------------------------------------
export async function getCategories() {
  return request('/categories')
}

export async function addCategory(category) {
  return request('/categories', {
    method: 'POST',
    body: JSON.stringify(category)
  })
}

export async function updateCategory(id, updates) {
  return request(`/categories/${id}`, {
    method: 'PUT',
    body: JSON.stringify(updates)
  })
}

export async function deleteCategory(id) {
  return request(`/categories/${id}`, {
    method: 'DELETE'
  })
}

// ---------------------------------------------------------------------------
// Transactions
// ---------------------------------------------------------------------------
export async function getTransactions() {
  return request('/transactions')
}

export async function addTransaction(txn) {
  const res = await request('/transactions', {
    method: 'POST',
    body: JSON.stringify(txn)
  })
  return res.transaction || res
}

export async function importTransactions(items) {
  return request('/transactions/import', {
    method: 'POST',
    body: JSON.stringify({ items })
  })
}

export async function updateTransaction(id, updates) {
  const res = await request(`/transactions/${id}`, {
    method: 'PUT',
    body: JSON.stringify(updates)
  })
  return res.transaction || res
}

export async function deleteTransaction(id) {
  return request(`/transactions/${id}`, {
    method: 'DELETE'
  })
}

// ---------------------------------------------------------------------------
// Budgets
// ---------------------------------------------------------------------------
export async function getBudgets() {
  return request('/budgets')
}

export async function addBudget(budget) {
  return request('/budgets', {
    method: 'POST',
    body: JSON.stringify(budget)
  })
}

export async function updateBudget(id, updates) {
  return request(`/budgets/${id}`, {
    method: 'PUT',
    body: JSON.stringify(updates)
  })
}

export async function deleteBudget(id) {
  return request(`/budgets/${id}`, {
    method: 'DELETE'
  })
}

// ---------------------------------------------------------------------------
// Analytics & Reports
// ---------------------------------------------------------------------------
export async function getDashboard() {
  return request('/dashboard')
}

export async function getInsights(month) {
  const query = month ? `?month=${month}` : ''
  return request(`/insights${query}`)
}

export async function getAISuggestions(month) {
  const query = month ? `?month=${month}` : ''
  return request(`/insights/ai-suggestions${query}`)
}

export async function getReports(limit) {
  const query = limit ? `?limit=${limit}` : ''
  return request(`/reports${query}`)
}

export async function getAlerts(month) {
  const query = month ? `?month=${month}` : ''
  return request(`/alerts${query}`)
}
