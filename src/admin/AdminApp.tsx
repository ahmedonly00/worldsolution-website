import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { toast } from 'sonner'
import type { Session } from '@supabase/supabase-js'
import { AlertCircle, ArrowRight, BarChart3, ArrowUpRight, Check, ChevronRight, Eye, EyeOff, FilePenLine, Inbox, KeyRound, LayoutDashboard, Loader2, Lock, LogOut, Mail, Menu, Rocket, ShieldCheck, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Toaster } from '@/components/ui/sonner'
import { LogoMark, Wordmark } from '@/components/site/Logo'
import type { ContentKey } from '@/content/defaults'
import { images } from '@/content/images'
import { optOut } from '@/lib/analytics'
import { getSupabase, supabaseConfigured } from '@/lib/supabase'
import { cn } from '@/lib/utils'
import { Analytics } from './Analytics'
import { askConfirm, ConfirmHost } from './confirm'
import { SectionEditor } from './ContentEditor'
import { Overview, useInbox } from './Overview'
import { PublishButton, usePublishStatus } from './publish'
import { sections, submissionIcons } from './sections'
import { Submissions, submissionTables, type SubmissionTable } from './Submissions'

// Read before the Supabase client consumes the URL: invite and reset links land here with type=invite|recovery.
const arrivedToSetPassword = /type=(invite|recovery)/.test(location.hash)

