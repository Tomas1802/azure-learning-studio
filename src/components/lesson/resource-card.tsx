import { ArrowUpRight, BookOpen, ClipboardCheck, FileText, FlaskConical, PlayCircle, Sparkle } from 'lucide-react'
import type { ResourceCategory, ResourceLink } from '@/data/types'
import { cn } from '@/lib/utils'

export const CATEGORY_META: Record<ResourceCategory, { label: string; icon: typeof BookOpen; tint: string }> = {
  'microsoft-learn': { label: 'Microsoft Learn', icon: BookOpen, tint: 'bg-primary/10 text-primary' },
  'official-labs': { label: 'Official Microsoft Lab', icon: FlaskConical, tint: 'bg-indigo/10 text-indigo' },
  documentation: { label: 'Documentation', icon: FileText, tint: 'bg-chart-5/15 text-[color-mix(in_oklch,var(--chart-5),var(--foreground)_30%)]' },
  video: { label: 'Video Lesson', icon: PlayCircle, tint: 'bg-destructive/10 text-destructive' },
  'practice-exams': { label: 'Practice Exam', icon: ClipboardCheck, tint: 'bg-success/12 text-success' },
  supplementary: { label: 'Supplementary', icon: Sparkle, tint: 'bg-warning/15 text-[color-mix(in_oklch,var(--warning),var(--foreground)_35%)]' },
}

export function ResourceCard({ link, role, emphasis = false }: { link: ResourceLink; role: string; emphasis?: boolean }) {
  const meta = CATEGORY_META[link.category]
  const Icon = meta.icon
  const host = new URL(link.url).hostname.replace(/^www\./, '')
  return (
    <a
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        'group flex items-start gap-4 rounded-2xl border bg-card p-4 transition-all hover:-translate-y-px hover:border-primary/40 hover:shadow-md hover:shadow-primary/5',
        emphasis && 'border-primary/25 bg-gradient-to-br from-primary/[0.04] to-card',
      )}
    >
      <span className={cn('grid size-11 shrink-0 place-items-center rounded-xl', meta.tint)}>
        <Icon className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{role} · {meta.label}</span>
        <span className="mt-0.5 block font-medium group-hover:text-primary">{link.title}</span>
        <span className="mt-0.5 block truncate font-mono text-[11px] text-muted-foreground">{host}</span>
      </span>
      <span className="flex items-center gap-1 self-center rounded-lg border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
        Open
        <ArrowUpRight className="size-3.5" />
        <span className="sr-only">(opens in a new tab)</span>
      </span>
    </a>
  )
}
