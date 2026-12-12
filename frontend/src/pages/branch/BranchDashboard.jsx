import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { IndianRupee, ShoppingBag, Undo2, AlertTriangle } from 'lucide-react'
import { fetchBranchAnalytics } from '../../store/slices/analyticsSlice'
import { PageHeader, StatCard } from '../../components/ui'
import { DailySalesChart, PaymentChart, TopProducts } from '../../components/SalesCharts'
import { money } from '../../utils/format'

export default function BranchDashboard() {
  const dispatch = useDispatch()
  const user = useSelector((s) => s.auth.user)
  const data = useSelector((s) => s.analytics.branch)

  useEffect(() => { dispatch(fetchBranchAnalytics(user.branch.id)) }, [dispatch, user])

  return (
    <>
      <PageHeader title={user.branch.name} subtitle="Today's performance at a glance" />
      {!data ? <div className="text-slate-400">Loading…</div> : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Today's sales" value={money(data.todaySales)} icon={IndianRupee} />
            <StatCard label="Today's orders" value={data.todayOrders} icon={ShoppingBag} tone="green" />
            <StatCard label="Today's refunds" value={money(data.todayRefunds)} icon={Undo2} tone="amber" />
            <Link to="/branch/inventory"><StatCard label="Low stock items" value={data.lowStockCount} icon={AlertTriangle} tone="red" /></Link>
          </div>
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <div className="xl:col-span-2"><DailySalesChart data={data.dailySales} /></div>
            <PaymentChart data={data.paymentBreakdown} />
          </div>
          <TopProducts data={data.topProducts} />
        </div>
      )}
    </>
  )
}
