import { getModule } from '@/data/course'
import type { Lesson } from '@/data/types'

const norm = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

/** Matches a lesson against a free-text query: topic, objective, Azure services, module, kind, or day number. All words must match. */
export function matchLesson(lesson: Lesson, query: string): boolean {
  const words = norm(query).split(/\s+/).filter(Boolean)
  if (words.length === 0) return true
  const hay = norm(
    [
      lesson.title,
      lesson.objective,
      lesson.services.join(' '),
      getModule(lesson.moduleId)?.title ?? '',
      lesson.kind,
      `day ${lesson.day}`,
      lesson.source.topic,
    ].join(' '),
  )
  return words.every((w) => hay.includes(w))
}