type View = { kind: 'overview' } | { kind: 'analytics' } | { kind: 'content'; key: ContentKey } | { kind: 'submissions'; table: SubmissionTable }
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
        if (data === true) optOut()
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
      <Toaster position="top-center" toastOptions={{ classNames: { toast: '!rounded-xl !shadow-lg', success: '[&_[data-icon]]:text-primary', error: '[&_[data-icon]]:text-destructive', info: '[&_[data-icon]]:text-sky' } }} />
      <ConfirmHost />
      {!supabaseConfigured ? (
        <Notice icon={AlertCircle} title="The admin isn’t connected">This copy of the website was built without its Supabase settings, so nobody can sign in here.</Notice>
      ) : state === 'loading' ? (
        <main className="flex min-h-svh flex-col items-center justify-center gap-4 text-primary" aria-busy="true">
          <LogoMark className="h-12 animate-pulse" />
          <p className="text-sm text-muted-foreground">Opening the admin…</p>
        </main>
      ) : state === 'signedOut' ? (
        <SignIn />
      ) : state === 'setPassword' ? (
        <SetPassword email={session?.user.email} onDone={() => location.replace('/admin')} />
      ) : state === 'notAdmin' ? (
        <Notice icon={ShieldCheck} title="This account isn’t an admin">
          You’re signed in as <strong className="text-ink">{session?.user.email}</strong>, but it hasn’t been given admin access. Ask an existing admin to add you, then sign in again.
          <Button className="mt-6 w-full" variant="outline" onClick={signOut}><LogOut aria-hidden /> Sign out</Button>
        </Notice>
      ) : (
        <Dashboard email={session?.user.email ?? ''} onSignOut={signOut} />
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ dashboard */

function Dashboard({ email, onSignOut }: { email: string; onSignOut: () => void }) {
  const [view, setView] = useState<View>({ kind: 'overview' })
  const [dirty, setDirty] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const status = usePublishStatus()
  const inbox = useInbox()

  // Leaving the page with unsaved edits asks first.
  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    addEventListener('beforeunload', warn)
    return () => removeEventListener('beforeunload', warn)
  }, [dirty])

  useEffect(() => {
    if (!menuOpen) return
    const close = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false)
    addEventListener('keydown', close)
    return () => removeEventListener('keydown', close)
  }, [menuOpen])

  const go = async (v: View) => {
    if (dirty && !(await askConfirm({ title: 'Leave without saving?', body: 'Your edits in this section haven’t been saved and will be lost.', confirm: 'Leave without saving', cancel: 'Keep editing', danger: true }))) return
    setDirty(false)
    setView(v)
    setMenuOpen(false)
    scrollTo(0, 0)
    if (v.kind === 'overview') void inbox.reload()
  }
  const onDirtyChange = useCallback((d: boolean) => setDirty(d), [])
  const { refresh } = status
  const onSaved = useCallback(() => void refresh(), [refresh])

  const section = view.kind === 'content' ? sections.find((s) => s.key === view.key)! : null
  const table = view.kind === 'submissions' ? submissionTables.find((t) => t.table === view.table)! : null
  const crumb = view.kind === 'overview' ? 'Overview' : view.kind === 'analytics' ? 'Analytics' : section ? section.label : table!.label
  const group = view.kind === 'overview' || view.kind === 'analytics' ? null : section ? 'Website content' : 'Form submissions'
  const about = view.kind === 'analytics' ? 'Visits, top pages, where visitors come from and which pages lead to forms — anonymous and cookie-free.' : section ? section.about : table?.about

  const navItem = (active: boolean) =>
    cn(
      'relative flex w-full items-center gap-3 rounded-lg px-3 py-[0.45rem] text-left text-[0.93rem] transition-colors',
      active ? 'bg-white/12 font-semibold text-white before:absolute before:inset-y-2 before:-left-3 before:w-1 before:rounded-r-full before:bg-accent' : 'text-white/75 hover:bg-white/8 hover:text-white',
    )

  const nav = (
    <nav aria-label="Admin sections" className="flex h-full flex-col bg-primary text-white">
      <div className="flex h-16 shrink-0 items-center justify-between px-5">
        <Wordmark onDark className="text-white" />
        <button type="button" className="rounded-lg p-2 text-white/80 hover:bg-white/10 md:hidden" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X className="size-5" /></button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-6 [scrollbar-color:rgb(255_255_255/0.25)_transparent]">
        <button type="button" className={navItem(view.kind === 'overview')} aria-current={view.kind === 'overview' ? 'page' : undefined} onClick={() => go({ kind: 'overview' })}>
          <LayoutDashboard className="size-4 shrink-0" aria-hidden /> Overview
        </button>
        <button type="button" className={cn(navItem(view.kind === 'analytics'), 'mt-0.5')} aria-current={view.kind === 'analytics' ? 'page' : undefined} onClick={() => go({ kind: 'analytics' })}>
          <BarChart3 className="size-4 shrink-0" aria-hidden /> Analytics
        </button>
        <p className="mt-5 flex items-center gap-2 px-3 pb-1.5 text-[0.7rem] font-semibold tracking-[0.12em] text-white/75 uppercase"><FilePenLine className="size-3.5" aria-hidden /> Website content</p>
        <ul className="space-y-0.5">
          {sections.map((s) => {
            const active = view.kind === 'content' && view.key === s.key
            const edited = status.changed.some((c) => c.key === s.key)
            return (
              <li key={s.key}>
                <button type="button" className={navItem(active)} aria-current={active ? 'page' : undefined} onClick={() => go({ kind: 'content', key: s.key })}>
                  <s.icon className="size-4 shrink-0 opacity-80" aria-hidden />
                  <span className="min-w-0 flex-1 truncate">{s.label}</span>
                  {edited && !status.building && <span className="size-2 shrink-0 rounded-full bg-accent" title="Saved changes not published yet" aria-label="(not published yet)" />}
                </button>
              </li>
            )
          })}
        </ul>
        <p className="mt-5 flex items-center gap-2 px-3 pb-1.5 text-[0.7rem] font-semibold tracking-[0.12em] text-white/75 uppercase"><Inbox className="size-3.5" aria-hidden /> Form submissions</p>
        <ul className="space-y-0.5">
          {submissionTables.map((t) => {
            const active = view.kind === 'submissions' && view.table === t.table
            const Icon = submissionIcons[t.table]
            const fresh = inbox.counts?.[t.table]?.unread ?? 0
            return (
              <li key={t.table}>
                <button type="button" className={navItem(active)} aria-current={active ? 'page' : undefined} onClick={() => go({ kind: 'submissions', table: t.table })}>
                  <Icon className="size-4 shrink-0 opacity-80" aria-hidden />
                  <span className="min-w-0 flex-1 truncate">{t.label}</span>
                  {fresh > 0 && <span className="rounded-full bg-accent px-1.5 text-[0.7rem] leading-5 font-bold text-ink tabular-nums" aria-label={`${fresh} unread`}>{fresh}</span>}
                </button>
              </li>
            )
          })}
        </ul>
      </div>
      <div className="flex shrink-0 items-center gap-3 border-t border-white/10 p-4">
        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-accent font-semibold text-ink uppercase" aria-hidden>{email[0] ?? '?'}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium">{email}</span>
          <span className="block text-xs text-white/75">Admin</span>
        </span>
        <button type="button" onClick={onSignOut} className="rounded-lg p-2 text-white/75 hover:bg-white/10 hover:text-white" aria-label="Sign out" title="Sign out"><LogOut className="size-4" /></button>
      </div>
    </nav>
  )

  return (
    <div className="md:grid md:grid-cols-[17.5rem_1fr]">
      {/* Sidebar: fixed on desktop, a slide-over on phones */}
      <div className="sticky top-0 hidden h-svh md:block">{nav}</div>
      {menuOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <button type="button" className="absolute inset-0 bg-ink/50" aria-label="Close menu" onClick={() => setMenuOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-[min(18rem,85vw)] shadow-2xl">{nav}</div>
        </div>
      )}

      <div className="min-w-0">
        <header className="sticky top-0 z-30 border-b border-line bg-background/90 backdrop-blur">
          <div className="flex h-16 items-center gap-3 px-4 md:px-8">
            <button type="button" className="-ml-1 rounded-lg p-2 hover:bg-secondary md:hidden" onClick={() => setMenuOpen(true)} aria-label="Open menu" aria-expanded={menuOpen}><Menu className="size-5" /></button>
            <LogoMark className="h-8 md:hidden" />
            <p className="hidden min-w-0 items-center gap-1.5 text-sm text-muted-foreground sm:flex">
              {group && <><span className="truncate">{group}</span><ChevronRight className="size-3.5 shrink-0" aria-hidden /></>}
              <span className="truncate font-medium text-ink">{crumb}</span>
            </p>
            <div className="ml-auto flex items-center gap-1.5">
              <Button asChild variant="ghost" size="sm" className="hidden lg:inline-flex">
                <a href="/" target="_blank" rel="noopener noreferrer">View site <ArrowUpRight aria-hidden /></a>
              </Button>
              <PublishButton status={status} />
            </div>
          </div>
        </header>

        <main className="px-4 pt-6 md:px-8 md:pt-8">
          {view.kind === 'overview' ? (
            <div className="max-w-5xl">
              <Overview email={email} status={status} inbox={inbox} openContent={(key) => go({ kind: 'content', key })} openTable={(t) => go({ kind: 'submissions', table: t })} />
            </div>
          ) : (
            <div className={view.kind === 'analytics' ? 'max-w-5xl' : 'max-w-4xl'}>
              <div className="flex flex-wrap items-start gap-x-6 gap-y-3">
                <div className="min-w-0 flex-1">
                  <h1 className="font-display text-3xl md:text-4xl">{crumb}</h1>
                  <p className="mt-2 max-w-2xl text-muted-foreground">{about}</p>
                </div>
                {section && (
                  <a href={section.path} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-2 text-sm font-semibold text-primary hover:border-primary/40">
                    See it on the site <ArrowUpRight className="size-4" aria-hidden />
                  </a>
                )}
              </div>
              <div className="mt-8">
                {view.kind === 'analytics' ? (
                  <Analytics />
                ) : view.kind === 'content' ? (
                  <SectionEditor key={view.key} sectionKey={view.key} onDirtyChange={onDirtyChange} onSaved={onSaved} />
                ) : (
                  <Submissions key={view.table} table={view.table} onRead={inbox.reload} />
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ sign-in screens */

/** Split screen: a branded photo panel beside the form (stacked on phones). */
function AuthLayout({ children }: { children: ReactNode }) {
  const img = images.landscape
  return (
    <div className="grid min-h-svh lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative isolate flex min-h-56 flex-col justify-between overflow-hidden bg-primary p-6 text-white sm:p-10 lg:min-h-svh lg:p-12">
        <img src={img.src} srcSet={img.srcSet} sizes="(min-width: 1024px) 52vw, 100vw" alt="" className="absolute inset-0 -z-10 size-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-primary via-primary/75 to-primary/20" />
        <Wordmark onDark className="text-white" />
        <div className="mt-10 max-w-md">
          <p className="text-sm font-semibold tracking-[0.14em] text-accent-soft uppercase">Admin area</p>
          <p className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-[2.75rem]">Keep your story current, from one place.</p>
          <ul className="mt-8 hidden space-y-4 text-white/90 lg:block">
            {[
              [FilePenLine, 'Edit every page', 'Update text, photos, programs and contact details.'],
              [Inbox, 'Read what people send', 'Donations, volunteers, partners and messages.'],
              [Rocket, 'Publish when ready', 'See exactly what changed before it goes live.'],
            ].map(([Icon, t, d]) => {
              const I = Icon as typeof Inbox
              return (
                <li key={t as string} className="flex gap-4">
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/12 ring-1 ring-white/15"><I className="size-5 text-accent-soft" aria-hidden /></span>
                  <span><span className="block font-semibold text-white">{t as string}</span><span className="text-sm text-white/75">{d as string}</span></span>
                </li>
              )
            })}
          </ul>
        </div>
        <p className="mt-10 hidden text-xs text-white/75 lg:block">www.worldsolution.org</p>
      </aside>
      <main className="flex items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-sm">{children}</div>
      </main>
    </div>
  )
}

function Notice({ icon: Icon, title, children }: { icon: typeof Inbox; title: string; children?: ReactNode }) {
  return (
    <AuthLayout>
      <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-secondary text-primary"><Icon className="size-6" aria-hidden /></span>
      <h1 className="mt-5 font-display text-3xl">{title}</h1>
      {children && <div className="mt-3 text-muted-foreground">{children}</div>}
    </AuthLayout>
  )
}

const authInput =
  'h-12 w-full rounded-xl border border-input bg-surface pr-4 pl-11 text-base outline-none transition placeholder:text-muted-foreground/60 focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/10'

function FieldIcon({ icon: Icon }: { icon: typeof Mail }) {
  return <Icon className="pointer-events-none absolute top-1/2 left-4 size-[1.1rem] -translate-y-1/2 text-muted-foreground" aria-hidden />
}

function PasswordInput({ id, value, onChange, autoComplete, onCaps }: { id: string; value: string; onChange: (v: string) => void; autoComplete: string; onCaps?: (on: boolean) => void }) {
  const [shown, setShown] = useState(false)
  return (
    <div className="relative mt-1.5">
      <FieldIcon icon={Lock} />
      <input
        id={id}
        type={shown ? 'text' : 'password'}
        autoComplete={autoComplete}
        required
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyUp={(e) => onCaps?.(e.getModifierState('CapsLock'))}
        className={cn(authInput, 'pr-12')}
      />
      <button type="button" onClick={() => setShown((s) => !s)} className="absolute top-1/2 right-2 -translate-y-1/2 rounded-lg p-2 text-muted-foreground hover:bg-secondary hover:text-ink" aria-label={shown ? 'Hide password' : 'Show password'} aria-pressed={shown}>
        {shown ? <EyeOff className="size-[1.1rem]" /> : <Eye className="size-[1.1rem]" />}
      </button>
    </div>
  )
}

function ErrorNote({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="mt-5 flex gap-2.5 rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
      <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden /> <span>{children}</span>
    </p>
  )
}

function SignIn() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [caps, setCaps] = useState(false)
  const [mode, setMode] = useState<'signIn' | 'reset' | 'sent'>('signIn')

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    const sb = await getSupabase()
    if (mode === 'reset') {
      const { error } = await sb.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${location.origin}/admin` })
      setBusy(false)
      if (error) return setError(error.message)
      return setMode('sent')
    }
    const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password })
    setBusy(false)
    if (error) return setError(error.message === 'Invalid login credentials' ? 'That email and password don’t match. Check both and try again.' : error.message)
    location.reload() // re-check admin rights with the new session
  }

  if (mode === 'sent') {
    return (
      <AuthLayout>
        <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary"><Mail className="size-6" aria-hidden /></span>
        <h1 className="mt-5 font-display text-3xl">Check your inbox</h1>
        <p className="mt-3 text-muted-foreground">If <strong className="text-ink">{email.trim()}</strong> belongs to an admin, we’ve sent a link to choose a new password. It can take a minute to arrive, so check your spam folder too.</p>
        <Button variant="outline" className="mt-8 w-full" onClick={() => setMode('signIn')}>Back to sign in</Button>
      </AuthLayout>
    )
  }

  const reset = mode === 'reset'
  return (
    <AuthLayout>
      <form onSubmit={submit} aria-labelledby="signin-title">
        <h1 id="signin-title" className="font-display text-[2.1rem] leading-tight">{reset ? 'Reset your password' : 'Welcome back'}</h1>
        <p className="mt-2 text-muted-foreground">{reset ? 'Enter your admin email and we’ll send you a link to choose a new password.' : 'Sign in to manage the WorldSolution website.'}</p>

        <label htmlFor="admin-email" className="mt-8 block text-sm font-semibold">Email</label>
        <div className="relative mt-1.5">
          <FieldIcon icon={Mail} />
          <input id="admin-email" type="email" autoComplete="username" required autoFocus value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@worldsolution.org" className={authInput} />
        </div>

        {!reset && (
          <>
            <div className="mt-5 flex items-baseline justify-between gap-3">
              <label htmlFor="admin-password" className="text-sm font-semibold">Password</label>
              <button type="button" className="text-sm font-medium text-primary hover:underline" onClick={() => (setMode('reset'), setError(''))}>Forgot password?</button>
            </div>
            <PasswordInput id="admin-password" value={password} onChange={setPassword} autoComplete="current-password" onCaps={setCaps} />
            {caps && <p className="mt-2 text-sm text-[#8a5a10]">Caps Lock is on.</p>}
          </>
        )}

        {error && <ErrorNote>{error}</ErrorNote>}

        <Button type="submit" size="lg" className="mt-7 h-12 w-full text-base" disabled={busy}>
          {busy ? <Loader2 className="animate-spin" aria-hidden /> : null}
          {busy ? 'Please wait…' : reset ? 'Send reset link' : <>Sign in <ArrowRight aria-hidden /></>}
        </Button>
        {reset && (
          <button type="button" className="mt-3 w-full py-2 text-sm font-medium text-primary hover:underline" onClick={() => (setMode('signIn'), setError(''))}>Back to sign in</button>
        )}

        <p className="mt-10 flex gap-2.5 border-t border-line pt-5 text-sm text-muted-foreground">
          <KeyRound className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>Admin accounts are by invitation only. Need access? Ask an existing admin to invite you.</span>
        </p>
      </form>
    </AuthLayout>
  )
}

function SetPassword({ email, onDone }: { email?: string; onDone: () => void }) {
  const [password, setPassword] = useState('')
  const [confirmPw, setConfirmPw] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const rules = [
    { ok: password.length >= 10, text: 'At least 10 characters' },
    { ok: /[a-z]/.test(password) && /[A-Z]/.test(password), text: 'Upper- and lower-case letters' },
    { ok: /[\d\W_]/.test(password), text: 'A number or symbol' },
  ]
  const score = rules.filter((r) => r.ok).length + (password.length >= 14 ? 1 : 0)
  const strength = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong'][score]

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (password.length < 10) return setError('Use at least 10 characters.')
    if (password !== confirmPw) return setError('The two passwords don’t match.')
    setBusy(true)
    const { error } = await (await getSupabase()).auth.updateUser({ password })
    setBusy(false)
    if (error) return setError(error.message)
    toast.success('Password saved. Welcome in!')
    onDone()
  }

  return (
    <AuthLayout>
      <form onSubmit={submit} aria-labelledby="setpw-title">
        <h1 id="setpw-title" className="font-display text-[2.1rem] leading-tight">Choose a password</h1>
        <p className="mt-2 text-muted-foreground">{email ? <>For <strong className="text-ink">{email}</strong>. </> : null}You’ll use it to sign in to the admin.</p>

        <label htmlFor="new-password" className="mt-8 block text-sm font-semibold">New password</label>
        <PasswordInput id="new-password" value={password} onChange={setPassword} autoComplete="new-password" />
        <div className="mt-3" aria-live="polite">
          <div className="flex gap-1.5" aria-hidden>
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className={cn('h-1.5 flex-1 rounded-full bg-line transition-colors', i < score && (score <= 1 ? 'bg-destructive' : score === 2 ? 'bg-accent' : 'bg-primary'))} />
            ))}
          </div>
          {password && <p className="mt-1.5 text-xs font-medium text-muted-foreground">Strength: {strength}</p>}
        </div>
        <ul className="mt-3 space-y-1.5 text-sm">
          {rules.map((r) => (
            <li key={r.text} className={cn('flex items-center gap-2', r.ok ? 'text-primary' : 'text-muted-foreground')}>
              <Check className={cn('size-4', !r.ok && 'opacity-30')} aria-hidden /> {r.text}<span className="sr-only">{r.ok ? ' (done)' : ' (not yet)'}</span>
            </li>
          ))}
        </ul>

        <label htmlFor="repeat-password" className="mt-6 block text-sm font-semibold">Repeat new password</label>
        <PasswordInput id="repeat-password" value={confirmPw} onChange={setConfirmPw} autoComplete="new-password" />
        {confirmPw && confirmPw !== password && <p className="mt-2 text-sm text-destructive">Doesn’t match yet.</p>}

        {error && <ErrorNote>{error}</ErrorNote>}
        <Button type="submit" size="lg" className="mt-7 h-12 w-full text-base" disabled={busy}>
          {busy ? <Loader2 className="animate-spin" aria-hidden /> : null} {busy ? 'Saving…' : 'Save password and continue'}
        </Button>
      </form>
    </AuthLayout>
  )
}
