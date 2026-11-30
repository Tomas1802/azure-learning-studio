import { Banknote, Boxes, KeyRound, Laptop, ShieldCheck, Trash2, TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import type { ChargeLevel, LabRequirements } from '@/data/types'
import { cn } from '@/lib/utils'

const CHARGE_META: Record<ChargeLevel, { label: string; className: string }> = {
  none: { label: 'No charges', className: 'bg-success/14 text-success' },
  low: { label: 'Low cost', className: 'bg-info/12 text-info' },
  moderate: { label: 'Moderate cost', className: 'bg-warning/16 text-[color-mix(in_oklch,var(--warning),var(--foreground)_35%)]' },
  high: { label: 'High cost', className: 'bg-destructive/10 text-destructive' },
}

function Row({ icon: Icon, label, children }: { icon: typeof Boxes; label: string; children: ReactNode }) {
  return (
    <div className="flex gap-3">
      <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
      <div className="min-w-0">
        <dt className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{label}</dt>
        <dd className="mt-0.5 text-sm">{children}</dd>
      </div>
    </div>
  )
}

/** Resources, permissions, cost, free alternative, and clean-up for a lab. Nothing is ever created automatically. */
export function LabRequirementsPanel({ lab }: { lab: LabRequirements | null }) {
  if (!lab) {
    return (
      <div className="flex items-start gap-3 rounded-2xl border bg-card px-4 py-3 text-sm">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" />
        <p>No Azure resources needed for this session.</p>
      </div>
    )
  }
  const charge = CHARGE_META[lab.charges]
  return (
    <div className={cn('rounded-2xl border p-4', lab.charges === 'high' || lab.charges === 'moderate' ? 'border-warning/40 bg-warning/[0.05]' : 'bg-card')}>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-medium', charge.className)}>{charge.label}</span>
        <span className="flex items-center gap-1 text-xs text-muted-foreground">
          <TriangleAlert className="size-3.5" />
          You create and delete these resources yourself in your own subscription. The app never touches Azure.
        </span>
      </div>
      <dl className="grid gap-4 sm:grid-cols-2">
        <Row icon={Boxes} label="Azure resources">
          <ul className="list-disc space-y-0.5 pl-4">{lab.azureResources.map((r) => <li key={r}>{r}</li>)}</ul>
        </Row>
        <Row icon={KeyRound} label="Permissions">{lab.permissions}</Row>
        <Row icon={Banknote} label="Potential charges">{lab.chargeNote}</Row>
        <Row icon={Laptop} label="Free or local alternative">{lab.freeAlternative}</Row>
        <div className="sm:col-span-2">
          <Row icon={Trash2} label="Clean up afterwards">{lab.cleanup}</Row>
        </div>
      </dl>
    </div>
  )
}
