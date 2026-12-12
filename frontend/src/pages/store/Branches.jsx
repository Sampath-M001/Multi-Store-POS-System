import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import { Plus, Pencil, Trash2, MapPin, Phone, Clock, User } from 'lucide-react'
import { fetchBranches, createBranch, updateBranch, deleteBranch } from '../../store/slices/branchSlice'
import { Empty, Field, Modal, PageHeader } from '../../components/ui'

const blank = { name: '', address: '', phone: '', email: '', openTime: '09:00', closeTime: '21:00' }

export default function Branches() {
  const dispatch = useDispatch()
  const { items, loading } = useSelector((s) => s.branches)
  const [editing, setEditing] = useState(null)

  useEffect(() => { dispatch(fetchBranches()) }, [dispatch])

  const save = async (e) => {
    e.preventDefault()
    const res = await dispatch(editing.id ? updateBranch(editing) : createBranch(editing))
    if (res.error) return toast.error(res.payload)
    toast.success('Branch saved')
    setEditing(null)
  }

  const remove = async (b) => {
    if (!window.confirm(`Delete ${b.name}? This only works if the branch has no orders or staff.`)) return
    const res = await dispatch(deleteBranch(b.id))
    if (res.error) toast.error('Could not delete branch. Remove its staff, stock and orders first.')
  }

  const set = (k) => (e) => setEditing({ ...editing, [k]: e.target.value })

  return (
    <>
      <PageHeader title="Branches" subtitle="Each branch has its own stock, staff and sales">
        <button className="btn-primary" onClick={() => setEditing(blank)}><Plus className="h-4 w-4" /> Add branch</button>
      </PageHeader>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {items.map((b) => (
          <div key={b.id} className="card p-5">
            <div className="mb-3 flex items-start justify-between">
              <h3 className="font-semibold text-slate-800">{b.name}</h3>
              <div>
                <button className="mr-2 text-slate-400 hover:text-brand-600"
                  onClick={() => setEditing({ ...blank, ...b, openTime: b.openTime?.slice(0, 5) || '', closeTime: b.closeTime?.slice(0, 5) || '' })}>
                  <Pencil className="h-4 w-4" />
                </button>
                <button className="text-slate-400 hover:text-red-600" onClick={() => remove(b)}><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
            <div className="space-y-1 text-sm text-slate-600">
              <div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-slate-400" />{b.address || '-'}</div>
              <div className="flex items-center gap-2"><Phone className="h-4 w-4 text-slate-400" />{b.phone || '-'}</div>
              <div className="flex items-center gap-2"><Clock className="h-4 w-4 text-slate-400" />{b.openTime?.slice(0, 5) || '--'} – {b.closeTime?.slice(0, 5) || '--'}</div>
              <div className="flex items-center gap-2"><User className="h-4 w-4 text-slate-400" />Manager: {b.manager?.fullName || <span className="text-amber-600">Not assigned</span>}</div>
            </div>
          </div>
        ))}
      </div>
      {!loading && items.length === 0 && <div className="card"><Empty text="No branches yet. Add your first branch." /></div>}

      <Modal open={!!editing} title={editing?.id ? 'Edit branch' : 'New branch'} onClose={() => setEditing(null)}>
        {editing && (
          <form onSubmit={save} className="grid grid-cols-2 gap-3">
            <div className="col-span-2"><Field label="Branch name"><input className="input" required value={editing.name} onChange={set('name')} /></Field></div>
            <div className="col-span-2"><Field label="Address"><input className="input" value={editing.address || ''} onChange={set('address')} /></Field></div>
            <Field label="Phone"><input className="input" value={editing.phone || ''} onChange={set('phone')} /></Field>
            <Field label="Email"><input className="input" type="email" value={editing.email || ''} onChange={set('email')} /></Field>
            <Field label="Opens at"><input className="input" type="time" value={editing.openTime || ''} onChange={set('openTime')} /></Field>
            <Field label="Closes at"><input className="input" type="time" value={editing.closeTime || ''} onChange={set('closeTime')} /></Field>
            <p className="col-span-2 text-xs text-slate-500">To assign a manager, add an employee with the Branch Manager role on the Employees page.</p>
            <button className="btn-primary col-span-2">Save</button>
          </form>
        )}
      </Modal>
    </>
  )
}
