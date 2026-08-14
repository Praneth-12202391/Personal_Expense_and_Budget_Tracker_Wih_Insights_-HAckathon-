// Demo/seed data for the hackathon build.
// This is the ONLY place demo values live — everything else reads through
// the api service layer, so swapping to a real backend later means
// rewriting services/api.js only, not any component.

export const seedUser = {
  id: 'u_1',
  name: 'Aarav Mehta',
  email: 'aarav@example.com',
  password: 'password123', // demo-only, never do this with a real backend
  avatarColor: '#1B2A4A'
}

export const seedCategories = [
  { id: 'c_food', name: 'Food', type: 'expense', color: '#C97A2B', icon: 'utensils' },
  { id: 'c_transport', name: 'Transport', type: 'expense', color: '#2C5AA0', icon: 'car' },
  { id: 'c_shopping', name: 'Shopping', type: 'expense', color: '#B8433C', icon: 'bag' },
  { id: 'c_bills', name: 'Bills', type: 'expense', color: '#5B6472', icon: 'file' },
  { id: 'c_entertainment', name: 'Entertainment', type: 'expense', color: '#8A5FBF', icon: 'film' },
  { id: 'c_healthcare', name: 'Healthcare', type: 'expense', color: '#1E8E6B', icon: 'heart' },
  { id: 'c_education', name: 'Education', type: 'expense', color: '#C98A2C', icon: 'book' },
  { id: 'c_other_exp', name: 'Other', type: 'expense', color: '#9AA2B1', icon: 'dots' },
  { id: 'c_salary', name: 'Salary', type: 'income', color: '#1E8E6B', icon: 'briefcase' },
  { id: 'c_freelance', name: 'Freelance', type: 'income', color: '#2C5AA0', icon: 'laptop' },
  { id: 'c_business', name: 'Business', type: 'income', color: '#1B2A4A', icon: 'building' },
  { id: 'c_investment', name: 'Investment', type: 'income', color: '#C98A2C', icon: 'trending' },
  { id: 'c_other_inc', name: 'Other', type: 'income', color: '#9AA2B1', icon: 'dots' }
]

const pad = (n) => String(n).padStart(2, '0')
const iso = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`

// Build two months of realistic demo transactions ending "today" so the
// dashboard has current-month + last-month data to compare against.
function buildSeedTransactions() {
  const now = new Date()
  const y = now.getFullYear()
  const m = now.getMonth() + 1
  const lastM = m === 1 ? 12 : m - 1
  const lastY = m === 1 ? y - 1 : y

  return [
    // --- current month ---
    { id: 't_01', type: 'income', amount: 50000, categoryId: 'c_salary', date: iso(y, m, 1), note: 'Monthly salary', status: 'completed' },
    { id: 't_02', type: 'expense', amount: 1450, categoryId: 'c_food', date: iso(y, m, 2), note: 'Groceries', status: 'completed' },
    { id: 't_03', type: 'expense', amount: 500, categoryId: 'c_food', date: iso(y, m, 3), note: 'Lunch with team', status: 'completed' },
    { id: 't_04', type: 'expense', amount: 2000, categoryId: 'c_shopping', date: iso(y, m, 4), note: 'New shoes', status: 'completed' },
    { id: 't_05', type: 'expense', amount: 600, categoryId: 'c_transport', date: iso(y, m, 5), note: 'Cab rides', status: 'completed' },
    { id: 't_06', type: 'expense', amount: 1800, categoryId: 'c_bills', date: iso(y, m, 6), note: 'Electricity bill', status: 'completed' },
    { id: 't_07', type: 'income', amount: 6000, categoryId: 'c_freelance', date: iso(y, m, 7), note: 'Logo design gig', status: 'completed' },
    { id: 't_08', type: 'expense', amount: 3500, categoryId: 'c_entertainment', date: iso(y, m, 8), note: 'Concert tickets', status: 'completed' },
    { id: 't_09', type: 'expense', amount: 900, categoryId: 'c_healthcare', date: iso(y, m, 9), note: 'Pharmacy', status: 'completed' },
    { id: 't_10', type: 'expense', amount: 4500, categoryId: 'c_shopping', date: iso(y, m, 11), note: 'Festival shopping', status: 'completed' },
    { id: 't_11', type: 'expense', amount: 2200, categoryId: 'c_transport', date: iso(y, m, 11), note: 'Fuel', status: 'completed' },
    { id: 't_12', type: 'expense', amount: 1200, categoryId: 'c_education', date: iso(y, m, 12), note: 'Online course', status: 'completed' },
    { id: 't_13', type: 'expense', amount: 2000, categoryId: 'c_shopping', date: iso(y, m, 12), note: 'Shopping — over budget', status: 'completed' },
    { id: 't_14', type: 'expense', amount: 500, categoryId: 'c_food', date: iso(y, m, 13), note: 'Lunch', status: 'completed' },

    // --- last month (for trend comparisons) ---
    { id: 't_l1', type: 'income', amount: 44500, categoryId: 'c_salary', date: iso(lastY, lastM, 1), note: 'Monthly salary', status: 'completed' },
    { id: 't_l2', type: 'expense', amount: 3800, categoryId: 'c_food', date: iso(lastY, lastM, 6), note: 'Groceries', status: 'completed' },
    { id: 't_l3', type: 'expense', amount: 2100, categoryId: 'c_shopping', date: iso(lastY, lastM, 9), note: 'Clothes', status: 'completed' },
    { id: 't_l4', type: 'expense', amount: 1900, categoryId: 'c_transport', date: iso(lastY, lastM, 14), note: 'Fuel + cabs', status: 'completed' },
    { id: 't_l5', type: 'expense', amount: 3900, categoryId: 'c_bills', date: iso(lastY, lastM, 17), note: 'Utilities', status: 'completed' },
    { id: 't_l6', type: 'expense', amount: 1300, categoryId: 'c_entertainment', date: iso(lastY, lastM, 20), note: 'Streaming + movies', status: 'completed' },
    { id: 't_l7', type: 'expense', amount: 700, categoryId: 'c_healthcare', date: iso(lastY, lastM, 23), note: 'Checkup', status: 'completed' }
  ]
}

export const seedTransactions = buildSeedTransactions()

function currentMonthKey() {
  const now = new Date()
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}`
}

export const seedBudgets = [
  { id: 'b_food', categoryId: 'c_food', month: currentMonthKey(), amount: 5000 },
  { id: 'b_shopping', categoryId: 'c_shopping', month: currentMonthKey(), amount: 5000 },
  { id: 'b_transport', categoryId: 'c_transport', month: currentMonthKey(), amount: 3000 },
  { id: 'b_bills', categoryId: 'c_bills', month: currentMonthKey(), amount: 2500 },
  { id: 'b_entertainment', categoryId: 'c_entertainment', month: currentMonthKey(), amount: 3000 },
  { id: 'b_healthcare', categoryId: 'c_healthcare', month: currentMonthKey(), amount: 1500 },
  { id: 'b_education', categoryId: 'c_education', month: currentMonthKey(), amount: 2000 }
]
