import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import { Printer, Undo2 } from 'lucide-react'
import { createRefund } from '../../store/slices/refundSlice'
import { markRefunded } from '../../store/slices/orderSlice'
import { Empty, Modal, StatusBadge } from '../../components/ui'
import Receipt from '../../components/Receipt'
import { money, dateTime } from '../../utils/format'

export default function OrdersTable({ orders, loading }) {
  const dispatch = useDispatch()
  const storeName = useSelector((s) => s.auth.user?.store?.name)
  const [open, setOpen] = useState(null)
  const [reason, setReason] = useState('')

  const refund = async () => {
    const res = await dispatch(createRefund({ orderId: open.id, reason }))
    if (createRefund.fulfilled.match(res)) {
      dispatch(markRefunded(open.id))
      toast.success(`Order #${open.id} refunded`)
      setOpen(null)
      setReason('')
    } else toast.error(res.payload)
  }

  return (
    <div className="card overflow-hidden">
      <table className="table">
        <thead>
          <tr><th>Bill #</th><th>Date</th><th>Customer</th><th>Cashier</th><th>Items</th><th>Payment</th><th>Total</th><th>Status</th></tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id} className="cursor-pointer hover:bg-slate-50" onClick={() => setOpen(o)}>
              <td className="font-medium">#{o.id}</td>
              <td>{dateTime(o.createdAt)}</td>
              <td>{o.customer?.fullName || <span className="text-slate-400">Walk-in</span>}</td>
              <td>{o.cashier?.fullName}</td>
              <td>{o.items.reduce((n, i) => n + i.quantity, 0)}</td>
              <td>{o.paymentType}</td>
              <td className="font-medium">{money(o.totalAmount)}</td>
              <td><StatusBadge status={o.status} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      {!loading && orders.length === 0 && <Empty text="No orders found." />}
      {loading && <Empty text="Loading…" />}

      <Modal open={!!open} title={`Order #${open?.id}`} onClose={() => setOpen(null)}>
        {open && (
          <>
            <Receipt order={open} storeName={storeName} />
            <div className="mt-4 space-y-3">
              <button className="btn-outline w-full" onClick={() => window.print()}><Printer className="h-4 w-4" /> Print receipt</button>
              {open.status === 'COMPLETED' && (
                <div className="rounded-lg border border-red-100 bg-red-50 p-3">
                  <input className="input mb-2" placeholder="Refund reason (e.g. damaged item)" value={reason}
                    onChange={(e) => setReason(e.target.value)} />
                  <button className="btn-danger w-full" onClick={refund}><Undo2 className="h-4 w-4" /> Refund {money(open.totalAmount)}</button>
                </div>
              )}
            </div>
          </>
        )}
      </Modal>
    </div>
  )
}
