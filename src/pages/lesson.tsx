import { ArrowLeft, ArrowRight, BadgeCheck, BookMarked, CheckCircle2, Code2, Flag, GraduationCap, Hammer, Lightbulb, NotebookPen, PanelLeft, ShieldCheck, Sparkles, Target, TriangleAlert } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { toast } from 'sonner'
import { Panel } from '@/components/common'
import { ErrorEntryDialog } from '@/components/error-entry-dialog'
import { CourseNav } from '@/components/lesson/course-nav'
import { StudyChecklist } from '@/components/lesson/checklist'
import { KnowledgeCheck } from '@/components/lesson/knowledge-check'
import { NotesEditor } from '@/components/lesson/notes-editor'
import { ResourceCard } from '@/components/lesson/resource-card'
import { TimerPanel } from '@/components/lesson/timer-panel'
import { LabRequirementsPanel } from '@/components/lesson/lab-requirements'
import { NativeSelect } from '@/components/native-select'
import { Duration, KindBadge, STATUS_META, STATUS_ORDER, StatusBadge } from '@/components/status'
import { Button, buttonVariants } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { adjacentLessons, course, domainOfSkill, getLesson, getModule, getProject, skillTitle } from '@/data/course'
import type { Lesson, LessonStatus } from '@/data/types'
import { setLessonStatus } from '@/db/repo'
import { useStudioData } from '@/hooks/use-studio'
import { statusOf } from '@/lib/progress'
import { cn } from '@/lib/utils'
import { NotFoundPage } from './not-found'

function Section({ icon: Icon, title, children, id }: { icon: typeof Target; title: string; children: ReactNode; id?: string }) {
  return (
    <section aria-labelledby={id} className="scroll-mt-20">
      <h2 id={id} className="mb-3 flex items-center gap-2 text-sm font-semibold">
        <Icon className="size-4 text-primary" />
        {title}
      </h2>
      {children}
    </section>
  )
}

function CompletionCard({ lesson, status, completedAt, nextId }: { lesson: Lesson; status: LessonStatus; completedAt?: string; nextId?: string }) {
  const [celebrate, setCelebrate] = useState(false)
  const change = async (s: LessonStatus) => {
    try {
      await setLessonStatus(lesson.id, s)
      if (s === 'completed') {
        setCelebrate(true)
        toast.success(`Day ${lesson.day} complete`, { description: lesson.title })
      }
    } catch (e) {
      toast.error('Could not update the lesson', { description: e instanceof Error ? e.message : String(e) })
    }
  }

  if (status === 'completed') {
    return (
      <div className={cn('relative overflow-hidden rounded-2xl border border-success/30 bg-gradient-to-br from-success/10 to-card p-5', celebrate && 'animate-in zoom-in-95 fade-in-0 duration-500')}>
        <div className="flex flex-wrap items-center gap-4">
          <span className={cn('grid size-12 place-items-center rounded-full bg-success text-white', celebrate && 'animate-in spin-in-12 zoom-in-50 duration-500')}>
            <BadgeCheck className="size-6" />
          </span>
          <div className="flex-1">
            <p className="font-semibold">Lesson completed</p>
            <p className="text-xs text-muted-foreground">
              {completedAt ? `Completed ${new Date(completedAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}` : 'Marked complete in your study plan'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => void change('needs-review')}>Mark for review</Button>
            {nextId && <Link to={`/lesson/${nextId}`} className={buttonVariants({ size: 'sm' })}>Next lesson <ArrowRight data-icon="inline-end" /></Link>}
          </div>
        </div>
      </div>
    )
  }
  return (
    <div className="rounded-2xl border bg-card p-5">
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex-1">
          <p className="font-semibold">Finished studying?</p>
          <p className="text-xs text-muted-foreground">Mark the lesson complete once you've met its objective. Opening resources never completes a lesson automatically.</p>
        </div>
        <Button size="lg" className="h-10 px-4" onClick={() => void change('completed')}>
          <CheckCircle2 data-icon="inline-start" /> Mark as complete
        </Button>
      </div>
    </div>
  )
}

