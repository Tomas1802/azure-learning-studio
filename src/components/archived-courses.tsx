import { useLiveQuery } from 'dexie-react-hooks'
import { Archive, Download, Eye } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { readArchive } from '@/db/backup'
import { legacyLessonTitle } from '@/db/legacy-az104'
import { db, type ArchiveRecord } from '@/db/schema'
import { formatDuration } from '@/lib/dates'

function download(a: ArchiveRecord) {
  const blob = new Blob([JSON.stringify({ courseId: a.courseId, title: a.title, archivedAt: a.createdAt, data: JSON.parse(a.payload) }, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${a.courseId}-archive-${a.createdAt.slice(0, 10)}.json`
  link.click()
  URL.revokeObjectURL(url)
  toast.success('Archive downloaded', { description: link.download })
}

function ArchiveViewer({ archive }: { archive: ArchiveRecord }) {
  const data = readArchive(archive.payload)
  const completed = data.progress.filter((p) => p.status === 'completed').length
  const studied = data.sessions.reduce((s, x) => s + x.durationSec, 0)
  return (
    <div className="grid max-h-[65svh] gap-4 overflow-y-auto pr-1 text-sm">
      <dl className="grid grid-cols-3 gap-2 text-xs">
        <div className="rounded-lg bg-muted/50 px-3 py-2"><dt className="text-muted-foreground">Completed</dt><dd className="tabular font-medium">{completed} {completed === 1 ? 'lesson' : 'lessons'}</dd></div>
        <div className="rounded-lg bg-muted/50 px-3 py-2"><dt className="text-muted-foreground">Study time</dt><dd className="tabular font-medium">{formatDuration(studied)}</dd></div>
        <div className="rounded-lg bg-muted/50 px-3 py-2"><dt className="text-muted-foreground">Mistakes</dt><dd className="tabular font-medium">{data.errors.length}</dd></div>
      </dl>
      <section>
        <h3 className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Notes ({data.notes.length})</h3>
        {data.notes.length === 0 ? <p className="text-xs text-muted-foreground">No notes in this archive.</p> : (
          <ul className="space-y-2">
            {data.notes.map((n) => (
              <li key={n.lessonId} className="rounded-lg border p-3">
                <p className="mb-1 text-xs font-medium">{legacyLessonTitle(n.lessonId)}</p>
                <p className="text-xs whitespace-pre-wrap text-muted-foreground">{n.content}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
      {data.scores.length > 0 && (
        <section>
          <h3 className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Practice scores</h3>
          <ul className="space-y-1 text-xs">{data.scores.map((s, i) => <li key={i}>{s.scorePercent}% · {s.name} · {s.takenAt.slice(0, 10)}</li>)}</ul>
        </section>
      )}
      {data.errors.length > 0 && (
        <section>
          <h3 className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Mistakes</h3>
          <ul className="space-y-1 text-xs">{data.errors.map((e, i) => <li key={i}><span className="font-medium">{e.topic}</span>: {e.description} ({e.status})</li>)}</ul>
        </section>
      )}
    </div>
  )
}

/** Read-only access to previous courses' personal data (e.g. AZ-104), kept separate from active progress. */
export function ArchivedCourses() {
  const archives = useLiveQuery(() => db.archives.orderBy('createdAt').reverse().toArray(), []) ?? []
  const [viewing, setViewing] = useState<ArchiveRecord | null>(null)

  if (archives.length === 0) {
    return <p className="text-sm text-muted-foreground">No archived courses. If you studied AZ-104 in this browser before the switch to AI-103, its data would appear here.</p>
  }
  return (
    <>
      <ul className="divide-y rounded-xl border">
        {archives.map((a) => (
          <li key={a.id} className="flex flex-wrap items-center gap-3 px-3 py-2.5 text-sm">
            <Archive className="size-4 text-muted-foreground" />
            <div className="min-w-0 flex-1">
              <p className="font-medium">{a.title}</p>
              <p className="text-xs text-muted-foreground">
                Archived {new Date(a.createdAt).toLocaleDateString()} · {a.summary.progress ?? 0} lesson records, {a.summary.notes ?? 0} notes, {a.summary.sessions ?? 0} sessions, {a.summary.errors ?? 0} mistakes, {a.summary.scores ?? 0} scores
              </p>
            </div>
            <Button size="sm" variant="ghost" onClick={() => setViewing(a)}><Eye data-icon="inline-start" /> View</Button>
            <Button size="sm" variant="outline" onClick={() => download(a)}><Download data-icon="inline-start" /> Download</Button>
          </li>
        ))}
      </ul>
      <Dialog open={viewing !== null} onOpenChange={(o) => !o && setViewing(null)}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{viewing?.title}</DialogTitle>
            <DialogDescription>Read-only. This data isn't counted in your current course progress.</DialogDescription>
          </DialogHeader>
          {viewing && <ArchiveViewer archive={viewing} />}
        </DialogContent>
      </Dialog>
    </>
  )
}
