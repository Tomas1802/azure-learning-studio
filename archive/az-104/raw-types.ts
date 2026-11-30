/** Verbatim (Spanish) rows extracted from the source workbook by scripts/import-workbook.ts. */
export interface RawLesson {
  day: number
  area: string
  topic: string
  objective: string
  primaryUrl: string
  supportUrl: string
  requirement: string
  status: string
  sourceRow: number
}

export interface RawResource {
  type: string
  name: string
  url: string
  usage: string
  sourceRow: number
}

export interface RawErrorEntry {
  day: string
  domain: string
  question: string
  cause: string
  answer: string
  reviewDay: string
  priority: string
  status: string
  notes: string
  sourceRow: number
}

export interface RawWorkbook {
  sourceFile: string
  sheets: string[]
  lessons: RawLesson[]
  resources: RawResource[]
  errorEntries: RawErrorEntry[]
}

export interface ImportIssue {
  level: 'error' | 'warning'
  sheet: string
  row?: number
  message: string
}
