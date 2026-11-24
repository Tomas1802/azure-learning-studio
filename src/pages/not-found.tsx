import { Compass } from 'lucide-react'
import { Link } from 'react-router'
import { EmptyState } from '@/components/common'
import { buttonVariants } from '@/components/ui/button'

export function NotFoundPage({ message = 'This page does not exist.' }: { message?: string }) {
  return (
    <div className="mx-auto max-w-lg px-6 py-20">
      <EmptyState icon={Compass} title="Page not found" action={<Link to="/course" className={buttonVariants()}>Open the curriculum</Link>}>
        {message}
      </EmptyState>
    </div>
  )
}
