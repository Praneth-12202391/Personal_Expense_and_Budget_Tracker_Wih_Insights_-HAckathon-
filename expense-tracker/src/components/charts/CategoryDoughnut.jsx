import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'
import { formatCurrency } from '../../utils/format'
import EmptyState from '../EmptyState'

export default function CategoryDoughnut({ data }) {
  if (!data || data.length === 0) {
    return <EmptyState title="No expenses yet" description="Add a transaction to see the category breakdown." />
  }

  const chartData = data.map((d) => ({ name: d.category.name, value: d.value, color: d.category.color }))

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <ResponsiveContainer width={200} height={200}>
        <PieChart>
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            innerRadius={55}
            outerRadius={90}
            paddingAngle={2}
            stroke="none"
          >
            {chartData.map((entry, i) => (
              <Cell key={i} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip formatter={(value) => formatCurrency(value)} />
        </PieChart>
      </ResponsiveContainer>
      <div className="flex-1 w-full space-y-2">
        {chartData.map((d, i) => (
          <div key={i} className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} />
              <span className="text-ink-muted">{d.name}</span>
            </div>
            <span className="figure font-medium">{formatCurrency(d.value)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
