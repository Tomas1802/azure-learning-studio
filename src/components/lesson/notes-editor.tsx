import { useLiveQuery } from 'dexie-react-hooks'
import { Check, Loader2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { Skeleton } from '@/components/ui/skeleton'
import { saveNote } from '@/db/repo'
import { db } from '@/db/schema'

const DEBOUNCE_MS = 600
const MAX_LENGTH = 50_000

function Editor({ lessonId, initial }: { lessonId: string; initial: string }) {
  const [value, setValue] = useState(initial)
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const pending = useRef<string | null>(null)
  const timer = useRef<number | undefined>(undefined)

  const flush = async () => {
    window.clearTimeout(timer.current)
    if (pending.current === null) return
    const content = pending.current
    pending.current = null
    try {
      await saveNote(lessonId, content)
      setState('saved')
    } catch (e) {
      setState('error')
      toast.error('Note could not be saved', { description: e instanceof Error ? e.message : String(e) })
    }
  }

  // Save any unsaved text when leaving the lesson or closing the tab.
  useEffect(() => {
    const onHide = () => void flush()
    window.addEventListener('beforeunload', onHide)
    return () => {
      window.removeEventListener('beforeunload', onHide)
      void flush()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonId])

  return (
    <div>
      <textarea
        value={value}
        maxLength={MAX_LENGTH}
        onChange={(e) => {
          setValue(e.target.value)
          pending.current = e.target.value
          setState('saving')
          window.clearTimeout(timer.current)
          timer.current = window.setTimeout(() => void flush(), DEBOUNCE_MS)
        }}
        onBlur={() => void flush()}
        placeholder="Key ideas, commands, portal paths, things to revisit…"
        aria-label="Lesson notes"
        className="min-h-56 w-full resize-y rounded-xl border border-input bg-background px-3 py-2.5 text-sm leading-relaxed outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40 dark:bg-input/30"
      />
      <p className="mt-1.5 flex h-4 items-center gap-1 text-[11px] text-muted-foreground" aria-live="polite">
        {state === 'saving' && <><Loader2 className="size-3 animate-spin" /> Saving…</>}
        {state === 'saved' && <><Check className="size-3 text-success" /> Saved to this browser</>}
        {state === 'error' && <span className="text-destructive">Not saved — keep this tab open and try again.</span>}
      </p>
    </div>
  )
}

/** Autosaving notes for one lesson. Remounts per lesson so text never leaks between lessons. */
export function NotesEditor({ lessonId }: { lessonId: string }) {
  const note = useLiveQuery(async () => (await db.notes.get(lessonId)) ?? null, [lessonId])
  if (note === undefined) return <Skeleton className="h-56 w-full rounded-xl" />
  return <Editor key={lessonId} lessonId={lessonId} initial={note?.content ?? ''} />
}
