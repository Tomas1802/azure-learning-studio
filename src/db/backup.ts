import { z } from 'zod'
import { db, USER_TABLES } from './schema'

export const BACKUP_APP = 'azure-learning-studio'
export const BACKUP_VERSION = 2
const MAX_SNAPSHOTS = 5

const iso = z.string().refine((s) => !Number.isNaN(Date.parse(s)), 'Invalid date')
const status = z.enum(['not-started', 'in-progress', 'completed', 'needs-review'])

/** Personal-data tables as they existed in format v1 (and still do, minus archives). */
const v1DataSchema = z.object({
  progress: z.array(z.object({
    lessonId: z.string(), status, startedAt: iso.optional(), completedAt: iso.optional(),
    checklist: z.array(z.number().int().nonnegative()), updatedAt: iso,
  })),
  notes: z.array(z.object({ lessonId: z.string(), content: z.string(), updatedAt: iso })),
  sessions: z.array(z.object({
    id: z.number().int().optional(), lessonId: z.string(), startedAt: iso, endedAt: iso,
    durationSec: z.number().nonnegative(), date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  })),
  quizAttempts: z.array(z.object({
    id: z.number().int().optional(), lessonId: z.string(), correct: z.number().int().nonnegative(),
    total: z.number().int().positive(), answeredAt: iso,
  })),
  scores: z.array(z.object({
    id: z.number().int().optional(), name: z.string(), scorePercent: z.number().min(0).max(100), takenAt: iso, notes: z.string(),
  })),
  errors: z.array(z.object({
    id: z.number().int().optional(), lessonId: z.string().nullable(), moduleId: z.string().nullable(),
    topic: z.string(), description: z.string(), cause: z.string(), correction: z.string(), reference: z.string(),
    reviewOn: z.string(), priority: z.enum(['high', 'medium', 'low']), status: z.enum(['open', 'reviewing', 'resolved']),
    notes: z.string(), createdAt: iso, updatedAt: iso,
  })),
  prefs: z.array(z.object({ key: z.string(), value: z.unknown() })),
})

const archiveSchema = z.object({
  id: z.number().int().optional(),
  courseId: z.string(),
  title: z.string(),
  createdAt: iso,
  summary: z.record(z.string(), z.number()),
  payload: z.string(),
})

const dataSchema = v1DataSchema.extend({ archives: z.array(archiveSchema) })

const backupSchema = z.object({
  app: z.literal(BACKUP_APP),
  version: z.number().int().positive(),
  exportedAt: iso,
  data: dataSchema,
  /** Set when the file was a v1 (AZ-104) backup: restoring adds it to the archive instead of replacing data. */
  legacy: z.boolean().optional(),
})

export type BackupData = z.infer<typeof dataSchema>
export type Backup = z.infer<typeof backupSchema>

export async function createBackup(): Promise<Backup> {
  const entries = await Promise.all(USER_TABLES.map(async (t) => [t, await db.table(t).toArray()] as const))
  return { app: BACKUP_APP, version: BACKUP_VERSION, exportedAt: new Date().toISOString(), data: Object.fromEntries(entries) as BackupData }
}

/**
 * Upgrades older backup formats to the current one. Add a step whenever BACKUP_VERSION increases.
 * v1 → v2: v1 files hold AZ-104 progress, so their contents become a single archive entry.
 */
function migrateBackup(input: Record<string, unknown>): Record<string, unknown> {
  const version = typeof input.version === 'number' ? input.version : NaN
  if (version > BACKUP_VERSION) throw new Error(`This backup was created by a newer version of the app (format v${version}). Please update the app first.`)
  if (version !== 1) return input
  const v1 = v1DataSchema.safeParse(input.data)
  if (!v1.success) {
    const issue = v1.error.issues[0]
    throw new Error(`Backup is malformed at "data.${issue.path.join('.')}": ${issue.message}`)
  }
  const { prefs: _prefs, ...courseData } = v1.data
  return {
    ...input,
    version: BACKUP_VERSION,
    legacy: true,
    data: {
      progress: [], notes: [], sessions: [], quizAttempts: [], scores: [], errors: [], prefs: [],
      archives: [{
        courseId: 'az-104',
        title: 'AZ-104: Microsoft Azure Administrator (imported backup)',
        createdAt: typeof input.exportedAt === 'string' ? input.exportedAt : new Date().toISOString(),
        summary: Object.fromEntries(Object.entries(courseData).map(([k, v]) => [k, v.length])),
        payload: JSON.stringify(courseData),
      }],
    },
  }
}

