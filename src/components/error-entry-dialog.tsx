import { useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { NativeSelect } from '@/components/native-select'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { course, getLesson } from '@/data/course'
import { saveErrorEntry, validateErrorEntry, type ErrorEntryInput } from '@/db/repo'
import type { ErrorEntry } from '@/db/schema'

export function blankEntry(lessonId: string | null = null): ErrorEntryInput {
  const lesson = lessonId ? getLesson(lessonId) : undefined
  return {
    lessonId,
    moduleId: lesson?.moduleId ?? null,
    topic: lesson?.title ?? '',
    description: '',
    cause: '',
    correction: '',
    reference: lesson?.primary.url ?? '',
    reviewOn: '',
    priority: 'medium',
    status: 'open',
    notes: '',
  }
}

function Field({ label, htmlFor, children, hint }: { label: string; htmlFor: string; children: ReactNode; hint?: string }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor} className="text-xs">{label}</Label>
      {children}
      {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  )
}

interface Props {
  open: boolean
  onOpenChange: (o: boolean) => void
  entry?: ErrorEntry
  defaultLessonId?: string | null
}

/** Create or edit a Mistake Journal entry (mirrors the workbook's "Registro de errores" columns). */
export function ErrorEntryDialog({ open, onOpenChange, entry, defaultLessonId = null }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-2xl">
        {open && <ErrorForm key={entry?.id ?? `new-${defaultLessonId}`} entry={entry} defaultLessonId={defaultLessonId} onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  )
}

function ErrorForm({ entry, defaultLessonId, onDone }: { entry?: ErrorEntry; defaultLessonId: string | null; onDone: () => void }) {
  const [form, setForm] = useState<ErrorEntryInput>(() => {
    if (!entry) return blankEntry(defaultLessonId)
    const { id: _id, createdAt: _c, updatedAt: _u, ...rest } = entry
    return rest
  })
  const [error, setError] = useState<string | null>(null)
  const set = <K extends keyof ErrorEntryInput>(k: K, v: ErrorEntryInput[K]) => setForm((f) => ({ ...f, [k]: v }))

  const submit = async () => {
    const problem = validateErrorEntry(form)
    if (problem) return setError(problem)
    try {
      await saveErrorEntry(form, entry?.id)
      toast.success(entry ? 'Mistake updated' : 'Mistake logged', { description: 'Find it any time in Notes & Mistakes.' })
      onDone()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
  }

  return (
    <form onSubmit={(e) => { e.preventDefault(); void submit() }} className="grid gap-4">
      <DialogHeader>
        <DialogTitle>{entry ? 'Edit mistake' : 'Log a mistake'}</DialogTitle>
        <DialogDescription>Capture what went wrong and the correct explanation, so you can review it before the exam.</DialogDescription>
      </DialogHeader>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Topic *" htmlFor="err-topic">
          <Input id="err-topic" value={form.topic} onChange={(e) => set('topic', e.target.value)} maxLength={200} required />
        </Field>
        <Field label="Related lesson" htmlFor="err-lesson">
          <NativeSelect
            id="err-lesson"
            value={form.lessonId ?? ''}
            onChange={(e) => {
              const id = e.target.value || null
              setForm((f) => ({ ...f, lessonId: id, moduleId: id ? getLesson(id)!.moduleId : f.moduleId }))
            }}
          >
            <option value="">No specific lesson</option>
            {course.lessons.map((l) => <option key={l.id} value={l.id}>Day {l.day}: {l.title}</option>)}
          </NativeSelect>
        </Field>
      </div>
      <Field label="What was the mistake? *" htmlFor="err-desc">
        <Textarea id="err-desc" value={form.description} onChange={(e) => set('description', e.target.value)} rows={2} maxLength={5000} placeholder="The question or task, and what you answered" />
      </Field>
      <Field label="Why did I make it?" htmlFor="err-cause">
        <Textarea id="err-cause" value={form.cause} onChange={(e) => set('cause', e.target.value)} rows={2} maxLength={5000} placeholder="Misread the question, confused two services, didn't know…" />
      </Field>
      <Field label="Correct explanation" htmlFor="err-fix">
        <Textarea id="err-fix" value={form.correction} onChange={(e) => set('correction', e.target.value)} rows={3} maxLength={5000} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Reference material" htmlFor="err-ref" hint="A Microsoft Learn or docs link">
          <Input id="err-ref" value={form.reference} onChange={(e) => set('reference', e.target.value)} maxLength={2000} placeholder="https://learn.microsoft.com/…" />
        </Field>
        <Field label="Review on" htmlFor="err-review">
          <Input id="err-review" type="date" value={form.reviewOn} onChange={(e) => set('reviewOn', e.target.value)} />
        </Field>
        <Field label="Review priority" htmlFor="err-prio">
          <NativeSelect id="err-prio" value={form.priority} onChange={(e) => set('priority', e.target.value as ErrorEntryInput['priority'])}>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </NativeSelect>
        </Field>
        <Field label="Resolution status" htmlFor="err-status">
          <NativeSelect id="err-status" value={form.status} onChange={(e) => set('status', e.target.value as ErrorEntryInput['status'])}>
            <option value="open">Open</option>
            <option value="reviewing">Reviewing</option>
            <option value="resolved">Resolved</option>
          </NativeSelect>
        </Field>
      </div>
      <Field label="Notes" htmlFor="err-notes">
        <Textarea id="err-notes" value={form.notes} onChange={(e) => set('notes', e.target.value)} rows={2} maxLength={5000} />
      </Field>
      {error && <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">{error}</p>}
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>Cancel</Button>
        <Button type="submit">{entry ? 'Save changes' : 'Log mistake'}</Button>
      </DialogFooter>
    </form>
  )
}
