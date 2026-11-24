interface Props {
  active?: boolean
  payload?: { value?: number | string; name?: string; color?: string }[]
  label?: string | number
  format?: (v: number | string) => string
  labelFormat?: (l: string | number) => string
}

/** Themed Recharts tooltip. */
export function ChartTooltip({ active, payload, label, format = String, labelFormat = String }: Props) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border bg-popover px-3 py-2 text-xs shadow-md">
      {label !== undefined && <p className="mb-1 text-muted-foreground">{labelFormat(label)}</p>}
      {payload.map((p, i) => (
        <p key={i} className="tabular font-medium">
          {format(p.value ?? '')}
        </p>
      ))}
    </div>
  )
}
