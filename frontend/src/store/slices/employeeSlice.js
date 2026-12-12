import { createSlice } from '@reduxjs/toolkit'
import api from '../../api/axios'
import { apiThunk, pending, rejected, upsertById } from '../helpers'

export const fetchStoreEmployees = apiThunk('employees/store', async () => (await api.get('/api/employees')).data)
export const fetchBranchEmployees = apiThunk('employees/branch', async (branchId) =>
  (await api.get(`/api/employees/branch/${branchId}`)).data)
export const createEmployee = apiThunk('employees/create', async (body) => (await api.post('/api/employees', body)).data)
export const updateEmployee = apiThunk('employees/update', async ({ id, ...body }) => (await api.put(`/api/employees/${id}`, body)).data)
export const deleteEmployee = apiThunk('employees/delete', async (id) => { await api.delete(`/api/employees/${id}`); return id })

const setList = (s, a) => { s.loading = false; s.items = a.payload }

const employeeSlice = createSlice({
  name: 'employees',
  initialState: { items: [], loading: false, error: null },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchStoreEmployees.pending, pending).addCase(fetchStoreEmployees.fulfilled, setList).addCase(fetchStoreEmployees.rejected, rejected)
    b.addCase(fetchBranchEmployees.pending, pending).addCase(fetchBranchEmployees.fulfilled, setList).addCase(fetchBranchEmployees.rejected, rejected)
    b.addCase(createEmployee.fulfilled, (s, a) => upsertById(s.items, a.payload))
      .addCase(updateEmployee.fulfilled, (s, a) => upsertById(s.items, a.payload))
      .addCase(deleteEmployee.fulfilled, (s, a) => { s.items = s.items.filter((x) => x.id !== a.payload) })
  },
})

export default employeeSlice.reducer
