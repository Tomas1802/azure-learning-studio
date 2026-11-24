import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { getPref, recordSession, setPref, touchLesson } from '@/db/repo'

/** Persisted timer state, so a page refresh or browser restart does not lose a running session. */
interface TimerState {
  lessonId: string
  startedAt: string
  accumulatedMs: number
  runningSince: number | null
}

interface TimerCtx {
  state: TimerState | null
  elapsedSec: number
  start: (lessonId: string) => void
  pause: () => void
  resume: () => void
  stop: () => Promise<void>
  discard: () => void
}

const PREF = 'activeTimer'
const Ctx = createContext<TimerCtx | null>(null)

const elapsedMs = (s: TimerState, now: number) => s.accumulatedMs + (s.runningSince ? now - s.runningSince : 0)

export function TimerProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<TimerState | null>(null)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    getPref<TimerState | null>(PREF, null).then(setState).catch(() => undefined)
  }, [])

  useEffect(() => {
    if (!state?.runningSince) return
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [state?.runningSince])

  const update = useCallback((next: TimerState | null) => {
    setState(next)
    setNow(Date.now())
    void setPref(PREF, next)
  }, [])

  const start = useCallback(
    (lessonId: string) => {
      update({ lessonId, startedAt: new Date().toISOString(), accumulatedMs: 0, runningSince: Date.now() })
      void touchLesson(lessonId)
    },
    [update],
  )
  const pause = useCallback(() => {
    if (state?.runningSince) update({ ...state, accumulatedMs: elapsedMs(state, Date.now()), runningSince: null })
  }, [state, update])
  const resume = useCallback(() => {
    if (state && !state.runningSince) update({ ...state, runningSince: Date.now() })
  }, [state, update])
  const discard = useCallback(() => update(null), [update])
  const stop = useCallback(async () => {
    if (!state) return
    const sec = Math.round(elapsedMs(state, Date.now()) / 1000)
    try {
      if (sec >= 60) {
        await recordSession(state.lessonId, new Date(state.startedAt), sec)
        toast.success('Study session saved', { description: `${Math.round(sec / 60)} minutes recorded.` })
      } else {
        toast.info('Session shorter than a minute was not saved.')
      }
      update(null)
    } catch (e) {
      toast.error('Could not save the session', { description: e instanceof Error ? e.message : String(e) })
    }
  }, [state, update])

  const value = useMemo<TimerCtx>(
    () => ({ state, elapsedSec: state ? Math.floor(elapsedMs(state, now) / 1000) : 0, start, pause, resume, stop, discard }),
    [state, now, start, pause, resume, stop, discard],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTimer(): TimerCtx {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useTimer must be used inside TimerProvider')
  return ctx
}
