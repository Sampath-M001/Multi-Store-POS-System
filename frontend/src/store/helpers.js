import { createAsyncThunk } from '@reduxjs/toolkit'
import { errorMessage } from '../api/axios'

/** createAsyncThunk that returns the error message from the API on failure. */
export const apiThunk = (type, fn) =>
  createAsyncThunk(type, async (arg, { rejectWithValue }) => {
    try {
      return await fn(arg)
    } catch (err) {
      return rejectWithValue(errorMessage(err))
    }
  })

export const pending = (state) => { state.loading = true; state.error = null }
export const rejected = (state, action) => { state.loading = false; state.error = action.payload }

/** Replace an item in a list by id (or add it to the front if it's new). */
export const upsertById = (list, item) => {
  const i = list.findIndex((x) => x.id === item.id)
  if (i >= 0) list[i] = item
  else list.unshift(item)
}
