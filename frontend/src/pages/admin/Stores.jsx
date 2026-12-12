import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import { fetchAllStores, changeStoreStatus } from '../../store/slices/storeSlice'
import { Empty, PageHeader, StatusBadge } from '../../components/ui'
import { dateTime } from '../../utils/format'

/** Platform admin: sees every store (tenant) and can block / activate it. */
export default function Stores() {
  const dispatch = useDispatch()
  const { allStores, loading } = useSelector((s) => s.store)

  useEffect(() => { dispatch(fetchAllStores()) }, [dispatch])

  const setStatus = async (id, status) => {
    const res = await dispatch(changeStoreStatus({ id, status }))
    if (res.error) toast.error(res.payload)
    else toast.success(`Store ${status.toLowerCase()}`)
  }

  return (
    <>
      <PageHeader title="All stores" subtitle="Every business using the platform" />
      <div className="card overflow-hidden">
        <table className="table">
          <thead><tr><th>Store</th><th>Type</th><th>Owner</th><th>Contact</th><th>Created</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {allStores.map((s) => (
              <tr key={s.id}>
                <td className="font-medium">{s.name}</td>
                <td>{s.storeType || '-'}</td>
                <td>{s.owner?.fullName}</td>
                <td>{s.email}<div className="text-xs text-slate-400">{s.phone}</div></td>
                <td>{dateTime(s.createdAt)}</td>
                <td><StatusBadge status={s.status} /></td>
                <td className="text-right">
                  {s.status === 'BLOCKED'
                    ? <button className="btn-outline px-3 py-1" onClick={() => setStatus(s.id, 'ACTIVE')}>Activate</button>
                    : <button className="btn-danger px-3 py-1" onClick={() => setStatus(s.id, 'BLOCKED')}>Block</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && allStores.length === 0 && <Empty text="No stores yet." />}
      </div>
    </>
  )
}
