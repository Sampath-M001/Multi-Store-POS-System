import { createSlice } from '@reduxjs/toolkit'
import api from '../../api/axios'
import { apiThunk, pending, rejected } from '../helpers'

export const createRefund = apiThunk('refunds/create', async (body) => (await api.post('/api/refunds', body)).data)
export const fetchBranchRefunds = apiThunk('refunds/branch', async (branchId) =>
  (await api.get(`/api/refunds/branch/${branchId}`)).data)

const refundSlice = createSlice({
  name: 'refunds',
  initialState: { items: [], loading: false, error: null },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(createRefund.fulfilled, (s, a) => { s.items.unshift(a.payload) })
    b.addCase(fetchBranchRefunds.pending, pending)
      .addCase(fetchBranchRefunds.fulfilled, (s, a) => { s.loading = false; s.items = a.payload })
      .addCase(fetchBranchRefunds.rejected, rejected)
  },
})

export default refundSlice.reducer
