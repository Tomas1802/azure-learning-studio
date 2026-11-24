import { createBrowserRouter, RouterProvider } from 'react-router'
import { Toaster } from 'sonner'
import { AppShell } from '@/components/layout/app-shell'
import { RouteError } from '@/components/layout/route-error'
import { TooltipProvider } from '@/components/ui/tooltip'
import { ThemeProvider, useTheme } from '@/hooks/theme'
import { TimerProvider } from '@/hooks/timer'
import { DashboardPage } from '@/pages/dashboard'
import { CurriculumPage } from '@/pages/curriculum'
import { LessonPage } from '@/pages/lesson'
import { ProgressPage } from '@/pages/progress'
import { JournalPage } from '@/pages/journal'
import { ResourcesPage } from '@/pages/resources'
import { SettingsPage } from '@/pages/settings'
import { NotFoundPage } from '@/pages/not-found'

const router = createBrowserRouter([
  {
    element: <AppShell />,
    errorElement: <RouteError />,
    children: [
      { path: '/', element: <DashboardPage /> },
      { path: '/course', element: <CurriculumPage /> },
      { path: '/lesson/:lessonId', element: <LessonPage /> },
      { path: '/progress', element: <ProgressPage /> },
      { path: '/journal', element: <JournalPage /> },
      { path: '/resources', element: <ResourcesPage /> },
      { path: '/settings', element: <SettingsPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
], { basename: import.meta.env.BASE_URL.replace(/\/$/, '') || '/' })

function ThemedToaster() {
  const { resolved } = useTheme()
  return <Toaster theme={resolved} position="bottom-right" richColors closeButton />
}

export default function App() {
  return (
    <ThemeProvider>
      <TimerProvider>
        <TooltipProvider>
          <RouterProvider router={router} />
          <ThemedToaster />
        </TooltipProvider>
      </TimerProvider>
    </ThemeProvider>
  )
}
