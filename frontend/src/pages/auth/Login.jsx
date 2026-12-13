import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import { Store } from 'lucide-react'
import { login } from '../../store/slices/authSlice'
import { homeFor } from '../../utils/format'

const DEMO = [
  ['Store Admin', 'owner@pos.com'],
  ['Branch Manager', 'manager@pos.com'],
  ['Cashier', 'cashier@pos.com'],
  ['Platform Admin', 'admin@pos.com'],
]

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' })
  const { loading } = useSelector((s) => s.auth)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    const res = await dispatch(login(form))
    if (login.fulfilled.match(res)) {
      toast.success(`Welcome, ${res.payload.user.fullName}`)
      navigate(homeFor(res.payload.user.role))
    } else {
      toast.error(res.payload)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-50 to-slate-100 p-4">
      <div className="card w-full max-w-md p-8">
        <div className="mb-6 flex items-center gap-2">
          <Store className="h-8 w-8 text-brand-600" />
          <div>
            <h1 className="text-xl font-bold text-slate-800">POS Pro</h1>
            <p className="text-xs text-slate-500">Multi-store point of sale</p>
          </div>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="label">Email</label>
            <input className="input" type="email" required value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label className="label">Password</label>
            <input className="input" type="password" required value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          <button className="btn-primary w-full" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</button>
        </form>
        <p className="mt-4 text-center text-sm text-slate-500">
          New business? <Link to="/signup" className="font-medium text-brand-600">Create your store</Link>
        </p>
        <div className="mt-6 rounded-lg bg-slate-50 p-3">
          <p className="mb-1 text-xs font-medium text-slate-500">Demo accounts (password: password123)</p>
          <p className="mb-2 text-[11px] text-slate-400">Click a role to fill the form, then Sign in. On the free live demo the first sign-in can take up to a minute while the server wakes up.</p>
          <div className="grid grid-cols-2 gap-2">
            {DEMO.map(([label, email]) => (
              <button key={email} type="button" className="btn-outline px-2 py-1 text-xs"
                onClick={() => setForm({ email, password: 'password123' })}>
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
