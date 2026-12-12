import { createSlice } from '@reduxjs/toolkit'
import api from '../../api/axios'
import { apiThunk, pending, rejected, upsertById } from '../helpers'

export const createOrder = apiThunk('orders/create', async (body) => (await api.post('/api/orders', body)).data)
export const fetchMyOrders = apiThunk('orders/my', async () => (await api.get('/api/orders/my')).data)
export const fetchBranchOrders = apiThunk('orders/branch', async ({ branchId, from, to }) =>
  (await api.get(`/api/orders/branch/${branchId}`, { params: { from: from || undefined, to: to || undefined } })).data)

const setList = (s, a) => { s.loading = false; s.items = a.payload }

const orderSlice = createSlice({
  name: 'orders',
  initialState: { items: [], lastOrder: null, loading: false, error: null },
  reducers: {
    clearLastOrder(state) { state.lastOrder = null },
    markRefunded(state, action) {
      const o = state.items.find((x) => x.id === action.payload)
      if (o) o.status = 'REFUNDED'
    },
  },
  extraReducers: (b) => {
    b.addCase(createOrder.pending, pending)
      .addCase(createOrder.fulfilled, (s, a) => { s.loading = false; s.lastOrder = a.payload; upsertById(s.items, a.payload) })
      .addCase(createOrder.rejected, rejected)
    b.addCase(fetchMyOrders.pending, pending).addCase(fetchMyOrders.fulfilled, setList).addCase(fetchMyOrders.rejected, rejected)
    b.addCase(fetchBranchOrders.pending, pending).addCase(fetchBranchOrders.fulfilled, setList).addCase(fetchBranchOrders.rejected, rejected)
  },
})

export const { clearLastOrder, markRefunded } = orderSlice.actions
export default orderSlice.reducer
