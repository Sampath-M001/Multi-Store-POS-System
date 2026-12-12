import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import {
  fetchStoreEmployees, fetchBranchEmployees, createEmployee, updateEmployee, deleteEmployee,
} from '../../store/slices/employeeSlice'
import { fetchBranches } from '../../store/slices/branchSlice'
import { Empty, Field, Modal, PageHeader } from '../../components/ui'
import { roleLabel, dateTime } from '../../utils/format'

/** Store admin: all staff of the store. Branch manager: cashiers of their branch. */
export default function Employees() {
  const dispatch = useDispatch()
  const user = useSelector((s) => s.auth.user)
  const branches = useSelector((s) => s.branches.items)
  const { items, loading } = useSelector((s) => s.employees)
  const [editing, setEditing] = useState(null)
  const isStoreAdmin = user.role === 'ROLE_STORE_ADMIN'

  useEffect(() => {
    if (isStoreAdmin) {
      dispatch(fetchStoreEmployees())
      dispatch(fetchBranches())
    } else {
      dispatch(fetchBranchEmployees(user.branch.id))
    }
  }, [dispatch, isStoreAdmin, user])

  const staff = isStoreAdmin ? items : items.filter((e) => e.role === 'ROLE_CASHIER')

  const blank = () => ({
    fullName: '', email: '', phone: '', password: '',
    role: 'ROLE_CASHIER', branchId: isStoreAdmin ? branches[0]?.id : user.branch.id,
  })

  const save = async (e) => {
    e.preventDefault()
    const res = await dispatch(editing.id ? updateEmployee(editing) : createEmployee(editing))
    if (res.error) return toast.error(res.payload)
    toast.success('Employee saved')
    setEditing(null)
    if (isStoreAdmin) dispatch(fetchBranches()) // manager assignment may have changed
  }

  const remove = async (emp) => {
    if (!window.confirm(`Remove ${emp.fullName}? They will no longer be able to log in.`)) return
    const res = await dispatch(deleteEmployee(emp.id))
    if (res.error) toast.error(res.payload)
  }

  return (
    <>
      <PageHeader title={isStoreAdmin ? 'Employees' : 'Cashiers'} subtitle="Staff log in with the email and password you set here">
        <button className="btn-primary" disabled={isStoreAdmin && branches.length === 0} onClick={() => setEditing(blank())}>
          <Plus className="h-4 w-4" /> Add employee
        </button>
      </PageHeader>
      <div className="card overflow-hidden">
        <table className="table">
          <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Branch</th><th>Last login</th><th></th></tr></thead>
          <tbody>
            {staff.map((emp) => (
              <tr key={emp.id}>
                <td className="font-medium">{emp.fullName}</td>
                <td>{emp.email}</td>
                <td>{emp.phone || '-'}</td>
                <td><span className="badge bg-slate-100 text-slate-700">{roleLabel[emp.role]}</span></td>
                <td>{emp.branch?.name || '-'}</td>
                <td>{dateTime(emp.lastLogin)}</td>
                <td className="text-right">
                  <button className="mr-2 text-slate-400 hover:text-brand-600"
                    onClick={() => setEditing({ id: emp.id, fullName: emp.fullName, email: emp.email, phone: emp.phone || '', password: '', role: emp.role, branchId: emp.branch?.id })}>
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button className="text-slate-400 hover:text-red-600" onClick={() => remove(emp)}><Trash2 className="h-4 w-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && staff.length === 0 && <Empty text={isStoreAdmin && branches.length === 0 ? 'Create a branch first, then add staff.' : 'No employees yet.'} />}
      </div>

      <Modal open={!!editing} title={editing?.id ? 'Edit employee' : 'New employee'} onClose={() => setEditing(null)}>
        {editing && (
          <form onSubmit={save} className="space-y-3">
            <Field label="Full name"><input className="input" required value={editing.fullName} onChange={(e) => setEditing({ ...editing, fullName: e.target.value })} /></Field>
            <Field label="Email (login)"><input className="input" type="email" required disabled={!!editing.id} value={editing.email} onChange={(e) => setEditing({ ...editing, email: e.target.value })} /></Field>
            <Field label="Phone"><input className="input" value={editing.phone} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} /></Field>
            <Field label={editing.id ? 'New password (leave empty to keep)' : 'Password (min 6 characters)'}>
              <input className="input" type="password" required={!editing.id} minLength={editing.id ? undefined : 6} value={editing.password} onChange={(e) => setEditing({ ...editing, password: e.target.value })} />
            </Field>
            {isStoreAdmin && (
              <>
                <Field label="Role">
                  <select className="input" value={editing.role} onChange={(e) => setEditing({ ...editing, role: e.target.value })}>
                    <option value="ROLE_CASHIER">Cashier</option>
                    <option value="ROLE_BRANCH_MANAGER">Branch Manager</option>
                  </select>
                </Field>
                <Field label="Branch">
                  <select className="input" value={editing.branchId || ''} onChange={(e) => setEditing({ ...editing, branchId: Number(e.target.value) })}>
                    {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                </Field>
              </>
            )}
            <button className="btn-primary w-full">Save</button>
          </form>
        )}
      </Modal>
    </>
  )
}
