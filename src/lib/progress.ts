import type { Course, Lesson, LessonStatus } from '@/data/types'
import type { ErrorEntry, ProgressRecord, StudySession } from '@/db/schema'
import { addDays, isWeekend, localDate, parseLocalDate, weekStart } from './dates'

export type ProgressMap = ReadonlyMap<string, ProgressRecord>

export function toProgressMap(records: readonly ProgressRecord[]): ProgressMap {
  return new Map(records.map((r) => [r.lessonId, r]))
}

/** Learner's saved status, falling back to the status imported from the workbook. */
export function statusOf(lesson: Lesson, progress: ProgressMap): LessonStatus {
  return progress.get(lesson.id)?.status ?? 'not-started'
}

export interface ModuleStats {
  moduleId: string
  total: number
  completed: number
  inProgress: number
  needsReview: number
  percent: number
  status: LessonStatus
}

export function moduleStats(course: Course, progress: ProgressMap): ModuleStats[] {
  const byId = new Map(course.lessons.map((l) => [l.id, l]))
  return course.modules.map((m) => {
    const statuses = m.lessonIds.map((id) => statusOf(byId.get(id)!, progress))
    const count = (s: LessonStatus) => statuses.filter((x) => x === s).length
    const completed = count('completed')
    const total = statuses.length
    const needsReview = count('needs-review')
    const inProgress = count('in-progress')
    const status: LessonStatus =
      completed === total ? 'completed' : needsReview > 0 ? 'needs-review' : completed + inProgress > 0 ? 'in-progress' : 'not-started'
    return { moduleId: m.id, total, completed, inProgress, needsReview, percent: total ? Math.round((completed / total) * 100) : 0, status }
  })
}

export interface CourseSummary {
  total: number
  completed: number
  percent: number
  remaining: number
  /** Estimate only: remaining lessons × planned minutes. */
  remainingEstimateMin: number
  /** Measured: sum of recorded study sessions. */
  studiedSec: number
  nextLesson: Lesson | undefined
}

/** The lesson to continue: the most recently touched in-progress lesson, otherwise the first unfinished one in plan order. */
export function nextLesson(course: Course, progress: ProgressMap): Lesson | undefined {
  const inProgress = course.lessons
    .filter((l) => statusOf(l, progress) === 'in-progress')
    .sort((a, b) => (progress.get(b.id)?.updatedAt ?? '').localeCompare(progress.get(a.id)?.updatedAt ?? ''))
  return inProgress[0] ?? course.lessons.find((l) => statusOf(l, progress) !== 'completed')
}

export function courseSummary(course: Course, progress: ProgressMap, sessions: readonly StudySession[]): CourseSummary {
  const total = course.lessons.length
  const done = course.lessons.filter((l) => statusOf(l, progress) === 'completed')
  const remainingMin = course.lessons.filter((l) => statusOf(l, progress) !== 'completed').reduce((s, l) => s + l.estimatedMinutes, 0)
  return {
    total,
    completed: done.length,
    percent: total ? Math.round((done.length / total) * 100) : 0,
    remaining: total - done.length,
    remainingEstimateMin: remainingMin,
    studiedSec: sessions.reduce((s, x) => s + x.durationSec, 0),
    nextLesson: nextLesson(course, progress),
  }
}

/** Dates (YYYY-MM-DD) on which the learner studied: any recorded session or lesson completion. */
export function activityDates(progress: readonly ProgressRecord[], sessions: readonly StudySession[]): Set<string> {
  const set = new Set(sessions.map((s) => s.date))
  for (const p of progress) if (p.completedAt) set.add(localDate(new Date(p.completedAt)))
  return set
}

/**
 * Streaks follow the Monday–Friday plan: a missed weekend day never breaks a streak, but weekend
 * study still counts. Today not having activity yet does not break the current streak either.
 */
