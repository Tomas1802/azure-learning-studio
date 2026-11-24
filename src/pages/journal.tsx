import { AlertCircle, ExternalLink, NotebookPen, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { EmptyState, PageHeader } from '@/components/common'
import { ErrorEntryDialog } from '@/components/error-entry-dialog'
import { NativeSelect } from '@/components/native-select'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { course, getLesson, getModule } from '@/data/course'
import { deleteErrorEntry, saveErrorEntry } from '@/db/repo'
import type { ErrorEntry, ErrorStatus, NoteRecord } from '@/db/schema'
import { useStudioData } from '@/hooks/use-studio'
import { relativeDay } from '@/lib/dates'
import { cn } from '@/lib/utils'

const PRIORITY_STYLE = {
  high: 'bg-destructive/10 text-destructive',
  medium: 'bg-warning/15 text-[color-mix(in_oklch,var(--warning),var(--foreground)_35%)]',
  low: 'bg-muted text-muted-foreground',
}
const PRIORITY_RANK = { high: 0, medium: 1, low: 2 }
const STATUS_RANK = { open: 0, reviewing: 1, resolved: 2 }

function NotesTab({ notes }: { notes: NoteRecord[] }) {
  const [q, setQ] = useState('')
  const list = notes
    .filter((n) => {
      const l = getLesson(n.lessonId)
      return `${l?.title} ${n.content}`.toLowerCase().includes(q.toLowerCase())
    })
    .sort((a, b) => (getLesson(a.lessonId)?.day ?? 0) - (getLesson(b.lessonId)?.day ?? 0))

  if (notes.length === 0) {
    return <EmptyState icon={NotebookPen} title="No notes yet" action={<Link to="/course" className="text-sm text-primary hover:underline">Open a lesson</Link>}>Notes you write in the lesson panel are collected here, ordered by day.</EmptyState>
  }
  return (
    <div className="space-y-4">
      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search notes…" className="bg-card pl-9" aria-label="Search notes" />
      </div>
      {list.length === 0 && <p className="text-sm text-muted-foreground">No notes match "{q}".</p>}
      <div className="grid gap-3 md:grid-cols-2">
        {list.map((n) => {
          const l = getLesson(n.lessonId)
          return (
            <article key={n.lessonId} className="flex flex-col rounded-2xl border bg-card p-4">
              <header className="mb-2 flex items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-[11px] text-muted-foreground">Day {l?.day} · {getModule(l?.moduleId ?? '')?.title}</p>
                  <h3 className="font-medium">{l?.title ?? n.lessonId}</h3>
                </div>
                <span className="shrink-0 text-[11px] text-muted-foreground">{relativeDay(n.updatedAt)}</span>
              </header>
              <p className="line-clamp-[10] flex-1 text-sm whitespace-pre-wrap text-muted-foreground">{n.content}</p>
              <Link to={`/lesson/${n.lessonId}`} className="mt-3 text-xs font-medium text-primary hover:underline">Open lesson to edit →</Link>
            </article>
          )
        })}
      </div>
    </div>
  )
}

function DeleteButton({ onConfirm }: { onConfirm: () => void }) {
  const [armed, setArmed] = useState(false)
  return armed ? (
    <Button variant="destructive" size="sm" onClick={onConfirm} onBlur={() => setArmed(false)} autoFocus>Confirm delete</Button>
  ) : (
    <Button variant="ghost" size="icon-sm" onClick={() => setArmed(true)} aria-label="Delete entry"><Trash2 /></Button>
  )
}

function MistakeCard({ e, onEdit }: { e: ErrorEntry; onEdit: () => void }) {
  const lesson = e.lessonId ? getLesson(e.lessonId) : undefined
  const setStatus = async (status: ErrorStatus) => {
    const { id, createdAt: _c, updatedAt: _u, ...rest } = e
    try {
      await saveErrorEntry({ ...rest, status }, id)
    } catch (err) {
      toast.error('Could not update', { description: String(err) })
    }
  }
  return (
    <article className={cn('rounded-2xl border bg-card p-4', e.status === 'resolved' && 'opacity-70')}>
      <header className="flex flex-wrap items-start gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-medium">{e.topic}</h3>
            <span className={cn('rounded-full px-2 py-0.5 text-[11px] font-medium capitalize', PRIORITY_STYLE[e.priority])}>{e.priority} priority</span>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {lesson ? <Link to={`/lesson/${lesson.id}`} className="text-primary hover:underline">Day {lesson.day}: {lesson.title}</Link> : getModule(e.moduleId ?? '')?.title ?? 'General'}
            {e.reviewOn && <> · Review on {new Date(e.reviewOn + 'T00:00').toLocaleDateString()}</>}
          </p>
        </div>
        <NativeSelect value={e.status} onChange={(ev) => void setStatus(ev.target.value as ErrorStatus)} className="w-32" aria-label="Resolution status">
          <option value="open">Open</option>
          <option value="reviewing">Reviewing</option>
          <option value="resolved">Resolved</option>
        </NativeSelect>
        <Button variant="ghost" size="icon-sm" onClick={onEdit} aria-label="Edit entry"><Pencil /></Button>
        <DeleteButton onConfirm={() => void deleteErrorEntry(e.id!)} />
      </header>
      <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
        <div><dt className="text-[11px] font-medium text-muted-foreground uppercase">Mistake</dt><dd className="mt-0.5 whitespace-pre-wrap">{e.description}</dd></div>
        <div><dt className="text-[11px] font-medium text-muted-foreground uppercase">Why</dt><dd className="mt-0.5 whitespace-pre-wrap">{e.cause || '—'}</dd></div>
        <div><dt className="text-[11px] font-medium text-muted-foreground uppercase">Correct explanation</dt><dd className="mt-0.5 whitespace-pre-wrap">{e.correction || '—'}</dd></div>
      </dl>
      {(e.reference || e.notes) && (
        <footer className="mt-3 flex flex-wrap items-center gap-3 border-t pt-3 text-xs text-muted-foreground">
          {e.reference && /^https?:\/\//.test(e.reference) ? (
            <a href={e.reference} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">Reference <ExternalLink className="size-3" /></a>
          ) : e.reference ? <span>Ref: {e.reference}</span> : null}
          {e.notes && <span className="whitespace-pre-wrap">{e.notes}</span>}
        </footer>
      )}
    </article>
  )
}

