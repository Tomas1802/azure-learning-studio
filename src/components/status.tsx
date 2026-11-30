import { BookOpen, CheckCircle2, Circle, CircleDashed, ClipboardCheck, FlaskConical, Hammer, RotateCcw, Timer } from 'lucide-react'
import type { LessonKind, LessonStatus } from '@/data/types'
import { cn } from '@/lib/utils'

export const STATUS_META: Record<LessonStatus, { label: string; className: string; dot: string }> = {
  'not-started': { label: 'Not Started', className: 'bg-muted text-muted-foreground', dot: 'bg-muted-foreground/40' },
  'in-progress': { label: 'In Progress', className: 'bg-info/12 text-info', dot: 'bg-info' },
  completed: { label: 'Completed', className: 'bg-success/14 text-success', dot: 'bg-success' },
  'needs-review': { label: 'Needs Review', className: 'bg-warning/16 text-[color-mix(in_oklch,var(--warning),var(--foreground)_35%)]', dot: 'bg-warning' },
}

export const STATUS_ORDER: LessonStatus[] = ['not-started', 'in-progress', 'completed', 'needs-review']

export function StatusIcon({ status, className }: { status: LessonStatus; className?: string }) {
  const cls = cn('size-4 shrink-0', className)
  switch (status) {
    case 'completed':
      return <CheckCircle2 className={cn(cls, 'text-success')} aria-label="Completed" />
    case 'in-progress':
      return <CircleDashed className={cn(cls, 'text-info')} aria-label="In progress" />
    case 'needs-review':
      return <RotateCcw className={cn(cls, 'text-warning')} aria-label="Needs review" />
    default:
      return <Circle className={cn(cls, 'text-muted-foreground/50')} aria-label="Not started" />
  }
}

export function StatusBadge({ status, className }: { status: LessonStatus; className?: string }) {
  const m = STATUS_META[status]
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium', m.className, className)}>
      <span className={cn('size-1.5 rounded-full', m.dot)} />
      {m.label}
    </span>
  )
}

export const KIND_META: Record<LessonKind, { label: string; icon: typeof BookOpen }> = {
  theory: { label: 'Theory', icon: BookOpen },
  lab: { label: 'Lab', icon: FlaskConical },
  project: { label: 'Project', icon: Hammer },
  review: { label: 'Review', icon: RotateCcw },
  assessment: { label: 'Assessment', icon: ClipboardCheck },
}

export function KindBadge({ kind, className }: { kind: LessonKind; className?: string }) {
  const { label, icon: Icon } = KIND_META[kind]
  return (
    <span className={cn('inline-flex items-center gap-1 text-xs text-muted-foreground', className)}>
      <Icon className="size-3.5" />
      {label}
    </span>
  )
}

export function Duration({ minutes, className }: { minutes: number; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1 text-xs text-muted-foreground', className)}>
      <Timer className="size-3.5" />
      {minutes} min
    </span>
  )
}
