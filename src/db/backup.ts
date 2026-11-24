import { z } from 'zod'
import { db, USER_TABLES } from './schema'

export const BACKUP_APP = 'azure-learning-studio'
export const BACKUP_VERSION = 1
const MAX_SNAPSHOTS = 5

const iso = z.string().refine((s) => !Number.isNaN(Date.parse(s)), 'Invalid date')
const status = z.enum(['not-started', 'in-progress', 'completed', 'needs-review'])

const dataSchema = z.object({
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

const backupSchema = z.object({
  app: z.literal(BACKUP_APP),
  version: z.number().int().positive(),
  exportedAt: iso,
  data: dataSchema,
})

export type BackupData = z.infer<typeof dataSchema>
export type Backup = z.infer<typeof backupSchema>

export async function createBackup(): Promise<Backup> {
  const entries = await Promise.all(USER_TABLES.map(async (t) => [t, await db.table(t).toArray()] as const))
  return { app: BACKUP_APP, version: BACKUP_VERSION, exportedAt: new Date().toISOString(), data: Object.fromEntries(entries) as BackupData }
}

/** Upgrades older backup formats to the current one. Add a step here whenever BACKUP_VERSION increases. */
function migrateBackup(input: Record<string, unknown>): Record<string, unknown> {
  const version = typeof input.version === 'number' ? input.version : NaN
  if (version > BACKUP_VERSION) throw new Error(`This backup was created by a newer version of the app (format v${version}). Please update the app first.`)
  return input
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

export async function resetAllData(): Promise<void> {
  await saveSnapshot('Before reset')
  await db.transaction('rw', USER_TABLES.map((t) => db.table(t)), async () => {
    for (const t of USER_TABLES) await db.table(t).clear()
  })
}

export function backupFileName(d = new Date()): string {
  return `azure-learning-studio-backup-${d.toISOString().slice(0, 10)}.json`
}
