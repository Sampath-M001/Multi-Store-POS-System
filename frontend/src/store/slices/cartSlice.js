import { createSlice } from '@reduxjs/toolkit'

/** Cashier's cart. Pure client-side state. */
const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [], customer: null, discount: 0, paymentType: 'CASH' },
  reducers: {
    addToCart(state, { payload: { product, maxQty } }) {
      const row = state.items.find((i) => i.product.id === product.id)
      if (row) row.quantity = Math.min(row.quantity + 1, maxQty)
      else state.items.push({ product, quantity: 1, maxQty })
    },
    setQuantity(state, { payload: { productId, quantity } }) {
      const row = state.items.find((i) => i.product.id === productId)
      if (!row) return
      if (quantity <= 0) state.items = state.items.filter((i) => i.product.id !== productId)
      else row.quantity = Math.min(quantity, row.maxQty)
    },
    removeFromCart(state, { payload: productId }) {
      state.items = state.items.filter((i) => i.product.id !== productId)
    },
    setCustomer(state, { payload }) { state.customer = payload },
    setDiscount(state, { payload }) { state.discount = Math.max(0, Number(payload) || 0) },
    setPaymentType(state, { payload }) { state.paymentType = payload },
    clearCart() { return { items: [], customer: null, discount: 0, paymentType: 'CASH' } },
  },
})

export const selectSubtotal = (state) =>
  state.cart.items.reduce((sum, i) => sum + Number(i.product.sellingPrice) * i.quantity, 0)

export const selectTotal = (state) => Math.max(0, selectSubtotal(state) - state.cart.discount)

export const { addToCart, setQuantity, removeFromCart, setCustomer, setDiscount, setPaymentType, clearCart } = cartSlice.actions
export default cartSlice.reducer
