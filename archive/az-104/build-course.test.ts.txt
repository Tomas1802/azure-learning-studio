import { describe, expect, it } from 'vitest'
import workbook from './source/workbook.json'
import type { RawWorkbook } from './raw-types'
import { buildCourse, classifyUrl } from './build-course'
import { LESSON_CONTENT, course, courseIssues } from './course'

const raw = workbook as RawWorkbook

describe('course import', () => {
  it('builds 45 lessons in nine modules with no validation issues', () => {
    expect(courseIssues).toEqual([])
    expect(course.lessons).toHaveLength(45)
    expect(course.modules).toHaveLength(9)
    expect(course.modules.map((m) => m.lessonIds.length)).toEqual(Array(9).fill(5))
    expect(course.modules[0].title).toBe('Identity and Access Management')
    expect(course.modules[8].title).toBe('Exam Preparation')
  })

  it('uses stable IDs from day numbers and preserves order', () => {
    expect(course.lessons.map((l) => l.id)).toEqual(raw.lessons.map((l) => `day-${String(l.day).padStart(2, '0')}`))
    expect(course.lessons[6].id).toBe('day-07')
  })

  it('preserves every original URL exactly', () => {
    course.lessons.forEach((l, i) => {
      expect(l.primary.url).toBe(raw.lessons[i].primaryUrl)
      expect(l.support?.url ?? '').toBe(raw.lessons[i].supportUrl)
    })
    const libraryUrls = new Set(course.resources.map((r) => r.url))
    for (const r of raw.resources) expect(libraryUrls.has(r.url)).toBe(true)
  })

  it('preserves imported statuses and keeps the Spanish source alongside the translation', () => {
    expect(course.lessons.every((l) => l.sourceStatus === 'not-started')).toBe(true)
    expect(course.lessons[0].source.topic).toBe('Diagnóstico AZ-104')
    expect(course.lessons[0].title).toBe('AZ-104 Diagnostic Assessment')
  })

  it('has well-formed knowledge checks', () => {
    for (const l of course.lessons) {
      for (const q of l.knowledgeChecks) {
        expect(q.answer).toBeGreaterThanOrEqual(0)
        expect(q.answer).toBeLessThan(q.options.length)
        expect(q.explanation.length).toBeGreaterThan(20)
      }
    }
  })

  it('reports missing translations, unknown areas, and lesson count mismatches', () => {
    const broken: RawWorkbook = { ...raw, lessons: [{ ...raw.lessons[0], area: 'Desconocida', status: 'Raro' }, { ...raw.lessons[1], day: 99 }] }
    const msgs = buildCourse(broken, LESSON_CONTENT).issues.map((i) => i.message)
    expect(msgs).toEqual(expect.arrayContaining(['Expected 45 lessons, found 2', 'Unknown area "Desconocida"', 'Unknown status "Raro", using Not Started', 'No English content for day 99']))
  })

  it('classifies resource URLs', () => {
    expect(classifyUrl('https://microsoftlearning.github.io/AZ-104-MicrosoftAzureAdministrator/Instructions/Labs/LAB_02a_Manage_Subscriptions_and_RBAC_Entra.html'))
      .toMatchObject({ category: 'official-labs', title: 'Lab 02a: Manage Subscriptions and RBAC Entra' })
    expect(classifyUrl('https://www.youtube.com/watch?v=0Knf9nub4-k').category).toBe('video')
    expect(classifyUrl('https://learn.microsoft.com/en-us/training/modules/configure-storage-accounts/')).toMatchObject({ category: 'microsoft-learn', title: 'Configure storage accounts' })
  })
})
