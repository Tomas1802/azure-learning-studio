import { ChevronDown, SearchX, Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router'
import { Bar, EmptyState, PageHeader } from '@/components/common'
import { NativeSelect } from '@/components/native-select'
import { Duration, KindBadge, STATUS_META, STATUS_ORDER, StatusBadge, StatusIcon } from '@/components/status'
import { Input } from '@/components/ui/input'
import { course } from '@/data/course'
import type { LessonKind, LessonStatus } from '@/data/types'
import { useStudioData } from '@/hooks/use-studio'
import { courseSummary, moduleStats, statusOf } from '@/lib/progress'
import { matchLesson } from '@/lib/search'
import { cn } from '@/lib/utils'

export function CurriculumPage() {
  const { progressMap, sessions } = useStudioData()
  const [params, setParams] = useSearchParams()
  const { hash } = useLocation()
  const query = params.get('q') ?? ''
  const status = (params.get('status') ?? 'all') as LessonStatus | 'all'
  const kind = (params.get('kind') ?? 'all') as LessonKind | 'all'
  const filtering = query !== '' || status !== 'all' || kind !== 'all'
  const summary = courseSummary(course, progressMap, sessions)
  const stats = moduleStats(course, progressMap)
  const currentModule = summary.nextLesson?.moduleId

  const [open, setOpen] = useState<Set<string>>(() => new Set([hash.slice(1) || currentModule || course.modules[0].id]))
  useEffect(() => {
    const id = hash.slice(1)
    if (id) {
      setOpen((o) => new Set(o).add(id))
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [hash])

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value && value !== 'all') next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const visible = useMemo(
    () => new Set(course.lessons.filter((l) => matchLesson(l, query) && (status === 'all' || statusOf(l, progressMap) === status) && (kind === 'all' || l.kind === kind)).map((l) => l.id)),
    [query, status, kind, progressMap],
  )

  const toggle = (id: string) => setOpen((o) => {
    const n = new Set(o)
    if (n.has(id)) n.delete(id)
    else n.add(id)
    return n
  })

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 animate-in fade-in-0 duration-300">
      <PageHeader
        eyebrow={`${course.meta.code} · ${course.lessons.length} sessions · ${course.modules.length} modules`}
        title="Course curriculum"
        description={`${course.meta.examTitle}. Five projects, mapped to the official exam domains. Monday to Friday, about 90 minutes a day. Open any lesson at any time; progress is saved per lesson.`}
        actions={
          <div className="w-full sm:w-48 sm:text-right">
            <p className="tabular text-sm font-medium">{summary.completed}/{summary.total} complete</p>
            <Bar value={summary.percent} className="mt-2" />
          </div>
        }
      />

      <div className="mb-6 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(e) => setParam('q', e.target.value)} placeholder="Search topic, Azure service, or module…" className="h-9 bg-card pl-9" aria-label="Search lessons" />
        </div>
        <NativeSelect value={status} onChange={(e) => setParam('status', e.target.value)} aria-label="Filter by status" className="sm:w-44">
          <option value="all">All statuses</option>
          {STATUS_ORDER.map((s) => <option key={s} value={s}>{STATUS_META[s].label}</option>)}
        </NativeSelect>
        <NativeSelect value={kind} onChange={(e) => setParam('kind', e.target.value)} aria-label="Filter by type" className="sm:w-40">
          <option value="all">All types</option>
          <option value="theory">Theory</option>
          <option value="lab">Lab</option>
          <option value="review">Review</option>
          <option value="project">Project</option>
          <option value="assessment">Assessment</option>
        </NativeSelect>
      </div>

      {filtering && visible.size === 0 && (
        <EmptyState icon={SearchX} title="No lessons match these filters" action={<button className="text-sm text-primary hover:underline" onClick={() => setParams({}, { replace: true })}>Clear filters</button>}>
          Try a service name such as "AI Search", "MCP", or "Content Understanding".
        </EmptyState>
      )}

      <ol className="space-y-3">
        {course.modules.map((m, i) => {
          const st = stats[i]
          const lessons = m.lessonIds.filter((id) => visible.has(id)).map((id) => course.lessons.find((l) => l.id === id)!)
          if (filtering && lessons.length === 0) return null
          const isOpen = filtering || open.has(m.id)
          return (
            <li key={m.id} id={m.id} className={cn('scroll-mt-20 overflow-hidden rounded-2xl border bg-card transition-shadow', m.id === currentModule && 'ring-1 ring-primary/30')}>
              <button type="button" onClick={() => toggle(m.id)} aria-expanded={isOpen} aria-controls={`${m.id}-lessons`} className="flex w-full items-center gap-4 p-4 text-left hover:bg-muted/40 sm:p-5">
                <span className={cn('grid size-10 shrink-0 place-items-center rounded-xl font-mono text-sm font-semibold', st.percent === 100 ? 'bg-success/15 text-success' : 'bg-accent text-accent-foreground')}>
                  {String(m.number).padStart(2, '0')}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{m.title}</span>
                    {m.id === currentModule && <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">Current</span>}
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-muted-foreground">{m.description}</span>
                  <span className="mt-1.5 flex flex-wrap gap-1">
                    {m.domains.map((d) => {
                      const domain = course.meta.domains.find((x) => x.id === d)
                      return <span key={d} className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground" title={domain?.title}>{domain?.title} · {domain?.weight}</span>
                    })}
                  </span>
                  <span className="mt-2 flex items-center gap-3">
                    <Bar value={st.percent} tone={st.percent === 100 ? 'success' : 'primary'} className="max-w-48" />
                    <span className="tabular text-xs whitespace-nowrap text-muted-foreground">{st.completed}/{st.total} · {st.percent}%</span>
                  </span>
                </span>
                <StatusBadge status={st.status} className="hidden sm:inline-flex" />
                <ChevronDown className={cn('size-4 shrink-0 text-muted-foreground transition-transform', isOpen && 'rotate-180')} />
              </button>
              {isOpen && (
                <ul id={`${m.id}-lessons`} className="border-t">
                  {lessons.map((l) => {
                    const s = statusOf(l, progressMap)
                    return (
                      <li key={l.id} className="border-b last:border-b-0">
                        <Link to={`/lesson/${l.id}`} className="group flex items-start gap-3 px-4 py-3.5 hover:bg-muted/40 sm:px-5">
                          <StatusIcon status={s} className="mt-0.5" />
                          <span className="w-14 shrink-0 font-mono text-xs leading-5 text-muted-foreground">Day {String(l.day).padStart(2, '0')}</span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-medium group-hover:text-primary">{l.title}</span>
                            <span className="mt-0.5 block text-xs text-muted-foreground">{l.objective}</span>
                            <span className="mt-1.5 flex flex-wrap items-center gap-3">
                              <KindBadge kind={l.kind} />
                              <Duration minutes={l.estimatedMinutes} />
                              {l.knowledgeChecks.length > 0 && <span className="text-xs text-muted-foreground">{l.knowledgeChecks.length} knowledge checks</span>}
                            </span>
                          </span>
                          <StatusBadge status={s} className="hidden shrink-0 md:inline-flex" />
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
