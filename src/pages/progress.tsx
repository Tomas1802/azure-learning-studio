import { CalendarCheck, Clock, Flame, Gauge, Hourglass, ListTodo, RotateCcw, Trophy } from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ActivityCalendar } from '@/components/activity-calendar'
import { ChartTooltip } from '@/components/chart-tooltip'
import { EmptyState, PageHeader, Panel, Stat } from '@/components/common'
import { PracticeScores } from '@/components/practice-scores'
import { StatusIcon } from '@/components/status'
import { RoadmapCard } from '@/components/roadmap-card'
import { Bar as ProgressBar } from '@/components/common'
import { course, getModule } from '@/data/course'
import { useStudioData } from '@/hooks/use-studio'
import { formatDuration, localDate, parseLocalDate } from '@/lib/dates'
import { activityDates, completionTimeline, courseSummary, domainStats, moduleStats, reinforcementAreas, statusOf, streaks, weeklyStudy } from '@/lib/progress'

function Legend() {
  return (
    <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
      <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-primary" /> Measured from your activity</span>
      <span className="flex items-center gap-1.5"><span className="rounded bg-muted px-1 text-[9px] font-medium uppercase">Estimate</span> Based on 90 min/lesson</span>
    </div>
  )
}

export function ProgressPage() {
  const data = useStudioData()
  const summary = courseSummary(course, data.progressMap, data.sessions)
  const mods = moduleStats(course, data.progressMap)
  const active = useMemo(() => activityDates(data.progress, data.sessions), [data.progress, data.sessions])
  const streak = streaks(active)
  const weekly = useMemo(() => weeklyStudy(data.sessions, 12), [data.sessions])
  const timeline = useMemo(() => completionTimeline(data.progress), [data.progress])
  const completionDays = useMemo(() => new Set(data.progress.filter((p) => p.completedAt).map((p) => localDate(new Date(p.completedAt!)))), [data.progress])
  const domains = domainStats(course, data.progressMap)
  const pending = course.lessons.filter((l) => statusOf(l, data.progressMap) !== 'completed')
  const review = reinforcementAreas(course, data.progressMap, data.errors)
  const avgSession = data.sessions.length ? summary.studiedSec / data.sessions.length : 0
  const moduleChart = course.modules.map((m, i) => ({ name: `M${m.number}`, title: m.title, percent: mods[i].percent }))

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 animate-in fade-in-0 duration-300">
      <PageHeader eyebrow="Analytics" title="Your progress" description="Everything here comes from your saved activity in this browser." actions={<Legend />} />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        <Stat icon={Gauge} label="Completion" value={`${summary.percent}%`} hint={`${summary.completed}/${summary.total} lessons`} />
        <Stat icon={Clock} label="Study time" value={formatDuration(summary.studiedSec)} hint={`${data.sessions.length} sessions`} />
        <Stat icon={CalendarCheck} label="Avg. session" value={formatDuration(avgSession)} hint="Measured" />
        <Stat icon={Flame} label="Current streak" value={streak.current} hint="Study days" />
        <Stat icon={Trophy} label="Longest streak" value={streak.longest} hint="Study days" />
        <Stat icon={Hourglass} label="Remaining" value={formatDuration(summary.remainingEstimateMin * 60)} hint={`${summary.remaining} lessons`} estimate />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel title="Progress by module" description="Completed lessons per module">
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={moduleChart} margin={{ left: -20, right: 4, top: 4 }}>
                <CartesianGrid vertical={false} stroke="var(--border)" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} unit="%" />
                <Tooltip cursor={{ fill: 'var(--muted)' }} content={<ChartTooltip format={(v) => `${v}% complete`} labelFormat={(n) => moduleChart.find((m) => m.name === n)?.title ?? String(n)} />} />
                <Bar dataKey="percent" radius={[6, 6, 0, 0]} maxBarSize={32}>
                  {moduleChart.map((m) => <Cell key={m.name} fill={m.percent === 100 ? 'var(--success)' : 'var(--chart-1)'} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="Completed lessons over time" description="Cumulative, by completion date">
          {timeline.length === 0 ? (
            <EmptyState icon={Trophy} title="No completions yet">Completed lessons will build up a curve here.</EmptyState>
          ) : (
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={timeline} margin={{ left: -20, right: 8, top: 8 }}>
                  <defs>
                    <linearGradient id="area-fill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--chart-2)" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="var(--chart-2)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="var(--border)" />
                  <XAxis dataKey="date" tickFormatter={(d: string) => parseLocalDate(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, course.lessons.length]} tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip content={<ChartTooltip format={(v) => `${v} lessons`} labelFormat={(d) => parseLocalDate(String(d)).toLocaleDateString()} />} />
                  <Area type="stepAfter" dataKey="completed" stroke="var(--chart-2)" strokeWidth={2} fill="url(#area-fill)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <Panel title="Learning activity" description="Measured study time per day, last 20 weeks">
          <ActivityCalendar sessions={data.sessions} completions={completionDays} />
        </Panel>
        <Panel title="Study time by week" description="Measured minutes, last 12 weeks">
          {data.sessions.length === 0 ? (
            <EmptyState icon={Clock} title="No sessions recorded">Use the study timer in any lesson.</EmptyState>
          ) : (
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weekly} margin={{ left: -20, right: 4, top: 4 }}>
                  <CartesianGrid vertical={false} stroke="var(--border)" />
                  <XAxis dataKey="week" tickFormatter={(w: string) => parseLocalDate(w).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} interval={1} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip cursor={{ fill: 'var(--muted)' }} content={<ChartTooltip format={(v) => `${v} min`} labelFormat={(w) => `Week of ${parseLocalDate(String(w)).toLocaleDateString()}`} />} />
                  <Bar dataKey="minutes" fill="var(--chart-1)" radius={[5, 5, 0, 0]} maxBarSize={24} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Panel title="Practice assessment scores" className="lg:col-span-2">
          <PracticeScores scores={data.scores} />
        </Panel>
        <Panel title="Topics marked for review">
          {review.length === 0 ? (
            <EmptyState icon={RotateCcw} title="Nothing to review">Lessons marked Needs Review and open mistakes appear here.</EmptyState>
          ) : (
            <ul className="space-y-2 text-sm">
              {review.map((r) => (
                <li key={r.moduleId} className="rounded-xl border p-3">
                  <p className="font-medium">{getModule(r.moduleId)?.title}</p>
                  <p className="text-xs text-muted-foreground">{r.reviewLessons.length} lessons to review · {r.openErrors} open mistakes</p>
                  {r.reviewLessons.map((l) => (
                    <Link key={l.id} to={`/lesson/${l.id}`} className="mt-1 block text-xs text-primary hover:underline">Day {l.day}: {l.title}</Link>
                  ))}
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel title="Progress by exam domain" className="mt-4" description={`Official ${course.meta.code} skills measured (as of ${course.meta.skillsAsOf}); a lesson counts toward each domain it covers`}>
        <ul className="grid gap-x-8 gap-y-3 md:grid-cols-2">
          {domains.map((d) => (
            <li key={d.domainId}>
              <div className="mb-1 flex items-baseline justify-between gap-2 text-sm">
                <span>{d.title} <span className="text-xs text-muted-foreground">· {d.weight} of the exam</span></span>
                <span className="tabular text-xs text-muted-foreground">{d.completed}/{d.total} · {d.percent}%</span>
              </div>
              <ProgressBar value={d.percent} tone={d.percent === 100 ? 'success' : 'primary'} />
            </li>
          ))}
        </ul>
      </Panel>

      <Panel title={`Pending lessons (${pending.length})`} className="mt-4" description="Everything not yet completed, in plan order">
        {pending.length === 0 ? (
          <EmptyState icon={ListTodo} title="No pending lessons">You have completed the entire plan.</EmptyState>
        ) : (
          <ul className="grid grid-cols-1 gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
            {pending.map((l) => (
              <li key={l.id}>
                <Link to={`/lesson/${l.id}`} className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm hover:bg-muted/60">
                  <StatusIcon status={statusOf(l, data.progressMap)} className="size-3.5" />
                  <span className="w-8 font-mono text-xs text-muted-foreground">{String(l.day).padStart(2, '0')}</span>
                  <span className="truncate">{l.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Panel>
      <RoadmapCard percent={summary.percent} className="mt-4" />
    </div>
  )
}
