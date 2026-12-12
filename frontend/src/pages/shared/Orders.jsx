import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchBranchOrders } from '../../store/slices/orderSlice'
import { PageHeader } from '../../components/ui'
import useBranch from '../../components/useBranch'
import OrdersTable from './OrdersTable'
import { money } from '../../utils/format'

export default function Orders() {
  const dispatch = useDispatch()
  const [branchId, picker] = useBranch()
  const { items, loading } = useSelector((s) => s.orders)
  const [range, setRange] = useState({ from: '', to: '' })

  useEffect(() => {
    if (branchId) dispatch(fetchBranchOrders({ branchId, ...range }))
  }, [dispatch, branchId, range])

  const total = items.filter((o) => o.status === 'COMPLETED').reduce((s, o) => s + Number(o.totalAmount), 0)

  return (
    <>
      <PageHeader title="Orders" subtitle={`${items.length} orders · ${money(total)} in completed sales`}>
        {picker}
        <input type="date" className="input w-40" value={range.from} onChange={(e) => setRange({ ...range, from: e.target.value })} />
        <input type="date" className="input w-40" value={range.to} onChange={(e) => setRange({ ...range, to: e.target.value })} />
      </PageHeader>
      <OrdersTable orders={items} loading={loading} />
    </>
  )
}
