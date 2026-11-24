import type { StudySession } from '@/db/schema'
import { addDays, formatDuration, localDate, weekStart, parseLocalDate } from '@/lib/dates'
import { cn } from '@/lib/utils'

const WEEKS = 20
const DAY_LABELS = ['Mon', '', 'Wed', '', 'Fri', '', '']

/** GitHub-style activity grid: one column per week, one row per weekday. Intensity = measured study time. */
export function ActivityCalendar({ sessions, completions }: { sessions: readonly StudySession[]; completions: ReadonlySet<string> }) {
  const perDay = new Map<string, number>()
  for (const s of sessions) perDay.set(s.date, (perDay.get(s.date) ?? 0) + s.durationSec)
  const today = localDate()
  const firstMonday = addDays(parseLocalDate(weekStart(new Date())), -7 * (WEEKS - 1))

  const level = (key: string) => {
    const sec = perDay.get(key) ?? 0
    if (sec === 0) return completions.has(key) ? 1 : 0
    if (sec < 30 * 60) return 1
    if (sec < 60 * 60) return 2
    if (sec < 90 * 60) return 3
    return 4
  }
  const shades = ['bg-muted', 'bg-primary/25', 'bg-primary/45', 'bg-primary/70', 'bg-primary']

  return (
    <div className="overflow-x-auto">
      <div className="inline-flex gap-1.5">
        <div className="grid grid-rows-7 gap-1 pr-1 text-[10px] leading-3 text-muted-foreground">
          {DAY_LABELS.map((d, i) => <span key={i} className="h-3.5">{d}</span>)}
        </div>
        {Array.from({ length: WEEKS }, (_, w) => (
          <div key={w} className="grid grid-rows-7 gap-1">
            {Array.from({ length: 7 }, (_, d) => {
              const date = addDays(firstMonday, w * 7 + d)
              const key = localDate(date)
              const future = key > today
              const sec = perDay.get(key) ?? 0
              const label = `${date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}: ${sec ? formatDuration(sec) + ' studied' : completions.has(key) ? 'lesson completed' : 'no activity'}`
              return (
                <span
                  key={d}
                  title={future ? undefined : label}
                  aria-label={future ? undefined : label}
                  className={cn('size-3.5 rounded-[3px]', future ? 'bg-transparent' : shades[level(key)], key === today && 'ring-1 ring-foreground/40 ring-offset-1 ring-offset-card')}
                />
              )
            })}
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-1.5 text-[10px] text-muted-foreground">
        Less {shades.map((s) => <span key={s} className={cn('size-3 rounded-[3px]', s)} />)} More
      </div>
    </div>
  )
}
