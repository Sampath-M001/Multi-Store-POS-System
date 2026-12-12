import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchBranchRefunds } from '../../store/slices/refundSlice'
import { Empty, PageHeader } from '../../components/ui'
import useBranch from '../../components/useBranch'
import { money, dateTime } from '../../utils/format'

export default function Refunds() {
  const dispatch = useDispatch()
  const [branchId, picker] = useBranch()
  const { items, loading } = useSelector((s) => s.refunds)

  useEffect(() => { if (branchId) dispatch(fetchBranchRefunds(branchId)) }, [dispatch, branchId])

  return (
    <>
      <PageHeader title="Refunds" subtitle="Refunds put the items back into stock automatically">{picker}</PageHeader>
      <div className="card overflow-hidden">
        <table className="table">
          <thead><tr><th>Refund #</th><th>Order #</th><th>Date</th><th>By</th><th>Reason</th><th>Method</th><th>Amount</th></tr></thead>
          <tbody>
            {items.map((r) => (
              <tr key={r.id}>
                <td>#{r.id}</td><td>#{r.order?.id}</td><td>{dateTime(r.createdAt)}</td><td>{r.cashier?.fullName}</td>
                <td>{r.reason || '-'}</td><td>{r.paymentType}</td><td className="font-medium text-red-600">{money(r.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && items.length === 0 && <Empty text="No refunds." />}
      </div>
    </>
  )
}
