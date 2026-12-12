import { createSlice } from '@reduxjs/toolkit'
import api from '../../api/axios'
import { apiThunk, pending, rejected, upsertById } from '../helpers'

export const fetchCategories = apiThunk('categories/fetch', async () => (await api.get('/api/categories')).data)
export const createCategory = apiThunk('categories/create', async (body) => (await api.post('/api/categories', body)).data)
export const updateCategory = apiThunk('categories/update', async ({ id, ...body }) => (await api.put(`/api/categories/${id}`, body)).data)
export const deleteCategory = apiThunk('categories/delete', async (id) => { await api.delete(`/api/categories/${id}`); return id })

const categorySlice = createSlice({
  name: 'categories',
  initialState: { items: [], loading: false, error: null },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchCategories.pending, pending)
      .addCase(fetchCategories.fulfilled, (s, a) => { s.loading = false; s.items = a.payload })
      .addCase(fetchCategories.rejected, rejected)
      .addCase(createCategory.fulfilled, (s, a) => upsertById(s.items, a.payload))
      .addCase(updateCategory.fulfilled, (s, a) => upsertById(s.items, a.payload))
      .addCase(deleteCategory.fulfilled, (s, a) => { s.items = s.items.filter((x) => x.id !== a.payload) })
  },
})

export default categorySlice.reducer
