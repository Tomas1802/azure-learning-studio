import { AlertTriangle } from 'lucide-react'
import { isRouteErrorResponse, Link, useRouteError } from 'react-router'
import { buttonVariants } from '@/components/ui/button'

export function RouteError() {
  const error = useRouteError()
  const message = isRouteErrorResponse(error) ? `${error.status} ${error.statusText}` : error instanceof Error ? error.message : 'Unknown error'
  return (
    <div className="grid min-h-svh place-items-center p-6">
      <div className="max-w-md rounded-2xl border bg-card p-8 text-center">
        <AlertTriangle className="mx-auto mb-3 size-8 text-warning" />
        <h1 className="text-lg font-semibold">Something went wrong</h1>
        <p className="mt-2 text-sm text-muted-foreground">Your progress is stored safely in this browser. Reload the page or go back to the dashboard.</p>
        <pre className="mt-4 overflow-auto rounded-lg bg-muted p-3 text-left text-xs">{message}</pre>
        <Link to="/" className={buttonVariants({ className: 'mt-6' })}>
          Back to dashboard
        </Link>
      </div>
    </div>
  )
}
