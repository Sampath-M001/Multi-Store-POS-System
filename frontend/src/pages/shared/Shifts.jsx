import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchBranchShifts } from '../../store/slices/shiftSlice'
import { PageHeader } from '../../components/ui'
import useBranch from '../../components/useBranch'
import ShiftTable from './ShiftTable'

export default function Shifts() {
  const dispatch = useDispatch()
  const [branchId, picker] = useBranch()
  const { history, loading } = useSelector((s) => s.shift)
  useEffect(() => { if (branchId) dispatch(fetchBranchShifts(branchId)) }, [dispatch, branchId])
  return (
    <>
      <PageHeader title="Shift reports" subtitle="End-of-shift sales summary for every cashier">{picker}</PageHeader>
      <ShiftTable shifts={history} loading={loading} showCashier />
    </>
  )
}
