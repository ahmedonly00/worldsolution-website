import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import type { Session } from '@supabase/supabase-js'
import { ExternalLink, LogOut, Rocket } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Toaster } from '@/components/ui/sonner'
import { LogoMark, Wordmark } from '@/components/site/Logo'
import type { ContentKey } from '@/content/defaults'
import { getSupabase, supabaseConfigured } from '@/lib/supabase'
import { cn } from '@/lib/utils'
import { SectionEditor } from './ContentEditor'
import { Submissions, submissionTables, type SubmissionTable } from './Submissions'

// Read before the Supabase client consumes the URL: invite and reset links land here with type=invite|recovery.
const arrivedToSetPassword = /type=(invite|recovery)/.test(location.hash)

const sections: { key: ContentKey; label: string }[] = [
  { key: 'site', label: 'Site details & contact' },
  { key: 'home', label: 'Home page' },
  { key: 'programs', label: 'Programs' },
  { key: 'programPage', label: 'Program page labels' },
  { key: 'about', label: 'About page' },
  { key: 'getInvolved', label: 'Get Involved page' },
  { key: 'donations', label: 'Donation amounts' },
  { key: 'getSupport', label: 'Get Support page' },
  { key: 'contact', label: 'Contact page' },
  { key: 'shared', label: 'Principles, audiences & partners' },
  { key: 'notFound', label: '“Page not found” page' },
]

type View = { kind: 'content'; key: ContentKey } | { kind: 'submissions'; table: SubmissionTable }
type State = 'loading' | 'signedOut' | 'setPassword' | 'notAdmin' | 'ready'

