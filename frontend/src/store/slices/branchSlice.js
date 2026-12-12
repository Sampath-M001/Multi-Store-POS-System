import { createSlice } from '@reduxjs/toolkit'
import api from '../../api/axios'
import { apiThunk, pending, rejected, upsertById } from '../helpers'

export const fetchBranches = apiThunk('branches/fetch', async () => (await api.get('/api/branches')).data)
export const createBranch = apiThunk('branches/create', async (body) => (await api.post('/api/branches', body)).data)
export const updateBranch = apiThunk('branches/update', async ({ id, ...body }) => (await api.put(`/api/branches/${id}`, body)).data)
export const deleteBranch = apiThunk('branches/delete', async (id) => { await api.delete(`/api/branches/${id}`); return id })

const branchSlice = createSlice({
  name: 'branches',
  initialState: { items: [], loading: false, error: null },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchBranches.pending, pending)
      .addCase(fetchBranches.fulfilled, (s, a) => { s.loading = false; s.items = a.payload })
      .addCase(fetchBranches.rejected, rejected)
      .addCase(createBranch.fulfilled, (s, a) => upsertById(s.items, a.payload))
      .addCase(updateBranch.fulfilled, (s, a) => upsertById(s.items, a.payload))
      .addCase(deleteBranch.fulfilled, (s, a) => { s.items = s.items.filter((x) => x.id !== a.payload) })
  },
})

export default branchSlice.reducer
