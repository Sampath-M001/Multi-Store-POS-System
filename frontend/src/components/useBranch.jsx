import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchBranches } from '../store/slices/branchSlice'

/**
 * Managers and cashiers always work in their own branch.
 * Store admins pick a branch from a dropdown.
 * Returns [branchId, pickerElement].
 */
export default function useBranch() {
  const dispatch = useDispatch()
  const user = useSelector((s) => s.auth.user)
  const branches = useSelector((s) => s.branches.items)
  const ownBranch = user?.branch?.id
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    if (!ownBranch) dispatch(fetchBranches())
  }, [dispatch, ownBranch])

  useEffect(() => {
    if (!ownBranch && !selected && branches.length) setSelected(branches[0].id)
  }, [branches, ownBranch, selected])

  const picker = ownBranch ? null : (
    <select className="input w-56" value={selected || ''} onChange={(e) => setSelected(Number(e.target.value))}>
      {branches.length === 0 && <option value="">No branches yet</option>}
      {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
    </select>
  )

  return [ownBranch || selected, picker]
}
