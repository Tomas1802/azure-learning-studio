import ExcelJS from 'exceljs'
import type { RawLesson, RawResource, RawErrorEntry, RawWorkbook, ImportIssue } from '../src/data/raw-types'

export const SHEETS = {
  plan: 'Plan diario',
  summary: 'Resumen',
  resources: 'Recursos',
  errors: 'Registro de errores',
} as const

const PLAN_HEADERS = ['Día', 'Área', 'Tema / recurso', 'Objetivo', 'Enlace principal', 'Enlace de apoyo / lab', 'Costo o requisito', 'Estado']
const RESOURCE_HEADERS = ['Tipo', 'Recurso', 'URL', 'Uso']
const ERROR_HEADERS = ['Día', 'Dominio', 'Pregunta / error', 'Causa', 'Respuesta correcta / fuente', 'Revisar día', 'Prioridad', 'Estado', 'Notas']

/** Normalizes ExcelJS cell values (hyperlinks, rich text, formulas) to plain trimmed strings. */
export function cellText(value: ExcelJS.CellValue): string {
  if (value == null) return ''
  if (typeof value === 'string') return value.trim()
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  if (value instanceof Date) return value.toISOString()
  if (typeof value === 'object') {
    if ('hyperlink' in value && typeof value.hyperlink === 'string') return value.hyperlink.trim()
    if ('richText' in value) return value.richText.map((r) => r.text).join('').trim()
    if ('result' in value) return cellText(value.result as ExcelJS.CellValue)
    if ('text' in value && typeof value.text === 'string') return value.text.trim()
  }
  return ''
}

function rowValues(ws: ExcelJS.Worksheet, rowNumber: number, width: number): string[] {
  const row = ws.getRow(rowNumber)
  return Array.from({ length: width }, (_, i) => cellText(row.getCell(i + 1).value))
}

function findHeaderRow(ws: ExcelJS.Worksheet, headers: string[]): number {
  for (let r = 1; r <= Math.min(ws.rowCount, 20); r++) {
    const vals = rowValues(ws, r, headers.length)
    if (headers.every((h, i) => vals[i] === h)) return r
  }
  return -1
}

export function isValidUrl(value: string): boolean {
  try {
    const u = new URL(value)
    return u.protocol === 'https:' || u.protocol === 'http:'
  } catch {
    return false
  }
}

export function parseWorkbook(wb: ExcelJS.Workbook, sourceFile: string): { workbook: RawWorkbook; issues: ImportIssue[] } {
  const issues: ImportIssue[] = []
  const sheetNames = wb.worksheets.map((w) => w.name)
  for (const required of Object.values(SHEETS)) {
    if (!sheetNames.includes(required)) issues.push({ level: 'error', sheet: required, message: `Missing sheet "${required}"` })
  }

  const lessons: RawLesson[] = []
  const plan = wb.getWorksheet(SHEETS.plan)
  if (plan) {
    const header = findHeaderRow(plan, PLAN_HEADERS)
    if (header < 0) issues.push({ level: 'error', sheet: SHEETS.plan, message: 'Header row not found' })
    else {
      for (let r = header + 1; r <= plan.rowCount; r++) {
        const [day, area, topic, objective, primaryUrl, supportUrl, requirement, status] = rowValues(plan, r, 8)
        if (!day && !topic) continue
        const lesson: RawLesson = { day: Number(day), area, topic, objective, primaryUrl, supportUrl, requirement, status, sourceRow: r }
        const where = { sheet: SHEETS.plan, row: r }
        if (!Number.isInteger(lesson.day) || lesson.day < 1) issues.push({ level: 'error', ...where, message: `Invalid day "${day}"` })
        for (const [field, val] of Object.entries({ area, topic, objective, requirement, status })) {
          if (!val) issues.push({ level: 'error', ...where, message: `Missing ${field}` })
        }
        if (!isValidUrl(primaryUrl)) issues.push({ level: 'error', ...where, message: `Malformed primary URL "${primaryUrl}"` })
        if (supportUrl && !isValidUrl(supportUrl)) issues.push({ level: 'error', ...where, message: `Malformed support URL "${supportUrl}"` })
        lessons.push(lesson)
      }
    }
  }

  const days = lessons.map((l) => l.day)
  const dupes = days.filter((d, i) => days.indexOf(d) !== i)
  if (dupes.length) issues.push({ level: 'error', sheet: SHEETS.plan, message: `Duplicate days: ${[...new Set(dupes)].join(', ')}` })
  days.forEach((d, i) => {
    if (d !== i + 1) issues.push({ level: 'warning', sheet: SHEETS.plan, message: `Day ${d} found at position ${i + 1}; sequence is not contiguous` })
  })

  const resources: RawResource[] = []
  const res = wb.getWorksheet(SHEETS.resources)
  if (res) {
    const header = findHeaderRow(res, RESOURCE_HEADERS)
    if (header < 0) issues.push({ level: 'error', sheet: SHEETS.resources, message: 'Header row not found' })
    else {
      for (let r = header + 1; r <= res.rowCount; r++) {
        const [type, name, url, usage] = rowValues(res, r, 4)
        if (!type && !name && !url) continue
        if (!isValidUrl(url)) issues.push({ level: 'error', sheet: SHEETS.resources, row: r, message: `Malformed URL "${url}"` })
        resources.push({ type, name, url, usage, sourceRow: r })
      }
    }
  }

  const errorEntries: RawErrorEntry[] = []
  const err = wb.getWorksheet(SHEETS.errors)
  if (err) {
    const header = findHeaderRow(err, ERROR_HEADERS)
    if (header < 0) issues.push({ level: 'error', sheet: SHEETS.errors, message: 'Header row not found' })
    else {
      for (let r = header + 1; r <= err.rowCount; r++) {
        const [day, domain, question, cause, answer, reviewDay, priority, status, notes] = rowValues(err, r, 9)
        if (![day, domain, question, cause, answer].some(Boolean)) continue
        errorEntries.push({ day, domain, question, cause, answer, reviewDay, priority, status, notes, sourceRow: r })
      }
    }
  }

  return {
    workbook: { sourceFile, sheets: sheetNames, lessons, resources, errorEntries },
    issues,
  }
}
