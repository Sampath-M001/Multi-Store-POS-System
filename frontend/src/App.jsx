import { useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchProfile } from './store/slices/authSlice'
import { homeFor } from './utils/format'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'

import Login from './pages/auth/Login'
import Signup from './pages/auth/Signup'
import PosTerminal from './pages/cashier/PosTerminal'
import OrderHistory from './pages/cashier/OrderHistory'
import MyShifts from './pages/cashier/MyShifts'
import BranchDashboard from './pages/branch/BranchDashboard'
import StoreDashboard from './pages/store/StoreDashboard'
import Branches from './pages/store/Branches'
import Products from './pages/store/Products'
import Categories from './pages/store/Categories'
import StoreSettings from './pages/store/StoreSettings'
import Stores from './pages/admin/Stores'
import Inventory from './pages/shared/Inventory'
import Orders from './pages/shared/Orders'
import Refunds from './pages/shared/Refunds'
import Customers from './pages/shared/Customers'
import Employees from './pages/shared/Employees'
import Shifts from './pages/shared/Shifts'

const guarded = (roles) => (
  <ProtectedRoute roles={roles}>
    <Layout />
  </ProtectedRoute>
)

export default function App() {
  const dispatch = useDispatch()
  const { token, user } = useSelector((s) => s.auth)

  // On page refresh we only have the token, so load the user again.
  useEffect(() => {
    if (token && !user) dispatch(fetchProfile())
  }, [dispatch, token, user])

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to={homeFor(user.role)} /> : <Login />} />
      <Route path="/signup" element={user ? <Navigate to={homeFor(user.role)} /> : <Signup />} />

      <Route path="/cashier" element={guarded(['ROLE_CASHIER'])}>
        <Route index element={<PosTerminal />} />
        <Route path="orders" element={<OrderHistory />} />
        <Route path="customers" element={<Customers />} />
        <Route path="shifts" element={<MyShifts />} />
      </Route>

      <Route path="/branch" element={guarded(['ROLE_BRANCH_MANAGER'])}>
        <Route index element={<BranchDashboard />} />
        <Route path="pos" element={<PosTerminal />} />
        <Route path="inventory" element={<Inventory />} />
        <Route path="orders" element={<Orders />} />
        <Route path="refunds" element={<Refunds />} />
        <Route path="employees" element={<Employees />} />
        <Route path="customers" element={<Customers />} />
        <Route path="shifts" element={<Shifts />} />
      </Route>

      <Route path="/store" element={guarded(['ROLE_STORE_ADMIN'])}>
        <Route index element={<StoreDashboard />} />
        <Route path="branches" element={<Branches />} />
        <Route path="products" element={<Products />} />
        <Route path="categories" element={<Categories />} />
        <Route path="inventory" element={<Inventory />} />
        <Route path="employees" element={<Employees />} />
        <Route path="orders" element={<Orders />} />
        <Route path="customers" element={<Customers />} />
        <Route path="settings" element={<StoreSettings />} />
      </Route>

      <Route path="/admin" element={guarded(['ROLE_ADMIN'])}>
        <Route index element={<Stores />} />
      </Route>

      <Route path="*" element={<Navigate to={user ? homeFor(user.role) : '/login'} replace />} />
    </Routes>
  )
}
