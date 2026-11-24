import { Check } from 'lucide-react'
import { toast } from 'sonner'
import { toggleChecklistItem } from '@/db/repo'
import { Bar } from '@/components/common'
import { cn } from '@/lib/utils'

export function StudyChecklist({ lessonId, items, done }: { lessonId: string; items: string[]; done: number[] }) {
  const count = done.filter((i) => i < items.length).length
  const toggle = (i: number) => toggleChecklistItem(lessonId, i).catch((e: unknown) => toast.error('Could not save checklist', { description: String(e) }))
  return (
    <div>
      <div className="mb-3 flex items-center gap-3">
        <Bar value={(count / items.length) * 100} tone={count === items.length ? 'success' : 'primary'} className="max-w-40" />
        <span className="tabular text-xs text-muted-foreground">{count}/{items.length} done</span>
      </div>
      <ul className="space-y-1">
        {items.map((item, i) => {
          const checked = done.includes(i)
          return (
            <li key={i}>
              <button
                type="button"
                role="checkbox"
                aria-checked={checked}
                onClick={() => toggle(i)}
                className="group flex w-full items-start gap-3 rounded-lg px-2 py-2 text-left text-sm hover:bg-muted/60"
              >
                <span className={cn('mt-px grid size-[18px] shrink-0 place-items-center rounded-md border transition-colors', checked ? 'border-success bg-success text-white' : 'border-input group-hover:border-primary')}>
                  {checked && <Check className="size-3 animate-in zoom-in-50 duration-150" strokeWidth={3} />}
                </span>
                <span className={cn(checked && 'text-muted-foreground line-through decoration-muted-foreground/40')}>{item}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
