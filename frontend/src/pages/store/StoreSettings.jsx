import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import { fetchMyStore, updateMyStore } from '../../store/slices/storeSlice'
import { fetchProfile } from '../../store/slices/authSlice'
import { Field, PageHeader, StatusBadge } from '../../components/ui'

export default function StoreSettings() {
  const dispatch = useDispatch()
  const store = useSelector((s) => s.store.myStore)
  const [form, setForm] = useState(null)

  useEffect(() => { dispatch(fetchMyStore()) }, [dispatch])
  useEffect(() => { if (store) setForm({ ...store }) }, [store])

  if (!form) return <div className="text-slate-400">Loading…</div>

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const save = async (e) => {
    e.preventDefault()
    const res = await dispatch(updateMyStore(form))
    if (res.error) return toast.error(res.payload)
    dispatch(fetchProfile())
    toast.success('Store details updated')
  }

  return (
    <>
      <PageHeader title="Store settings" subtitle="These details appear on receipts">
        <StatusBadge status={store.status} />
      </PageHeader>
      <form onSubmit={save} className="card grid max-w-2xl grid-cols-2 gap-4 p-6">
        <Field label="Store name"><input className="input" required value={form.name || ''} onChange={set('name')} /></Field>
        <Field label="Store type"><input className="input" value={form.storeType || ''} onChange={set('storeType')} /></Field>
        <div className="col-span-2"><Field label="Description"><textarea className="input" rows={2} value={form.description || ''} onChange={set('description')} /></Field></div>
        <div className="col-span-2"><Field label="Head office address"><input className="input" value={form.address || ''} onChange={set('address')} /></Field></div>
        <Field label="Phone"><input className="input" value={form.phone || ''} onChange={set('phone')} /></Field>
        <Field label="Email"><input className="input" type="email" value={form.email || ''} onChange={set('email')} /></Field>
        <button className="btn-primary col-span-2 justify-self-start">Save changes</button>
      </form>
    </>
  )
}
