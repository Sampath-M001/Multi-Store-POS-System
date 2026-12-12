import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import { Search, Minus, Plus, Trash2, UserPlus, Printer, Clock, Banknote, CreditCard, Smartphone } from 'lucide-react'
import { fetchInventory, deductStock } from '../../store/slices/inventorySlice'
import { fetchCategories } from '../../store/slices/categorySlice'
import { fetchCustomers, createCustomer } from '../../store/slices/customerSlice'
import { createOrder, clearLastOrder } from '../../store/slices/orderSlice'
import { fetchCurrentShift, startShift, endShift, clearClosedShift } from '../../store/slices/shiftSlice'
import {
  addToCart, setQuantity, removeFromCart, setCustomer, setDiscount, setPaymentType, clearCart,
  selectSubtotal, selectTotal,
} from '../../store/slices/cartSlice'
import { Modal } from '../../components/ui'
import Receipt from '../../components/Receipt'
import { money, dateTime } from '../../utils/format'

const PAYMENTS = [
  { type: 'CASH', icon: Banknote },
  { type: 'CARD', icon: CreditCard },
  { type: 'UPI', icon: Smartphone },
]

export default function PosTerminal() {
  const dispatch = useDispatch()
  const user = useSelector((s) => s.auth.user)
  const inventory = useSelector((s) => s.inventory.items)
  const categories = useSelector((s) => s.categories.items)
  const customers = useSelector((s) => s.customers.items)
  const cart = useSelector((s) => s.cart)
  const subtotal = useSelector(selectSubtotal)
  const total = useSelector(selectTotal)
  const { lastOrder, loading: placing } = useSelector((s) => s.orders)
  const { current: shift, lastClosed } = useSelector((s) => s.shift)

  const [query, setQuery] = useState('')
  const [category, setCategory] = useState(null)
  const [customerQuery, setCustomerQuery] = useState('')
  const [newCustomer, setNewCustomer] = useState(null)

  const branchId = user?.branch?.id

  useEffect(() => {
    if (!branchId) return
    dispatch(fetchInventory(branchId))
    dispatch(fetchCategories())
    dispatch(fetchCustomers())
    dispatch(fetchCurrentShift())
  }, [dispatch, branchId])

  const visible = useMemo(() => {
    const q = query.toLowerCase()
    return inventory.filter((row) => {
      const p = row.product
      const matchQ = !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)
      const matchC = !category || p.category?.id === category
      return matchQ && matchC
    })
  }, [inventory, query, category])

  const customerMatches = useMemo(() => {
    const q = customerQuery.toLowerCase()
    if (!q) return []
    return customers.filter((c) => c.fullName.toLowerCase().includes(q) || (c.phone || '').includes(q)).slice(0, 5)
  }, [customers, customerQuery])

  if (!branchId) {
    return <div className="card p-10 text-center text-slate-500">Your account is not assigned to a branch yet. Ask your manager.</div>
  }

  const checkout = async () => {
    if (!shift) return toast.error('Start your shift first')
    if (cart.items.length === 0) return toast.error('Cart is empty')
    const items = cart.items.map((i) => ({ productId: i.product.id, quantity: i.quantity }))
    const res = await dispatch(createOrder({
      customerId: cart.customer?.id,
      paymentType: cart.paymentType,
      discount: cart.discount,
      items,
    }))
    if (createOrder.fulfilled.match(res)) {
      dispatch(deductStock(items))
      dispatch(clearCart())
      dispatch(fetchCustomers())
      toast.success(`Order #${res.payload.id} completed`)
    } else {
      toast.error(res.payload)
    }
  }

  const saveCustomer = async (e) => {
    e.preventDefault()
    const res = await dispatch(createCustomer(newCustomer))
    if (createCustomer.fulfilled.match(res)) {
      dispatch(setCustomer(res.payload))
      setNewCustomer(null)
      toast.success('Customer added')
    } else toast.error(res.payload)
  }

  const handleEndShift = async () => {
    const res = await dispatch(endShift())
    if (endShift.rejected.match(res)) toast.error(res.payload)
  }

  return (
    <div className="-m-6 flex h-screen">
      {/* ---------- Products ---------- */}
      <section className="flex flex-1 flex-col overflow-hidden p-6">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input className="input pl-9" placeholder="Search by name or SKU…" value={query}
              onChange={(e) => setQuery(e.target.value)} autoFocus />
          </div>
          {shift ? (
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1 text-xs text-emerald-600">
                <Clock className="h-4 w-4" /> Shift since {dateTime(shift.shiftStart)}
              </span>
              <button className="btn-outline" onClick={handleEndShift}>End shift</button>
            </div>
          ) : (
            <button className="btn-primary" onClick={() => dispatch(startShift())}><Clock className="h-4 w-4" /> Start shift</button>
          )}
        </div>

        <div className="mb-4 flex flex-wrap gap-2">
          <button className={`badge px-3 py-1 ${!category ? 'bg-brand-600 text-white' : 'bg-white text-slate-600 border'}`}
            onClick={() => setCategory(null)}>All</button>
          {categories.map((c) => (
            <button key={c.id} className={`badge px-3 py-1 ${category === c.id ? 'bg-brand-600 text-white' : 'bg-white text-slate-600 border'}`}
              onClick={() => setCategory(c.id)}>{c.name}</button>
          ))}
        </div>

        <div className="grid flex-1 auto-rows-min grid-cols-2 gap-3 overflow-y-auto md:grid-cols-3 xl:grid-cols-4">
          {visible.map(({ id, product, quantity }) => (
            <button key={id} disabled={quantity <= 0}
              onClick={() => dispatch(addToCart({ product, maxQty: quantity }))}
              className="card p-4 text-left transition hover:border-brand-500 hover:shadow disabled:opacity-40">
              {product.imageUrl
                ? <img src={product.imageUrl} alt="" className="mb-2 h-20 w-full rounded object-cover" />
                : <div className="mb-2 flex h-20 items-center justify-center rounded bg-slate-100 text-2xl font-bold text-slate-300">{product.name[0]}</div>}
              <div className="truncate text-sm font-medium text-slate-800">{product.name}</div>
              <div className="text-xs text-slate-400">{product.sku}</div>
              <div className="mt-1 flex items-center justify-between">
                <span className="font-semibold text-brand-600">{money(product.sellingPrice)}</span>
                <span className={`text-xs ${quantity <= 10 ? 'text-red-500' : 'text-slate-400'}`}>{quantity} left</span>
              </div>
            </button>
          ))}
          {visible.length === 0 && <div className="col-span-full p-10 text-center text-slate-400">No products found</div>}
        </div>
      </section>

      {/* ---------- Cart ---------- */}
      <aside className="flex w-96 flex-col border-l border-slate-200 bg-white">
        <div className="border-b border-slate-200 p-4">
          <h2 className="mb-3 font-semibold text-slate-800">Current sale</h2>
          {cart.customer ? (
            <div className="flex items-center justify-between rounded-lg bg-brand-50 px-3 py-2 text-sm">
              <div>
                <div className="font-medium">{cart.customer.fullName}</div>
                <div className="text-xs text-slate-500">{cart.customer.phone} · {cart.customer.loyaltyPoints} pts</div>
              </div>
              <button className="text-xs text-red-500" onClick={() => dispatch(setCustomer(null))}>Remove</button>
            </div>
          ) : (
            <div className="relative">
              <div className="flex gap-2">
                <input className="input" placeholder="Customer name or phone (optional)" value={customerQuery}
                  onChange={(e) => setCustomerQuery(e.target.value)} />
                <button className="btn-outline px-3" title="New customer"
                  onClick={() => setNewCustomer({ fullName: customerQuery, phone: '', email: '' })}>
                  <UserPlus className="h-4 w-4" />
                </button>
              </div>
              {customerMatches.length > 0 && (
                <div className="absolute z-10 mt-1 w-full rounded-lg border bg-white shadow">
                  {customerMatches.map((c) => (
                    <button key={c.id} className="block w-full px-3 py-2 text-left text-sm hover:bg-slate-50"
                      onClick={() => { dispatch(setCustomer(c)); setCustomerQuery('') }}>
                      {c.fullName} <span className="text-xs text-slate-400">{c.phone}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex-1 space-y-2 overflow-y-auto p-4">
          {cart.items.length === 0 && <div className="pt-10 text-center text-sm text-slate-400">Tap a product to add it</div>}
          {cart.items.map(({ product, quantity }) => (
            <div key={product.id} className="flex items-center gap-2 rounded-lg border border-slate-100 p-2">
              <div className="flex-1">
                <div className="text-sm font-medium">{product.name}</div>
                <div className="text-xs text-slate-400">{money(product.sellingPrice)} each</div>
              </div>
              <button className="rounded border p-1" onClick={() => dispatch(setQuantity({ productId: product.id, quantity: quantity - 1 }))}><Minus className="h-3 w-3" /></button>
              <span className="w-6 text-center text-sm">{quantity}</span>
              <button className="rounded border p-1" onClick={() => dispatch(setQuantity({ productId: product.id, quantity: quantity + 1 }))}><Plus className="h-3 w-3" /></button>
              <span className="w-20 text-right text-sm font-medium">{money(product.sellingPrice * quantity)}</span>
              <button className="text-slate-400 hover:text-red-500" onClick={() => dispatch(removeFromCart(product.id))}><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>

        <div className="space-y-3 border-t border-slate-200 p-4">
          <div className="flex justify-between text-sm"><span className="text-slate-500">Subtotal</span><span>{money(subtotal)}</span></div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-500">Discount (₹)</span>
            <input type="number" min="0" className="input w-28 py-1 text-right" value={cart.discount || ''}
              onChange={(e) => dispatch(setDiscount(e.target.value))} />
          </div>
          <div className="flex justify-between text-lg font-bold"><span>Total</span><span>{money(total)}</span></div>
          <div className="grid grid-cols-3 gap-2">
            {PAYMENTS.map(({ type, icon: Icon }) => (
              <button key={type} onClick={() => dispatch(setPaymentType(type))}
                className={`btn border ${cart.paymentType === type ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-slate-200 text-slate-600'}`}>
                <Icon className="h-4 w-4" /> {type}
              </button>
            ))}
          </div>
          <button className="btn-primary w-full py-3 text-base" disabled={placing || cart.items.length === 0} onClick={checkout}>
            {placing ? 'Processing…' : `Charge ${money(total)}`}
          </button>
        </div>
      </aside>

      {/* ---------- Modals ---------- */}
      <Modal open={!!newCustomer} title="New customer" onClose={() => setNewCustomer(null)}>
        {newCustomer && (
          <form onSubmit={saveCustomer} className="space-y-3">
            <input className="input" placeholder="Full name" required value={newCustomer.fullName}
              onChange={(e) => setNewCustomer({ ...newCustomer, fullName: e.target.value })} />
            <input className="input" placeholder="Phone" value={newCustomer.phone}
              onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })} />
            <input className="input" placeholder="Email" type="email" value={newCustomer.email}
              onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })} />
            <button className="btn-primary w-full">Save customer</button>
          </form>
        )}
      </Modal>

      <Modal open={!!lastOrder} title="Payment successful" onClose={() => dispatch(clearLastOrder())}>
        <Receipt order={lastOrder} storeName={user?.store?.name} />
        <div className="mt-4 flex gap-2">
          <button className="btn-outline flex-1" onClick={() => window.print()}><Printer className="h-4 w-4" /> Print</button>
          <button className="btn-primary flex-1" onClick={() => dispatch(clearLastOrder())}>New sale</button>
        </div>
      </Modal>

      <Modal open={!!lastClosed} title="Shift closed" onClose={() => dispatch(clearClosedShift())}>
        {lastClosed && <ShiftSummary shift={lastClosed} />}
      </Modal>
    </div>
  )
}

export function ShiftSummary({ shift }) {
  const rows = [
    ['Started', dateTime(shift.shiftStart)],
    ['Ended', dateTime(shift.shiftEnd)],
    ['Orders', shift.totalOrders],
    ['Cash sales', money(shift.cashSales)],
    ['Card sales', money(shift.cardSales)],
    ['UPI sales', money(shift.upiSales)],
    ['Total sales', money(shift.totalSales)],
    ['Refunds', money(shift.totalRefunds)],
  ]
  return (
    <div className="space-y-2 text-sm">
      {rows.map(([k, v]) => (
        <div key={k} className="flex justify-between border-b border-slate-100 pb-1"><span className="text-slate-500">{k}</span><span>{v}</span></div>
      ))}
      <div className="flex justify-between pt-2 text-base font-bold"><span>Net sales</span><span>{money(shift.netSales)}</span></div>
    </div>
  )
}
