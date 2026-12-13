import { useState, type FormEvent } from 'react'
import { BrainCircuit, Eye, EyeOff, LoaderCircle } from 'lucide-react'
import { supabase } from '../lib/supabase'

export function AuthForm() {
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!supabase) {
      setError('Supabase is not configured. Add the project URL and anon key to .env.')
      return
    }
    setLoading(true)
    setError('')
    setMessage('')
    const action =
      mode === 'login'
        ? supabase.auth.signInWithPassword({ email, password })
        : supabase.auth.signUp({ email, password })
    const { data, error: authError } = await action
    if (authError) setError(authError.message)
    else if (mode === 'signup' && !data.session) {
      setMessage(
        `Account created for ${email}. Check your inbox for a confirmation email, click the verification link, then return here to sign in. Check your spam folder if it doesn't arrive.`,
      )
    }
    setLoading(false)
  }

  return (
    <main className="grid min-h-screen bg-canvas lg:grid-cols-[1fr_1fr]">
      <section className="hidden border-r border-line bg-ink px-16 py-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="flex items-center gap-3 text-xl font-semibold">
          <span className="grid h-10 w-10 place-items-center rounded-xl border border-brand/40 bg-brand/10 text-brand">
            <BrainCircuit size={22} />
          </span>
          Prelims <span className="text-brand">Quiz</span>
        </div>
        <div className="max-w-lg">
          <p className="mb-5 text-sm font-semibold uppercase tracking-[0.24em] text-brand">
            Learn smarter
          </p>
          <h1 className="text-5xl font-bold leading-tight">Turn every question into progress.</h1>
          <p className="mt-6 text-lg leading-8 text-muted">
            Upload a quiz, race the clock, and review every answer with focused explanations.
          </p>
        </div>
        <p className="text-sm text-muted">Secure authentication powered by Supabase</p>
      </section>

      <section className="flex items-center justify-center bg-canvas px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center lg:text-left">
            <h2 className="text-3xl font-bold text-zinc-100">
              {mode === 'login' ? 'Welcome back' : 'Create your account'}
            </h2>
            <p className="mt-2 text-muted">
              {mode === 'login' ? 'Sign in to continue to your quizzes.' : 'Start building your quiz library.'}
            </p>
          </div>
          <form onSubmit={submit} className="space-y-5">
            <label className="block text-sm font-semibold text-zinc-300">
              Email address
              <input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="mt-2 w-full rounded-xl border border-interactive bg-surface px-4 py-3 text-zinc-100 outline-none transition placeholder:text-zinc-500 focus:border-brand focus:ring-4 focus:ring-brand/10"
                placeholder="you@example.com"
              />
            </label>
            <label className="block text-sm font-semibold text-zinc-300">
              Password
              <span className="relative mt-2 block">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="w-full rounded-xl border border-interactive bg-surface px-4 py-3 pr-12 text-zinc-100 outline-none transition placeholder:text-zinc-500 focus:border-brand focus:ring-4 focus:ring-brand/10"
                  placeholder="At least 6 characters"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </span>
            </label>
            {error && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
            {message && (
              <p role="status" className="rounded-lg bg-emerald-50 px-4 py-3 text-sm leading-6 text-emerald-800">
                {message}
              </p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center rounded-xl bg-brand px-4 py-3 font-semibold text-zinc-950 transition hover:bg-[#F0B64C] disabled:opacity-60"
            >
              {loading && <LoaderCircle className="mr-2 animate-spin" size={18} />}
              {mode === 'login' ? 'Sign in' : 'Create account'}
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-muted">
            {mode === 'login' ? 'New here?' : 'Already have an account?'}{' '}
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'login' ? 'signup' : 'login')
                setMessage('')
                setError('')
              }}
              className="font-semibold text-brand"
            >
              {mode === 'login' ? 'Create an account' : 'Sign in'}
            </button>
          </p>
        </div>
      </section>
    </main>
  )
}