function MistakesTab({ errors }: { errors: ErrorEntry[] }) {
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState('')
  const [dialog, setDialog] = useState<{ open: boolean; entry?: ErrorEntry }>({ open: false })
  const status = params.get('status') ?? 'unresolved'
  const priority = params.get('priority') ?? 'all'
  const moduleId = params.get('module') ?? 'all'
  const lessonId = params.get('lesson')
  const setParam = (k: string, v: string) => {
    const n = new URLSearchParams(params)
    if (v === 'all' || (k === 'status' && v === 'unresolved')) n.delete(k)
    else n.set(k, v)
    setParams(n, { replace: true })
  }

  const list = useMemo(() => errors
    .filter((e) => status === 'all' || (status === 'unresolved' ? e.status !== 'resolved' : e.status === status))
    .filter((e) => priority === 'all' || e.priority === priority)
    .filter((e) => moduleId === 'all' || e.moduleId === moduleId)
    .filter((e) => !lessonId || e.lessonId === lessonId)
    .filter((e) => `${e.topic} ${e.description} ${e.cause} ${e.correction} ${e.notes}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => STATUS_RANK[a.status] - STATUS_RANK[b.status] || PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] || b.updatedAt.localeCompare(a.updatedAt)),
  [errors, status, priority, moduleId, lessonId, q])

  const open = errors.filter((e) => e.status !== 'resolved').length

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 lg:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search mistakes…" className="bg-card pl-9" aria-label="Search mistakes" />
        </div>
        <NativeSelect value={status} onChange={(e) => setParam('status', e.target.value)} className="lg:w-36" aria-label="Filter by status">
          <option value="unresolved">Unresolved</option>
          <option value="all">All</option>
          <option value="open">Open</option>
          <option value="reviewing">Reviewing</option>
          <option value="resolved">Resolved</option>
        </NativeSelect>
        <NativeSelect value={priority} onChange={(e) => setParam('priority', e.target.value)} className="lg:w-36" aria-label="Filter by priority">
          <option value="all">Any priority</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </NativeSelect>
        <NativeSelect value={moduleId} onChange={(e) => setParam('module', e.target.value)} className="lg:w-56" aria-label="Filter by module">
          <option value="all">All modules</option>
          {course.modules.map((m) => <option key={m.id} value={m.id}>{m.number}. {m.title}</option>)}
        </NativeSelect>
        <Button onClick={() => setDialog({ open: true })}><Plus data-icon="inline-start" /> Log mistake</Button>
      </div>
      {lessonId && (
        <p className="text-xs text-muted-foreground">
          Showing mistakes for <strong>Day {getLesson(lessonId)?.day}: {getLesson(lessonId)?.title}</strong>.{' '}
          <button className="text-primary hover:underline" onClick={() => setParam('lesson', 'all')}>Show all</button>
        </p>
      )}
      <p className="text-xs text-muted-foreground">{open} unresolved of {errors.length} logged</p>
      {errors.length === 0 ? (
        <EmptyState icon={AlertCircle} title="Your mistake journal is empty" action={<Button variant="outline" onClick={() => setDialog({ open: true })}>Log your first mistake</Button>}>
          After each practice test, record what you missed, why, and the correct explanation. This replaces the "Registro de errores" sheet.
        </EmptyState>
      ) : list.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">No entries match these filters.</p>
      ) : (
        <div className="space-y-3">{list.map((e) => <MistakeCard key={e.id} e={e} onEdit={() => setDialog({ open: true, entry: e })} />)}</div>
      )}
      <ErrorEntryDialog open={dialog.open} onOpenChange={(o) => setDialog((d) => ({ ...d, open: o }))} entry={dialog.entry} defaultLessonId={lessonId} />
    </div>
  )
}

export function JournalPage() {
  const { notes, errors } = useStudioData()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') === 'mistakes' ? 'mistakes' : 'notes'
  const tabs = [
    { id: 'notes', label: 'Notes', count: notes.length },
    { id: 'mistakes', label: 'Mistake journal', count: errors.filter((e) => e.status !== 'resolved').length },
  ] as const

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 animate-in fade-in-0 duration-300">
      <PageHeader eyebrow="Journal" title="Notes & mistakes" description="Your lesson notes and a structured log of mistakes to review before the exam." />
      <div role="tablist" aria-label="Journal sections" className="mb-6 inline-flex rounded-xl border bg-muted/50 p-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setParams(t.id === 'notes' ? {} : { tab: t.id }, { replace: true })}
            className={cn('rounded-lg px-4 py-1.5 text-sm transition-colors', tab === t.id ? 'bg-card font-medium shadow-sm' : 'text-muted-foreground hover:text-foreground')}
          >
            {t.label}
            <span className="tabular ml-2 rounded-full bg-muted px-1.5 text-[11px]">{t.count}</span>
          </button>
        ))}
      </div>
      <div role="tabpanel">{tab === 'notes' ? <NotesTab notes={notes} /> : <MistakesTab errors={errors} />}</div>
    </div>
  )
}
