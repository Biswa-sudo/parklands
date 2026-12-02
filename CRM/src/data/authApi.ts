const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')

export class AuthApiError extends Error {
  code?: string
  status: number
  errors?: Record<string, string[]>

  constructor(message: string, code: string | undefined, status: number, errors?: Record<string, string[]>) {
    super(message)
    this.code = code
    this.status = status
    this.errors = errors
  }
}

export interface AuthUser {
  id: number
  name: string
  email: string
  role: 'owner' | 'telecaller'
  is_active: boolean
  approval_status?: 'pending' | 'approved' | 'rejected'
  rejection_reason?: string | null
}

interface AuthPayload {
  success: boolean
  code?: string
  message?: string
  data?: {
    user?: AuthUser
    registration?: AuthUser & { approval_status: 'pending' }
    csrf_token?: string
  }
  errors?: Record<string, string[]>
}

async function request(path: string, options: RequestInit = {}): Promise<AuthPayload> {
  const response = await fetch(`${API_BASE_URL}/api${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers ?? {}),
    },
  })

  const contentType = response.headers.get('content-type') || ''
  const responseText = await response.text()

  if (!contentType.includes('application/json')) {
    const trimmed = responseText.trimStart().toLowerCase()
    if (trimmed.startsWith('<!doctype') || trimmed.startsWith('<html')) {
      throw new Error('API request returned a web page instead of JSON. Verify VITE_API_BASE_URL and the backend /api route.')
    }
    throw new Error(`API request failed (${response.status}).`)
  }

  let payload: AuthPayload
  try {
    payload = JSON.parse(responseText) as AuthPayload
  } catch {
    throw new Error('API returned invalid JSON.')
  }

  if (!response.ok || !payload.success) {
    throw new AuthApiError(payload.message || 'Authentication failed.', payload.code, response.status, payload.errors)
  }
  return payload
}

export async function getCurrentUser() {
  const payload = await request('/auth/me')
  return payload.data?.user ?? null
}

export async function login(email: string, password: string) {
  const payload = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
  return payload.data?.user ?? null
}

export async function register(name: string, email: string, password: string) {
  const payload = await request('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  })
  return payload.data?.registration ?? null
}

export async function logout() {
  await request('/auth/logout', { method: 'POST', body: '{}' })
}
