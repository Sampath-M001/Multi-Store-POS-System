import { createSlice } from '@reduxjs/toolkit'
import api from '../../api/axios'
import { apiThunk, pending, rejected, upsertById } from '../helpers'

export const fetchInventory = apiThunk('inventory/fetch', async (branchId) =>
  (await api.get(`/api/inventory/branch/${branchId}`)).data)
export const fetchLowStock = apiThunk('inventory/low', async (branchId) =>
  (await api.get(`/api/inventory/branch/${branchId}/low-stock`)).data)
export const saveInventory = apiThunk('inventory/save', async (body) => (await api.post('/api/inventory', body)).data)
export const deleteInventory = apiThunk('inventory/delete', async (id) => { await api.delete(`/api/inventory/${id}`); return id })

const inventorySlice = createSlice({
  name: 'inventory',
  initialState: { items: [], lowStock: [], loading: false, error: null },
  reducers: {
    /** After a sale, reduce local stock so the cashier screen stays in sync without a refetch. */
    deductStock(state, action) {
      action.payload.forEach(({ productId, quantity }) => {
        const row = state.items.find((i) => i.product.id === productId)
        if (row) row.quantity -= quantity
      })
    },
  },
  extraReducers: (b) => {
    b.addCase(fetchInventory.pending, pending)
      .addCase(fetchInventory.fulfilled, (s, a) => { s.loading = false; s.items = a.payload })
      .addCase(fetchInventory.rejected, rejected)
      .addCase(fetchLowStock.fulfilled, (s, a) => { s.lowStock = a.payload })
      .addCase(saveInventory.fulfilled, (s, a) => upsertById(s.items, a.payload))
      .addCase(deleteInventory.fulfilled, (s, a) => { s.items = s.items.filter((x) => x.id !== a.payload) })
  },
})

export const { deductStock } = inventorySlice.actions
export default inventorySlice.reducer
