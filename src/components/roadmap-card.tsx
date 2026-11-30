import { ArrowRight, ArrowUpRight, Award, Flag, Lock } from 'lucide-react'
import { Bar } from '@/components/common'
import { course } from '@/data/course'
import { cn } from '@/lib/utils'

/** AI-103 → AI-500 progression. AI-500 is a future milestone and is never part of AI-103 completion. */
export function RoadmapCard({ percent, className }: { percent: number; className?: string }) {
  const { meta, next } = course
  return (
    <section className={cn('rounded-2xl border bg-card p-5', className)} aria-labelledby="roadmap-title">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 id="roadmap-title" className="text-sm font-semibold">Certification roadmap</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">{meta.code} is the required prerequisite for {next.code}.</p>
        </div>
        <Flag className="size-4 text-muted-foreground" />
      </div>
      <ol className="grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-start">
        <li className="rounded-xl border border-primary/30 bg-gradient-to-br from-primary/[0.06] to-card p-4">
          <p className="flex items-center gap-1.5 text-[11px] font-medium tracking-wide text-primary uppercase"><Award className="size-3.5" /> Now · Associate</p>
          <p className="mt-1 font-semibold">{meta.code}: {meta.examTitle}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">{meta.certification}</p>
          <Bar value={percent} className="mt-3" />
          <p className="tabular mt-1 text-[11px] text-muted-foreground">{percent}% of this course complete</p>
        </li>
        <li className="hidden place-items-center sm:grid" aria-hidden>
          <ArrowRight className="size-5 text-muted-foreground" />
        </li>
        <li className="rounded-xl border border-dashed p-4">
          <p className="flex items-center gap-1.5 text-[11px] font-medium tracking-wide text-muted-foreground uppercase"><Lock className="size-3.5" /> Next · {next.level}</p>
          <p className="mt-1 font-semibold">{next.code}: {next.examTitle}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">{next.certification}</p>
          <p className="mt-2 text-xs text-muted-foreground">{next.summary}</p>
          <ul className="mt-2 space-y-0.5 text-[11px] text-muted-foreground">
            {next.domains.map((d) => <li key={d.title}>{d.title} · {d.weight}</li>)}
          </ul>
          <div className="mt-3 flex flex-wrap gap-3 text-xs">
            <a href={next.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">Certification <ArrowUpRight className="size-3" /></a>
            <a href={next.studyGuideUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">Study guide <ArrowUpRight className="size-3" /></a>
          </div>
        </li>
      </ol>
      <details className="mt-3 text-xs text-muted-foreground">
        <summary className="cursor-pointer font-medium text-foreground">{meta.code} lessons that prepare you for {next.code}</summary>
        <ul className="mt-2 list-disc space-y-0.5 pl-5">{next.bridgeTopics.map((t) => <li key={t}>{t}</li>)}</ul>
      </details>
    </section>
  )
}
