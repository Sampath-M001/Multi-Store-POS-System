import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import { Plus, Pencil, Trash2, Check, X } from 'lucide-react'
import { fetchCategories, createCategory, updateCategory, deleteCategory } from '../../store/slices/categorySlice'
import { Empty, PageHeader } from '../../components/ui'

export default function Categories() {
  const dispatch = useDispatch()
  const { items, loading } = useSelector((s) => s.categories)
  const [name, setName] = useState('')
  const [edit, setEdit] = useState(null)

  useEffect(() => { dispatch(fetchCategories()) }, [dispatch])

  const add = async (e) => {
    e.preventDefault()
    const res = await dispatch(createCategory({ name }))
    if (res.error) return toast.error(res.payload)
    setName('')
  }

  const saveEdit = async () => {
    const res = await dispatch(updateCategory(edit))
    if (res.error) return toast.error(res.payload)
    setEdit(null)
  }

  const remove = async (c) => {
    if (!window.confirm(`Delete category ${c.name}?`)) return
    const res = await dispatch(deleteCategory(c.id))
    if (res.error) toast.error('Could not delete. Move its products to another category first.')
  }

  return (
    <>
      <PageHeader title="Categories" subtitle="Group products so cashiers can find them faster" />
      <form onSubmit={add} className="card mb-4 flex gap-2 p-4">
        <input className="input" placeholder="New category name" required value={name} onChange={(e) => setName(e.target.value)} />
        <button className="btn-primary"><Plus className="h-4 w-4" /> Add</button>
      </form>
      <div className="card divide-y divide-slate-100">
        {items.map((c) => (
          <div key={c.id} className="flex items-center justify-between px-5 py-3">
            {edit?.id === c.id ? (
              <>
                <input className="input mr-2" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} autoFocus />
                <button className="mr-2 text-emerald-600" onClick={saveEdit}><Check className="h-4 w-4" /></button>
                <button className="text-slate-400" onClick={() => setEdit(null)}><X className="h-4 w-4" /></button>
              </>
            ) : (
              <>
                <span className="text-sm font-medium text-slate-700">{c.name}</span>
                <div>
                  <button className="mr-2 text-slate-400 hover:text-brand-600" onClick={() => setEdit({ id: c.id, name: c.name })}><Pencil className="h-4 w-4" /></button>
                  <button className="text-slate-400 hover:text-red-600" onClick={() => remove(c)}><Trash2 className="h-4 w-4" /></button>
                </div>
              </>
            )}
          </div>
        ))}
        {!loading && items.length === 0 && <Empty text="No categories yet." />}
      </div>
    </>
  )
}
