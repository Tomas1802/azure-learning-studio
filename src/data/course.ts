import workbook from './source/workbook.json'
import type { RawWorkbook } from './raw-types'
import { buildCourse } from './build-course'
import { LESSONS_01_15 } from './content/lessons-01-15'
import { LESSONS_16_30 } from './content/lessons-16-30'
import { LESSONS_31_45 } from './content/lessons-31-45'
import type { Lesson } from './types'

export const LESSON_CONTENT = [...LESSONS_01_15, ...LESSONS_16_30, ...LESSONS_31_45]

const built = buildCourse(workbook as RawWorkbook, LESSON_CONTENT)

export const course = built.course
export const courseIssues = built.issues

const lessonIndex = new Map(course.lessons.map((l, i) => [l.id, i]))
export const getLesson = (id: string): Lesson | undefined => {
  const i = lessonIndex.get(id)
  return i === undefined ? undefined : course.lessons[i]
}
export const getModule = (id: string) => course.modules.find((m) => m.id === id)
export const adjacentLessons = (id: string): { prev?: Lesson; next?: Lesson } => {
  const i = lessonIndex.get(id) ?? -1
  return { prev: course.lessons[i - 1], next: i >= 0 ? course.lessons[i + 1] : undefined }
}