export function LessonPage() {
  const { lessonId = '' } = useParams()
  const lesson = getLesson(lessonId)
  const data = useStudioData()
  const [navOpen, setNavOpen] = useState(false)
  const [errorOpen, setErrorOpen] = useState(false)

  if (!lesson) return <NotFoundPage message={`There is no lesson with the ID "${lessonId}".`} />

  const mod = getModule(lesson.moduleId)!
  const project = getProject(lesson.projectId)
  const record = data.progressMap.get(lesson.id)
  const status = statusOf(lesson, data.progressMap)
  const { prev, next } = adjacentLessons(lesson.id)
  const lastAttempt = data.quizAttempts.filter((a) => a.lessonId === lesson.id).sort((a, b) => b.answeredAt.localeCompare(a.answeredAt))[0]
  const lessonErrors = data.errors.filter((e) => e.lessonId === lesson.id && e.status !== 'resolved').length
  const position = course.lessons.indexOf(lesson) + 1

  const onStatus = async (s: LessonStatus) => {
    try {
      await setLessonStatus(lesson.id, s)
      toast.success(`Status: ${STATUS_META[s].label}`)
    } catch (e) {
      toast.error('Could not update status', { description: e instanceof Error ? e.message : String(e) })
    }
  }

  return (
    <div className="flex">
      <aside className="sticky top-14 hidden h-[calc(100svh-3.5rem)] w-72 shrink-0 overflow-y-auto border-r bg-sidebar lg:block">
        <CourseNav currentId={lesson.id} progress={data.progressMap} />
      </aside>
      <Sheet open={navOpen} onOpenChange={setNavOpen}>
        <SheetContent side="left" className="w-80 overflow-y-auto bg-sidebar p-0">
          <SheetTitle className="px-5 pt-5 text-sm">Course outline</SheetTitle>
          <CourseNav currentId={lesson.id} progress={data.progressMap} onNavigate={() => setNavOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="min-w-0 flex-1">
        <div className="h-0.5 bg-muted" aria-hidden>
          <div className="h-full bg-gradient-to-r from-primary to-indigo" style={{ width: `${(position / course.lessons.length) * 100}%` }} />
        </div>
        <div key={lesson.id} className="mx-auto grid max-w-7xl gap-8 px-4 py-6 sm:px-6 xl:grid-cols-[minmax(0,1fr)_320px] animate-in fade-in-0 slide-in-from-bottom-1 duration-300">
          <article className="min-w-0 space-y-8">
            <div>
              <div className="mb-4 flex items-center gap-2">
                <Button variant="outline" size="sm" className="lg:hidden" onClick={() => setNavOpen(true)}>
                  <PanelLeft data-icon="inline-start" /> Outline
                </Button>
                <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
                  <Link to="/course" className="hover:text-foreground">Curriculum</Link>
                  <span>/</span>
                  <Link to={`/course#${mod.id}`} className="truncate hover:text-foreground">Module {mod.number}: {mod.title}</Link>
                </nav>
              </div>
              <p className="font-mono text-xs text-primary">Day {String(lesson.day).padStart(2, '0')} of {course.lessons.length}</p>
              <h1 className="mt-1 text-3xl font-semibold text-balance sm:text-4xl">{lesson.title}</h1>
              <p className="mt-3 flex items-start gap-2 text-base text-muted-foreground">
                <Target className="mt-1 size-4 shrink-0 text-primary" />
                {lesson.objective}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
                <KindBadge kind={lesson.kind} />
                <Duration minutes={lesson.estimatedMinutes} />
                <StatusBadge status={status} />
                <label className="ml-auto flex items-center gap-2 text-xs text-muted-foreground">
                  Status
                  <NativeSelect value={status} onChange={(e) => void onStatus(e.target.value as LessonStatus)} className="w-40" aria-label="Lesson status">
                    {STATUS_ORDER.map((s) => <option key={s} value={s}>{STATUS_META[s].label}</option>)}
                  </NativeSelect>
                </label>
              </div>
            </div>

            <Section icon={Sparkles} title="How to approach this lesson" id="guide">
              <p className="rounded-2xl border-l-2 border-primary bg-accent/40 px-5 py-4 text-[15px] leading-relaxed">{lesson.guide}</p>
            </Section>

            <Section icon={Lightbulb} title="Essential theory" id="theory">
              <ul className="space-y-2.5">
                {lesson.theory.map((t, i) => (
                  <li key={i} className="flex gap-3 text-[15px] leading-relaxed">
                    <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-primary" aria-hidden />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
              {lesson.dotnet && (
                <p className="mt-4 flex items-start gap-2 rounded-xl border bg-card px-4 py-3 text-sm">
                  <Code2 className="mt-0.5 size-4 shrink-0 text-indigo" />
                  <span><span className="font-medium">.NET note: </span>{lesson.dotnet}</span>
                </p>
              )}
            </Section>

            <Section icon={BookMarked} title="Learning resources" id="resources">
              <div className="grid gap-3">
                {lesson.resources.map((r, i) => (
                  <ResourceCard key={r.url} link={r} role={i === 0 ? 'Start here' : undefined} emphasis={i === 0} />
                ))}
              </div>
              <p className="mt-2 text-[11px] text-muted-foreground">Resources open on their original sites in a new tab. Microsoft Learn and the lab guides can't be embedded here.</p>
            </Section>

            <Section icon={Hammer} title="Hands-on task" id="task">
              <Panel>
                <p className="mb-4 text-sm font-medium">{lesson.task.summary}</p>
                <StudyChecklist lessonId={lesson.id} items={lesson.checklist} done={record?.checklist ?? []} />
                <div className="mt-4 flex items-start gap-2 rounded-xl bg-success/8 px-4 py-3 text-sm">
                  <Flag className="mt-0.5 size-4 shrink-0 text-success" />
                  <span><span className="font-medium">Expected outcome: </span>{lesson.task.outcome}</span>
                </div>
              </Panel>
            </Section>

            <Section icon={lesson.costWarning ? TriangleAlert : ShieldCheck} title="Lab requirements and cost" id="lab">
              <LabRequirementsPanel lab={lesson.lab} />
            </Section>

            {lesson.knowledgeChecks.length > 0 && (
              <Section icon={Target} title="Quick knowledge check" id="quiz">
                <Panel>
                  <KnowledgeCheck key={lesson.id} lessonId={lesson.id} checks={lesson.knowledgeChecks} lastAttempt={lastAttempt} />
                </Panel>
              </Section>
            )}

            <CompletionCard lesson={lesson} status={status} completedAt={record?.completedAt} nextId={next?.id} />

            <nav aria-label="Lesson navigation" className="grid gap-3 border-t pt-6 sm:grid-cols-2">
              {prev ? (
                <Link to={`/lesson/${prev.id}`} className="group rounded-2xl border p-4 hover:border-primary/40">
                  <span className="flex items-center gap-1 text-xs text-muted-foreground"><ArrowLeft className="size-3.5" /> Previous · Day {prev.day}</span>
                  <span className="mt-1 block font-medium group-hover:text-primary">{prev.title}</span>
                </Link>
              ) : <span />}
              {next && (
                <Link to={`/lesson/${next.id}`} className="group rounded-2xl border p-4 text-right hover:border-primary/40">
                  <span className="flex items-center justify-end gap-1 text-xs text-muted-foreground">Next · Day {next.day} <ArrowRight className="size-3.5" /></span>
                  <span className="mt-1 block font-medium group-hover:text-primary">{next.title}</span>
                </Link>
              )}
            </nav>
          </article>

          <aside className="space-y-4 xl:sticky xl:top-20 xl:self-start" aria-label="Study tools">
            <Panel title="Study timer">
              <TimerPanel lessonId={lesson.id} sessions={data.sessions} plannedMinutes={lesson.estimatedMinutes} />
            </Panel>
            <Panel title={<span className="flex items-center gap-2"><NotebookPen className="size-4" /> My notes</span>}>
              <NotesEditor lessonId={lesson.id} />
            </Panel>
            <Panel title="Mistake journal" description={lessonErrors ? `${lessonErrors} open ${lessonErrors === 1 ? 'mistake' : 'mistakes'} for this lesson` : 'Got something wrong? Capture it while it is fresh.'}>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="flex-1" onClick={() => setErrorOpen(true)}>Log a mistake</Button>
                {lessonErrors > 0 && <Link to={`/journal?tab=mistakes&lesson=${lesson.id}`} className={buttonVariants({ variant: 'ghost', size: 'sm' })}>View</Link>}
              </div>
            </Panel>
            <Panel title={<span className="flex items-center gap-2"><GraduationCap className="size-4" /> Exam skills covered</span>} description={`${course.meta.code} skills measured`}>
              <ul className="space-y-2">
                {lesson.skills.map((s) => {
                  const domain = domainOfSkill(s)
                  return (
                    <li key={s} className="text-xs">
                      <span className="block text-[10px] font-medium tracking-wide text-primary uppercase">{domain?.title} · {domain?.weight}</span>
                      <span>{skillTitle(s)}</span>
                    </li>
                  )
                })}
              </ul>
              {project && <p className="mt-3 rounded-lg bg-muted/60 px-3 py-2 text-xs"><span className="font-medium">Project {project.number}:</span> {project.title}</p>}
            </Panel>
          </aside>
        </div>
      </div>
      <ErrorEntryDialog open={errorOpen} onOpenChange={setErrorOpen} defaultLessonId={lesson.id} />
    </div>
  )
}
