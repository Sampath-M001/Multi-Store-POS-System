import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import { Plus, Pencil, Trash2, Star } from 'lucide-react'
import api, { errorMessage } from '../../api/axios'
import { fetchCustomers, createCustomer, updateCustomer, deleteCustomer } from '../../store/slices/customerSlice'
import { Empty, Field, Modal, PageHeader, StatusBadge } from '../../components/ui'
import { money, dateTime } from '../../utils/format'

export default function Customers() {
  const dispatch = useDispatch()
  const role = useSelector((s) => s.auth.user?.role)
  const { items, loading } = useSelector((s) => s.customers)
  const [q, setQ] = useState('')
  const [editing, setEditing] = useState(null)
  const [history, setHistory] = useState(null)

  useEffect(() => {
    const t = setTimeout(() => dispatch(fetchCustomers(q)), 300)
    return () => clearTimeout(t)
  }, [dispatch, q])

  const save = async (e) => {
    e.preventDefault()
    const action = editing.id ? updateCustomer(editing) : createCustomer(editing)
    const res = await dispatch(action)
    if (res.error) return toast.error(res.payload)
    toast.success('Customer saved')
    setEditing(null)
  }

  const remove = async (c) => {
    if (!window.confirm(`Delete ${c.fullName}?`)) return
    const res = await dispatch(deleteCustomer(c.id))
    if (res.error) toast.error(res.payload)
  }

  const openHistory = async (c) => {
    try {
      const { data } = await api.get(`/api/customers/${c.id}/orders`)
      setHistory({ customer: c, orders: data })
    } catch (err) { toast.error(errorMessage(err)) }
  }

  return (
    <>
      <PageHeader title="Customers" subtitle="Customers earn 1 loyalty point for every ₹100 spent">
        <input className="input w-64" placeholder="Search name, phone or email" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn-primary" onClick={() => setEditing({ fullName: '', phone: '', email: '' })}><Plus className="h-4 w-4" /> Add</button>
      </PageHeader>
      <div className="card overflow-hidden">
        <table className="table">
          <thead><tr><th>Name</th><th>Phone</th><th>Email</th><th>Loyalty</th><th>Since</th><th></th></tr></thead>
          <tbody>
            {items.map((c) => (
              <tr key={c.id}>
                <td><button className="font-medium text-brand-600 hover:underline" onClick={() => openHistory(c)}>{c.fullName}</button></td>
                <td>{c.phone || '-'}</td>
                <td>{c.email || '-'}</td>
                <td><span className="inline-flex items-center gap-1"><Star className="h-3 w-3 text-amber-500" />{c.loyaltyPoints}</span></td>
                <td>{dateTime(c.createdAt)}</td>
                <td className="text-right">
                  <button className="mr-2 text-slate-400 hover:text-brand-600" onClick={() => setEditing(c)}><Pencil className="h-4 w-4" /></button>
                  {role !== 'ROLE_CASHIER' && (
                    <button className="text-slate-400 hover:text-red-600" onClick={() => remove(c)}><Trash2 className="h-4 w-4" /></button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && items.length === 0 && <Empty text="No customers yet." />}
      </div>

      <Modal open={!!editing} title={editing?.id ? 'Edit customer' : 'New customer'} onClose={() => setEditing(null)}>
        {editing && (
          <form onSubmit={save} className="space-y-3">
            <Field label="Full name"><input className="input" required value={editing.fullName} onChange={(e) => setEditing({ ...editing, fullName: e.target.value })} /></Field>
            <Field label="Phone"><input className="input" value={editing.phone || ''} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} /></Field>
            <Field label="Email"><input className="input" type="email" value={editing.email || ''} onChange={(e) => setEditing({ ...editing, email: e.target.value })} /></Field>
            <button className="btn-primary w-full">Save</button>
          </form>
        )}
      </Modal>

      <Modal wide open={!!history} title={`${history?.customer.fullName} – purchase history`} onClose={() => setHistory(null)}>
        {history && (
          history.orders.length === 0 ? <Empty text="No purchases yet." /> : (
            <table className="table">
              <thead><tr><th>Bill #</th><th>Date</th><th>Branch</th><th>Total</th><th>Status</th></tr></thead>
              <tbody>
                {history.orders.map((o) => (
                  <tr key={o.id}><td>#{o.id}</td><td>{dateTime(o.createdAt)}</td><td>{o.branch?.name}</td><td>{money(o.totalAmount)}</td><td><StatusBadge status={o.status} /></td></tr>
                ))}
              </tbody>
            </table>
          )
        )}
      </Modal>
    </>
  )
}
