import { Pause, Play } from 'lucide-react'
import { Link } from 'react-router'
import { useTimer } from '@/hooks/timer'
import { formatClock } from '@/lib/dates'
import { getLesson } from '@/data/course'

/** Compact indicator in the top bar while a study session is active anywhere in the app. */
export function TimerPill() {
  const { state, remainingSec, pause, resume } = useTimer()
  if (!state) return null
  const lesson = getLesson(state.lessonId)
  const running = state.runningSince !== null
  return (
    <div className="flex items-center gap-1 rounded-full border bg-card py-0.5 pr-1 pl-3 text-xs">
      <span className={running ? 'size-1.5 animate-pulse rounded-full bg-success' : 'size-1.5 rounded-full bg-warning'} aria-hidden />
      <Link to={`/lesson/${state.lessonId}`} className="hidden px-1 hover:underline sm:inline">
        Day {lesson?.day}
      </Link>
      <span className="tabular font-mono font-medium" aria-live="off">{formatClock(remainingSec)}</span>
      <button
        type="button"
        onClick={running ? pause : resume}
        className="ml-1 grid size-6 place-items-center rounded-full hover:bg-muted"
        aria-label={running ? 'Pause timer' : 'Resume timer'}
      >
        {running ? <Pause className="size-3" /> : <Play className="size-3" />}
      </button>
    </div>
  )
}
