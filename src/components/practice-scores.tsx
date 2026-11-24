import { ClipboardCheck, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { toast } from 'sonner'
import { ChartTooltip } from '@/components/chart-tooltip'
import { EmptyState } from '@/components/common'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { addPracticeScore, deletePracticeScore, validateScore } from '@/db/repo'
import type { PracticeScore } from '@/db/schema'
import { localDate, parseLocalDate } from '@/lib/dates'

const PASS_MARK = 70

export function PracticeScores({ scores }: { scores: PracticeScore[] }) {
  const [name, setName] = useState('')
  const [score, setScore] = useState('')
  const [date, setDate] = useState(localDate())
  const [error, setError] = useState<string | null>(null)

  const submit = async () => {
    const input = { name, scorePercent: Number(score), takenAt: date, notes: '' }
    const problem = score === '' ? 'Enter a score.' : validateScore(input)
    if (problem) return setError(problem)
    try {
      await addPracticeScore(input)
      setName('')
      setScore('')
      setError(null)
      toast.success('Score recorded')
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
  }

  const chart = scores.map((s, i) => ({ i, label: s.name, date: s.takenAt, score: s.scorePercent }))

  return (
    <div className="space-y-4">
      <form onSubmit={(e) => { e.preventDefault(); void submit() }} className="grid gap-2 sm:grid-cols-[1fr_96px_150px_auto]">
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Assessment (e.g. MS Practice Assessment)" aria-label="Assessment name" maxLength={120} />
        <Input value={score} onChange={(e) => setScore(e.target.value)} type="number" min={0} max={100} placeholder="%" aria-label="Score percent" />
        <Input value={date} onChange={(e) => setDate(e.target.value)} type="date" aria-label="Date taken" />
        <Button type="submit"><Plus data-icon="inline-start" /> Add</Button>
      </form>
      {error && <p className="text-xs text-destructive" role="alert">{error}</p>}
      {scores.length === 0 ? (
        <EmptyState icon={ClipboardCheck} title="No practice scores yet">Record your Day 1 baseline and later assessments to see your trend.</EmptyState>
      ) : (
        <>
          {scores.length > 1 && (
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chart} margin={{ left: -20, right: 8, top: 8 }}>
                  <CartesianGrid vertical={false} stroke="var(--border)" />
                  <XAxis dataKey="date" tickFormatter={(d: string) => parseLocalDate(d.slice(0, 10)).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} />
                  <ReferenceLine y={PASS_MARK} stroke="var(--success)" strokeDasharray="4 4" label={{ value: `${PASS_MARK}% target`, fontSize: 10, fill: 'var(--muted-foreground)', position: 'insideTopRight' }} />
                  <Tooltip content={<ChartTooltip format={(v) => `${v}%`} />} />
                  <Line type="monotone" dataKey="score" stroke="var(--chart-2)" strokeWidth={2.5} dot={{ r: 4, fill: 'var(--chart-2)' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
          <ul className="divide-y rounded-xl border">
            {[...scores].reverse().map((s) => (
              <li key={s.id} className="flex items-center gap-3 px-3 py-2 text-sm">
                <span className={`tabular w-12 font-semibold ${s.scorePercent >= PASS_MARK ? 'text-success' : ''}`}>{s.scorePercent}%</span>
                <span className="min-w-0 flex-1 truncate">{s.name}</span>
                <span className="text-xs text-muted-foreground">{parseLocalDate(s.takenAt.slice(0, 10)).toLocaleDateString()}</span>
                <Button variant="ghost" size="icon-sm" onClick={() => void deletePracticeScore(s.id!)} aria-label={`Delete score ${s.name}`}>
                  <Trash2 />
                </Button>
              </li>
            ))}
          </ul>
          <p className="text-[11px] text-muted-foreground">The {PASS_MARK}% line is a personal target for practice tests, not the official exam scoring scale.</p>
        </>
      )}
    </div>
  )
}
