import { createBrowserRouter } from 'react-router-dom'

import { AdminLayout } from '../components/layout/admin-layout'
import { RouteHydrateFallback } from '../components/feedback/route-hydrate-fallback'
import { ProtectedRoute } from '../features/authentication/components/protected-route'

export const router = createBrowserRouter([
  {
    path: '/login',
    HydrateFallback: RouteHydrateFallback,
    lazy: async () => {
      const { LoginPage } = await import(
        '../features/authentication/pages/login-page'
      )
      return { Component: LoginPage }
    },
  },
  {
    path: '/forgot-password',
    HydrateFallback: RouteHydrateFallback,
    lazy: async () => {
      const { ForgotPasswordPage } = await import(
        '../features/authentication/pages/forgot-password-page'
      )
      return { Component: ForgotPasswordPage }
    },
  },
  {
    path: '/status',
    HydrateFallback: RouteHydrateFallback,
    lazy: async () => {
      const { SetupPage } = await import(
        '../features/system/pages/setup-page'
      )
      return { Component: SetupPage }
    },
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          {
            index: true,
            HydrateFallback: RouteHydrateFallback,
            lazy: async () => {
              const { OverviewPage } = await import(
                '../features/dashboard/pages/overview-page'
              )
              return { Component: OverviewPage }
            },
          },
          {
            path: 'users',
            HydrateFallback: RouteHydrateFallback,
            lazy: async () => {
              const { UsersPage } = await import(
                '../features/users/pages/users-page'
              )
              return { Component: UsersPage }
            },
          },
          {
            path: 'users/:id',
            HydrateFallback: RouteHydrateFallback,
            lazy: async () => {
              const { UserDetailsPage } = await import(
                '../features/users/pages/user-details-page'
              )
              return { Component: UserDetailsPage }
            },
          },
          {
            path: 'lighthouse',
            HydrateFallback: RouteHydrateFallback,
            lazy: async () => {
              const { LighthousePage } = await import(
                '../features/lighthouse/pages/lighthouse-page'
              )
              return { Component: LighthousePage }
            },
          },
          {
            path: 'events',
            HydrateFallback: RouteHydrateFallback,
            lazy: async () => {
              const { EventsPage } = await import(
                '../features/events/pages/events-page'
              )
              return { Component: EventsPage }
            },
          },
          {
            path: 'ai-assistant',
            HydrateFallback: RouteHydrateFallback,
            lazy: async () => {
              const { AiAssistantPage } = await import(
                '../features/ai-assistant/pages/ai-assistant-page'
              )
              return { Component: AiAssistantPage }
            },
          },
          {
            path: 'open-heavens',
            HydrateFallback: RouteHydrateFallback,
            lazy: async () => {
              const { OpenHeavensPage } = await import(
                '../features/open-heavens/pages/open-heavens-page'
              )
              return { Component: OpenHeavensPage }
            },
          },
          {
            path: 'academy',
            HydrateFallback: RouteHydrateFallback,
            lazy: async () => {
              const { AcademyPage } = await import(
                '../features/academy/pages/academy-page'
              )
              return { Component: AcademyPage }
            },
          },
        ],
      },
    ],
  },
  {
    path: '*',
    HydrateFallback: RouteHydrateFallback,
    lazy: async () => {
      const { NotFoundPage } = await import(
        '../features/system/pages/not-found-page'
      )
      return { Component: NotFoundPage }
    },
  },
], { basename: import.meta.env.BASE_URL.replace(/\/+$/, '') || '/' })
