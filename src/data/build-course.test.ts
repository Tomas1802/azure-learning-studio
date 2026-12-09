import { describe, expect, it } from 'vitest'
import { buildCourse, lessonIdFor } from './build-course'
import { COURSE_DEFINITION, course, courseIssues } from './course'

describe('AI-103 course definition', () => {
  it('builds without validation errors or warnings', () => {
    expect(courseIssues).toEqual([])
  })

  it('has 45 sessions across 10 modules, Monday–Friday at 90 minutes', () => {
    expect(course.meta.code).toBe('AI-103')
    expect(course.lessons).toHaveLength(45)
    expect(course.modules).toHaveLength(10)
    expect(course.modules.reduce((s, m) => s + m.lessonIds.length, 0)).toBe(45)
    expect(course.lessons.every((l) => l.estimatedMinutes === 90)).toBe(true)
  })

  it('uses stable, unique lesson IDs that cannot collide with archived AZ-104 IDs', () => {
    const ids = course.lessons.map((l) => l.id)
    expect(new Set(ids).size).toBe(45)
    expect(ids[0]).toBe('ai103-01')
    expect(ids[44]).toBe('ai103-45')
    expect(ids.some((id) => /^day-\d{2}$/.test(id))).toBe(false)
    expect(lessonIdFor('AI-103', 7)).toBe('ai103-07')
  })

  it('matches the official exam outline: five domains with the published weights', () => {
    expect(course.meta.domains.map((d) => [d.id, d.weight])).toEqual([
      ['plan', '25–30%'],
      ['genai', '30–35%'],
      ['vision', '10–15%'],
      ['text', '10–15%'],
      ['extract', '10–15%'],
    ])
    expect(course.meta.skillsAsOf).toBe('2026-04-16')
  })

  it('covers every skill group in the study guide with at least one lesson', () => {
    const covered = new Set(course.lessons.flatMap((l) => l.skills))
    for (const d of course.meta.domains) for (const s of d.skills) expect(covered.has(s.id), s.id).toBe(true)
  })

  it('gives every lesson an objective, theory, resources, a hands-on task with an outcome, and lab details', () => {
    for (const l of course.lessons) {
      expect(l.objective.length, `Day ${l.day}`).toBeGreaterThan(20)
      expect(l.theory.length, `Day ${l.day}`).toBeGreaterThan(0)
      expect(l.resources.length, `Day ${l.day}`).toBeGreaterThan(0)
      expect(l.task.steps.length, `Day ${l.day}`).toBeGreaterThan(0)
      expect(l.task.outcome.length, `Day ${l.day}`).toBeGreaterThan(10)
      expect(l.checklist).toEqual(l.task.steps)
      if (l.lab) {
        expect(l.lab.azureResources.length).toBeGreaterThan(0)
        expect(l.lab.cleanup.length).toBeGreaterThan(10)
        expect(l.lab.freeAlternative.length).toBeGreaterThan(10)
      }
    }
  })

  it('has a 3+ question exam debrief on every non-assessment lesson, with valid answers and explanations', () => {
    for (const l of course.lessons) {
      if (l.kind !== 'assessment') expect(l.knowledgeChecks.length, `Day ${l.day}`).toBeGreaterThanOrEqual(3)
      for (const q of l.knowledgeChecks) {
        expect(q.answer).toBeGreaterThanOrEqual(0)
        expect(q.answer).toBeLessThan(q.options.length)
        expect(q.explanation.length).toBeGreaterThan(20)
      }
    }
  })

  it('starts with the Practice Assessment and ends with the Exam Sandbox', () => {
    expect(course.lessons[0].kind).toBe('assessment')
    expect(course.lessons[0].resources[0].url).toBe('https://aka.ms/AI103-PA')
    expect(course.lessons[0].resources.some((r) => r.url === 'https://aka.ms/examdemo')).toBe(false)
    expect(course.lessons[44].resources[0].url).toBe('https://aka.ms/examdemo')
  })

  it('links only to HTTPS Microsoft-owned hosts and contains no AZ-104 resources', () => {
    const urls = course.resources.map((r) => r.url)
    for (const u of urls) expect(['learn.microsoft.com', 'microsoftlearning.github.io', 'aka.ms', 'github.com']).toContain(new URL(u).hostname)
    expect(urls.some((u) => /AZ-104|az-104|tutorialsdojo|youtube\.com\/watch\?v=0Knf9nub4-k/i.test(u))).toBe(false)
  })

  it('keeps AI-500 as a future milestone outside course progress', () => {
    expect(course.next.code).toBe('AI-500')
    expect(course.lessons.some((l) => l.title.includes('AI-500'))).toBe(false)
  })

  it('reports broken definitions', () => {
    const broken = {
      ...COURSE_DEFINITION,
      lessons: [{ ...COURSE_DEFINITION.lessons[0], day: 2, moduleId: 'nope', skills: ['bogus'], resources: [{ url: 'http://example.com', title: 'x', category: 'documentation' as const }] }],
    }
    const msgs = buildCourse(broken).issues.map((i) => i.message)
    expect(msgs).toEqual(expect.arrayContaining([
      'Expected day 1; days must be contiguous and ordered',
      'Unknown module "nope"',
      'Unknown exam skill "bogus"',
      'Non-HTTPS URL http://example.com',
      'Unexpected host in http://example.com',
    ]))
    expect(msgs.some((m) => m.startsWith('No lesson covers skill'))).toBe(true)
  })
})
