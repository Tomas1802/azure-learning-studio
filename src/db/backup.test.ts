import { beforeEach, describe, expect, it } from 'vitest'
import { db } from './schema'
import { addPracticeScore, recordSession, saveErrorEntry, saveNote, setLessonStatus } from './repo'
import { createBackup, parseBackup, resetAllData, restoreBackup, restoreSnapshot } from './backup'

beforeEach(async () => {
  await Promise.all(db.tables.map((t) => t.clear()))
})

async function seed() {
  await setLessonStatus('ai103-01', 'completed')
  await saveNote('ai103-01', 'My note')
  await recordSession('ai103-02', new Date(), 1200)
  await addPracticeScore({ name: 'Baseline', scorePercent: 55, takenAt: '2026-11-02', notes: '' })
  await saveErrorEntry({ lessonId: null, moduleId: 'rag', topic: 'SAS', description: 'd', cause: '', correction: '', reference: '', reviewOn: '', priority: 'medium', status: 'open', notes: '' })
}

describe('backup and restore', () => {
  it('round-trips all personal data through JSON', async () => {
    await seed()
    const json = JSON.stringify(await createBackup())
    await resetAllData()
    expect(await db.progress.count()).toBe(0)
    await restoreBackup(parseBackup(json))
    expect((await db.progress.get('ai103-01'))?.status).toBe('completed')
    expect((await db.notes.get('ai103-01'))?.content).toBe('My note')
    expect(await db.sessions.count()).toBe(1)
    expect(await db.scores.count()).toBe(1)
    expect(await db.errors.count()).toBe(1)
  })

  it('rejects files that are not valid backups with readable errors', () => {
    expect(() => parseBackup('nope')).toThrow('not valid JSON')
    expect(() => parseBackup('{"app":"other"}')).toThrow('not an Azure Learning Studio backup')
    const bad = { app: 'azure-learning-studio', version: 1, exportedAt: new Date().toISOString(), data: { progress: [{ lessonId: 'ai103-01', status: 'done' }] } }
    expect(() => parseBackup(JSON.stringify(bad))).toThrow(/malformed at "data.progress.0/)
    expect(() => parseBackup(JSON.stringify({ ...bad, version: 99 }))).toThrow('newer version')
  })

  it('saves a snapshot before restoring so a restore can be undone', async () => {
    await seed()
    const current = await createBackup()
    await restoreBackup({ ...current, data: { ...current.data, progress: [], notes: [] } })
    expect(await db.progress.count()).toBe(0)
    const [snap] = await db.snapshots.toArray()
    expect(snap.reason).toBe('Before restore')
    await restoreSnapshot(snap.id!)
    expect((await db.progress.get('ai103-01'))?.status).toBe('completed')
  })
})

describe('AZ-104 (format v1) backups', () => {
  const v1 = {
    app: 'azure-learning-studio',
    version: 1,
    exportedAt: '2026-11-20T10:00:00.000Z',
    data: {
      progress: [{ lessonId: 'day-07', status: 'completed', checklist: [0], updatedAt: '2026-11-20T10:00:00.000Z', completedAt: '2026-11-20T10:00:00.000Z' }],
      notes: [{ lessonId: 'day-07', content: 'Locks beat RBAC', updatedAt: '2026-11-20T10:00:00.000Z' }],
      sessions: [], quizAttempts: [], scores: [], errors: [],
      prefs: [{ key: 'displayName', value: 'Learner' }],
    },
  }

  it('is converted into an archive entry instead of replacing AI-103 progress', async () => {
    await seed()
    const parsed = parseBackup(JSON.stringify(v1))
    expect(parsed.legacy).toBe(true)
    expect(parsed.version).toBe(2)
    await restoreBackup(parsed)
    expect((await db.progress.get('ai103-01'))?.status).toBe('completed')
    expect(await db.progress.get('day-07')).toBeUndefined()
    const [archive] = await db.archives.toArray()
    expect(archive.courseId).toBe('az-104')
    expect(archive.summary).toMatchObject({ progress: 1, notes: 1 })
    expect(JSON.parse(archive.payload).notes[0].content).toBe('Locks beat RBAC')
  })

  it('keeps archives when progress is reset', async () => {
    await restoreBackup(parseBackup(JSON.stringify(v1)))
    await seed()
    await resetAllData()
    expect(await db.progress.count()).toBe(0)
    expect(await db.archives.count()).toBe(1)
  })
})
