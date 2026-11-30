import type { KnowledgeCheck, LessonKind } from '../types'

/** English translation + study enrichment for one workbook day. Keyed by day, never reorders the plan. */
export interface LessonContent {
  day: number
  title: string
  objective: string
  requirement: string
  kind: LessonKind
  services: string[]
  guide: string
  checklist: string[]
  checks?: KnowledgeCheck[]
}
