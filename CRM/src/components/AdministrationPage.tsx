import { useEffect, useMemo, useState } from 'react'
import { approveAdminUser, getAdminStatistics, getAdminUsers, rejectAdminUser, type AdminStatistics, type AdminUser } from '../data/adminApi'

export function AdministrationPage() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [statistics, setStatistics] = useState<AdminStatistics>({ total_users: 0, pending_approvals: 0, approved_users: 0, rejected_users: 0, inactive_users: 0 })
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  const load = async () => {
    setLoading(true)
    try {
      const [nextStats, nextUsers] = await Promise.all([getAdminStatistics(), getAdminUsers(search, filter)])
      setStatistics(nextStats)
      setUsers(nextUsers)
    } catch (caught) {
      setNotice({ type: 'error', message: caught instanceof Error ? caught.message : 'Could not load administration data.' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void load() }, [filter])

  const visibleUsers = useMemo(() => {
    const normalized = search.trim().toLowerCase()
    if (!normalized) return users
    return users.filter((user) => user.name.toLowerCase().includes(normalized) || user.email.toLowerCase().includes(normalized))
  }, [search, users])

  const actionApprove = async (user: AdminUser) => {
    if (!window.confirm(`Approve ${user.name} (${user.email})?`)) return
    try {
      await approveAdminUser(user.id)
      setNotice({ type: 'success', message: `${user.name} was approved.` })
      await load()
    } catch (caught) {
      setNotice({ type: 'error', message: caught instanceof Error ? caught.message : 'Approval failed.' })
    }
  }

  const actionReject = async (user: AdminUser) => {
    if (!window.confirm(`Reject ${user.name} (${user.email})?`)) return
    const reason = window.prompt('Optional rejection reason (maximum 500 characters):', '')?.trim() ?? ''
    if (reason.length > 500) {
      setNotice({ type: 'error', message: 'Rejection reason must be 500 characters or fewer.' })
      return
    }
    try {
      await rejectAdminUser(user.id, reason)
      setNotice({ type: 'success', message: `${user.name} was rejected.` })
      await load()
    } catch (caught) {
      setNotice({ type: 'error', message: caught instanceof Error ? caught.message : 'Rejection failed.' })
    }
  }

  const cards = [
    ['Total Users', statistics.total_users],
    ['Pending Approvals', statistics.pending_approvals],
    ['Approved Users', statistics.approved_users],
    ['Rejected Users', statistics.rejected_users],
    ['Inactive Users', statistics.inactive_users],
  ]

  return (
    <div className="space-y-6">
      <div className="rounded-[22px] border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#3568C8]">Administration</p>
        <h1 className="mt-1 text-[28px] font-semibold tracking-[-0.04em] text-slate-900">User Management</h1>
        <p className="mt-1 text-sm text-slate-500">Review registrations and manage CRM account access.</p>
      </div>

      {notice && <div className={`rounded-xl border px-4 py-3 text-sm ${notice.type === 'success' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-red-200 bg-red-50 text-red-700'}`}>{notice.message}</div>}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map(([label, value]) => (
          <div key={String(label)} className="rounded-[18px] border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-slate-500">{String(label)}</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">{String(value)}</p>
          </div>
        ))}
      </div>

      <div className="rounded-[22px] border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name or email" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-[#3568C8] md:max-w-sm" />
          <select value={filter} onChange={(event) => setFilter(event.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700">
            <option value="all">All Users</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {loading ? (
          <div className="py-10 text-center text-sm text-slate-500">Loading users...</div>
        ) : visibleUsers.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500">No users match this filter.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase tracking-[0.08em] text-slate-400">
                  <th className="px-3 py-3">ID</th><th className="px-3 py-3">Name</th><th className="px-3 py-3">Email</th><th className="px-3 py-3">Registered</th><th className="px-3 py-3">Role</th><th className="px-3 py-3">Approval</th><th className="px-3 py-3">Account</th><th className="px-3 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleUsers.map((user) => (
                  <tr key={user.id} className="border-b border-slate-100 text-slate-700 last:border-b-0">
                    <td className="px-3 py-3">#{user.id}</td>
                    <td className="px-3 py-3 font-medium text-slate-900">{user.name}</td>
                    <td className="px-3 py-3">{user.email}</td>
                    <td className="px-3 py-3">{user.created_at ? new Date(user.created_at).toLocaleDateString() : '—'}</td>
                    <td className="px-3 py-3">{user.role}</td>
                    <td className="px-3 py-3"><span className={`rounded-full px-2 py-1 text-xs font-semibold ${user.approval_status === 'approved' ? 'bg-emerald-100 text-emerald-700' : user.approval_status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>{user.approval_status}</span></td>
                    <td className="px-3 py-3"><span className={`rounded-full px-2 py-1 text-xs font-semibold ${user.is_active ? 'bg-sky-100 text-sky-700' : 'bg-slate-200 text-slate-600'}`}>{user.is_active ? 'Active' : 'Inactive'}</span></td>
                    <td className="px-3 py-3">
                      {user.approval_status === 'pending' && user.role !== 'owner' ? (
                        <div className="flex gap-2">
                          <button type="button" onClick={() => void actionApprove(user)} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700">Approve</button>
                          <button type="button" onClick={() => void actionReject(user)} className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700">Reject</button>
                        </div>
                      ) : user.approval_status === 'rejected' ? (
                        <span className="text-xs text-slate-400">No pending action</span>
                      ) : <span className="text-xs text-slate-400">—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
