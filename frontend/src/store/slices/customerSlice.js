import { createSlice } from '@reduxjs/toolkit'
import api from '../../api/axios'
import { apiThunk, pending, rejected, upsertById } from '../helpers'

export const fetchCustomers = apiThunk('customers/fetch', async (q = '') =>
  (await api.get('/api/customers', { params: q ? { q } : {} })).data)
export const createCustomer = apiThunk('customers/create', async (body) => (await api.post('/api/customers', body)).data)
export const updateCustomer = apiThunk('customers/update', async ({ id, ...body }) => (await api.put(`/api/customers/${id}`, body)).data)
export const deleteCustomer = apiThunk('customers/delete', async (id) => { await api.delete(`/api/customers/${id}`); return id })

const customerSlice = createSlice({
  name: 'customers',
  initialState: { items: [], loading: false, error: null },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchCustomers.pending, pending)
      .addCase(fetchCustomers.fulfilled, (s, a) => { s.loading = false; s.items = a.payload })
      .addCase(fetchCustomers.rejected, rejected)
      .addCase(createCustomer.fulfilled, (s, a) => upsertById(s.items, a.payload))
      .addCase(updateCustomer.fulfilled, (s, a) => upsertById(s.items, a.payload))
      .addCase(deleteCustomer.fulfilled, (s, a) => { s.items = s.items.filter((x) => x.id !== a.payload) })
  },
})

export default customerSlice.reducer
