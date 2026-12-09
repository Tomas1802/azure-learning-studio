import { Bug, Wrench } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { blankEntry } from '@/components/error-entry-dialog'
import { NotesEditor } from '@/components/lesson/notes-editor'
import { Button, buttonVariants } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { saveErrorEntry } from '@/db/repo'
import type { ErrorEntry } from '@/db/schema'

const EMPTY = { broke: '', cause: '', fix: '' }

/** Failures logged here become Mistake Journal entries, so they turn into exam review material. */
function FailureForm({ lessonId }: { lessonId: string }) {
  const [form, setForm] = useState(EMPTY)
  const set = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLTextAreaElement>) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const submit = async () => {
    if (!form.broke.trim()) return toast.error('Describe what broke first.')
    try {
      await saveErrorEntry({ ...blankEntry(lessonId), description: form.broke.trim(), cause: form.cause.trim(), correction: form.fix.trim(), status: form.fix.trim() ? 'reviewing' : 'open' })
      setForm(EMPTY)
      toast.success('Failure logged', { description: 'Added to your Mistake Journal for exam review.' })
    } catch (e) {
      toast.error('Could not log the failure', { description: e instanceof Error ? e.message : String(e) })
    }
  }

  return (
    <form onSubmit={(e) => { e.preventDefault(); void submit() }} className="grid gap-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="space-y-1.5"><Label htmlFor="bl-broke" className="text-xs">What broke</Label><Textarea id="bl-broke" value={form.broke} onChange={set('broke')} placeholder="403 calling the endpoint with my identity" className="min-h-20 text-sm" /></div>
        <div className="space-y-1.5"><Label htmlFor="bl-cause" className="text-xs">Why</Label><Textarea id="bl-cause" value={form.cause} onChange={set('cause')} placeholder="Missing Cognitive Services User role" className="min-h-20 text-sm" /></div>
        <div className="space-y-1.5"><Label htmlFor="bl-fix" className="text-xs">How I fixed it</Label><Textarea id="bl-fix" value={form.fix} onChange={set('fix')} placeholder="Assigned the role at the resource scope" className="min-h-20 text-sm" /></div>
      </div>
      <Button type="submit" variant="outline" size="sm" className="justify-self-start"><Bug data-icon="inline-start" /> Log failure</Button>
    </form>
  )
}

export function BuildLog({ lessonId, failures }: { lessonId: string; failures: ErrorEntry[] }) {
  return (
    <div className="grid gap-5 rounded-2xl border bg-card p-5">
      <div>
        <p className="mb-2 text-xs font-medium text-muted-foreground">What I built: decisions, commands, portal paths, what I'd do differently</p>
        <NotesEditor lessonId={lessonId} />
      </div>
      <div className="border-t pt-4">
        <p className="mb-3 flex items-center gap-2 text-xs font-medium text-muted-foreground"><Wrench className="size-3.5" /> Something broke? Log it. Every failure becomes a Mistake Journal entry to review before the exam.</p>
        <FailureForm lessonId={lessonId} />
        {failures.length > 0 && (
          <div className="mt-4">
            <ul className="space-y-1.5 text-xs">
              {failures.map((f) => (
                <li key={f.id} className="rounded-lg bg-muted/50 px-3 py-2">
                  <span className="font-medium">{f.description}</span>
                  {f.correction && <span className="text-muted-foreground"> → {f.correction}</span>}
                </li>
              ))}
            </ul>
            <Link to={`/journal?tab=mistakes&lesson=${lessonId}`} className={buttonVariants({ variant: 'ghost', size: 'sm', className: 'mt-2' })}>Open in Mistake Journal</Link>
          </div>
        )}
      </div>
    </div>
  )
}
