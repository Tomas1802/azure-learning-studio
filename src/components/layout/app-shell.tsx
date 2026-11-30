import { BarChart3, BookMarked, Cloud, LayoutDashboard, Library, Menu, Moon, NotebookPen, Search, Settings, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { useTheme } from '@/hooks/theme'
import { useStudioData } from '@/hooks/use-studio'
import { course } from '@/data/course'
import { courseSummary } from '@/lib/progress'
import { cn } from '@/lib/utils'
import { CommandSearch } from './command-search'
import { TimerPill } from './timer-pill'
import { Bar } from '../common'

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/course', label: 'Curriculum', icon: BookMarked },
  { to: '/progress', label: 'Progress', icon: BarChart3 },
  { to: '/journal', label: 'Notes & Mistakes', icon: NotebookPen },
  { to: '/resources', label: 'Resources', icon: Library },
  { to: '/settings', label: 'Settings & Backup', icon: Settings },
]

function Brand() {
  return (
    <Link to="/" className="flex items-center gap-2.5 rounded-lg px-2 py-1.5">
      <span className="grid size-8 place-items-center rounded-lg bg-gradient-to-br from-primary to-indigo text-primary-foreground shadow-sm">
        <Cloud className="size-4.5" strokeWidth={2.25} />
      </span>
      <span className="leading-tight">
        <span className="block text-sm font-semibold">Azure Learning Studio</span>
        <span className="block text-[11px] text-muted-foreground">{course.meta.code} · {course.meta.tagline}</span>
      </span>
    </Link>
  )
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { progressMap, sessions } = useStudioData()
  const s = courseSummary(course, progressMap, sessions)
  return (
    <div className="flex h-full flex-col gap-6 p-3">
      <Brand />
      <nav aria-label="Main" className="flex flex-col gap-0.5">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-sidebar-foreground/75 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                isActive && 'bg-sidebar-accent font-medium text-sidebar-accent-foreground',
              )
            }
          >
            <Icon className="size-4" />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto rounded-xl border bg-card p-3">
        <div className="mb-2 flex items-baseline justify-between text-xs">
          <span className="text-muted-foreground">Course progress</span>
          <span className="tabular font-semibold">{s.percent}%</span>
        </div>
        <Bar value={s.percent} />
        <p className="mt-2 text-[11px] text-muted-foreground">
          {s.completed} of {s.total} lessons completed
        </p>
      </div>
    </div>
  )
}

export function AppShell() {
  const { resolved, setTheme } = useTheme()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const location = useLocation()
  const isLesson = location.pathname.startsWith('/lesson/')

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((o) => !o)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="flex min-h-svh">
      <a href="#main" className="sr-only z-50 rounded bg-primary px-3 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Skip to content
      </a>
      {!isLesson && (
        <aside className="sticky top-0 hidden h-svh w-64 shrink-0 border-r bg-sidebar lg:block">
          <SidebarContent />
        </aside>
      )}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-72 bg-sidebar p-0">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SidebarContent onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-background/80 px-4 backdrop-blur-md sm:px-6">
          <Button variant="ghost" size="icon" className={cn(!isLesson && 'lg:hidden')} onClick={() => setMobileOpen(true)} aria-label="Open navigation">
            <Menu />
          </Button>
          {isLesson && (
            <div className="hidden lg:block">
              <Brand />
            </div>
          )}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="ml-auto flex h-9 w-full max-w-xs items-center gap-2 rounded-lg border bg-card px-3 text-sm text-muted-foreground transition-colors hover:border-ring/50 sm:ml-0 lg:ml-0"
          >
            <Search className="size-4" />
            <span>Search lessons…</span>
            <kbd className="ml-auto hidden rounded border bg-muted px-1.5 font-mono text-[10px] sm:inline">Ctrl K</kbd>
          </button>
          <div className="ml-auto flex items-center gap-1">
            <TimerPill />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(resolved === 'dark' ? 'light' : 'dark')}
              aria-label={`Switch to ${resolved === 'dark' ? 'light' : 'dark'} theme`}
            >
              {resolved === 'dark' ? <Sun /> : <Moon />}
            </Button>
          </div>
        </header>
        <main id="main" className="flex-1">
          <Outlet />
        </main>
      </div>
      <CommandSearch open={searchOpen} onOpenChange={setSearchOpen} />
      <ScrollRestoration />
    </div>
  )
}
