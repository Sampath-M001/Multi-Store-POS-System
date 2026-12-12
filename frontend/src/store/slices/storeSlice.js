import { createSlice } from '@reduxjs/toolkit'
import api from '../../api/axios'
import { apiThunk, pending, rejected, upsertById } from '../helpers'

export const fetchMyStore = apiThunk('store/my', async () => (await api.get('/api/stores/my')).data)
export const updateMyStore = apiThunk('store/update', async (body) => (await api.put('/api/stores/my', body)).data)
export const fetchAllStores = apiThunk('store/all', async () => (await api.get('/api/admin/stores')).data)
export const changeStoreStatus = apiThunk('store/status', async ({ id, status }) =>
  (await api.patch(`/api/admin/stores/${id}/status`, { status })).data)

const storeSlice = createSlice({
  name: 'store',
  initialState: { myStore: null, allStores: [], loading: false, error: null },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchMyStore.pending, pending)
      .addCase(fetchMyStore.fulfilled, (s, a) => { s.loading = false; s.myStore = a.payload })
      .addCase(fetchMyStore.rejected, rejected)
      .addCase(updateMyStore.fulfilled, (s, a) => { s.myStore = a.payload })
      .addCase(fetchAllStores.pending, pending)
      .addCase(fetchAllStores.fulfilled, (s, a) => { s.loading = false; s.allStores = a.payload })
      .addCase(fetchAllStores.rejected, rejected)
      .addCase(changeStoreStatus.fulfilled, (s, a) => upsertById(s.allStores, a.payload))
  },
})

export default storeSlice.reducer
