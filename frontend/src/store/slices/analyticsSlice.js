import { createSlice } from '@reduxjs/toolkit'
import api from '../../api/axios'
import { apiThunk, pending, rejected } from '../helpers'

export const fetchBranchAnalytics = apiThunk('analytics/branch', async (branchId) =>
  (await api.get(`/api/analytics/branch/${branchId}`)).data)
export const fetchStoreAnalytics = apiThunk('analytics/store', async () => (await api.get('/api/analytics/store')).data)

const analyticsSlice = createSlice({
  name: 'analytics',
  initialState: { branch: null, store: null, loading: false, error: null },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchBranchAnalytics.pending, pending)
      .addCase(fetchBranchAnalytics.fulfilled, (s, a) => { s.loading = false; s.branch = a.payload })
      .addCase(fetchBranchAnalytics.rejected, rejected)
    b.addCase(fetchStoreAnalytics.pending, pending)
      .addCase(fetchStoreAnalytics.fulfilled, (s, a) => { s.loading = false; s.store = a.payload })
      .addCase(fetchStoreAnalytics.rejected, rejected)
  },
})

export default analyticsSlice.reducer
