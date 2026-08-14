import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts'
import { formatCurrency } from '../../utils/format'
import EmptyState from '../EmptyState'

export default function BudgetBarChart({ data }) {
  if (!data || data.length === 0) {
    return <EmptyState title="No budgets set" description="Create a category budget to compare it against actual spending." />
  }

  const chartData = data.map((d) => ({
    name: d.category?.name,
    Budget: d.budget,
    Actual: d.spent
  }))

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={chartData} margin={{ top: 4, right: 8, left: -12, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E3E7EE" vertical={false} />
        <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#5B6472' }} axisLine={{ stroke: '#E3E7EE' }} tickLine={false} />
        <YAxis tick={{ fontSize: 11, fill: '#5B6472' }} axisLine={false} tickLine={false} />
        <Tooltip formatter={(value) => formatCurrency(value)} contentStyle={{ borderRadius: 8, border: '1px solid #E3E7EE', fontSize: 13 }} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Bar dataKey="Budget" fill="#C9CFDC" radius={[4, 4, 0, 0]} />
        <Bar dataKey="Actual" fill="#1B2A4A" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}