/** Parses and validates untrusted backup JSON. Throws a readable error describing the first problem. */
export function parseBackup(json: string): Backup {
  let raw: unknown
  try {
    raw = JSON.parse(json)
  } catch {
    throw new Error('The file is not valid JSON.')
  }
  if (typeof raw !== 'object' || raw === null || (raw as { app?: unknown }).app !== BACKUP_APP) {
    throw new Error('This file is not an Azure Learning Studio backup.')
  }
  const result = backupSchema.safeParse(migrateBackup(raw as Record<string, unknown>))
  if (!result.success) {
    const issue = result.error.issues[0]
    throw new Error(`Backup is malformed at "${issue.path.join('.')}": ${issue.message}`)
  }
  return result.data
}

export async function saveSnapshot(reason: string): Promise<void> {
  const payload = JSON.stringify(await createBackup())
  await db.transaction('rw', db.snapshots, async () => {
    await db.snapshots.add({ createdAt: new Date().toISOString(), reason, payload })
    const all = await db.snapshots.orderBy('createdAt').primaryKeys()
    if (all.length > MAX_SNAPSHOTS) await db.snapshots.bulkDelete(all.slice(0, all.length - MAX_SNAPSHOTS))
  })
}

/** Replaces all personal data with the backup contents in a single transaction. A snapshot of the current data is saved first. */
export async function restoreBackup(backup: Backup): Promise<void> {
  await saveSnapshot('Before restore')
  if (backup.legacy) {
    // A v1 (AZ-104) file: keep current AI-103 data and add the old course as an archive.
    await db.archives.bulkAdd(backup.data.archives.map(({ id: _id, ...a }) => a))
    return
  }
  const tables = USER_TABLES.map((t) => db.table(t))
  await db.transaction('rw', tables, async () => {
    for (const t of USER_TABLES) {
      await db.table(t).clear()
      await db.table(t).bulkPut(backup.data[t])
    }
  })
}

export async function restoreSnapshot(id: number): Promise<void> {
  const snap = await db.snapshots.get(id)
  if (!snap) throw new Error('Snapshot not found')
  await restoreBackup(parseBackup(snap.payload))
}

/** Erases active-course data only. Archived courses are kept; a snapshot is saved first. */
export async function resetAllData(): Promise<void> {
  await saveSnapshot('Before reset')
  const active = USER_TABLES.filter((t) => t !== 'archives')
  await db.transaction('rw', active.map((t) => db.table(t)), async () => {
    for (const t of active) await db.table(t).clear()
  })
}

/** Parsed contents of an archive entry, for display and download. */
export interface ArchiveContents {
  progress: { lessonId: string; status: string; completedAt?: string }[]
  notes: { lessonId: string; content: string; updatedAt: string }[]
  sessions: { durationSec: number }[]
  scores: { name: string; scorePercent: number; takenAt: string }[]
  errors: { topic: string; description: string; status: string }[]
}

export function readArchive(payload: string): ArchiveContents {
  const p = JSON.parse(payload) as Partial<ArchiveContents>
  return { progress: p.progress ?? [], notes: p.notes ?? [], sessions: p.sessions ?? [], scores: p.scores ?? [], errors: p.errors ?? [] }
}

export function backupFileName(d = new Date()): string {
  return `azure-learning-studio-backup-${d.toISOString().slice(0, 10)}.json`
}
