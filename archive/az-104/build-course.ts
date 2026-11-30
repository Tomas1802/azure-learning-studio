import type { ImportIssue, RawWorkbook } from './raw-types'
import type { LessonContent } from './content/types'
import { MODULES, REQUIREMENTS, RESOURCE_NAMES, RESOURCE_TYPES, RESOURCE_USAGE, STATUS_MAP } from './content/modules'
import type { Course, LessonStatus, LibraryResource, Lesson, ResourceCategory, ResourceLink } from './types'

export const LESSON_MINUTES = 90
export const EXPECTED_LESSONS = 45

export const lessonId = (day: number): string => `day-${String(day).padStart(2, '0')}`

const ACRONYMS: Record<string, string> = {
  azure: 'Azure', az: 'AZ', vm: 'VM', vms: 'VMs', rbac: 'RBAC', arm: 'ARM', dns: 'DNS', vnet: 'VNet', id: 'ID',
  kql: 'KQL', vs: 'VS', code: 'Code', entra: 'Entra', active: 'Active', directory: 'Directory', app: 'App',
}

function humanize(slug: string): string {
  const words = slug.replace(/[-_]+/g, ' ').trim().split(/\s+/)
  return words
    .map((w, i) => ACRONYMS[w.toLowerCase()] ?? (i === 0 ? w[0].toUpperCase() + w.slice(1) : w))
    .join(' ')
}

/** Derives category and a readable title from an original URL. The URL itself is never altered. */
export function classifyUrl(url: string): ResourceLink {
  const u = new URL(url)
  const parts = u.pathname.split('/').filter(Boolean)
  const last = parts.at(-1) ?? ''
  if (u.hostname === 'microsoftlearning.github.io') {
    const m = last.match(/^LAB_(\w+?)[-_](.+)\.html$/i)
    if (m) return { url, category: 'official-labs', title: `Lab ${m[1]}: ${humanize(m[2])}` }
    return { url, category: 'official-labs', title: 'AZ-104 lab index' }
  }
  if (u.hostname.endsWith('youtube.com')) return { url, category: 'video', title: 'John Savill AZ-104 Cram v2' }
  if (u.hostname.includes('tutorialsdojo.com')) {
    const free = last.includes('free')
    return { url, category: 'practice-exams', title: free ? 'Tutorials Dojo free sampler' : 'Tutorials Dojo practice exams' }
  }
  if (u.pathname.includes('/training/modules/')) {
    const category: ResourceCategory = last.startsWith('describe-') ? 'supplementary' : 'microsoft-learn'
    return { url, category, title: humanize(last) }
  }
  if (u.pathname.includes('/training/paths/')) return { url, category: 'microsoft-learn', title: `Learning path: ${humanize(last.replace(/^az-104-/, ''))}` }
  if (u.pathname.includes('/study-guides/')) return { url, category: 'documentation', title: 'AZ-104 study guide' }
  if (u.pathname.includes('/certifications/azure-administrator')) return { url, category: 'practice-exams', title: 'Certification page & Practice Assessment' }
  if (u.pathname.includes('/prepare-exam')) return { url, category: 'practice-exams', title: 'Exam sandbox & exam preparation' }
  return { url, category: 'documentation', title: humanize(last) }
}

const COST_PATTERN = /cobra|cargo|costoso|pago|permiso|suscripci|P1\/P2/i

