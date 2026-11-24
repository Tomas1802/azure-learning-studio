import type { LessonStatus } from '@/data/types'
import { getLesson } from '@/data/course'
import { localDate } from '@/lib/dates'
import { db, type ErrorEntry, type PracticeScore, type ProgressRecord } from './schema'

const now = () => new Date().toISOString()

function assertLesson(lessonId: string): void {
  if (!getLesson(lessonId)) throw new Error(`Unknown lesson "${lessonId}"`)
}

async function currentProgress(lessonId: string): Promise<ProgressRecord> {
  const existing = await db.progress.get(lessonId)
  if (existing) return existing
  return { lessonId, status: getLesson(lessonId)?.sourceStatus ?? 'not-started', checklist: [], updatedAt: now() }
}

/** Sets a lesson status. Completion is only ever recorded through this explicit call. */
export async function setLessonStatus(lessonId: string, status: LessonStatus): Promise<ProgressRecord> {
  assertLesson(lessonId)
  return db.transaction('rw', db.progress, async () => {
    const prev = await currentProgress(lessonId)
    const ts = now()
    const next: ProgressRecord = {
      ...prev,
      status,
      startedAt: prev.startedAt ?? (status !== 'not-started' ? ts : undefined),
      completedAt: status === 'completed' ? (prev.status === 'completed' && prev.completedAt ? prev.completedAt : ts) : undefined,
      updatedAt: ts,
    }
    await db.progress.put(next)
    return next
  })
}

/** Marks a not-started lesson as in progress (used when the learner starts the timer or ticks a checklist item). */
export async function touchLesson(lessonId: string): Promise<void> {
  const prev = await currentProgress(lessonId)
  if (prev.status === 'not-started') await setLessonStatus(lessonId, 'in-progress')
}

export async function toggleChecklistItem(lessonId: string, index: number): Promise<void> {
  assertLesson(lessonId)
  await db.transaction('rw', db.progress, async () => {
    const prev = await currentProgress(lessonId)
    const checklist = prev.checklist.includes(index) ? prev.checklist.filter((i) => i !== index) : [...prev.checklist, index].sort((a, b) => a - b)
    const status = prev.status === 'not-started' ? 'in-progress' : prev.status
    await db.progress.put({ ...prev, checklist, status, startedAt: prev.startedAt ?? now(), updatedAt: now() })
  })
}

export async function saveNote(lessonId: string, content: string): Promise<void> {
  assertLesson(lessonId)
  if (content.trim() === '') await db.notes.delete(lessonId)
  else await db.notes.put({ lessonId, content, updatedAt: now() })
}

export const MAX_SESSION_SEC = 12 * 3600

export async function recordSession(lessonId: string, startedAt: Date, durationSec: number): Promise<number | undefined> {
  assertLesson(lessonId)
  const sec = Math.round(durationSec)
  if (sec < 1) return undefined
  if (sec > MAX_SESSION_SEC) throw new Error('A single session cannot exceed 12 hours')
  const end = new Date()
  const id = await db.sessions.add({ lessonId, startedAt: startedAt.toISOString(), endedAt: end.toISOString(), durationSec: sec, date: localDate(end) })
  await touchLesson(lessonId)
  return id
}

export async function deleteSession(id: number): Promise<void> {
  await db.sessions.delete(id)
}

export async function recordQuizAttempt(lessonId: string, correct: number, total: number): Promise<void> {
  assertLesson(lessonId)
  if (total < 1 || correct < 0 || correct > total) throw new Error('Invalid quiz result')
  await db.quizAttempts.add({ lessonId, correct, total, answeredAt: now() })
}

export type PracticeScoreInput = Omit<PracticeScore, 'id'>

export function validateScore(input: PracticeScoreInput): string | null {
  if (!input.name.trim()) return 'Give the assessment a name.'
  if (!Number.isFinite(input.scorePercent) || input.scorePercent < 0 || input.scorePercent > 100) return 'Score must be between 0 and 100.'
  if (Number.isNaN(Date.parse(input.takenAt))) return 'Enter a valid date.'
  return null
}

export async function addPracticeScore(input: PracticeScoreInput): Promise<number> {
  const err = validateScore(input)
  if (err) throw new Error(err)
  return (await db.scores.add({ ...input, name: input.name.trim() })) as number
}

export async function deletePracticeScore(id: number): Promise<void> {
  await db.scores.delete(id)
}

export type ErrorEntryInput = Omit<ErrorEntry, 'id' | 'createdAt' | 'updatedAt'>

export function validateErrorEntry(input: ErrorEntryInput): string | null {
  if (!input.topic.trim()) return 'Topic is required.'
  if (!input.description.trim()) return 'Describe the mistake.'
  if (input.lessonId && !getLesson(input.lessonId)) return 'Linked lesson does not exist.'
  return null
}

export async function saveErrorEntry(input: ErrorEntryInput, id?: number): Promise<number> {
  const err = validateErrorEntry(input)
  if (err) throw new Error(err)
  const ts = now()
  if (id !== undefined) {
    const prev = await db.errors.get(id)
    if (!prev) throw new Error('Entry not found')
    await db.errors.put({ ...prev, ...input, id, updatedAt: ts })
    return id
  }
  return (await db.errors.add({ ...input, createdAt: ts, updatedAt: ts })) as number
}

export async function deleteErrorEntry(id: number): Promise<void> {
  await db.errors.delete(id)
}

export async function getPref<T>(key: string, fallback: T): Promise<T> {
  const rec = await db.prefs.get(key)
  return rec ? (rec.value as T) : fallback
}

export async function setPref(key: string, value: unknown): Promise<void> {
  await db.prefs.put({ key, value })
}
