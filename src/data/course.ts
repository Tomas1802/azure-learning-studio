import { LESSONS_01_10 } from './ai-103/lessons-01-10'
import { LESSONS_11_20 } from './ai-103/lessons-11-20'
import { LESSONS_21_29 } from './ai-103/lessons-21-29'
import { LESSONS_30_39 } from './ai-103/lessons-30-39'
import { LESSONS_40_45 } from './ai-103/lessons-40-45'
import { META, MODULES, NEXT_MILESTONE, PROJECTS } from './ai-103/meta'
import { buildCourse, type CourseDefinition } from './build-course'
import type { Lesson } from './types'

/** The active course definition. Learner progress lives in IndexedDB, keyed by lesson ID, never in here. */
export const COURSE_DEFINITION: CourseDefinition = {
  meta: META,
  modules: MODULES,
  lessons: [...LESSONS_01_10, ...LESSONS_11_20, ...LESSONS_21_29, ...LESSONS_30_39, ...LESSONS_40_45],
  projects: PROJECTS,
  next: NEXT_MILESTONE,
}

const built = buildCourse(COURSE_DEFINITION)

export const course = built.course
export const courseIssues = built.issues

const lessonIndex = new Map(course.lessons.map((l, i) => [l.id, i]))
export const getLesson = (id: string): Lesson | undefined => {
  const i = lessonIndex.get(id)
  return i === undefined ? undefined : course.lessons[i]
}
export const getModule = (id: string) => course.modules.find((m) => m.id === id)
export const getProject = (id: string | null) => course.projects.find((p) => p.id === id)
export const skillTitle = (id: string): string => course.meta.domains.flatMap((d) => d.skills).find((s) => s.id === id)?.title ?? id
export const domainOfSkill = (id: string) => course.meta.domains.find((d) => d.skills.some((s) => s.id === id))
export const adjacentLessons = (id: string): { prev?: Lesson; next?: Lesson } => {
  const i = lessonIndex.get(id) ?? -1
  return { prev: course.lessons[i - 1], next: i >= 0 ? course.lessons[i + 1] : undefined }
}
