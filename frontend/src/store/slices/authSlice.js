import { createSlice } from '@reduxjs/toolkit'
import api from '../../api/axios'
import { apiThunk, pending, rejected } from '../helpers'

export const login = apiThunk('auth/login', async (body) => (await api.post('/auth/login', body)).data)
export const signup = apiThunk('auth/signup', async (body) => (await api.post('/auth/signup', body)).data)
export const fetchProfile = apiThunk('auth/profile', async () => (await api.get('/api/users/profile')).data)

const loggedIn = (state, action) => {
  state.loading = false
  state.token = action.payload.token
  state.user = action.payload.user
  localStorage.setItem('token', action.payload.token)
}

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, token: localStorage.getItem('token'), loading: false, error: null },
  reducers: {
    logout(state) {
      state.user = null
      state.token = null
      localStorage.removeItem('token')
    },
  },
  extraReducers: (b) => {
    b.addCase(login.pending, pending).addCase(login.fulfilled, loggedIn).addCase(login.rejected, rejected)
    b.addCase(signup.pending, pending).addCase(signup.fulfilled, loggedIn).addCase(signup.rejected, rejected)
    b.addCase(fetchProfile.pending, pending)
      .addCase(fetchProfile.fulfilled, (s, a) => { s.loading = false; s.user = a.payload })
      .addCase(fetchProfile.rejected, (s, a) => { rejected(s, a); s.token = null; localStorage.removeItem('token') })
  },
})

export const { logout } = authSlice.actions
export default authSlice.reducer
