import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { IndianRupee, ShoppingBag, Building2, Users, Package, Undo2 } from 'lucide-react'
import { fetchStoreAnalytics } from '../../store/slices/analyticsSlice'
import { PageHeader, StatCard } from '../../components/ui'
import { DailySalesChart, PaymentChart, TopProducts } from '../../components/SalesCharts'
import { money } from '../../utils/format'

export default function StoreDashboard() {
  const dispatch = useDispatch()
  const user = useSelector((s) => s.auth.user)
  const data = useSelector((s) => s.analytics.store)

  useEffect(() => { dispatch(fetchStoreAnalytics()) }, [dispatch])

  return (
    <>
      <PageHeader title={user.store?.name} subtitle="All branches combined" />
      {!data ? <div className="text-slate-400">Loading…</div> : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <StatCard label="Today's sales" value={money(data.todaySales)} icon={IndianRupee} />
            <StatCard label="Today's orders" value={data.todayOrders} icon={ShoppingBag} tone="green" />
            <StatCard label="Sales (30 days)" value={money(data.last30Sales)} icon={IndianRupee} tone="green" />
            <StatCard label="Branches" value={data.branchCount} icon={Building2} />
            <StatCard label="Products / Staff" value={`${data.productCount} / ${data.employeeCount}`} icon={Package} tone="amber" />
            <StatCard label="Refunds (30 days)" value={money(data.last30Refunds)} icon={Undo2} tone="red" />
          </div>
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <div className="xl:col-span-2"><DailySalesChart data={data.dailySales} /></div>
            <PaymentChart data={data.paymentBreakdown} />
          </div>
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <div className="card">
              <h3 className="border-b border-slate-200 px-5 py-4 font-semibold text-slate-700">Branch performance (30 days)</h3>
              <table className="table">
                <thead><tr><th>Branch</th><th>Orders</th><th>Sales</th></tr></thead>
                <tbody>
                  {data.branchSales.map((b) => (
                    <tr key={b.branchId}><td>{b.branchName}</td><td>{b.orders}</td><td>{money(b.sales)}</td></tr>
                  ))}
                  {data.branchSales.length === 0 && <tr><td colSpan={3} className="text-center text-slate-400"><Users className="mx-auto mb-1 h-4 w-4" />No branches yet</td></tr>}
                </tbody>
              </table>
            </div>
            <TopProducts data={data.topProducts} />
          </div>
        </div>
      )}
    </>
  )
}