export function buildCourse(raw: RawWorkbook, content: LessonContent[]): { course: Course; issues: ImportIssue[] } {
  const issues: ImportIssue[] = []
  const contentByDay = new Map(content.map((c) => [c.day, c]))
  const moduleByArea = new Map<string, (typeof MODULES)[number]>(MODULES.map((m) => [m.area, m]))
  const sheet = 'Plan diario'

  if (raw.lessons.length !== EXPECTED_LESSONS) {
    issues.push({ level: 'error', sheet, message: `Expected ${EXPECTED_LESSONS} lessons, found ${raw.lessons.length}` })
  }

  const lessons: Lesson[] = []
  for (const r of raw.lessons) {
    const c = contentByDay.get(r.day)
    const mod = moduleByArea.get(r.area)
    const status = (STATUS_MAP as Record<string, LessonStatus>)[r.status]
    if (!c) issues.push({ level: 'error', sheet, row: r.sourceRow, message: `No English content for day ${r.day}` })
    if (!mod) issues.push({ level: 'error', sheet, row: r.sourceRow, message: `Unknown area "${r.area}"` })
    if (!status) issues.push({ level: 'warning', sheet, row: r.sourceRow, message: `Unknown status "${r.status}", using Not Started` })
    if (!REQUIREMENTS[r.requirement]) issues.push({ level: 'warning', sheet, row: r.sourceRow, message: `Untranslated requirement "${r.requirement}"` })
    if (!c || !mod) continue
    lessons.push({
      id: lessonId(r.day),
      day: r.day,
      moduleId: mod.id,
      title: c.title,
      objective: c.objective,
      requirement: REQUIREMENTS[r.requirement] ?? c.requirement,
      costWarning: COST_PATTERN.test(r.requirement),
      kind: c.kind,
      services: c.services,
      estimatedMinutes: LESSON_MINUTES,
      primary: classifyUrl(r.primaryUrl),
      support: r.supportUrl ? classifyUrl(r.supportUrl) : null,
      guide: c.guide,
      checklist: c.checklist,
      knowledgeChecks: c.checks ?? [],
      sourceStatus: status ?? 'not-started',
      source: { topic: r.topic, objective: r.objective, area: r.area, requirement: r.requirement, row: r.sourceRow },
    })
  }

  const modules = MODULES.map((m, i) => ({
    id: m.id,
    number: i + 1,
    title: m.title,
    description: m.description,
    lessonIds: lessons.filter((l) => l.moduleId === m.id).map((l) => l.id),
  }))
  for (const m of modules) {
    if (m.lessonIds.length === 0) issues.push({ level: 'error', sheet, message: `Module "${m.title}" has no lessons` })
  }

  return { course: { title: 'AZ-104: Microsoft Azure Administrator', modules, lessons, resources: buildLibrary(raw, lessons) }, issues }
}

function buildLibrary(raw: RawWorkbook, lessons: Lesson[]): LibraryResource[] {
  const byUrl = new Map<string, LibraryResource>()
  const categoryFromSheet: Record<string, ResourceCategory> = {
    'Learning Paths': 'microsoft-learn',
    Laboratorios: 'official-labs',
    Video: 'video',
    Simulacros: 'practice-exams',
    Examen: 'practice-exams',
  }
  raw.resources.forEach((r, i) => {
    const derived = classifyUrl(r.url)
    byUrl.set(r.url, {
      id: `res-${i + 1}`,
      url: r.url,
      title: RESOURCE_NAMES[r.name] ?? r.name,
      category: r.type === 'Oficial' ? derived.category : categoryFromSheet[r.type] ?? derived.category,
      description: [RESOURCE_TYPES[r.type] ?? r.type, RESOURCE_USAGE[r.usage] ?? r.usage].filter(Boolean).join(' · '),
      usedByDays: [],
      fromResourcesSheet: true,
    })
  })
  for (const l of lessons) {
    for (const link of [l.primary, l.support]) {
      if (!link) continue
      const existing = byUrl.get(link.url)
      if (existing) {
        if (!existing.usedByDays.includes(l.day)) existing.usedByDays.push(l.day)
      } else {
        byUrl.set(link.url, { ...link, id: `res-${byUrl.size + 1}`, description: `Used in Day ${l.day}: ${l.title}`, usedByDays: [l.day], fromResourcesSheet: false })
      }
    }
  }
  return [...byUrl.values()].map((r) => ({
    ...r,
    description: r.fromResourcesSheet ? r.description : `Used in ${r.usedByDays.length > 1 ? 'Days' : 'Day'} ${r.usedByDays.join(', ')}`,
  }))
}
