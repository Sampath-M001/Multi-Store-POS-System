import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from 'recharts'
import { money } from '../utils/format'

const PAY_COLORS = { CASH: '#2f6fed', CARD: '#10b981', UPI: '#f59e0b' }

export function DailySalesChart({ data = [] }) {
  const rows = data.map((d) => ({
    day: new Date(d.date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' }),
    sales: Number(d.sales),
  }))
  return (
    <div className="card p-5">
      <h3 className="mb-4 font-semibold text-slate-700">Sales – last 7 days</h3>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={rows}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis dataKey="day" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip formatter={(v) => money(v)} />
          <Bar dataKey="sales" fill="#2f6fed" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export function PaymentChart({ data = {} }) {
  const rows = Object.entries(data).map(([name, value]) => ({ name, value: Number(value) })).filter((r) => r.value > 0)
  const hasData = rows.length > 0
  return (
    <div className="card p-5">
      <h3 className="mb-4 font-semibold text-slate-700">Payment methods (30 days)</h3>
      {hasData ? (
        <ResponsiveContainer width="100%" height={260}>
          <PieChart>
            <Pie data={rows} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={rows.length > 1 ? 3 : 0}>
              {rows.map((r) => <Cell key={r.name} fill={PAY_COLORS[r.name]} />)}
            </Pie>
            <Tooltip formatter={(v) => money(v)} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      ) : (
        <div className="flex h-[260px] items-center justify-center text-sm text-slate-400">No sales yet</div>
      )}
    </div>
  )
}

export function TopProducts({ data = [] }) {
  return (
    <div className="card">
      <h3 className="border-b border-slate-200 px-5 py-4 font-semibold text-slate-700">Top products (30 days)</h3>
      <table className="table">
        <thead><tr><th>Product</th><th>Qty sold</th><th>Revenue</th></tr></thead>
        <tbody>
          {data.length === 0 && <tr><td colSpan={3} className="text-center text-slate-400">No sales yet</td></tr>}
          {data.map((p) => (
            <tr key={p.name}><td>{p.name}</td><td>{p.quantity}</td><td>{money(p.revenue)}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
