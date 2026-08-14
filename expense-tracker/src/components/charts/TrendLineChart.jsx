import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts'
import { formatCurrency, monthLabel } from '../../utils/format'

export default function TrendLineChart({ data }) {
  const chartData = (data || []).map((d) => ({
    name: monthLabel(d.month).split(' ')[0].slice(0, 3),
    Income: d.income,
    Expenses: d.expenses
  }))

  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={chartData} margin={{ top: 4, right: 8, left: -12, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E3E7EE" vertical={false} />
        <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#5B6472' }} axisLine={{ stroke: '#E3E7EE' }} tickLine={false} />
        <YAxis tick={{ fontSize: 11, fill: '#5B6472' }} axisLine={false} tickLine={false} />
        <Tooltip formatter={(value) => formatCurrency(value)} contentStyle={{ borderRadius: 8, border: '1px solid #E3E7EE', fontSize: 13 }} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Line type="monotone" dataKey="Income" stroke="#1E8E6B" strokeWidth={2.5} dot={{ r: 3 }} />
        <Line type="monotone" dataKey="Expenses" stroke="#B8433C" strokeWidth={2.5} dot={{ r: 3 }} />
      </LineChart>
    </ResponsiveContainer>
  )
}
