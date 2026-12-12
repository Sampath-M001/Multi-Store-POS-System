import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchMyShifts } from '../../store/slices/shiftSlice'
import { PageHeader } from '../../components/ui'
import ShiftTable from '../shared/ShiftTable'

export default function MyShifts() {
  const dispatch = useDispatch()
  const { history, loading } = useSelector((s) => s.shift)
  useEffect(() => { dispatch(fetchMyShifts()) }, [dispatch])
  return (
    <>
      <PageHeader title="My shifts" subtitle="Sales summary for each of your shifts" />
      <ShiftTable shifts={history} loading={loading} />
    </>
  )
}
