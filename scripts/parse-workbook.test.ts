// @vitest-environment node
import { readFileSync } from 'node:fs'
import ExcelJS from 'exceljs'
import { describe, expect, it } from 'vitest'
import { parseWorkbook } from './parse-workbook'

const committed = JSON.parse(readFileSync('src/data/source/workbook.json', 'utf8'))

describe('parseWorkbook', () => {
  it('imports all 45 lessons from the real workbook without issues', async () => {
    const wb = new ExcelJS.Workbook()
    await wb.xlsx.readFile('source/az104-plan.xlsx')
    const { workbook, issues } = parseWorkbook(wb, 'az104-plan.xlsx')
    expect(issues).toEqual([])
    expect(workbook.sheets).toEqual(['Plan diario', 'Resumen', 'Recursos', 'Registro de errores'])
    expect(workbook.lessons).toHaveLength(45)
    expect(workbook.lessons.map((l) => l.day)).toEqual(Array.from({ length: 45 }, (_, i) => i + 1))
    expect(workbook.resources).toHaveLength(12)
  })

  it('matches the committed workbook.json (re-run npm run import:workbook if this fails)', async () => {
    const wb = new ExcelJS.Workbook()
    await wb.xlsx.readFile('source/az104-plan.xlsx')
    expect(parseWorkbook(wb, 'az104-plan.xlsx').workbook).toEqual(committed)
  })

  it('reports missing fields, malformed URLs, and duplicate days', () => {
    const wb = new ExcelJS.Workbook()
    const ws = wb.addWorksheet('Plan diario')
    ws.addRow(['Día', 'Área', 'Tema / recurso', 'Objetivo', 'Enlace principal', 'Enlace de apoyo / lab', 'Costo o requisito', 'Estado'])
    ws.addRow([1, 'Identidades', 'Tema', '', 'not a url', '', 'Gratis', 'Pendiente'])
    ws.addRow([1, 'Identidades', 'Tema', 'Obj', 'https://example.com', 'ftp://x', 'Gratis', 'Pendiente'])
    const msgs = parseWorkbook(wb, 'x.xlsx').issues.map((i) => i.message)
    expect(msgs).toEqual(expect.arrayContaining([
      'Missing sheet "Recursos"',
      'Missing objective',
      'Malformed primary URL "not a url"',
      'Malformed support URL "ftp://x"',
      'Duplicate days: 1',
    ]))
  })
})
