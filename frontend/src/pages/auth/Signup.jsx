import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import { Store } from 'lucide-react'
import { signup } from '../../store/slices/authSlice'

export default function Signup() {
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '', storeName: '', storeType: 'Supermarket' })
  const { loading } = useSelector((s) => s.auth)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    const res = await dispatch(signup(form))
    if (signup.fulfilled.match(res)) {
      toast.success('Store created! Add your first branch to get started.')
      navigate('/store/branches')
    } else {
      toast.error(res.payload)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-50 to-slate-100 p-4">
      <div className="card w-full max-w-lg p-8">
        <div className="mb-6 flex items-center gap-2">
          <Store className="h-8 w-8 text-brand-600" />
          <h1 className="text-xl font-bold text-slate-800">Create your store</h1>
        </div>
        <form onSubmit={submit} className="grid grid-cols-2 gap-4">
          <div className="col-span-2"><label className="label">Your name</label><input className="input" required value={form.fullName} onChange={set('fullName')} /></div>
          <div><label className="label">Email</label><input className="input" type="email" required value={form.email} onChange={set('email')} /></div>
          <div><label className="label">Phone</label><input className="input" value={form.phone} onChange={set('phone')} /></div>
          <div className="col-span-2"><label className="label">Password (min 6 characters)</label><input className="input" type="password" minLength={6} required value={form.password} onChange={set('password')} /></div>
          <div><label className="label">Store name</label><input className="input" required value={form.storeName} onChange={set('storeName')} /></div>
          <div>
            <label className="label">Store type</label>
            <select className="input" value={form.storeType} onChange={set('storeType')}>
              {['Supermarket', 'Grocery', 'Pharmacy', 'Electronics', 'Clothing', 'Restaurant', 'Other'].map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <button className="btn-primary col-span-2" disabled={loading}>{loading ? 'Creating…' : 'Create store'}</button>
        </form>
        <p className="mt-4 text-center text-sm text-slate-500">
          Already have an account? <Link to="/login" className="font-medium text-brand-600">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
