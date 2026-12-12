import { combineReducers, configureStore } from '@reduxjs/toolkit'
import auth, { logout } from './slices/authSlice'
import storeInfo from './slices/storeSlice'
import branches from './slices/branchSlice'
import categories from './slices/categorySlice'
import products from './slices/productSlice'
import inventory from './slices/inventorySlice'
import employees from './slices/employeeSlice'
import customers from './slices/customerSlice'
import orders from './slices/orderSlice'
import refunds from './slices/refundSlice'
import shift from './slices/shiftSlice'
import analytics from './slices/analyticsSlice'
import cart from './slices/cartSlice'

const appReducer = combineReducers({
  auth, store: storeInfo, branches, categories, products, inventory, employees,
  customers, orders, refunds, shift, analytics, cart,
})

// Wipe all state on logout so the next user never sees old data.
const rootReducer = (state, action) =>
  appReducer(action.type === logout.type ? { auth: { user: null, token: null, loading: false, error: null } } : state, action)

export const store = configureStore({ reducer: rootReducer })
