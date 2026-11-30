import { describe, expect, it } from 'vitest'
import { course } from '@/data/course'
import type { ErrorEntry, ProgressRecord, StudySession } from '@/db/schema'
import { activityDates, completionTimeline, courseSummary, moduleStats, nextLesson, reinforcementAreas, streaks, toProgressMap, weeklyStudy } from './progress'

const rec = (lessonId: string, status: ProgressRecord['status'], updatedAt = '2026-11-02T10:00:00.000Z', completedAt?: string): ProgressRecord =>
  ({ lessonId, status, checklist: [], updatedAt, completedAt })
const session = (date: string, durationSec: number, lessonId = 'ai103-01'): StudySession =>
  ({ lessonId, date, durationSec, startedAt: `${date}T10:00:00.000Z`, endedAt: `${date}T11:00:00.000Z` })
const mistake = (over: Partial<ErrorEntry>): ErrorEntry => ({
  lessonId: null, moduleId: null, topic: 't', description: 'd', cause: '', correction: '', reference: '', reviewOn: '',
  priority: 'medium', status: 'open', notes: '', createdAt: '', updatedAt: '', ...over,
})

describe('progress calculation', () => {
  it('starts at zero with nothing saved', () => {
    const s = courseSummary(course, toProgressMap([]), [])
    expect(s).toMatchObject({ total: 45, completed: 0, percent: 0, remaining: 45, remainingEstimateMin: 45 * 90, studiedSec: 0 })
    expect(s.nextLesson?.id).toBe('ai103-01')
  })

  it('computes course and module completion from saved records', () => {
    const ids = ['ai103-01', 'ai103-02', 'ai103-03', 'ai103-04', 'ai103-05', 'ai103-06']
    const progress = toProgressMap(ids.map((id) => rec(id, 'completed', undefined, '2026-11-02T10:00:00.000Z')))
    const s = courseSummary(course, progress, [session('2026-11-02', 5400)])
    expect(s.completed).toBe(6)
    expect(s.percent).toBe(13)
    expect(s.remainingEstimateMin).toBe(39 * 90)
    expect(s.studiedSec).toBe(5400)
    const mods = moduleStats(course, progress)
    expect(mods[0]).toMatchObject({ completed: 5, percent: 100, status: 'completed' })
    expect(mods[1]).toMatchObject({ completed: 1, percent: 20, status: 'in-progress' })
    expect(mods[2]).toMatchObject({ completed: 0, status: 'not-started' })
  })

  it('continues the most recently touched in-progress lesson', () => {
    const progress = toProgressMap([rec('ai103-01', 'completed'), rec('ai103-10', 'in-progress', '2026-11-05T00:00:00Z'), rec('ai103-03', 'in-progress', '2026-11-04T00:00:00Z')])
    expect(nextLesson(course, progress)?.id).toBe('ai103-10')
    expect(nextLesson(course, toProgressMap([rec('ai103-01', 'completed')]))?.id).toBe('ai103-02')
  })

  it('flags reinforcement areas from Needs Review lessons and open mistakes', () => {
    const progress = toProgressMap([rec('ai103-21', 'needs-review')])
    const areas = reinforcementAreas(course, progress, [
      mistake({ lessonId: 'ai103-28', moduleId: 'orchestration' }),
      mistake({ lessonId: 'ai103-29', moduleId: 'orchestration', status: 'resolved' }),
    ])
    expect(areas.map((a) => [a.moduleId, a.reviewLessons.length, a.openErrors])).toEqual([['agents', 1, 0], ['orchestration', 0, 1]])
  })
})

describe('streaks (Monday–Friday plan)', () => {
  // 2026-11-23 is a Monday.
  const monday = new Date(2026, 10, 23, 12)

  it('does not break over a weekend', () => {
    const active = new Set(['2026-11-18', '2026-11-19', '2026-11-20', '2026-11-23'])
    expect(streaks(active, monday)).toEqual({ current: 4, longest: 4 })
  })

  it('does not break because today has no activity yet', () => {
    expect(streaks(new Set(['2026-11-20']), monday).current).toBe(1)
  })

  it('breaks on a missed weekday', () => {
    const active = new Set(['2026-11-16', '2026-11-17', '2026-11-19', '2026-11-20'])
    expect(streaks(active, monday)).toEqual({ current: 2, longest: 2 })
  })

  it('counts weekend study as a bonus day', () => {
    expect(streaks(new Set(['2026-11-20', '2026-11-21', '2026-11-23']), monday).current).toBe(3)
  })

  it('is zero with no activity', () => {
    expect(streaks(new Set(), monday)).toEqual({ current: 0, longest: 0 })
  })

  it('derives activity from sessions and completions', () => {
    const dates = activityDates([rec('ai103-01', 'completed', undefined, new Date(2026, 10, 20, 15).toISOString())], [session('2026-11-19', 60)])
    expect([...dates].sort()).toEqual(['2026-11-19', '2026-11-20'])
  })
})

describe('chart data', () => {
  it('buckets study time by week and builds a cumulative completion timeline', () => {
    const weeks = weeklyStudy([session('2026-11-17', 3600), session('2026-11-20', 1800), session('2026-11-23', 600)], 2, new Date(2026, 10, 23))
    expect(weeks).toEqual([{ week: '2026-11-16', minutes: 90 }, { week: '2026-11-23', minutes: 10 }])
    const timeline = completionTimeline([
      rec('ai103-01', 'completed', undefined, new Date(2026, 10, 17, 9).toISOString()),
      rec('ai103-02', 'completed', undefined, new Date(2026, 10, 17, 18).toISOString()),
      rec('ai103-03', 'completed', undefined, new Date(2026, 10, 18, 9).toISOString()),
    ])
    expect(timeline).toEqual([{ date: '2026-11-17', completed: 2 }, { date: '2026-11-18', completed: 3 }])
  })
})
