import { CornerDownLeft, Search } from 'lucide-react'
import { useMemo, useState, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { STATUS_META, StatusIcon } from '@/components/status'
import { course, getModule } from '@/data/course'
import type { LessonStatus } from '@/data/types'
import { useStudioData } from '@/hooks/use-studio'
import { statusOf } from '@/lib/progress'
import { matchLesson } from '@/lib/search'
import { cn } from '@/lib/utils'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CommandSearch({ open, onOpenChange }: Props) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<LessonStatus | 'all'>('all')
  const [active, setActive] = useState(0)
  const navigate = useNavigate()
  const { progressMap } = useStudioData()

  const results = useMemo(
    () => course.lessons.filter((l) => matchLesson(l, query) && (status === 'all' || statusOf(l, progressMap) === status)).slice(0, 12),
    [query, status, progressMap],
  )

  const go = (id: string) => {
    onOpenChange(false)
    setQuery('')
    navigate(`/lesson/${id}`)
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => Math.min(a + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => Math.max(a - 1, 0))
    } else if (e.key === 'Enter' && results[active]) {
      go(results[active].id)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="top-[15%] translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-xl" showCloseButton={false}>
        <DialogTitle className="sr-only">Search lessons</DialogTitle>
        <div className="flex items-center gap-2 border-b px-4">
          <Search className="size-4 text-muted-foreground" />
          <input
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActive(0)
            }}
            onKeyDown={onKeyDown}
            placeholder="Search by topic, Azure service, module, or day…"
            className="h-12 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            aria-label="Search lessons"
            role="combobox"
            aria-expanded="true"
            aria-controls="search-results"
          />
        </div>
        <div className="flex flex-wrap gap-1.5 border-b px-4 py-2" role="group" aria-label="Filter by status">
          {(['all', 'not-started', 'in-progress', 'completed', 'needs-review'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                setStatus(s)
                setActive(0)
              }}
              aria-pressed={status === s}
              className={cn('rounded-full border px-2.5 py-0.5 text-xs transition-colors', status === s ? 'border-primary bg-primary text-primary-foreground' : 'hover:bg-muted')}
            >
              {s === 'all' ? 'All' : STATUS_META[s].label}
            </button>
          ))}
        </div>
        <ul id="search-results" role="listbox" className="max-h-[50vh] overflow-y-auto p-2">
          {results.length === 0 && <li className="px-3 py-8 text-center text-sm text-muted-foreground">No lessons match your search.</li>}
          {results.map((l, i) => (
            <li key={l.id} role="option" aria-selected={i === active}>
              <button
                type="button"
                onClick={() => go(l.id)}
                onMouseEnter={() => setActive(i)}
                className={cn('flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left', i === active && 'bg-accent')}
              >
                <StatusIcon status={statusOf(l, progressMap)} />
                <span className="w-12 shrink-0 font-mono text-xs text-muted-foreground">Day {l.day}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{l.title}</span>
                  <span className="block truncate text-xs text-muted-foreground">{getModule(l.moduleId)?.title} · {l.services.slice(0, 3).join(', ')}</span>
                </span>
                {i === active && <CornerDownLeft className="size-3.5 text-muted-foreground" />}
              </button>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  )
}
