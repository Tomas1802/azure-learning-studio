import Dexie, { type EntityTable } from 'dexie'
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

export const DB_NAME = 'azure-learning-studio'

export class StudioDB extends Dexie {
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
  }
}

export const db = new StudioDB()

export const USER_TABLES = ['progress', 'notes', 'sessions', 'quizAttempts', 'scores', 'errors', 'prefs'] as const
export type UserTable = (typeof USER_TABLES)[number]
