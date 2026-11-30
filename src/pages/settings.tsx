import { useLiveQuery } from 'dexie-react-hooks'
import { Archive, CheckCircle2, Database, Download, History, Monitor, Moon, RotateCcw, Sun, TriangleAlert, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { ArchivedCourses } from '@/components/archived-courses'
import { PageHeader, Panel } from '@/components/common'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { course, courseIssues } from '@/data/course'
import { backupFileName, createBackup, parseBackup, resetAllData, restoreBackup, restoreSnapshot, type Backup } from '@/db/backup'
import { setPref } from '@/db/repo'
import { db } from '@/db/schema'
import { useTheme, type Theme } from '@/hooks/theme'
import { usePref, useStudioData } from '@/hooks/use-studio'
import { cn } from '@/lib/utils'

const MAX_IMPORT_BYTES = 20 * 1024 * 1024

async function downloadBackup() {
  try {
    const backup = await createBackup()
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = backupFileName()
    a.click()
    URL.revokeObjectURL(url)
    await setPref('lastBackupAt', new Date().toISOString())
    toast.success('Backup downloaded', { description: a.download })
  } catch (e) {
    toast.error('Backup failed', { description: e instanceof Error ? e.message : String(e) })
  }
}

function summarize(b: Backup) {
  const d = b.data
  return `${d.progress.length} lesson records, ${d.notes.length} notes, ${d.sessions.length} study sessions, ${d.errors.length} mistakes, ${d.scores.length} practice scores, ${d.archives.length} archived courses`
}

export function SettingsPage() {
  const { theme, setTheme } = useTheme()
  const name = usePref<string>('displayName', '')
  const lastBackup = usePref<string | null>('lastBackupAt', null)
  const { progress, notes, sessions, errors, scores } = useStudioData()
  const snapshots = useLiveQuery(() => db.snapshots.orderBy('createdAt').reverse().toArray(), []) ?? []
  const fileRef = useRef<HTMLInputElement>(null)
  const [pending, setPending] = useState<Backup | null>(null)
  const [importError, setImportError] = useState<string | null>(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const [nameDraft, setNameDraft] = useState<string | null>(null)

  const onFile = async (file: File | undefined) => {
    setImportError(null)
    setPending(null)
    if (!file) return
    if (file.size > MAX_IMPORT_BYTES) return setImportError('This file is too large to be a backup (over 20 MB).')
    try {
      setPending(parseBackup(await file.text()))
    } catch (e) {
      setImportError(e instanceof Error ? e.message : String(e))
    } finally {
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const confirmRestore = async () => {
    if (!pending) return
    try {
      await restoreBackup(pending)
      setPending(null)
      toast.success(pending.legacy ? 'Added to Archived courses' : 'Progress restored', { description: 'A snapshot of your previous data was saved below.' })
    } catch (e) {
      toast.error('Restore failed — your data was not changed', { description: e instanceof Error ? e.message : String(e) })
    }
  }

  const themes: { id: Theme; label: string; icon: typeof Sun }[] = [
    { id: 'light', label: 'Light', icon: Sun },
    { id: 'dark', label: 'Dark', icon: Moon },
    { id: 'system', label: 'System', icon: Monitor },
  ]

  return (
    <div className="mx-auto max-w-3xl space-y-4 px-4 py-8 sm:px-6 animate-in fade-in-0 duration-300">
      <PageHeader eyebrow="Settings" title="Preferences & backup" description="All data is stored locally in this browser's IndexedDB. No account, no server." />

      <Panel title="Profile & appearance">
        <form
          className="flex items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            void setPref('displayName', (nameDraft ?? name).trim().slice(0, 40))
            setNameDraft(null)
            toast.success('Name saved')
          }}
        >
          <div className="flex-1 space-y-1.5">
            <Label htmlFor="name" className="text-xs">Display name</Label>
            <Input id="name" value={nameDraft ?? name} onChange={(e) => setNameDraft(e.target.value)} maxLength={40} placeholder="Your name" />
          </div>
          <Button type="submit" variant="outline">Save</Button>
        </form>
        <div className="mt-5">
          <p className="mb-1.5 text-xs font-medium">Theme</p>
          <div className="inline-flex rounded-xl border bg-muted/50 p-1" role="radiogroup" aria-label="Theme">
            {themes.map(({ id, label, icon: Icon }) => (
              <button key={id} role="radio" aria-checked={theme === id} onClick={() => setTheme(id)} className={cn('flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm', theme === id ? 'bg-card font-medium shadow-sm' : 'text-muted-foreground hover:text-foreground')}>
                <Icon className="size-4" /> {label}
              </button>
            ))}
          </div>
        </div>
      </Panel>

      <Panel title="Backup" description={lastBackup ? `Last backup: ${new Date(lastBackup).toLocaleString()}` : 'You have not downloaded a backup yet.'}>
        <p className="mb-4 text-sm text-muted-foreground">
          Browser data can be lost if site data is cleared. Download a backup regularly and keep it somewhere safe (for example OneDrive).
        </p>
        <dl className="mb-4 grid grid-cols-2 gap-2 text-xs sm:grid-cols-5">
          {[['Lessons', progress.length], ['Notes', notes.length], ['Sessions', sessions.length], ['Mistakes', errors.length], ['Scores', scores.length]].map(([k, v]) => (
            <div key={k} className="rounded-lg bg-muted/50 px-3 py-2"><dt className="text-muted-foreground">{k}</dt><dd className="tabular font-medium">{v}</dd></div>
          ))}
        </dl>
        <Button onClick={() => void downloadBackup()}><Download data-icon="inline-start" /> Download backup (JSON)</Button>
      </Panel>

      <Panel title="Restore from backup" description="Replaces all current progress with the contents of a backup file.">
        <input ref={fileRef} type="file" accept="application/json,.json" className="sr-only" id="restore-file" onChange={(e) => void onFile(e.target.files?.[0])} />
        <Button variant="outline" onClick={() => fileRef.current?.click()}><Upload data-icon="inline-start" /> Choose backup file…</Button>
        {importError && <p className="mt-3 flex items-start gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert"><TriangleAlert className="mt-0.5 size-4 shrink-0" />{importError}</p>}
        {pending && pending.legacy && (
          <div className="mt-4 rounded-xl border bg-accent/40 p-4 text-sm">
            <p className="font-medium">AZ-104 backup from {new Date(pending.exportedAt).toLocaleString()}</p>
            <p className="mt-1 text-muted-foreground">This backup was made before the switch to AI-103. It will be added to Archived courses. Your current AI-103 progress isn't changed.</p>
            <div className="mt-3 flex gap-2">
              <Button onClick={() => void confirmRestore()}>Add to archive</Button>
              <Button variant="ghost" onClick={() => setPending(null)}>Cancel</Button>
            </div>
          </div>
        )}
        {pending && !pending.legacy && (
          <div className="mt-4 rounded-xl border border-warning/40 bg-warning/8 p-4 text-sm">
            <p className="font-medium">Backup from {new Date(pending.exportedAt).toLocaleString()}</p>
            <p className="mt-1 text-muted-foreground">{summarize(pending)}.</p>
            <p className="mt-2 text-xs text-muted-foreground">Your current data will be replaced. A snapshot of it is saved automatically first, so you can undo this.</p>
            <div className="mt-3 flex gap-2">
              <Button onClick={() => void confirmRestore()}>Replace my data</Button>
              <Button variant="ghost" onClick={() => setPending(null)}>Cancel</Button>
            </div>
          </div>
        )}
      </Panel>

      <Panel title={<span className="flex items-center gap-2"><History className="size-4" /> Safety snapshots</span>} description="Automatic copies taken before every restore or reset (last 5 kept).">
        {snapshots.length === 0 ? (
          <p className="text-sm text-muted-foreground">No snapshots yet.</p>
        ) : (
          <ul className="divide-y rounded-xl border">
            {snapshots.map((s) => (
              <li key={s.id} className="flex items-center gap-3 px-3 py-2 text-sm">
                <span className="flex-1">{s.reason}</span>
                <span className="text-xs text-muted-foreground">{new Date(s.createdAt).toLocaleString()}</span>
                <Button size="sm" variant="outline" onClick={() => restoreSnapshot(s.id!).then(() => toast.success('Snapshot restored')).catch((e: unknown) => toast.error('Could not restore', { description: String(e) }))}>
                  <RotateCcw data-icon="inline-start" /> Restore
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title={<span className="flex items-center gap-2"><Archive className="size-4" /> Archived courses</span>} description="Personal data from previous courses, preserved and kept out of current progress.">
        <ArchivedCourses />
      </Panel>

      <Panel title={<span className="flex items-center gap-2"><Database className="size-4" /> Course data</span>}>
        <p className="text-sm text-muted-foreground">
          {course.meta.code}: {course.meta.examTitle}. {course.lessons.length} lessons, {course.modules.length} modules, {course.resources.length} resources, aligned to skills measured as of{' '}
          {new Date(course.meta.skillsAsOf + 'T00:00').toLocaleDateString(undefined, { dateStyle: 'long' })}. Updating course content never touches your progress.
        </p>
        {courseIssues.length === 0 ? (
          <p className="mt-2 flex items-center gap-1.5 text-sm text-success"><CheckCircle2 className="size-4" /> All lessons validated: every exam skill covered, every link well-formed.</p>
        ) : (
          <ul className="mt-2 space-y-1 text-sm text-destructive">{courseIssues.map((i, k) => <li key={k}>[{i.level}] {i.where}: {i.message}</li>)}</ul>
        )}
      </Panel>

      <Panel title="Danger zone">
        {!confirmReset ? (
          <Button variant="destructive" onClick={() => setConfirmReset(true)}>Reset all progress…</Button>
        ) : (
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span>This erases current-course progress, notes, sessions, scores, and mistakes. Archived courses are kept, and a snapshot is saved first.</span>
            <Button variant="destructive" onClick={() => resetAllData().then(() => { setConfirmReset(false); toast.success('All progress reset') })}>Yes, reset everything</Button>
            <Button variant="ghost" onClick={() => setConfirmReset(false)}>Cancel</Button>
          </div>
        )}
      </Panel>
    </div>
  )
}
