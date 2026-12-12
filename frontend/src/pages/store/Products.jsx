import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { fetchProducts, createProduct, updateProduct, deleteProduct } from '../../store/slices/productSlice'
import { fetchCategories } from '../../store/slices/categorySlice'
import { Empty, Field, Modal, PageHeader } from '../../components/ui'
import { money } from '../../utils/format'

const blank = { name: '', sku: '', brand: '', description: '', imageUrl: '', mrp: '', sellingPrice: '', categoryId: '' }

export default function Products() {
  const dispatch = useDispatch()
  const { items, loading } = useSelector((s) => s.products)
  const categories = useSelector((s) => s.categories.items)
  const [q, setQ] = useState('')
  const [editing, setEditing] = useState(null)

  useEffect(() => { dispatch(fetchCategories()) }, [dispatch])
  useEffect(() => {
    const t = setTimeout(() => dispatch(fetchProducts(q)), 300)
    return () => clearTimeout(t)
  }, [dispatch, q])

  const save = async (e) => {
    e.preventDefault()
    const body = {
      ...editing,
      mrp: editing.mrp === '' ? null : Number(editing.mrp),
      sellingPrice: Number(editing.sellingPrice),
      categoryId: editing.categoryId ? Number(editing.categoryId) : null,
    }
    const res = await dispatch(editing.id ? updateProduct(body) : createProduct(body))
    if (res.error) return toast.error(res.payload)
    toast.success('Product saved. Remember to add stock in Inventory.')
    setEditing(null)
  }

  const remove = async (p) => {
    if (!window.confirm(`Delete ${p.name}?`)) return
    const res = await dispatch(deleteProduct(p.id))
    if (res.error) toast.error('Could not delete. Products that appear in past orders cannot be deleted.')
  }

  const set = (k) => (e) => setEditing({ ...editing, [k]: e.target.value })

  return (
    <>
      <PageHeader title="Products" subtitle="Your product catalogue, shared by all branches">
        <input className="input w-64" placeholder="Search name, SKU or brand" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn-primary" onClick={() => setEditing(blank)}><Plus className="h-4 w-4" /> Add product</button>
      </PageHeader>
      <div className="card overflow-hidden">
        <table className="table">
          <thead><tr><th>Product</th><th>SKU</th><th>Category</th><th>Brand</th><th>MRP</th><th>Selling price</th><th></th></tr></thead>
          <tbody>
            {items.map((p) => (
              <tr key={p.id}>
                <td>
                  <div className="flex items-center gap-3">
                    {p.imageUrl
                      ? <img src={p.imageUrl} alt="" className="h-9 w-9 rounded object-cover" />
                      : <div className="flex h-9 w-9 items-center justify-center rounded bg-slate-100 font-bold text-slate-400">{p.name[0]}</div>}
                    <span className="font-medium">{p.name}</span>
                  </div>
                </td>
                <td>{p.sku}</td>
                <td>{p.category?.name || '-'}</td>
                <td>{p.brand || '-'}</td>
                <td className="text-slate-400 line-through">{p.mrp ? money(p.mrp) : ''}</td>
                <td className="font-medium">{money(p.sellingPrice)}</td>
                <td className="text-right">
                  <button className="mr-2 text-slate-400 hover:text-brand-600"
                    onClick={() => setEditing({ ...blank, ...p, mrp: p.mrp ?? '', categoryId: p.category?.id || '' })}>
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button className="text-slate-400 hover:text-red-600" onClick={() => remove(p)}><Trash2 className="h-4 w-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && items.length === 0 && <Empty text="No products yet." />}
      </div>

      <Modal wide open={!!editing} title={editing?.id ? 'Edit product' : 'New product'} onClose={() => setEditing(null)}>
        {editing && (
          <form onSubmit={save} className="grid grid-cols-2 gap-3">
            <div className="col-span-2"><Field label="Name"><input className="input" required value={editing.name} onChange={set('name')} /></Field></div>
            <Field label="SKU (unique code)"><input className="input" required value={editing.sku} onChange={set('sku')} /></Field>
            <Field label="Brand"><input className="input" value={editing.brand || ''} onChange={set('brand')} /></Field>
            <Field label="MRP (₹)"><input className="input" type="number" step="0.01" min="0" value={editing.mrp} onChange={set('mrp')} /></Field>
            <Field label="Selling price (₹)"><input className="input" type="number" step="0.01" min="0" required value={editing.sellingPrice} onChange={set('sellingPrice')} /></Field>
            <Field label="Category">
              <select className="input" value={editing.categoryId} onChange={set('categoryId')}>
                <option value="">— None —</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
            <Field label="Image URL (optional)"><input className="input" value={editing.imageUrl || ''} onChange={set('imageUrl')} /></Field>
            <div className="col-span-2"><Field label="Description"><textarea className="input" rows={2} value={editing.description || ''} onChange={set('description')} /></Field></div>
            <button className="btn-primary col-span-2">Save</button>
          </form>
        )}
      </Modal>
    </>
  )
}
