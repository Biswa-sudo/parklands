import { useState, type FormEvent } from 'react'
import { Eye, EyeOff, ShieldCheck } from 'lucide-react'
import { AuthApiError, login, register } from '../data/authApi'

interface AuthPageProps {
  onAuthenticated: (name: string) => void
}

export function AuthPage({ onAuthenticated }: AuthPageProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [accountStatus, setAccountStatus] = useState<'pending' | 'rejected' | null>(null)
  const [rejectionReason, setRejectionReason] = useState('')

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const user = mode === 'login'
        ? await login(email, password)
        : await register(name, email, password)
      if (!user) throw new Error('Authentication response was invalid.')
      if (mode === 'signup') {
        setMode('login')
        setAccountStatus('pending')
        return
      }
      onAuthenticated(user.name)
    } catch (caught) {
      if (caught instanceof AuthApiError && caught.code === 'account_pending') {
        setAccountStatus('pending')
      } else if (caught instanceof AuthApiError && caught.code === 'account_rejected') {
        const reasons = caught.errors?.rejection_reason
        setRejectionReason(reasons?.find((reason) => reason.trim() !== '') || '')
        setAccountStatus('rejected')
      } else {
        setError(caught instanceof Error ? caught.message : 'Authentication failed.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (accountStatus) {
    const pending = accountStatus === 'pending'
    return (
      <main className="min-h-screen bg-[#edf3ff] px-4 py-8 sm:flex sm:items-center sm:justify-center">
        <section className="mx-auto w-full max-w-[560px] rounded-[28px] border border-white/80 bg-white p-7 text-center shadow-[0_24px_70px_rgba(37,78,154,0.16)] sm:p-10">
          <div className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${pending ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'}`}>
            {pending ? '!' : '×'}
          </div>
          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.18em] text-[#3568C8]">Account status</p>
          <h1 className="mt-2 text-2xl font-semibold text-slate-900">
            {pending ? 'Your Account Is Awaiting Approval' : 'Your Account Registration Was Not Approved'}
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-500">
            {pending
              ? 'Thank you for registering with ParkLands CRM. Your account has been created and is waiting for administrator approval.'
              : 'This account cannot access ParkLands CRM because the registration was rejected by an administrator.'}
          </p>
          {email && <div className="mt-5 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-700"><span className="text-slate-400">Registered email:</span> <strong>{email}</strong></div>}
          <p className="mt-4 text-sm font-semibold text-slate-700">Status: {pending ? 'Pending Approval' : 'Rejected'}</p>
          {!pending && rejectionReason && <p className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">Reason: {rejectionReason}</p>}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            {pending && (
              <button type="button" onClick={() => void submit({ preventDefault: () => undefined } as FormEvent)} disabled={submitting} className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60">
                Check Approval Status
              </button>
            )}
            <button type="button" onClick={() => { setAccountStatus(null); setMode('login'); setPassword('') }} className="flex-1 rounded-xl bg-[#3568C8] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#2d57b1]">
              Sign Out
            </button>
          </div>
        </section>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#edf3ff] px-4 py-8 sm:flex sm:items-center sm:justify-center">
      <section className="mx-auto grid w-full max-w-[980px] overflow-hidden rounded-[28px] border border-white/80 bg-white shadow-[0_24px_70px_rgba(37,78,154,0.16)] lg:grid-cols-[1fr_1.05fr]">
        <aside className="hidden min-h-[560px] flex-col justify-between bg-gradient-to-br from-[#244fa2] via-[#3568c8] to-[#65aaf2] p-10 text-white lg:flex">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-lg font-bold">S</div>
            <div><p className="text-lg font-bold tracking-[0.12em]">ParklandsCRM</p><p className="text-xs text-blue-100">Sales operations platform</p></div>
          </div>
          <div>
            <ShieldCheck className="mb-5 h-12 w-12 text-blue-100" />
            <h1 className="text-4xl font-semibold leading-tight">Turn every lead into a lasting relationship.</h1>
            <p className="mt-4 max-w-md text-sm leading-6 text-blue-100">Secure access for lead management, call tracking, follow-ups, and reporting.</p>
          </div>
          <p className="text-xs text-blue-100">Protected by secure sessions</p>
        </aside>

        <div className="px-6 py-8 sm:px-10 sm:py-10">
          <div className="mb-8 lg:hidden"><p className="text-xl font-bold tracking-[0.12em] text-[#3568C8]">SOLARCRM</p></div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#3568C8]">{mode === 'login' ? 'Welcome back' : 'Create account'}</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{mode === 'login' ? 'Sign in to Parklands CRM' : 'Start using SolarCRM'}</h2>
          <p className="mt-2 text-sm text-slate-500">{mode === 'login' ? 'Enter your account details to continue.' : 'Create a secure telecaller account.'}</p>

          <form onSubmit={submit} className="mt-7 space-y-4">
            {mode === 'signup' && (
              <label className="block"><span className="mb-1.5 block text-sm font-semibold text-slate-700">Full name</span>
                <input value={name} onChange={(event) => setName(event.target.value)} required maxLength={120} placeholder="Your name" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-800 outline-none focus:border-[#3568C8] focus:bg-white focus:ring-2 focus:ring-[#3568C8]/15" />
              </label>
            )}
            <label className="block"><span className="mb-1.5 block text-sm font-semibold text-slate-700">Email address</span>
              <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required maxLength={254} placeholder="you@company.com" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-800 outline-none focus:border-[#3568C8] focus:bg-white focus:ring-2 focus:ring-[#3568C8]/15" />
            </label>
            <label className="block"><span className="mb-1.5 block text-sm font-semibold text-slate-700">Password</span>
              <span className="relative block">
                <input type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} required minLength={8} maxLength={256} placeholder="At least 8 characters" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 pr-12 text-sm text-slate-800 outline-none focus:border-[#3568C8] focus:bg-white focus:ring-2 focus:ring-[#3568C8]/15" />
                <button type="button" onClick={() => setShowPassword((current) => !current)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </span>
            </label>

            {error && <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">{error}</div>}

            <button type="submit" disabled={submitting} className="w-full rounded-xl bg-[#3568C8] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-[#2d57b1] disabled:cursor-not-allowed disabled:opacity-60">
              {submitting ? 'Please wait...' : mode === 'login' ? 'Sign in' : 'Create account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            {mode === 'login' ? 'New to SolarCRM?' : 'Already have an account?'}{' '}
            <button type="button" onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError('') }} className="font-semibold text-[#3568C8] hover:text-[#244fa2]">
              {mode === 'login' ? 'Create an account' : 'Sign in'}
            </button>
          </p>
        </div>
      </section>
    </main>
  )
}
