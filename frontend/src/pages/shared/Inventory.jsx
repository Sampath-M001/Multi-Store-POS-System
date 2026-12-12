import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import { Plus, Pencil, Trash2, AlertTriangle } from 'lucide-react'
import { fetchInventory, saveInventory, deleteInventory } from '../../store/slices/inventorySlice'
import { fetchProducts } from '../../store/slices/productSlice'
import { Empty, Field, Modal, PageHeader } from '../../components/ui'
import useBranch from '../../components/useBranch'
import { money, dateTime } from '../../utils/format'

const LOW = 10

export default function Inventory() {
  const dispatch = useDispatch()
  const [branchId, picker] = useBranch()
  const { items, loading } = useSelector((s) => s.inventory)
  const products = useSelector((s) => s.products.items)
  const [q, setQ] = useState('')
  const [onlyLow, setOnlyLow] = useState(false)
  const [editing, setEditing] = useState(null)

  useEffect(() => { dispatch(fetchProducts()) }, [dispatch])
  useEffect(() => { if (branchId) dispatch(fetchInventory(branchId)) }, [dispatch, branchId])

  const rows = useMemo(() => items.filter((r) =>
    (!q || r.product.name.toLowerCase().includes(q.toLowerCase()) || r.product.sku.toLowerCase().includes(q.toLowerCase()))
    && (!onlyLow || r.quantity <= LOW)), [items, q, onlyLow])

  const lowCount = items.filter((r) => r.quantity <= LOW).length
  const notStocked = products.filter((p) => !items.some((r) => r.product.id === p.id))

  const save = async (e) => {
    e.preventDefault()
    const res = await dispatch(saveInventory({ branchId, productId: Number(editing.productId), quantity: Number(editing.quantity) }))
    if (res.error) return toast.error(res.payload)
    toast.success('Stock updated')
    setEditing(null)
  }

  const remove = async (row) => {
    if (!window.confirm(`Remove ${row.product.name} from this branch's inventory?`)) return
    const res = await dispatch(deleteInventory(row.id))
    if (res.error) toast.error(res.payload)
  }

  return (
    <>
      <PageHeader title="Inventory" subtitle="Stock levels for each product in this branch">
        {picker}
        <input className="input w-56" placeholder="Search product" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn-primary" disabled={!branchId} onClick={() => setEditing({ productId: notStocked[0]?.id || '', quantity: 0, isNew: true })}>
          <Plus className="h-4 w-4" /> Add stock
        </button>
      </PageHeader>

      {lowCount > 0 && (
        <button onClick={() => setOnlyLow(!onlyLow)}
          className="mb-4 flex w-full items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-left text-sm text-amber-800">
          <AlertTriangle className="h-4 w-4" />
          {lowCount} product{lowCount > 1 ? 's are' : ' is'} running low (≤ {LOW} left).
          <span className="ml-auto font-medium underline">{onlyLow ? 'Show all' : 'Show only low stock'}</span>
        </button>
      )}

      <div className="card overflow-hidden">
        <table className="table">
          <thead><tr><th>Product</th><th>SKU</th><th>Category</th><th>Price</th><th>In stock</th><th>Updated</th><th></th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="font-medium">{r.product.name}</td>
                <td>{r.product.sku}</td>
                <td>{r.product.category?.name || '-'}</td>
                <td>{money(r.product.sellingPrice)}</td>
                <td>
                  <span className={`badge ${r.quantity <= LOW ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'}`}>{r.quantity}</span>
                </td>
                <td>{dateTime(r.lastUpdated)}</td>
                <td className="text-right">
                  <button className="mr-2 text-slate-400 hover:text-brand-600" onClick={() => setEditing({ productId: r.product.id, quantity: r.quantity, name: r.product.name })}><Pencil className="h-4 w-4" /></button>
                  <button className="text-slate-400 hover:text-red-600" onClick={() => remove(r)}><Trash2 className="h-4 w-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && rows.length === 0 && <Empty text="No stock records." />}
      </div>

      <Modal open={!!editing} title={editing?.isNew ? 'Add product to branch' : `Update stock – ${editing?.name}`} onClose={() => setEditing(null)}>
        {editing && (
          <form onSubmit={save} className="space-y-3">
            {editing.isNew && (
              <Field label="Product">
                <select className="input" required value={editing.productId} onChange={(e) => setEditing({ ...editing, productId: e.target.value })}>
                  {notStocked.length === 0 && <option value="">All products are already stocked</option>}
                  {notStocked.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}
                </select>
              </Field>
            )}
            <Field label="Quantity in stock">
              <input className="input" type="number" min="0" required value={editing.quantity} onChange={(e) => setEditing({ ...editing, quantity: e.target.value })} />
            </Field>
            <button className="btn-primary w-full" disabled={!editing.productId}>Save</button>
          </form>
        )}
      </Modal>
    </>
  )
}
