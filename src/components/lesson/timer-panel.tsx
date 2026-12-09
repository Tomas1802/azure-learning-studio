import { ChevronDown, ChevronUp, Pause, Play, Square, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { getLesson } from '@/data/course'
import type { StudySession } from '@/db/schema'
import { MAX_POMODORO_MIN, useTimer } from '@/hooks/timer'
import { formatClock, formatDuration, localDate } from '@/lib/dates'
import { cn } from '@/lib/utils'

export function TimerPanel({ lessonId, sessions }: { lessonId: string; sessions: StudySession[] }) {
  const { state, elapsedSec, remainingSec, minutes, setMinutes, start, pause, resume, stop, discard } = useTimer()
  const mine = state?.lessonId === lessonId
  const other = state && !mine ? getLesson(state.lessonId) : undefined
  const lessonSec = sessions.filter((s) => s.lessonId === lessonId).reduce((a, s) => a + s.durationSec, 0)
  const todaySec = sessions.filter((s) => s.date === localDate()).reduce((a, s) => a + s.durationSec, 0)
  const running = mine && state.runningSince !== null
  const shownSec = mine ? remainingSec : minutes * 60
  const pct = mine ? Math.min(100, (elapsedSec / (elapsedSec + remainingSec)) * 100) : 0

  return (
    <div>
      <div className="relative overflow-hidden rounded-xl border bg-background p-4 text-center dark:bg-input/20">
        <div className="absolute inset-x-0 bottom-0 h-0.5 bg-muted">
          <div className="h-full bg-gradient-to-r from-primary to-indigo transition-[width] duration-1000" style={{ width: `${pct}%` }} />
        </div>
        <p className={cn('tabular font-mono text-4xl font-medium tracking-tight', !mine && 'text-muted-foreground/60')} aria-live="off" aria-label={`${formatDuration(shownSec)} remaining`}>
          {formatClock(shownSec)}
        </p>
        <p className="mt-1 text-[11px] text-muted-foreground">{mine ? (running ? 'Focus…' : 'Paused') : 'Pomodoro'}</p>
        {!state && (
          <label className="mt-2 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            Minutes
            <input type="number" min={1} max={MAX_POMODORO_MIN} key={minutes} defaultValue={minutes} onBlur={(e) => setMinutes(Number(e.target.value))} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} className="tabular w-16 rounded-md border border-input bg-background px-2 py-1 text-center text-sm text-foreground" aria-label="Pomodoro length in minutes" />
          </label>
        )}
      </div>

      {other ? (
        <div className="mt-3 rounded-lg bg-muted/60 p-3 text-xs">
          A session is running for{' '}
          <Link to={`/lesson/${other.id}`} className="font-medium text-primary hover:underline">Day {other.day}: {other.title}</Link>.
          <Button variant="outline" size="sm" className="mt-2 w-full" onClick={() => void stop()}>
            <Square data-icon="inline-start" /> Stop and save that session
          </Button>
        </div>
      ) : !mine ? (
        <Button className="mt-3 w-full" onClick={() => start(lessonId)}>
          <Play data-icon="inline-start" /> Start pomodoro
        </Button>
      ) : (
        <div className="mt-3 grid grid-cols-[1fr_1fr_auto] gap-2">
          {running ? (
            <Button variant="outline" onClick={pause}><Pause data-icon="inline-start" /> Pause</Button>
          ) : (
            <Button variant="outline" onClick={resume}><Play data-icon="inline-start" /> Resume</Button>
          )}
          <Button onClick={() => void stop()}><Square data-icon="inline-start" /> Stop</Button>
          <Button variant="ghost" size="icon" onClick={discard} aria-label="Discard session without saving">
            <Trash2 />
          </Button>
        </div>
      )}

      <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-lg bg-muted/50 px-3 py-2">
          <dt className="text-muted-foreground">This lesson</dt>
          <dd className="tabular mt-0.5 font-medium">{formatDuration(lessonSec)}</dd>
        </div>
        <div className="rounded-lg bg-muted/50 px-3 py-2">
          <dt className="text-muted-foreground">Today</dt>
          <dd className="tabular mt-0.5 font-medium">{formatDuration(todaySec)}</dd>
        </div>
      </dl>
      <p className="mt-2 text-[11px] text-muted-foreground">Chimes 3 times when time is up and saves the session. Stopping early saves the time so far.</p>
    </div>
  )
}

const COLLAPSED_KEY = 'pomodoroCollapsed'

/** Collapsible pomodoro card. Collapsed, it still shows the countdown and a play/pause button. */
export function PomodoroCard({ lessonId, sessions }: { lessonId: string; sessions: StudySession[] }) {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSED_KEY) === '1')
  const { state, remainingSec, minutes, start, pause, resume } = useTimer()
  const toggle = () => setCollapsed((c) => { localStorage.setItem(COLLAPSED_KEY, c ? '0' : '1'); return !c })
  const mine = state?.lessonId === lessonId
  const running = mine && state.runningSince !== null

  return (
    <section className="rounded-2xl border bg-card p-4 shadow-[0_1px_2px_rgb(0_0_0/0.03)]">
      <div className="flex items-center gap-2">
        <h2 className="text-sm font-semibold">Pomodoro</h2>
        {collapsed && (
          <>
            <span className={cn('tabular ml-auto font-mono text-lg font-medium', !mine && 'text-muted-foreground')}>{formatClock(mine ? remainingSec : minutes * 60)}</span>
            {(!state || mine) && (
              <Button variant="ghost" size="icon" className="size-7" aria-label={running ? 'Pause' : 'Start or resume'} onClick={() => (running ? pause() : mine ? resume() : start(lessonId))}>
                {running ? <Pause /> : <Play />}
              </Button>
            )}
          </>
        )}
        <Button variant="ghost" size="icon" className={cn('size-7', !collapsed && 'ml-auto')} aria-expanded={!collapsed} aria-label={collapsed ? 'Expand timer' : 'Collapse timer'} onClick={toggle}>
          {collapsed ? <ChevronDown /> : <ChevronUp />}
        </Button>
      </div>
      {!collapsed && <div className="mt-3"><TimerPanel lessonId={lessonId} sessions={sessions} /></div>}
    </section>
  )
}