export default function AdminApp() {
  const [state, setState] = useState<State>('loading')
  const [session, setSession] = useState<Session | null>(null)

  useEffect(() => {
    document.title = 'Admin · WorldSolution'
    if (!supabaseConfigured) return
    let unsub: (() => void) | undefined
    ;(async () => {
      const sb = await getSupabase()
      const decide = async (s: Session | null, recovering = false) => {
        setSession(s)
        if (!s) return setState('signedOut')
        if (recovering || arrivedToSetPassword) return setState('setPassword')
        const { data } = await sb.rpc('is_admin')
        setState(data === true ? 'ready' : 'notAdmin')
      }
      const { data } = sb.auth.onAuthStateChange((event, s) => {
        if (event === 'PASSWORD_RECOVERY') return void decide(s, true)
        if (event === 'SIGNED_OUT') return void decide(null)
      })
      unsub = () => data.subscription.unsubscribe()
      const { data: initial } = await sb.auth.getSession()
      await decide(initial.session)
    })()
    return () => unsub?.()
  }, [])

  const signOut = async () => (await getSupabase()).auth.signOut()

  return (
    <div className="min-h-svh bg-background text-ink">
      <meta name="robots" content="noindex, nofollow" />
      <Toaster position="top-center" richColors />
      {!supabaseConfigured ? (
        <Centered title="Admin isn’t connected">The site was built without its Supabase settings, so the admin area can’t sign in.</Centered>
      ) : state === 'loading' ? (
        <Centered title="Loading…" />
      ) : state === 'signedOut' ? (
        <SignIn />
      ) : state === 'setPassword' ? (
        <SetPassword email={session?.user.email} onDone={() => location.replace('/admin')} />
      ) : state === 'notAdmin' ? (
        <Centered title="No admin access">
          You’re signed in as <strong>{session?.user.email}</strong>, but this account isn’t an admin yet. Ask an existing admin to add you.
          <Button className="mt-6" variant="outline" onClick={signOut}>Sign out</Button>
        </Centered>
      ) : (
        <Dashboard email={session?.user.email ?? ''} onSignOut={signOut} />
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ dashboard */

function Dashboard({ email, onSignOut }: { email: string; onSignOut: () => void }) {
  const [view, setView] = useState<View>({ kind: 'content', key: 'site' })
  const [dirty, setDirty] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  // Leaving the page with unsaved edits asks first.
  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    addEventListener('beforeunload', warn)
    return () => removeEventListener('beforeunload', warn)
  }, [dirty])

  const go = (v: View) => {
    if (dirty && !confirm('You have unsaved changes. Leave this section without saving?')) return
    setDirty(false)
    setView(v)
    setMenuOpen(false)
    scrollTo(0, 0)
  }
  const onDirtyChange = useCallback((d: boolean) => setDirty(d), [])
  const title = view.kind === 'content' ? sections.find((s) => s.key === view.key)!.label : submissionTables.find((t) => t.table === view.table)!.label

  const navItem = (active: boolean) =>
    cn('block w-full rounded-lg px-3 py-2 text-left text-[0.95rem] transition-colors', active ? 'bg-primary font-semibold text-white' : 'text-ink hover:bg-secondary')

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-surface">
        <div className="flex h-16 items-center gap-3 px-4 md:px-8">
          <span className="text-primary">
            <span className="hidden sm:inline"><Wordmark /></span>
            <LogoMark className="size-9 sm:hidden" />
          </span>
          <span className="hidden rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase sm:inline">Admin</span>
          <div className="ml-auto flex items-center gap-2">
            <PublishButton />
            <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
              <a href="/" target="_blank" rel="noopener noreferrer"><ExternalLink aria-hidden /> View site</a>
            </Button>
            <Button variant="ghost" size="sm" onClick={onSignOut} title={email}><LogOut aria-hidden /> <span className="hidden sm:inline">Sign out</span></Button>
          </div>
        </div>
      </header>
      <div className="flex">
        <nav
          aria-label="Admin sections"
          className={cn('fixed inset-x-0 top-16 bottom-0 z-20 overflow-y-auto border-r border-line bg-surface p-4 md:sticky md:block md:h-[calc(100svh-4rem)] md:w-72 md:shrink-0', !menuOpen && 'hidden')}
        >
          <p className="px-3 pb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Website content</p>
          <ul className="space-y-0.5">
            {sections.map((s) => (
              <li key={s.key}>
                <button type="button" className={navItem(view.kind === 'content' && view.key === s.key)} aria-current={view.kind === 'content' && view.key === s.key ? 'page' : undefined} onClick={() => go({ kind: 'content', key: s.key })}>
                  {s.label}
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-6 px-3 pb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Form submissions</p>
          <ul className="space-y-0.5">
            {submissionTables.map((t) => (
              <li key={t.table}>
                <button type="button" className={navItem(view.kind === 'submissions' && view.table === t.table)} aria-current={view.kind === 'submissions' && view.table === t.table ? 'page' : undefined} onClick={() => go({ kind: 'submissions', table: t.table })}>
                  {t.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <main className="min-w-0 flex-1 px-4 pt-6 md:px-8 md:pt-8">
          <button type="button" className="mb-4 rounded-full border border-line px-4 py-2 text-sm font-medium md:hidden" onClick={() => setMenuOpen((o) => !o)} aria-expanded={menuOpen}>
            {menuOpen ? 'Close menu' : 'Menu: ' + title}
          </button>
          <h1 className="font-serif text-3xl md:text-4xl">{title}</h1>
          <div className="mt-6 max-w-4xl pb-10">
            {view.kind === 'content' ? <SectionEditor key={view.key} sectionKey={view.key} onDirtyChange={onDirtyChange} /> : <Submissions key={view.table} table={view.table} />}
          </div>
        </main>
      </div>
    </>
  )
}

function PublishButton() {
  const [busy, setBusy] = useState(false)
  const [pending, setPending] = useState<boolean>()

  const check = useCallback(async () => {
    const sb = await getSupabase()
    const [c, p] = await Promise.all([
      sb.from('site_content').select('updated_at').order('updated_at', { ascending: false }).limit(1),
      sb.from('publish_log').select('requested_at').order('requested_at', { ascending: false }).limit(1),
    ])
    const changed = c.data?.[0]?.updated_at
    const published = p.data?.[0]?.requested_at
    setPending(!!changed && (!published || changed > published))
  }, [])

  useEffect(() => {
    void check()
    const t = setInterval(check, 20000)
    return () => clearInterval(t)
  }, [check])

  const publish = async () => {
    if (!confirm('Publish all saved changes to the live website? It takes about 2 minutes.')) return
    setBusy(true)
    const sb = await getSupabase()
    const { data, error } = await sb.rpc('request_publish')
    setBusy(false)
    if (error) return toast.error(`Could not publish: ${error.message}`)
    if (data === 'not_configured') return toast.error('Publishing isn’t connected to the hosting yet. Your developer needs to add the deploy hook (see README).', { duration: 10000 })
    if (data === 'too_soon') return toast.info('A publish was started less than a minute ago. Your changes are on their way.')
    toast.success('Publishing… your changes will be live in about 2 minutes.')
    void check()
  }

  return (
    <Button size="sm" variant={pending ? 'accent' : 'outline'} onClick={publish} disabled={busy}>
      <Rocket aria-hidden /> {busy ? 'Publishing…' : 'Publish'}
      {pending && <span className="ml-1 size-2 rounded-full bg-terracotta" aria-label="(unpublished changes)" />}
    </Button>
  )
}

/* ------------------------------------------------------------------ auth screens */

function Centered({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <main className="flex min-h-svh items-center justify-center p-4">
      <div className="card w-full max-w-md p-8 text-center">
        <span className="inline-block text-primary"><Wordmark /></span>
        <h1 className="mt-6 font-serif text-2xl">{title}</h1>
        {children && <div className="mt-3 text-muted-foreground">{children}</div>}
      </div>
    </main>
  )
}

const authInput = 'mt-1.5 w-full min-h-12 rounded-xl border border-input bg-surface px-4 text-base outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20'

function SignIn() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [mode, setMode] = useState<'signIn' | 'reset'>('signIn')

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    const sb = await getSupabase()
    if (mode === 'reset') {
      const { error } = await sb.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${location.origin}/admin` })
      setBusy(false)
      if (error) return setError(error.message)
      toast.success('If that email belongs to an admin, a reset link is on its way.')
      return setMode('signIn')
    }
    const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password })
    setBusy(false)
    if (error) return setError(error.message === 'Invalid login credentials' ? 'That email and password don’t match.' : error.message)
    location.reload() // re-check admin rights with the new session
  }

  return (
    <main className="flex min-h-svh items-center justify-center p-4">
      <form onSubmit={submit} className="card w-full max-w-md p-8" aria-labelledby="signin-title">
        <span className="inline-block text-primary"><Wordmark /></span>
        <h1 id="signin-title" className="mt-6 font-serif text-3xl">{mode === 'signIn' ? 'Admin sign in' : 'Reset your password'}</h1>
        <label className="mt-6 block font-medium">
          Email
          <input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className={authInput} />
        </label>
        {mode === 'signIn' && (
          <label className="mt-4 block font-medium">
            Password
            <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={authInput} />
          </label>
        )}
        {error && <p role="alert" className="mt-4 text-sm font-medium text-destructive">{error}</p>}
        <Button type="submit" size="lg" className="mt-6 w-full" disabled={busy}>
          {busy ? 'Please wait…' : mode === 'signIn' ? 'Sign in' : 'Send reset link'}
        </Button>
        <button type="button" className="mt-4 w-full py-2 text-sm font-medium text-primary hover:underline" onClick={() => (setMode(mode === 'signIn' ? 'reset' : 'signIn'), setError(''))}>
          {mode === 'signIn' ? 'Forgot your password?' : 'Back to sign in'}
        </button>
      </form>
    </main>
  )
}

function SetPassword({ email, onDone }: { email?: string; onDone: () => void }) {
  const [password, setPassword] = useState('')
  const [confirmPw, setConfirmPw] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (password.length < 10) return setError('Use at least 10 characters.')
    if (password !== confirmPw) return setError('The two passwords don’t match.')
    setBusy(true)
    const { error } = await (await getSupabase()).auth.updateUser({ password })
    setBusy(false)
    if (error) return setError(error.message)
    toast.success('Password saved.')
    onDone()
  }

  return (
    <main className="flex min-h-svh items-center justify-center p-4">
      <form onSubmit={submit} className="card w-full max-w-md p-8" aria-labelledby="setpw-title">
        <span className="inline-block text-primary"><Wordmark /></span>
        <h1 id="setpw-title" className="mt-6 font-serif text-3xl">Choose a password</h1>
        {email && <p className="mt-2 text-muted-foreground">For {email}</p>}
        <label className="mt-6 block font-medium">
          New password
          <input type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={authInput} />
        </label>
        <label className="mt-4 block font-medium">
          Repeat new password
          <input type="password" autoComplete="new-password" required value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)} className={authInput} />
        </label>
        {error && <p role="alert" className="mt-4 text-sm font-medium text-destructive">{error}</p>}
        <Button type="submit" size="lg" className="mt-6 w-full" disabled={busy}>{busy ? 'Saving…' : 'Save password'}</Button>
      </form>
    </main>
  )
}
