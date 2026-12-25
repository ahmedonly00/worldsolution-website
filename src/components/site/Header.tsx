import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ChevronDown, Menu, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { programs } from '@/content/programs'
import { cn } from '@/lib/utils'
import { Wordmark } from './Logo'

const links = [
  { to: '/about', label: 'About' },
  { to: '/get-involved', label: 'Get Involved' },
  { to: '/get-support', label: 'Get Support' },
  { to: '/contact', label: 'Contact' },
]

export function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const onWork = pathname.startsWith('/work')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Every page opens on a dark photo hero, so the header is light-on-transparent until scrolled.
  const solid = scrolled || open
  const navLink = ({ isActive }: { isActive: boolean }) =>
    cn(
      'rounded-full px-2.5 py-2.5 text-[0.92rem] font-medium whitespace-nowrap transition-colors xl:px-3.5 xl:text-[0.95rem]',
      solid ? 'text-ink hover:bg-secondary' : 'text-white hover:bg-white/15',
      isActive && (solid ? 'text-primary' : 'underline decoration-accent decoration-2 underline-offset-8'),
    )

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,backdrop-filter] duration-300',
        solid ? 'border-b border-line bg-background/90 shadow-[var(--shadow-soft)] backdrop-blur-md' : 'bg-transparent',
      )}
    >
      <div className="container-page flex h-[4.5rem] items-center justify-between gap-2 sm:gap-4 lg:h-20">
        <Link to="/" className={cn('rounded-lg', solid ? 'text-primary' : 'text-white')} aria-label="WorldSolution home">
          <Wordmark onDark={!solid} />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-0.5 lg:flex xl:gap-1">
          <NavLink to="/" end className={navLink}>Home</NavLink>
          <NavLink to="/about" className={navLink}>About</NavLink>
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger
              className={cn(navLink({ isActive: onWork }), 'inline-flex items-center gap-1 outline-none data-[state=open]:[&>svg]:rotate-180')}
            >
              Our Work <ChevronDown className="size-4 transition-transform" aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" sideOffset={10} className="w-72 rounded-2xl border-line p-2">
              {programs.map((p) => (
                <DropdownMenuItem key={p.slug} asChild className="min-h-11 cursor-pointer rounded-xl px-3 text-[0.95rem]">
                  <Link to={`/work/${p.slug}`}>
                    <span className={cn('size-2.5 shrink-0 rounded-full', p.theme.band)} aria-hidden />
                    {p.shortName}
                  </Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          {links.slice(1).map((l) => (
            <NavLink key={l.to} to={l.to} className={navLink}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <Button asChild variant="accent" className="px-3.5 sm:px-6">
            <Link to="/get-involved#donate">Donate</Link>
          </Button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className={cn('-mr-2 lg:hidden', solid ? 'text-ink' : 'text-white hover:bg-white/15')}
                aria-label="Open menu"
              >
                <Menu className="size-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-full border-0 bg-background p-0 sm:max-w-full [&>button:last-child]:hidden">
              <div className="flex h-[4.5rem] items-center justify-between px-5">
                <SheetTitle asChild>
                  <span className="text-primary"><Wordmark /></span>
                </SheetTitle>
                <SheetClose asChild>
                  <Button variant="ghost" size="icon" aria-label="Close menu">
                    <X className="size-6" />
                  </Button>
                </SheetClose>
              </div>
              <nav aria-label="Mobile" className="overflow-y-auto px-5 pb-10">
                <ul className="divide-y divide-line border-y border-line">
                  <MobileLink to="/" label="Home" />
                  <MobileLink to="/about" label="About" />
                  <li className="py-3">
                    <p className="eyebrow py-2 text-muted-foreground">Our Work</p>
                    <ul>
                      {programs.map((p) => (
                        <li key={p.slug}>
                          <SheetClose asChild>
                            <NavLink to={`/work/${p.slug}`} className="flex min-h-12 items-center gap-3 rounded-xl px-2 text-lg aria-[current=page]:font-semibold aria-[current=page]:text-primary">
                              <span className={cn('size-3 rounded-full', p.theme.band)} aria-hidden />
                              {p.shortName}
                            </NavLink>
                          </SheetClose>
                        </li>
                      ))}
                    </ul>
                  </li>
                  {links.slice(1).map((l) => (
                    <MobileLink key={l.to} {...l} />
                  ))}
                </ul>
                <SheetClose asChild>
                  <Button asChild variant="accent" size="lg" className="mt-8 w-full">
                    <Link to="/get-involved#donate">Donate</Link>
                  </Button>
                </SheetClose>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}

function MobileLink({ to, label }: { to: string; label: string }) {
  return (
    <li>
      <SheetClose asChild>
        {/* A plain string: SheetClose's Slot would stringify a className function. NavLink marks the current page with aria-current. */}
        <NavLink to={to} end className="flex min-h-16 items-center font-display text-2xl font-semibold decoration-accent decoration-[3px] underline-offset-[10px] aria-[current=page]:text-primary aria-[current=page]:underline">
          {label}
        </NavLink>
      </SheetClose>
    </li>
  )
}
