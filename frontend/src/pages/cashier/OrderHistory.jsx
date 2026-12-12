import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchMyOrders } from '../../store/slices/orderSlice'
import { PageHeader } from '../../components/ui'
import OrdersTable from '../shared/OrdersTable'

export default function OrderHistory() {
  const dispatch = useDispatch()
  const { items, loading } = useSelector((s) => s.orders)
  const [q, setQ] = useState('')

  useEffect(() => { dispatch(fetchMyOrders()) }, [dispatch])

  const filtered = items.filter((o) =>
    !q || String(o.id).includes(q) || (o.customer?.fullName || '').toLowerCase().includes(q.toLowerCase()))

  return (
    <>
      <PageHeader title="Order history" subtitle="Your sales. Open an order to reprint or refund it.">
        <input className="input w-64" placeholder="Search by bill # or customer" value={q} onChange={(e) => setQ(e.target.value)} />
      </PageHeader>
      <OrdersTable orders={filtered} loading={loading} />
    </>
  )
}
