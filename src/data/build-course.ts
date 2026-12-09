import type {
  CertificationMeta,
  Course,
  CourseIssue,
  Lesson,
  LessonDefinition,
  LibraryResource,
  Milestone,
  ModuleDefinition,
  Project,
  ResourceLink,
} from './types'

export const MIN_DEBRIEF = 3
export const LESSON_MINUTES = 90

/** Hosts course links may point to. Anything else is reported, so a typo or guessed URL can't slip in. */
const ALLOWED_HOSTS = ['learn.microsoft.com', 'microsoftlearning.github.io', 'aka.ms', 'github.com']

export interface CourseDefinition {
  meta: CertificationMeta
  modules: ModuleDefinition[]
  lessons: LessonDefinition[]
  projects: Project[]
  next: Milestone
}

export const lessonIdFor = (code: string, day: number): string => `${code.toLowerCase().replace(/[^a-z0-9]/g, '')}-${String(day).padStart(2, '0')}`

function checkUrl(url: string, where: string, issues: CourseIssue[]): void {
  try {
    const u = new URL(url)
    if (u.protocol !== 'https:') issues.push({ level: 'error', where, message: `Non-HTTPS URL ${url}` })
    if (!ALLOWED_HOSTS.includes(u.hostname)) issues.push({ level: 'error', where, message: `Unexpected host in ${url}` })
  } catch {
    issues.push({ level: 'error', where, message: `Malformed URL "${url}"` })
  }
}

/** Validates the authored course and derives lessons, modules, and the resource library. Pure: no I/O. */
export function buildCourse(def: CourseDefinition): { course: Course; issues: CourseIssue[] } {
  const issues: CourseIssue[] = []
  const moduleIds = new Set(def.modules.map((m) => m.id))
  const domainIds = new Set(def.meta.domains.map((d) => d.id))
  const skillIds = new Set(def.meta.domains.flatMap((d) => d.skills.map((s) => s.id)))
  const projectIds = new Set(def.projects.map((p) => p.id))
  const coveredSkills = new Set<string>()

  def.lessons.forEach((l, i) => {
    const where = `Day ${l.day}`
    if (l.day !== i + 1) issues.push({ level: 'error', where, message: `Expected day ${i + 1}; days must be contiguous and ordered` })
    if (!moduleIds.has(l.moduleId)) issues.push({ level: 'error', where, message: `Unknown module "${l.moduleId}"` })
    if (l.projectId && !projectIds.has(l.projectId)) issues.push({ level: 'error', where, message: `Unknown project "${l.projectId}"` })
    for (const s of l.skills) {
      if (!skillIds.has(s)) issues.push({ level: 'error', where, message: `Unknown exam skill "${s}"` })
      coveredSkills.add(s)
    }
    if (!l.title.trim() || !l.objective.trim()) issues.push({ level: 'error', where, message: 'Missing title or objective' })
    if (l.resources.length === 0) issues.push({ level: 'error', where, message: 'Lesson has no resources' })
    if (l.theory.length === 0) issues.push({ level: 'error', where, message: 'Lesson has no theory' })
    if (l.task.steps.length === 0 || !l.task.outcome.trim()) issues.push({ level: 'error', where, message: 'Hands-on task needs steps and an expected outcome' })
    if (l.kind !== 'assessment' && (l.checks?.length ?? 0) < MIN_DEBRIEF) issues.push({ level: 'error', where, message: `Exam debrief needs at least ${MIN_DEBRIEF} questions` })
    l.resources.forEach((r) => checkUrl(r.url, where, issues))
    l.checks?.forEach((q, qi) => {
      if (q.answer < 0 || q.answer >= q.options.length) issues.push({ level: 'error', where, message: `Knowledge check ${qi + 1} has an invalid answer index` })
    })
  })

  for (const m of def.modules) {
    for (const d of m.domains) if (!domainIds.has(d)) issues.push({ level: 'error', where: `Module ${m.id}`, message: `Unknown domain "${d}"` })
  }
  for (const id of skillIds) {
    if (!coveredSkills.has(id)) issues.push({ level: 'error', where: 'Exam coverage', message: `No lesson covers skill "${id}"` })
  }
  Object.values(def.meta.links).forEach((u) => checkUrl(u, 'Certification links', issues))

  const lessons: Lesson[] = def.lessons.map(({ checks, projectId, ...l }) => ({
    ...l,
    id: lessonIdFor(def.meta.code, l.day),
    projectId: projectId ?? null,
    estimatedMinutes: LESSON_MINUTES,
    primary: l.resources[0],
    checklist: l.task.steps,
    knowledgeChecks: checks ?? [],
    costWarning: (l.lab?.charges ?? 'none') !== 'none',
    requirement: l.lab ? l.lab.chargeNote : 'No Azure resources required',
  }))

  const modules = def.modules.map((m, i) => ({
    ...m,
    number: i + 1,
    lessonIds: lessons.filter((l) => l.moduleId === m.id).map((l) => l.id),
  }))
  for (const m of modules) if (m.lessonIds.length === 0) issues.push({ level: 'error', where: `Module ${m.id}`, message: 'Module has no lessons' })

  return {
    course: { meta: def.meta, modules, lessons, resources: buildLibrary(def.meta, lessons), projects: def.projects, next: def.next },
    issues,
  }
}

function buildLibrary(meta: CertificationMeta, lessons: Lesson[]): LibraryResource[] {
  const byUrl = new Map<string, LibraryResource>()
  const add = (link: ResourceLink, day: number | null, featured: boolean) => {
    const existing = byUrl.get(link.url)
    if (existing) {
      if (day !== null && !existing.usedByDays.includes(day)) existing.usedByDays.push(day)
      return
    }
    byUrl.set(link.url, { ...link, id: `res-${byUrl.size + 1}`, description: '', usedByDays: day === null ? [] : [day], featured })
  }
  const official: ResourceLink[] = [
    { url: meta.links.certification, title: `${meta.code} certification page`, category: 'documentation' },
    { url: meta.links.studyGuide, title: `Official ${meta.code} study guide`, category: 'documentation' },
    { url: meta.links.practiceAssessment, title: `Microsoft Practice Assessment for ${meta.code} (free)`, category: 'practice-exams' },
    { url: meta.links.sandbox, title: 'Microsoft Exam Sandbox (exam interface demo)', category: 'practice-exams' },
    { url: meta.links.course, title: `Official course ${meta.code}T00`, category: 'microsoft-learn' },
    { url: meta.links.examPrepVideo, title: `${meta.code} Exam Prep video (Microsoft)`, category: 'video' },
  ]
  official.forEach((r) => add(r, null, true))
  for (const l of lessons) for (const r of l.resources) add(r, l.day, false)
  return [...byUrl.values()].map((r) => ({
    ...r,
    description: r.usedByDays.length
      ? `Used in ${r.usedByDays.length > 1 ? 'Days' : 'Day'} ${r.usedByDays.join(', ')}`
      : 'Official certification resource',
  }))
}
