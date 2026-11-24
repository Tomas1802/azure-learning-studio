import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo } from 'react'
import { db } from '@/db/schema'
import { toProgressMap } from '@/lib/progress'

/** All persisted learner data, live-updating. `ready` is false until the first IndexedDB read completes. */
export function useStudioData() {
  const progress = useLiveQuery(() => db.progress.toArray(), [])
  const sessions = useLiveQuery(() => db.sessions.toArray(), [])
  const errors = useLiveQuery(() => db.errors.toArray(), [])
  const notes = useLiveQuery(() => db.notes.toArray(), [])
  const scores = useLiveQuery(() => db.scores.orderBy('takenAt').toArray(), [])
  const quizAttempts = useLiveQuery(() => db.quizAttempts.toArray(), [])
  const progressMap = useMemo(() => toProgressMap(progress ?? []), [progress])
  return {
    ready: [progress, sessions, errors, notes, scores, quizAttempts].every((x) => x !== undefined),
    progress: progress ?? [],
    progressMap,
    sessions: sessions ?? [],
    errors: errors ?? [],
    notes: notes ?? [],
    scores: scores ?? [],
    quizAttempts: quizAttempts ?? [],
  }
}

export function usePref<T>(key: string, fallback: T): T {
  const rec = useLiveQuery(() => db.prefs.get(key), [key])
  return rec ? (rec.value as T) : fallback
}
