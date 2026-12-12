import { createSlice } from '@reduxjs/toolkit'
import api from '../../api/axios'
import { apiThunk, pending, rejected, upsertById } from '../helpers'

export const fetchProducts = apiThunk('products/fetch', async (q = '') =>
  (await api.get('/api/products', { params: q ? { q } : {} })).data)
export const createProduct = apiThunk('products/create', async (body) => (await api.post('/api/products', body)).data)
export const updateProduct = apiThunk('products/update', async ({ id, ...body }) => (await api.put(`/api/products/${id}`, body)).data)
export const deleteProduct = apiThunk('products/delete', async (id) => { await api.delete(`/api/products/${id}`); return id })

const productSlice = createSlice({
  name: 'products',
  initialState: { items: [], loading: false, error: null },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchProducts.pending, pending)
      .addCase(fetchProducts.fulfilled, (s, a) => { s.loading = false; s.items = a.payload })
      .addCase(fetchProducts.rejected, rejected)
      .addCase(createProduct.fulfilled, (s, a) => upsertById(s.items, a.payload))
      .addCase(updateProduct.fulfilled, (s, a) => upsertById(s.items, a.payload))
      .addCase(deleteProduct.fulfilled, (s, a) => { s.items = s.items.filter((x) => x.id !== a.payload) })
  },
})

export default productSlice.reducer
