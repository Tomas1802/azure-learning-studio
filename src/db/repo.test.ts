import { beforeEach, describe, expect, it } from 'vitest'
import { db, StudioDB, DB_NAME } from './schema'
import { addPracticeScore, recordQuizAttempt, recordSession, saveErrorEntry, saveNote, setLessonStatus, toggleChecklistItem, touchLesson } from './repo'

beforeEach(async () => {
  await Promise.all(db.tables.map((t) => t.clear()))
})

describe('lesson completion', () => {
  it('saves status and completion timestamp', async () => {
    const rec = await setLessonStatus('ai103-03', 'completed')
    expect(rec.status).toBe('completed')
    expect(Date.parse(rec.completedAt!)).not.toBeNaN()
    expect(rec.startedAt).toBeDefined()
    expect((await db.progress.get('ai103-03'))?.status).toBe('completed')
  })

  it('keeps the original completion time when re-marked, and clears it when reopened', async () => {
    const first = await setLessonStatus('ai103-03', 'completed')
    const again = await setLessonStatus('ai103-03', 'completed')
    expect(again.completedAt).toBe(first.completedAt)
    const reopened = await setLessonStatus('ai103-03', 'needs-review')
    expect(reopened.completedAt).toBeUndefined()
    expect(reopened.startedAt).toBe(first.startedAt)
  })

  it('rejects unknown lessons', async () => {
    await expect(setLessonStatus('ai103-99', 'completed')).rejects.toThrow('Unknown lesson')
  })

  it('touching a lesson moves it to In Progress but never completes it', async () => {
    await touchLesson('ai103-05')
    expect((await db.progress.get('ai103-05'))?.status).toBe('in-progress')
    await setLessonStatus('ai103-05', 'completed')
    await touchLesson('ai103-05')
    expect((await db.progress.get('ai103-05'))?.status).toBe('completed')
  })

  it('toggles checklist items', async () => {
    await toggleChecklistItem('ai103-02', 2)
    await toggleChecklistItem('ai103-02', 0)
    expect((await db.progress.get('ai103-02'))?.checklist).toEqual([0, 2])
    await toggleChecklistItem('ai103-02', 2)
    expect((await db.progress.get('ai103-02'))?.checklist).toEqual([0])
  })

  it('persists after the database is closed and reopened', async () => {
    await setLessonStatus('ai103-07', 'completed')
    await saveNote('ai103-07', 'Locks beat RBAC')
    db.close()
    const reopened = new StudioDB(DB_NAME)
    await reopened.open()
    expect((await reopened.progress.get('ai103-07'))?.status).toBe('completed')
    expect((await reopened.notes.get('ai103-07'))?.content).toBe('Locks beat RBAC')
    reopened.close()
    await db.open()
  })
})

describe('notes', () => {
  it('saves, updates, and removes empty notes', async () => {
    await saveNote('ai103-01', 'First')
    await saveNote('ai103-01', 'Second')
    expect((await db.notes.get('ai103-01'))?.content).toBe('Second')
    await saveNote('ai103-01', '   ')
    expect(await db.notes.get('ai103-01')).toBeUndefined()
  })
})

describe('study sessions, quizzes, scores, and mistakes', () => {
  it('records a session and marks the lesson in progress', async () => {
    await recordSession('ai103-04', new Date(Date.now() - 600_000), 600)
    const [s] = await db.sessions.toArray()
    expect(s.durationSec).toBe(600)
    expect(s.date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect((await db.progress.get('ai103-04'))?.status).toBe('in-progress')
    expect(await recordSession('ai103-04', new Date(), 0)).toBeUndefined()
    await expect(recordSession('ai103-04', new Date(), 13 * 3600)).rejects.toThrow()
  })

  it('validates quiz attempts and practice scores', async () => {
    await expect(recordQuizAttempt('ai103-02', 3, 2)).rejects.toThrow()
    await recordQuizAttempt('ai103-02', 2, 2)
    await expect(addPracticeScore({ name: 'MS', scorePercent: 120, takenAt: '2026-11-01', notes: '' })).rejects.toThrow('between 0 and 100')
    await addPracticeScore({ name: ' MS Practice ', scorePercent: 72, takenAt: '2026-11-01', notes: '' })
    expect((await db.scores.toArray())[0].name).toBe('MS Practice')
  })

  it('creates and updates mistake entries with validation', async () => {
    const base = {
      lessonId: 'ai103-28', moduleId: 'agents', topic: 'NSG priority', description: 'Picked higher number', cause: 'Confused order',
      correction: 'Lower number wins', reference: '', reviewOn: '', priority: 'high' as const, status: 'open' as const, notes: '',
    }
    await expect(saveErrorEntry({ ...base, topic: '' })).rejects.toThrow('Topic is required')
    const id = await saveErrorEntry(base)
    await saveErrorEntry({ ...base, status: 'resolved' }, id)
    const e = await db.errors.get(id)
    expect(e?.status).toBe('resolved')
    expect(e?.createdAt).toBeDefined()
  })
})
