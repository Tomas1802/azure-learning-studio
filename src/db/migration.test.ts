import Dexie from 'dexie'
import { describe, expect, it } from 'vitest'
import { StudioDB } from './schema'

/** Opens a database exactly as the AZ-104 release (schema v1) created it. */
async function seedV1(name: string) {
  const v1 = new Dexie(name)
  v1.version(1).stores({
    progress: 'lessonId, status, completedAt',
    notes: 'lessonId, updatedAt',
    sessions: '++id, lessonId, date',
    quizAttempts: '++id, lessonId',
    scores: '++id, takenAt',
    errors: '++id, lessonId, moduleId, status, priority',
    prefs: 'key',
    snapshots: '++id, createdAt',
  })
  const ts = '2026-11-20T10:00:00.000Z'
  await v1.table('progress').bulkPut([
    { lessonId: 'day-02', status: 'completed', checklist: [0], updatedAt: ts, completedAt: ts },
    { lessonId: 'day-05', status: 'in-progress', checklist: [], updatedAt: ts },
  ])
  await v1.table('notes').put({ lessonId: 'day-02', content: 'Tenant = identity boundary', updatedAt: ts })
  await v1.table('sessions').add({ lessonId: 'day-02', startedAt: ts, endedAt: ts, durationSec: 1800, date: '2026-11-20' })
  await v1.table('quizAttempts').add({ lessonId: 'day-02', correct: 2, total: 2, answeredAt: ts })
  await v1.table('scores').add({ name: 'MS Practice', scorePercent: 61, takenAt: '2026-11-19', notes: '' })
  await v1.table('errors').bulkAdd([
    { lessonId: 'day-28', moduleId: 'networking', topic: 'NSG', description: 'x', cause: '', correction: '', reference: '', reviewOn: '', priority: 'high', status: 'open', notes: '', createdAt: ts, updatedAt: ts },
    { lessonId: null, moduleId: 'storage', topic: 'SAS', description: 'y', cause: '', correction: '', reference: '', reviewOn: '', priority: 'low', status: 'open', notes: '', createdAt: ts, updatedAt: ts },
  ])
  await v1.table('prefs').bulkPut([{ key: 'displayName', value: 'Learner' }, { key: 'activeTimer', value: { lessonId: 'day-05', startedAt: ts, accumulatedMs: 0, runningSince: null } }])
  v1.close()
}

describe('schema v1 → v2 migration (AZ-104 → AI-103)', () => {
  it('moves every AZ-104 record into an archive without losing anything', async () => {
    const name = `migration-test-${Date.now()}`
    await seedV1(name)
    const db = new StudioDB(name)
    await db.open()

    expect(await db.progress.count()).toBe(0)
    expect(await db.notes.count()).toBe(0)
    expect(await db.sessions.count()).toBe(0)
    expect(await db.quizAttempts.count()).toBe(0)
    expect(await db.scores.count()).toBe(0)
    expect(await db.errors.count()).toBe(0)
    expect(await db.prefs.get('activeTimer')).toBeUndefined()
    expect((await db.prefs.get('displayName'))?.value).toBe('Learner')

    const archives = await db.archives.toArray()
    expect(archives).toHaveLength(1)
    expect(archives[0].summary).toEqual({ progress: 2, notes: 1, sessions: 1, quizAttempts: 1, scores: 1, errors: 2 })
    const payload = JSON.parse(archives[0].payload)
    expect(payload.notes[0].content).toBe('Tenant = identity boundary')
    expect(payload.sessions[0].durationSec).toBe(1800)
    db.close()
    await Dexie.delete(name)
  })

  it('creates no archive for a fresh install', async () => {
    const name = `fresh-test-${Date.now()}`
    const db = new StudioDB(name)
    await db.open()
    expect(await db.archives.count()).toBe(0)
    db.close()
    await Dexie.delete(name)
  })
})
