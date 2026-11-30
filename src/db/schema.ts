import Dexie, { type EntityTable, type Transaction } from 'dexie'
import type { LessonStatus } from '@/data/types'

export interface ProgressRecord {
  lessonId: string
  status: LessonStatus
  startedAt?: string
  completedAt?: string
  /** Indices of checklist items the learner ticked. */
  checklist: number[]
  updatedAt: string
}

export interface NoteRecord {
  lessonId: string
  content: string
  updatedAt: string
}

export interface StudySession {
  id?: number
  lessonId: string
  startedAt: string
  endedAt: string
  durationSec: number
  /** Local calendar date (YYYY-MM-DD) the session ended on. */
  date: string
}

export interface QuizAttempt {
  id?: number
  lessonId: string
  correct: number
  total: number
  answeredAt: string
}

export interface PracticeScore {
  id?: number
  name: string
  scorePercent: number
  takenAt: string
  notes: string
}

export type ErrorPriority = 'high' | 'medium' | 'low'
export type ErrorStatus = 'open' | 'reviewing' | 'resolved'

/** Mirrors the "Registro de errores" sheet: day, domain, question/error, cause, correct answer/source, review day, priority, status, notes. */
export interface ErrorEntry {
  id?: number
  lessonId: string | null
  moduleId: string | null
  topic: string
  description: string
  cause: string
  correction: string
  reference: string
  reviewOn: string
  priority: ErrorPriority
  status: ErrorStatus
  notes: string
  createdAt: string
  updatedAt: string
}

export interface PrefRecord {
  key: string
  value: unknown
}

export interface Snapshot {
  id?: number
  createdAt: string
  reason: string
  payload: string
}

/** A frozen copy of a previous course's personal data (e.g. AZ-104). Never counted in active progress. */
export interface ArchiveRecord {
  id?: number
  courseId: string
  title: string
  createdAt: string
  summary: Record<string, number>
  /** JSON of { progress, notes, sessions, quizAttempts, scores, errors } as they were. */
  payload: string
}

export const DB_NAME = 'azure-learning-studio'

export class StudioDB extends Dexie {
  archives!: EntityTable<ArchiveRecord, 'id'>
  progress!: EntityTable<ProgressRecord, 'lessonId'>
  notes!: EntityTable<NoteRecord, 'lessonId'>
  sessions!: EntityTable<StudySession, 'id'>
  quizAttempts!: EntityTable<QuizAttempt, 'id'>
  scores!: EntityTable<PracticeScore, 'id'>
  errors!: EntityTable<ErrorEntry, 'id'>
  prefs!: EntityTable<PrefRecord, 'key'>
  snapshots!: EntityTable<Snapshot, 'id'>

  constructor(name = DB_NAME) {
    super(name)
    // Schema history. Never edit a released version: add version(n+1) with an .upgrade() instead,
    // so existing progress is migrated rather than erased.
    this.version(1).stores({
      progress: 'lessonId, status, completedAt',
      notes: 'lessonId, updatedAt',
      sessions: '++id, lessonId, date',
      quizAttempts: '++id, lessonId',
      scores: '++id, takenAt',
      errors: '++id, lessonId, moduleId, status, priority',
      prefs: 'key',
      snapshots: '++id, createdAt',
    })
    // v2 (AI-103 curriculum): move AZ-104 personal data into `archives` instead of deleting it.
    this.version(2)
      .stores({ archives: '++id, courseId, createdAt' })
      .upgrade((tx) => archiveLegacyAz104(tx))
  }
}

/** Copies every AZ-104 record into one archive entry, then removes it from the active tables, atomically. */
export async function archiveLegacyAz104(tx: Transaction): Promise<void> {
  const isLegacy = (lessonId: unknown) => typeof lessonId === 'string' && LEGACY_LESSON_ID.test(lessonId)
  const take = async <T extends { lessonId?: string | null; moduleId?: string | null }>(table: string, extra?: (r: T) => boolean) =>
    (await tx.table<T>(table).toArray()).filter((r) => isLegacy(r.lessonId) || (extra?.(r) ?? false))

  const progress = await take<ProgressRecord>('progress')
  const notes = await take<NoteRecord>('notes')
  const sessions = await take<StudySession>('sessions')
  const quizAttempts = await take<QuizAttempt>('quizAttempts')
  const errors = await take<ErrorEntry>('errors', (e) => e.lessonId === null && (e.moduleId === null || LEGACY_MODULE_IDS.has(e.moduleId)))
  // Every practice score recorded before v2 belongs to AZ-104.
  const scores = await tx.table<PracticeScore>('scores').toArray()

  const summary = { progress: progress.length, notes: notes.length, sessions: sessions.length, quizAttempts: quizAttempts.length, scores: scores.length, errors: errors.length }
  if (Object.values(summary).every((n) => n === 0)) return

  await tx.table('archives').add({
    courseId: 'az-104',
    title: 'AZ-104: Microsoft Azure Administrator',
    createdAt: new Date().toISOString(),
    summary,
    payload: JSON.stringify({ progress, notes, sessions, quizAttempts, scores, errors }),
  } satisfies ArchiveRecord)

  await tx.table('progress').bulkDelete(progress.map((r) => r.lessonId))
  await tx.table('notes').bulkDelete(notes.map((r) => r.lessonId))
  await tx.table('sessions').bulkDelete(sessions.map((r) => r.id!))
  await tx.table('quizAttempts').bulkDelete(quizAttempts.map((r) => r.id!))
  await tx.table('scores').bulkDelete(scores.map((r) => r.id!))
  await tx.table('errors').bulkDelete(errors.map((r) => r.id!))
  const timer = await tx.table<PrefRecord>('prefs').get('activeTimer')
  if (timer && isLegacy((timer.value as { lessonId?: string } | null)?.lessonId)) await tx.table('prefs').delete('activeTimer')
}

/** AZ-104 lesson IDs were "day-01" … "day-45"; its module IDs are listed so general mistakes can be archived too. */
export const LEGACY_LESSON_ID = /^day-\d{2}$/
export const LEGACY_MODULE_IDS = new Set(['identity', 'governance', 'compute', 'apps', 'storage', 'networking', 'advanced-networking', 'monitoring', 'exam'])

export const db = new StudioDB()

export const USER_TABLES = ['progress', 'notes', 'sessions', 'quizAttempts', 'scores', 'errors', 'prefs', 'archives'] as const
export type UserTable = (typeof USER_TABLES)[number]
