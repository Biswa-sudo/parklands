export interface AdminUser {
  id: number
  name: string
  email: string
  role: 'owner' | 'telecaller'
  is_active: boolean
  approval_status: 'pending' | 'approved' | 'rejected'
  rejection_reason: string | null
  created_at: string
  updated_at: string
  last_login_at: string | null
  approved_at: string | null
  rejected_at: string | null
}

export interface AdminStatistics {
  total_users: number
  pending_approvals: number
  approved_users: number
  rejected_users: number
  inactive_users: number
}

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')

async function apiRequest(path: string, options: RequestInit = {}) {
  const response = await fetch(`${API_BASE_URL}/api${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers ?? {}),
    },
  })

  const payload = await response.json().catch(() => null)
  if (!response.ok || !payload?.success) {
    throw new Error(payload?.message || 'Administration request failed.')
  }
  return payload
}

async function getCsrfToken() {
  const payload = await apiRequest('/auth/csrf')
  return payload.data?.csrf_token as string
}

export async function getAdminStatistics() {
  const payload = await apiRequest('/admin/users/statistics')
  return payload.data.statistics as AdminStatistics
}

export async function getAdminUsers(search = '', filter = 'all') {
  const params = new URLSearchParams()
  if (search) params.set('search', search)
  if (filter && filter !== 'all') params.set('filter', filter)
  const payload = await apiRequest(`/admin/users${params.toString() ? `?${params}` : ''}`)
  return payload.data.items as AdminUser[]
}

export async function approveAdminUser(userId: number) {
  const csrfToken = await getCsrfToken()
  await apiRequest(`/admin/users/${userId}/approve`, {
    method: 'POST',
    headers: { 'X-CSRF-Token': csrfToken },
    body: '{}',
  })
}

export async function rejectAdminUser(userId: number, reason: string) {
  const csrfToken = await getCsrfToken()
  await apiRequest(`/admin/users/${userId}/reject`, {
    method: 'POST',
    headers: { 'X-CSRF-Token': csrfToken },
    body: JSON.stringify({ reason }),
  })
}
