import { ArrowUpRight, Search, SearchX, Star } from 'lucide-react'
import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router'
import { EmptyState, PageHeader } from '@/components/common'
import { CATEGORY_META } from '@/components/lesson/resource-card'
import { Input } from '@/components/ui/input'
import { course } from '@/data/course'
import type { ResourceCategory } from '@/data/types'
import { cn } from '@/lib/utils'

const CATEGORIES = Object.keys(CATEGORY_META) as ResourceCategory[]

export function ResourcesPage() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const cat = (params.get('category') ?? 'all') as ResourceCategory | 'all'
  const set = (k: string, v: string) => {
    const n = new URLSearchParams(params)
    if (v && v !== 'all') n.set(k, v)
    else n.delete(k)
    setParams(n, { replace: true })
  }
  const counts = useMemo(() => Object.fromEntries(CATEGORIES.map((c) => [c, course.resources.filter((r) => r.category === c).length])), [])
  const list = course.resources.filter(
    (r) => (cat === 'all' || r.category === cat) && `${r.title} ${r.description} ${r.url}`.toLowerCase().includes(q.toLowerCase()),
  )

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 animate-in fade-in-0 duration-300">
      <PageHeader eyebrow="Library" title="Resources" description={`All ${course.resources.length} verified links used in the ${course.meta.code} course. Starred items are official certification resources (study guide, Practice Assessment, Exam Sandbox).`} />
      <div className="mb-4 relative max-w-md">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={q} onChange={(e) => set('q', e.target.value)} placeholder="Search resources…" className="bg-card pl-9" aria-label="Search resources" />
      </div>
      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        {(['all', ...CATEGORIES] as const).map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => set('category', c)}
            aria-pressed={cat === c}
            className={cn('rounded-full border px-3 py-1 text-sm transition-colors', cat === c ? 'border-primary bg-primary text-primary-foreground' : 'bg-card hover:bg-muted')}
          >
            {c === 'all' ? 'All' : CATEGORY_META[c].label}
            <span className="tabular ml-1.5 opacity-70">{c === 'all' ? course.resources.length : counts[c]}</span>
          </button>
        ))}
      </div>
      {list.length === 0 ? (
        <EmptyState icon={SearchX} title="No resources found">Try another search term or category.</EmptyState>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((r) => {
            const meta = CATEGORY_META[r.category]
            const Icon = meta.icon
            return (
              <li key={r.id} className="group flex flex-col rounded-2xl border bg-card p-4 transition-shadow hover:shadow-md hover:shadow-primary/5">
                <div className="flex items-start gap-3">
                  <span className={cn('grid size-10 shrink-0 place-items-center rounded-xl', meta.tint)}><Icon className="size-5" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                      {meta.label}
                      {r.featured && <Star className="size-3 fill-warning text-warning" aria-label="Official certification resource" />}
                    </p>
                    <a href={r.url} target="_blank" rel="noopener noreferrer" className="mt-0.5 block font-medium leading-snug hover:text-primary after:absolute">
                      {r.title}
                    </a>
                  </div>
                </div>
                <p className="mt-2 flex-1 text-xs text-muted-foreground">{r.description}</p>
                {r.usedByDays.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1">
                    {r.usedByDays.slice(0, 8).map((d) => (
                      <Link key={d} to={`/lesson/day-${String(d).padStart(2, '0')}`} className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[11px] hover:bg-accent">D{d}</Link>
                    ))}
                    {r.usedByDays.length > 8 && <span className="px-1 text-[11px] text-muted-foreground">+{r.usedByDays.length - 8}</span>}
                  </div>
                )}
                <a href={r.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 truncate font-mono text-[11px] text-muted-foreground hover:text-primary">
                  {new URL(r.url).hostname.replace(/^www\./, '')}
                  <ArrowUpRight className="size-3" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
