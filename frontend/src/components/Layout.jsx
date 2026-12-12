import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import {
  LayoutDashboard, ShoppingCart, Receipt, Users, Package, Boxes, Store, Tags,
  Building2, Undo2, Clock, Settings, LogOut, UserCircle, ShieldCheck,
} from 'lucide-react'
import { logout } from '../store/slices/authSlice'
import { roleLabel } from '../utils/format'

const NAV = {
  ROLE_CASHIER: [
    { to: '/cashier', label: 'POS Terminal', icon: ShoppingCart, end: true },
    { to: '/cashier/orders', label: 'Order History', icon: Receipt },
    { to: '/cashier/customers', label: 'Customers', icon: Users },
    { to: '/cashier/shifts', label: 'My Shifts', icon: Clock },
  ],
  ROLE_BRANCH_MANAGER: [
    { to: '/branch', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/branch/pos', label: 'POS Terminal', icon: ShoppingCart },
    { to: '/branch/inventory', label: 'Inventory', icon: Boxes },
    { to: '/branch/orders', label: 'Orders', icon: Receipt },
    { to: '/branch/refunds', label: 'Refunds', icon: Undo2 },
    { to: '/branch/employees', label: 'Cashiers', icon: Users },
    { to: '/branch/customers', label: 'Customers', icon: UserCircle },
    { to: '/branch/shifts', label: 'Shift Reports', icon: Clock },
  ],
  ROLE_STORE_ADMIN: [
    { to: '/store', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/store/branches', label: 'Branches', icon: Building2 },
    { to: '/store/products', label: 'Products', icon: Package },
    { to: '/store/categories', label: 'Categories', icon: Tags },
    { to: '/store/inventory', label: 'Inventory', icon: Boxes },
    { to: '/store/employees', label: 'Employees', icon: Users },
    { to: '/store/orders', label: 'Orders', icon: Receipt },
    { to: '/store/customers', label: 'Customers', icon: UserCircle },
    { to: '/store/settings', label: 'Store Settings', icon: Settings },
  ],
  ROLE_ADMIN: [
    { to: '/admin', label: 'Stores', icon: ShieldCheck, end: true },
  ],
}

export default function Layout() {
  const user = useSelector((s) => s.auth.user)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const handleLogout = () => {
    dispatch(logout())
    navigate('/login')
  }

  return (
    <div className="flex min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-20 flex w-60 flex-col bg-slate-900 text-slate-300">
        <div className="flex items-center gap-2 px-5 py-5 text-white">
          <Store className="h-6 w-6 text-brand-500" />
          <span className="text-lg font-bold">POS Pro</span>
        </div>
        <div className="px-5 pb-4 text-xs text-slate-400">
          {user?.store?.name || 'Platform'}
          {user?.branch && <div className="text-slate-500">{user.branch.name}</div>}
        </div>
        <nav className="flex-1 space-y-1 px-3">
          {(NAV[user?.role] || []).map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${
                  isActive ? 'bg-brand-600 text-white' : 'hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4" /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-slate-800 p-4">
          <div className="text-sm font-medium text-white">{user?.fullName}</div>
          <div className="mb-3 text-xs text-slate-400">{roleLabel[user?.role]}</div>
          <button onClick={handleLogout} className="flex items-center gap-2 text-sm text-slate-400 hover:text-white">
            <LogOut className="h-4 w-4" /> Log out
          </button>
        </div>
      </aside>
      <main className="ml-60 flex-1 p-6">
        <Outlet />
      </main>
    </div>
  )
}
