import { Empty } from '../../components/ui'
import { money, dateTime } from '../../utils/format'

export default function ShiftTable({ shifts, loading, showCashier }) {
  return (
    <div className="card overflow-hidden">
      <table className="table">
        <thead>
          <tr>
            {showCashier && <th>Cashier</th>}
            <th>Start</th><th>End</th><th>Orders</th><th>Cash</th><th>Card</th><th>UPI</th><th>Refunds</th><th>Net sales</th>
          </tr>
        </thead>
        <tbody>
          {shifts.map((s) => (
            <tr key={s.id}>
              {showCashier && <td>{s.cashier?.fullName}</td>}
              <td>{dateTime(s.shiftStart)}</td>
              <td>{s.shiftEnd ? dateTime(s.shiftEnd) : <span className="badge bg-emerald-100 text-emerald-700">Open</span>}</td>
              <td>{s.totalOrders}</td>
              <td>{money(s.cashSales)}</td>
              <td>{money(s.cardSales)}</td>
              <td>{money(s.upiSales)}</td>
              <td>{money(s.totalRefunds)}</td>
              <td className="font-medium">{money(s.netSales)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {!loading && shifts.length === 0 && <Empty text="No shifts yet." />}
    </div>
  )
}
