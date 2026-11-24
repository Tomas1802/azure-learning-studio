/**
 * Re-imports the course workbook into src/data/source/workbook.json.
 * Usage: npm run import:workbook [path/to/file.xlsx]
 * Only course content is regenerated; personal progress lives in IndexedDB and is never touched.
 */
import { writeFileSync } from 'node:fs'
import path from 'node:path'
import ExcelJS from 'exceljs'
import { parseWorkbook } from './parse-workbook'

const input = process.argv[2] ?? 'source/az104-plan.xlsx'
const output = 'src/data/source/workbook.json'

const wb = new ExcelJS.Workbook()
await wb.xlsx.readFile(input)
const { workbook, issues } = parseWorkbook(wb, path.basename(input))

for (const i of issues) {
  process.stderr.write(`[${i.level}] ${i.sheet}${i.row ? ` row ${i.row}` : ''}: ${i.message}\n`)
}
process.stdout.write(
  `Sheets: ${workbook.sheets.join(', ')}\nLessons: ${workbook.lessons.length}\nResources: ${workbook.resources.length}\nError-log entries: ${workbook.errorEntries.length}\n`,
)
if (issues.some((i) => i.level === 'error')) {
  process.stderr.write('Import aborted: fix the errors above.\n')
  process.exit(1)
}
writeFileSync(output, JSON.stringify(workbook, null, 2) + '\n')
process.stdout.write(`Wrote ${output}\n`)
