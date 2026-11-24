import { useEffect, useRef } from 'react'
import { NavLink } from 'react-router'
import { StatusIcon } from '@/components/status'
import { course } from '@/data/course'
import type { ProgressMap } from '@/lib/progress'
import { moduleStats, statusOf } from '@/lib/progress'
import { cn } from '@/lib/utils'

export function CourseNav({ currentId, progress, onNavigate }: { currentId: string; progress: ProgressMap; onNavigate?: () => void }) {
  const activeRef = useRef<HTMLAnchorElement>(null)
  const stats = moduleStats(course, progress)
  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'center' })
  }, [currentId])

  return (
    <nav aria-label="Course outline" className="space-y-5 p-3 pb-10">
      {course.modules.map((m, i) => (
        <div key={m.id}>
          <div className="mb-1.5 flex items-baseline justify-between px-2">
            <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
              {m.number}. {m.title}
            </p>
            <span className="tabular text-[11px] text-muted-foreground">{stats[i].completed}/{stats[i].total}</span>
          </div>
          <ul className="space-y-px">
            {m.lessonIds.map((id) => {
              const l = course.lessons.find((x) => x.id === id)!
              const active = id === currentId
              return (
                <li key={id}>
                  <NavLink
                    ref={active ? activeRef : undefined}
                    to={`/lesson/${id}`}
                    onClick={onNavigate}
                    className={cn(
                      'flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-[13px] text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent',
                      active && 'bg-sidebar-accent font-medium text-sidebar-accent-foreground shadow-[inset_2px_0_0_var(--primary)]',
                    )}
                  >
                    <StatusIcon status={statusOf(l, progress)} className="size-3.5" />
                    <span className="w-7 shrink-0 font-mono text-[11px] text-muted-foreground">{String(l.day).padStart(2, '0')}</span>
                    <span className="truncate">{l.title}</span>
                  </NavLink>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )
}
