export type LessonStatus = 'not-started' | 'in-progress' | 'completed' | 'needs-review'
export type LessonKind = 'theory' | 'lab' | 'project' | 'review' | 'assessment'
export type ResourceCategory =
  | 'microsoft-learn'
  | 'official-labs'
  | 'documentation'
  | 'video'
  | 'practice-exams'
  | 'supplementary'

export interface ResourceLink {
  url: string
  title: string
  category: ResourceCategory
}

export interface KnowledgeCheck {
  question: string
  options: string[]
  answer: number
  explanation: string
}

export type ChargeLevel = 'none' | 'low' | 'moderate' | 'high'

/** What a hands-on lab needs, what it may cost, and how to undo it. */
export interface LabRequirements {
  azureResources: string[]
  permissions: string
  charges: ChargeLevel
  chargeNote: string
  freeAlternative: string
  cleanup: string
}

export interface HandsOnTask {
  summary: string
  steps: string[]
  outcome: string
}

/** Authoring shape for one study session. Course-wide fields (ids, checklist, library) are derived by buildCourse. */
export interface LessonDefinition {
  day: number
  moduleId: string
  title: string
  objective: string
  kind: LessonKind
  services: string[]
  skills: string[]
  projectId?: string
  guide: string
  theory: string[]
  resources: ResourceLink[]
  task: HandsOnTask
  lab: LabRequirements | null
  dotnet?: string
  checks?: KnowledgeCheck[]
}

export interface Lesson extends Omit<LessonDefinition, 'checks' | 'projectId'> {
  /** Stable ID derived from the course code and day, e.g. "ai103-07". Progress is stored against it. */
  id: string
  projectId: string | null
  estimatedMinutes: number
  primary: ResourceLink
  checklist: string[]
  knowledgeChecks: KnowledgeCheck[]
  costWarning: boolean
  requirement: string
}

export interface CourseModule {
  id: string
  number: number
  title: string
  description: string
  domains: string[]
  lessonIds: string[]
}

export interface ModuleDefinition {
  id: string
  title: string
  description: string
  domains: string[]
}

export interface SkillGroup {
  id: string
  title: string
}

export interface ExamDomain {
  id: string
  title: string
  weight: string
  skills: SkillGroup[]
}

export interface Project {
  id: string
  number: number
  title: string
  summary: string
}

export interface CertificationMeta {
  code: string
  examTitle: string
  certification: string
  tagline: string
  description: string
  skillsAsOf: string
  passingScore: number
  durationMinutes: number
  links: {
    certification: string
    studyGuide: string
    practiceAssessment: string
    sandbox: string
    course: string
    examPrepVideo: string
  }
  domains: ExamDomain[]
}

export interface Milestone {
  code: string
  certification: string
  examTitle: string
  level: string
  url: string
  studyGuideUrl: string
  prerequisite: string
  domains: { title: string; weight: string }[]
  summary: string
  bridgeTopics: string[]
}

export interface LibraryResource extends ResourceLink {
  id: string
  description: string
  usedByDays: number[]
  featured: boolean
}

export interface Course {
  meta: CertificationMeta
  modules: CourseModule[]
  lessons: Lesson[]
  resources: LibraryResource[]
  projects: Project[]
  next: Milestone
}

export interface CourseIssue {
  level: 'error' | 'warning'
  where: string
  message: string
}
