import { ArrowRight, CalendarCheck, ClipboardCheck, Clock, Flame, Hourglass, Layers, PartyPopper, RotateCcw, Sparkles, Trophy } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { Bar as RBar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Bar, EmptyState, Panel, ProgressRing, Stat } from '@/components/common'
import { Duration, KindBadge, StatusIcon } from '@/components/status'
import { buttonVariants, Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { course, getModule } from '@/data/course'
import { setPref } from '@/db/repo'
import { usePref, useStudioData } from '@/hooks/use-studio'
import { formatDuration, parseLocalDate, relativeDay } from '@/lib/dates'
import { activityDates, courseSummary, domainStats, moduleStats, recentlyCompleted, reinforcementAreas, statusOf, streaks, weeklyStudy } from '@/lib/progress'
import { cn } from '@/lib/utils'
import { ChartTooltip } from '@/components/chart-tooltip'
import { RoadmapCard } from '@/components/roadmap-card'

function greeting(): string {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
}

function NamePrompt() {
  const [value, setValue] = useState('')
  return (
    <form
      className="flex items-center gap-2"
      onSubmit={(e) => {
        e.preventDefault()
        if (value.trim()) void setPref('displayName', value.trim().slice(0, 40))
      }}
    >
      <Input value={value} onChange={(e) => setValue(e.target.value)} placeholder="What should we call you?" className="h-8 w-52 bg-card" aria-label="Your name" maxLength={40} />
      <Button type="submit" size="sm" variant="outline">Save</Button>
    </form>
  )
}

export function DashboardPage() {
  const data = useStudioData()
  const name = usePref<string>('displayName', '')
  const summary = courseSummary(course, data.progressMap, data.sessions)
  const mods = moduleStats(course, data.progressMap)
  const streak = useMemo(() => streaks(activityDates(data.progress, data.sessions)), [data.progress, data.sessions])
  const weekly = useMemo(() => weeklyStudy(data.sessions, 8), [data.sessions])
  const recent = recentlyCompleted(course, data.progress)
  const reinforce = reinforcementAreas(course, data.progressMap, data.errors)
  const domains = domainStats(course, data.progressMap)
  const next = summary.nextLesson
  const nextModule = next ? getModule(next.moduleId) : undefined
  const nextStatus = next ? statusOf(next, data.progressMap) : undefined

  if (!data.ready) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-56 w-full rounded-2xl" />
        <div className="grid gap-4 sm:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}</div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 animate-in fade-in-0 duration-300">
      <header className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
          <h1 className="mt-1 text-3xl font-semibold text-balance">
            {greeting()}
            {name ? `, ${name}` : ''}.
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {summary.completed === 0
              ? `Your ${course.meta.code} journey starts with a single lesson.`
              : summary.completed === summary.total
                ? 'You have completed every lesson in the plan.'
                : `${summary.completed} ${summary.completed === 1 ? 'lesson' : 'lessons'} down, ${summary.remaining} to go. Keep the rhythm.`}
          </p>
        </div>
        {!name && <NamePrompt />}
      </header>

      <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
        {next ? (
          <section className="relative overflow-hidden rounded-3xl border bg-gradient-to-br from-primary/[0.07] via-card to-indigo/[0.08] p-6 sm:p-8" aria-labelledby="continue-title">
            <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_70%)]" />
            <div className="relative">
              <div className="flex items-center gap-2 text-xs font-medium text-primary">
                <Sparkles className="size-3.5" />
                {nextStatus === 'in-progress' ? 'Continue where you left off' : "Today's recommended lesson"}
              </div>
              <p className="mt-4 font-mono text-xs text-muted-foreground">
                Day {next.day} of {summary.total} · Module {nextModule?.number}: {nextModule?.title}
              </p>
              <h2 id="continue-title" className="mt-1.5 text-2xl font-semibold sm:text-3xl">{next.title}</h2>
              <p className="mt-2 max-w-xl text-sm text-muted-foreground">{next.objective}</p>
              <div className="mt-4 flex flex-wrap items-center gap-4">
                <KindBadge kind={next.kind} />
                <Duration minutes={next.estimatedMinutes} />
                {nextStatus && nextStatus !== 'not-started' && <span className="flex items-center gap-1 text-xs text-muted-foreground"><StatusIcon status={nextStatus} className="size-3.5" />{nextStatus === 'needs-review' ? 'Needs review' : 'In progress'}</span>}
              </div>
              <Link to={`/lesson/${next.id}`} className={buttonVariants({ size: 'lg', className: 'mt-6 h-10 px-4 shadow-sm shadow-primary/20' })}>
                {nextStatus === 'in-progress' ? 'Continue learning' : 'Start lesson'}
                <ArrowRight data-icon="inline-end" />
              </Link>
            </div>
          </section>
        ) : (
          <section className="rounded-3xl border bg-gradient-to-br from-success/10 to-card p-8">
            <PartyPopper className="size-8 text-success" />
            <h2 className="mt-3 text-2xl font-semibold">Plan complete</h2>
            <p className="mt-2 text-sm text-muted-foreground">All {summary.total} lessons are done. Review your mistakes and practice scores before booking the exam.</p>
            <Link to="/progress" className={buttonVariants({ className: 'mt-5' })}>See your analytics</Link>
          </section>
        )}

        <Panel className="flex flex-col items-center justify-center text-center">
          <ProgressRing value={summary.percent} size={148} stroke={12}>
            <div>
              <p className="tabular text-3xl font-semibold">{summary.percent}%</p>
              <p className="text-xs text-muted-foreground">complete</p>
            </div>
          </ProgressRing>
          <p className="mt-4 text-sm font-medium tabular">{summary.completed} / {summary.total} lessons</p>
          <p className="text-xs text-muted-foreground">Current module: {nextModule?.title ?? 'All done'}</p>
        </Panel>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-5">
        <Stat icon={CalendarCheck} label="Completed" value={`${summary.completed}/${summary.total}`} hint={`${summary.remaining} remaining`} />
        <Stat icon={Layers} label="Current module" value={nextModule ? `${nextModule.number}/${course.modules.length}` : '—'} hint={nextModule?.title ?? 'Finished'} />
        <Stat icon={Clock} label="Study time" value={formatDuration(summary.studiedSec)} hint="Measured with the timer" />
        <Stat icon={Flame} label="Streak" value={`${streak.current} ${streak.current === 1 ? 'day' : 'days'}`} hint={`Longest: ${streak.longest} · weekends never break it`} />
        <Stat icon={Hourglass} label="Remaining" value={formatDuration(summary.remainingEstimateMin * 60)} hint="90 min per lesson" estimate />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <Panel title="Study time by week" description="Measured minutes from timed sessions, last 8 weeks">
          {data.sessions.length === 0 ? (
            <EmptyState icon={Clock} title="No study sessions yet">Start the timer inside a lesson and your weekly study time will appear here.</EmptyState>
          ) : (
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weekly} margin={{ left: -20, right: 4, top: 4 }}>
                  <CartesianGrid vertical={false} stroke="var(--border)" />
                  <XAxis dataKey="week" tickFormatter={(w: string) => parseLocalDate(w).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip cursor={{ fill: 'var(--muted)' }} content={<ChartTooltip format={(v) => `${v} min`} labelFormat={(w) => `Week of ${parseLocalDate(String(w)).toLocaleDateString()}`} />} />
                  <RBar dataKey="minutes" fill="var(--chart-1)" radius={[6, 6, 0, 0]} maxBarSize={36} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Panel>
        <Panel title="Modules" action={<Link to="/course" className="text-xs text-primary hover:underline">View curriculum</Link>}>
          <ul className="space-y-2.5">
            {course.modules.map((m, i) => (
              <li key={m.id}>
                <Link to={`/course#${m.id}`} className="group block rounded-lg">
                  <div className="mb-1 flex items-baseline justify-between gap-2 text-xs">
                    <span className="truncate group-hover:text-primary">
                      <span className="mr-1.5 font-mono text-muted-foreground">{m.number}</span>
                      {m.title}
                    </span>
                    <span className="tabular shrink-0 text-muted-foreground">{mods[i].completed}/{mods[i].total}</span>
                  </div>
                  <Bar value={mods[i].percent} tone={mods[i].percent === 100 ? 'success' : 'primary'} />
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel title="Recently completed">
          {recent.length === 0 ? (
            <EmptyState icon={Trophy} title="Nothing completed yet">Mark a lesson complete when you have met its objective.</EmptyState>
          ) : (
            <ul className="divide-y">
              {recent.map(({ lesson, completedAt }) => (
                <li key={lesson.id}>
                  <Link to={`/lesson/${lesson.id}`} className="flex items-center gap-3 py-2.5 hover:text-primary">
                    <StatusIcon status="completed" />
                    <span className="font-mono text-xs text-muted-foreground">Day {lesson.day}</span>
                    <span className="min-w-0 flex-1 truncate text-sm">{lesson.title}</span>
                    <span className="text-xs text-muted-foreground">{relativeDay(completedAt)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel title="Needs reinforcement" description="Lessons marked Needs Review and unresolved mistakes" action={<Link to="/journal?tab=mistakes" className="text-xs text-primary hover:underline">Mistake journal</Link>}>
          {reinforce.length === 0 ? (
            <EmptyState icon={RotateCcw} title="Nothing flagged">Mark lessons as Needs Review or log mistakes, and weak areas will surface here.</EmptyState>
          ) : (
            <ul className="space-y-3">
              {reinforce.slice(0, 5).map((r) => (
                <li key={r.moduleId} className="rounded-xl border p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium">{getModule(r.moduleId)?.title}</p>
                    {r.openErrors > 0 && (
                      <Link to={`/journal?tab=mistakes&module=${r.moduleId}`} className={cn('rounded-full bg-warning/15 px-2 py-0.5 text-xs hover:underline')}>
                        {r.openErrors} open {r.openErrors === 1 ? 'mistake' : 'mistakes'}
                      </Link>
                    )}
                  </div>
                  {r.reviewLessons.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {r.reviewLessons.map((l) => (
                        <Link key={l.id} to={`/lesson/${l.id}`} className="rounded-md bg-muted px-2 py-1 text-xs hover:bg-accent">
                          Day {l.day}: {l.title}
                        </Link>
                      ))}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel
          title="Practice assessment results"
          description="Scores you record after Microsoft Practice Assessments and other practice tests"
          action={<Link to="/progress" className="text-xs text-primary hover:underline">Record a score</Link>}
        >
          {data.scores.length === 0 ? (
            <EmptyState icon={ClipboardCheck} title="No practice scores yet" action={<a href={course.meta.links.practiceAssessment} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline">Open the free Practice Assessment</a>}>
              Day 1 starts with the official {course.meta.code} Practice Assessment as your baseline.
            </EmptyState>
          ) : (
            <ul className="divide-y">
              {[...data.scores].reverse().slice(0, 5).map((s) => (
                <li key={s.id} className="flex items-center gap-3 py-2 text-sm">
                  <span className={cn('tabular w-12 font-semibold', s.scorePercent >= 70 && 'text-success')}>{s.scorePercent}%</span>
                  <span className="min-w-0 flex-1 truncate">{s.name}</span>
                  <span className="text-xs text-muted-foreground">{parseLocalDate(s.takenAt.slice(0, 10)).toLocaleDateString()}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel title="Exam domain coverage" description={`Lessons completed per official ${course.meta.code} domain`}>
          <ul className="space-y-2.5">
            {domains.map((d) => (
              <li key={d.domainId}>
                <div className="mb-1 flex items-baseline justify-between gap-2 text-xs">
                  <span className="truncate">{d.title} <span className="text-muted-foreground">· {d.weight}</span></span>
                  <span className="tabular shrink-0 text-muted-foreground">{d.completed}/{d.total}</span>
                </div>
                <Bar value={d.percent} tone={d.percent === 100 ? 'success' : 'primary'} />
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <RoadmapCard percent={summary.percent} className="mt-4" />
    </div>
  )
}
