import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { getPref, recordSession, setPref, touchLesson } from '@/db/repo'
import { playChime, unlockAudio } from '@/lib/chime'

/** Persisted timer state, so a page refresh or browser restart does not lose a running session. */
interface TimerState {
  lessonId: string
  startedAt: string
  accumulatedMs: number
  runningSince: number | null
  /** Pomodoro length for this session. Missing on sessions saved before pomodoro mode. */
  durationMin?: number
}

interface TimerCtx {
  state: TimerState | null
  elapsedSec: number
  /** Seconds left in the pomodoro (counts down to 0). */
  remainingSec: number
  /** Pomodoro length used for the next session. */
  minutes: number
  setMinutes: (m: number) => void
  start: (lessonId: string) => void
  pause: () => void
  resume: () => void
  stop: () => Promise<void>
  discard: () => void
}

const PREF = 'activeTimer'
const MINUTES_PREF = 'pomodoroMinutes'
export const DEFAULT_POMODORO_MIN = 45
export const MAX_POMODORO_MIN = 180
const Ctx = createContext<TimerCtx | null>(null)

const elapsedMs = (s: TimerState, now: number) => s.accumulatedMs + (s.runningSince ? now - s.runningSince : 0)
const targetMs = (s: TimerState) => (s.durationMin ?? DEFAULT_POMODORO_MIN) * 60_000
export const clampMinutes = (m: number) => Math.min(MAX_POMODORO_MIN, Math.max(1, Math.round(m) || DEFAULT_POMODORO_MIN))

export function TimerProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<TimerState | null>(null)
  const [minutes, setMinutesState] = useState(DEFAULT_POMODORO_MIN)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    getPref<TimerState | null>(PREF, null).then(setState).catch(() => undefined)
    getPref<number>(MINUTES_PREF, DEFAULT_POMODORO_MIN).then((m) => setMinutesState(clampMinutes(m))).catch(() => undefined)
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

  const setMinutes = useCallback((m: number) => {
    const v = clampMinutes(m)
    setMinutesState(v)
    void setPref(MINUTES_PREF, v)
  }, [])

  const save = useCallback(
    async (s: TimerState, sec: number) => {
      try {
        if (sec >= 60) {
          await recordSession(s.lessonId, new Date(s.startedAt), sec)
          toast.success('Study session saved', { description: `${Math.round(sec / 60)} minutes recorded.` })
        } else {
          toast.info('Session shorter than a minute was not saved.')
        }
        update(null)
      } catch (e) {
        toast.error('Could not save the session', { description: e instanceof Error ? e.message : String(e) })
      }
    },
    [update],
  )

  const start = useCallback(
    (lessonId: string) => {
      unlockAudio()
      update({ lessonId, startedAt: new Date().toISOString(), accumulatedMs: 0, runningSince: Date.now(), durationMin: minutes })
      void touchLesson(lessonId)
    },
    [update, minutes],
  )
  const pause = useCallback(() => {
    if (state?.runningSince) update({ ...state, accumulatedMs: elapsedMs(state, Date.now()), runningSince: null })
  }, [state, update])
  const resume = useCallback(() => {
    unlockAudio()
    if (state && !state.runningSince) update({ ...state, runningSince: Date.now() })
  }, [state, update])
  const discard = useCallback(() => update(null), [update])
  const stop = useCallback(async () => {
    if (state) await save(state, Math.round(Math.min(elapsedMs(state, Date.now()), targetMs(state)) / 1000))
  }, [state, save])

  // Pomodoro finished: chime 3 times and save the full session.
  // ponytail: checked on the 1 s tick; background tabs may delay it by Chrome's timer throttling.
  useEffect(() => {
    if (!state?.runningSince || elapsedMs(state, now) < targetMs(state)) return
    const done = { ...state, accumulatedMs: targetMs(state), runningSince: null }
    update(done) // stop the clock first so this effect can't fire twice while saving
    playChime(3)
    toast.success('Pomodoro complete', { description: 'Take a short break.' })
    void save(done, Math.round(targetMs(done) / 1000))
  }, [state, now, save, update])

  const value = useMemo<TimerCtx>(() => {
    const ms = state ? Math.min(elapsedMs(state, now), targetMs(state)) : 0
    return {
      state,
      elapsedSec: Math.floor(ms / 1000),
      remainingSec: state ? Math.ceil((targetMs(state) - ms) / 1000) : minutes * 60,
      minutes,
      setMinutes,
      start,
      pause,
      resume,
      stop,
      discard,
    }
  }, [state, now, minutes, setMinutes, start, pause, resume, stop, discard])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTimer(): TimerCtx {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useTimer must be used inside TimerProvider')
  return ctx
}
