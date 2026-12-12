import { money, dateTime } from '../utils/format'

/** Printable receipt. The print CSS in index.css prints only this block. */
export default function Receipt({ order, storeName }) {
  if (!order) return null
  return (
    <div id="receipt" className="mx-auto max-w-xs bg-white font-mono text-xs text-slate-800">
      <div className="text-center">
        <div className="text-base font-bold">{storeName}</div>
        <div>{order.branch?.name}</div>
        <div>{order.branch?.address}</div>
        <div className="my-2 border-t border-dashed border-slate-400" />
        <div>Bill #{order.id}</div>
        <div>{dateTime(order.createdAt)}</div>
        <div>Cashier: {order.cashier?.fullName}</div>
        {order.customer && <div>Customer: {order.customer.fullName}</div>}
      </div>
      <div className="my-2 border-t border-dashed border-slate-400" />
      {order.items.map((i) => (
        <div key={i.id} className="mb-1">
          <div>{i.product.name}</div>
          <div className="flex justify-between">
            <span>{i.quantity} x {money(i.price)}</span>
            <span>{money(i.quantity * i.price)}</span>
          </div>
        </div>
      ))}
      <div className="my-2 border-t border-dashed border-slate-400" />
      {Number(order.discount) > 0 && (
        <div className="flex justify-between"><span>Discount</span><span>-{money(order.discount)}</span></div>
      )}
      <div className="flex justify-between text-sm font-bold"><span>TOTAL</span><span>{money(order.totalAmount)}</span></div>
      <div className="flex justify-between"><span>Paid by</span><span>{order.paymentType}</span></div>
      <div className="my-2 border-t border-dashed border-slate-400" />
      <div className="text-center">Thank you for shopping with us!</div>
    </div>
  )
}