export function streaks(active: ReadonlySet<string>, today: Date = new Date()): { current: number; longest: number } {
  if (active.size === 0) return { current: 0, longest: 0 }
  const todayKey = localDate(today)
  const earliest = [...active].sort()[0]

  let current = 0
  for (let d = today; localDate(d) >= earliest; d = addDays(d, -1)) {
    const key = localDate(d)
    if (active.has(key)) current++
    else if (!isWeekend(d) && key !== todayKey) break
  }

  let longest = 0
  let run = 0
  for (let d = parseLocalDate(earliest); localDate(d) <= todayKey; d = addDays(d, 1)) {
    const key = localDate(d)
    if (active.has(key)) run++
    else if (!isWeekend(d) && key !== todayKey) run = 0
    longest = Math.max(longest, run)
  }
  return { current, longest: Math.max(longest, current) }
}

export function weeklyStudy(sessions: readonly StudySession[], weeks: number, today: Date = new Date()): { week: string; minutes: number }[] {
  const totals = new Map<string, number>()
  for (const s of sessions) {
    const w = weekStart(parseLocalDate(s.date))
    totals.set(w, (totals.get(w) ?? 0) + s.durationSec)
  }
  return Array.from({ length: weeks }, (_, i) => {
    const w = weekStart(addDays(today, -7 * (weeks - 1 - i)))
    return { week: w, minutes: Math.round((totals.get(w) ?? 0) / 60) }
  })
}

export function completionTimeline(progress: readonly ProgressRecord[]): { date: string; completed: number }[] {
  const dates = progress.filter((p) => p.status === 'completed' && p.completedAt).map((p) => localDate(new Date(p.completedAt!))).sort()
  const out: { date: string; completed: number }[] = []
  dates.forEach((d, i) => {
    if (out.at(-1)?.date === d) out[out.length - 1] = { date: d, completed: i + 1 }
    else out.push({ date: d, completed: i + 1 })
  })
  return out
}

export function recentlyCompleted(course: Course, progress: readonly ProgressRecord[], limit = 5): { lesson: Lesson; completedAt: string }[] {
  const byId = new Map(course.lessons.map((l) => [l.id, l]))
  return progress
    .filter((p) => p.status === 'completed' && p.completedAt && byId.has(p.lessonId))
    .sort((a, b) => b.completedAt!.localeCompare(a.completedAt!))
    .slice(0, limit)
    .map((p) => ({ lesson: byId.get(p.lessonId)!, completedAt: p.completedAt! }))
}

export interface ReinforcementItem {
  moduleId: string
  reviewLessons: Lesson[]
  openErrors: number
}

/** Modules with lessons marked Needs Review or unresolved mistakes, most urgent first. */
export function reinforcementAreas(course: Course, progress: ProgressMap, errors: readonly ErrorEntry[]): ReinforcementItem[] {
  return course.modules
    .map((m) => {
      const reviewLessons = course.lessons.filter((l) => l.moduleId === m.id && statusOf(l, progress) === 'needs-review')
      const moduleLessonIds = new Set(m.lessonIds)
      const openErrors = errors.filter((e) => e.status !== 'resolved' && (e.moduleId === m.id || (e.lessonId && moduleLessonIds.has(e.lessonId)))).length
      return { moduleId: m.id, reviewLessons, openErrors }
    })
    .filter((x) => x.reviewLessons.length + x.openErrors > 0)
    .sort((a, b) => b.reviewLessons.length + b.openErrors - (a.reviewLessons.length + a.openErrors))
}

export interface DomainStats {
  domainId: string
  title: string
  weight: string
  total: number
  completed: number
  percent: number
}

/** Completion per official exam domain: a lesson counts toward every domain whose skills it covers. */
export function domainStats(course: Course, progress: ProgressMap): DomainStats[] {
  return course.meta.domains.map((d) => {
    const skillIds = new Set(d.skills.map((s) => s.id))
    const lessons = course.lessons.filter((l) => l.skills.some((s) => skillIds.has(s)))
    const completed = lessons.filter((l) => statusOf(l, progress) === 'completed').length
    return { domainId: d.id, title: d.title, weight: d.weight, total: lessons.length, completed, percent: lessons.length ? Math.round((completed / lessons.length) * 100) : 0 }
  })
}
