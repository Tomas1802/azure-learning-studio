import { CheckCircle2, Lightbulb, RotateCcw, XCircle } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import type { KnowledgeCheck as Check } from '@/data/types'
import { recordQuizAttempt } from '@/db/repo'
import type { QuizAttempt } from '@/db/schema'
import { cn } from '@/lib/utils'

export function KnowledgeCheck({ lessonId, checks, lastAttempt }: { lessonId: string; checks: Check[]; lastAttempt?: QuizAttempt }) {
  const [answers, setAnswers] = useState<(number | null)[]>(() => checks.map(() => null))
  const [submitted, setSubmitted] = useState(false)
  const correct = answers.filter((a, i) => a === checks[i].answer).length
  const complete = answers.every((a) => a !== null)

  const submit = async () => {
    setSubmitted(true)
    try {
      await recordQuizAttempt(lessonId, correct, checks.length)
    } catch (e) {
      toast.error('Could not save your result', { description: e instanceof Error ? e.message : String(e) })
    }
  }

  const reset = () => {
    setAnswers(checks.map(() => null))
    setSubmitted(false)
  }

  return (
    <div className="space-y-5">
      <p className="flex items-start gap-2 rounded-lg bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
        <Lightbulb className="mt-px size-3.5 shrink-0" />
        Original practice questions written for this study plan to check your understanding. They are not official Microsoft exam questions.
        {lastAttempt && !submitted && <span className="ml-auto shrink-0 font-medium">Last: {lastAttempt.correct}/{lastAttempt.total}</span>}
      </p>
      {checks.map((q, qi) => (
        <fieldset key={qi} className="space-y-2">
          <legend className="mb-2 text-sm font-medium">
            <span className="mr-2 font-mono text-xs text-muted-foreground">Q{qi + 1}</span>
            {q.question}
          </legend>
          <div className="grid gap-1.5">
            {q.options.map((opt, oi) => {
              const selected = answers[qi] === oi
              const isRight = oi === q.answer
              return (
                <label
                  key={oi}
                  className={cn(
                    'flex cursor-pointer items-start gap-3 rounded-xl border px-3 py-2.5 text-sm transition-colors',
                    !submitted && 'hover:border-primary/50 has-[:checked]:border-primary has-[:checked]:bg-primary/5',
                    submitted && isRight && 'border-success/50 bg-success/8',
                    submitted && selected && !isRight && 'border-destructive/50 bg-destructive/6',
                    submitted && 'cursor-default',
                  )}
                >
                  <input
                    type="radio"
                    name={`${lessonId}-q${qi}`}
                    checked={selected}
                    disabled={submitted}
                    onChange={() => setAnswers((a) => a.map((v, i) => (i === qi ? oi : v)))}
                    className="mt-0.5 accent-[var(--primary)]"
                  />
                  <span className="flex-1">{opt}</span>
                  {submitted && isRight && <CheckCircle2 className="size-4 shrink-0 text-success" aria-label="Correct answer" />}
                  {submitted && selected && !isRight && <XCircle className="size-4 shrink-0 text-destructive" aria-label="Your answer, incorrect" />}
                </label>
              )
            })}
          </div>
          {submitted && <p className="rounded-lg bg-muted/60 px-3 py-2 text-xs leading-relaxed animate-in fade-in-0 slide-in-from-top-1">{q.explanation}</p>}
        </fieldset>
      ))}
      <div className="flex items-center gap-3">
        {!submitted ? (
          <Button onClick={submit} disabled={!complete}>Check answers</Button>
        ) : (
          <>
            <p className={cn('text-sm font-medium', correct === checks.length ? 'text-success' : 'text-foreground')} role="status">
              {correct}/{checks.length} correct{correct === checks.length ? ' — nicely done.' : '. Review the explanations above.'}
            </p>
            <Button variant="outline" size="sm" onClick={reset} className="ml-auto">
              <RotateCcw data-icon="inline-start" />
              Try again
            </Button>
          </>
        )}
        {!submitted && !complete && <span className="text-xs text-muted-foreground">Answer all questions to check.</span>}
      </div>
    </div>
  )
}
