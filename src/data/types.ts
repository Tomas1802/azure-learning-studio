export type LessonStatus = 'not-started' | 'in-progress' | 'completed' | 'needs-review'
export type LessonKind = 'theory' | 'lab' | 'review' | 'assessment'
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

export interface Lesson {
  /** Stable ID derived from the workbook day number, e.g. "day-07". */
  id: string
  day: number
  moduleId: string
  title: string
  objective: string
  requirement: string
  /** True when the requirement may incur Azure charges or needs elevated access. */
  costWarning: boolean
  kind: LessonKind
  services: string[]
  estimatedMinutes: number
  primary: ResourceLink
  support: ResourceLink | null
  guide: string
  checklist: string[]
  knowledgeChecks: KnowledgeCheck[]
  /** Status recorded in the source workbook; used until the learner sets their own. */
  sourceStatus: LessonStatus
  source: { topic: string; objective: string; area: string; requirement: string; row: number }
}

export interface CourseModule {
  id: string
  number: number
  title: string
  description: string
  lessonIds: string[]
}

export interface LibraryResource extends ResourceLink {
  id: string
  description: string
  usedByDays: number[]
  fromResourcesSheet: boolean
}

export interface Course {
  title: string
  modules: CourseModule[]
  lessons: Lesson[]
  resources: LibraryResource[]
}
