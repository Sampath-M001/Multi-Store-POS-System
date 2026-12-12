import { createSlice } from '@reduxjs/toolkit'
import api from '../../api/axios'
import { apiThunk, pending, rejected } from '../helpers'

export const fetchCurrentShift = apiThunk('shift/current', async () => (await api.get('/api/shifts/current')).data)
export const startShift = apiThunk('shift/start', async () => (await api.post('/api/shifts/start')).data)
export const endShift = apiThunk('shift/end', async () => (await api.post('/api/shifts/end')).data)
export const fetchMyShifts = apiThunk('shift/my', async () => (await api.get('/api/shifts/my')).data)
export const fetchBranchShifts = apiThunk('shift/branch', async (branchId) =>
  (await api.get(`/api/shifts/branch/${branchId}`)).data)

const shiftSlice = createSlice({
  name: 'shift',
  initialState: { current: null, lastClosed: null, history: [], loading: false, error: null },
  reducers: {
    clearClosedShift(state) { state.lastClosed = null },
  },
  extraReducers: (b) => {
    b.addCase(fetchCurrentShift.pending, pending)
      .addCase(fetchCurrentShift.fulfilled, (s, a) => { s.loading = false; s.current = a.payload || null })
      .addCase(fetchCurrentShift.rejected, (s) => { s.loading = false; s.current = null })
      .addCase(startShift.fulfilled, (s, a) => { s.current = a.payload })
      .addCase(endShift.fulfilled, (s, a) => { s.current = null; s.lastClosed = a.payload })
    b.addCase(fetchMyShifts.pending, pending)
      .addCase(fetchMyShifts.fulfilled, (s, a) => { s.loading = false; s.history = a.payload })
      .addCase(fetchMyShifts.rejected, rejected)
    b.addCase(fetchBranchShifts.pending, pending)
      .addCase(fetchBranchShifts.fulfilled, (s, a) => { s.loading = false; s.history = a.payload })
      .addCase(fetchBranchShifts.rejected, rejected)
  },
})

export const { clearClosedShift } = shiftSlice.actions
export default shiftSlice.reducer
