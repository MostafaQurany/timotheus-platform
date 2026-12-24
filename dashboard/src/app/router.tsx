import { createBrowserRouter, Navigate, redirect } from 'react-router-dom'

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
        index: true,
        HydrateFallback: RouteHydrateFallback,
        lazy: async () => {
          const { ChooseAreaPage } = await import('../features/system/pages/choose-area-page')
          return { Component: ChooseAreaPage }
        },
      },
      {
        path: 'app',
        element: <AdminLayout />,
        children: [
          {
            index: true,
            HydrateFallback: RouteHydrateFallback,
            lazy: async () => {
              const { OverviewPage } = await import('../features/dashboard/pages/overview-page')
              return { element: <OverviewPage /> }
            },
          },
          {
            path: 'users',
            HydrateFallback: RouteHydrateFallback,
            lazy: async () => {
              const { UsersPage } = await import('../features/users/pages/users-page')
              return { element: <UsersPage /> }
            },
          },
          {
            path: 'users/:id',
            HydrateFallback: RouteHydrateFallback,
            lazy: async () => {
              const { UserDetailsPage } = await import('../features/users/pages/user-details-page')
              return { element: <UserDetailsPage /> }
            },
          },
          {
            path: 'academy',
            HydrateFallback: RouteHydrateFallback,
            lazy: async () => {
              const { AcademyPage } = await import('../features/academy/pages/academy-page')
              return { element: <AcademyPage area="app" /> }
            },
          },
          {
            path: 'events',
            HydrateFallback: RouteHydrateFallback,
            lazy: async () => {
              const { EventsPage } = await import('../features/events/pages/events-page')
              return { element: <EventsPage /> }
            },
          },
          {
            path: 'home-promo',
            HydrateFallback: RouteHydrateFallback,
            lazy: async () => {
              const { HomePromoPage } = await import('../features/home-promo/pages/home-promo-page')
              return { element: <HomePromoPage /> }
            },
          },
          {
            path: 'notifications',
            HydrateFallback: RouteHydrateFallback,
            lazy: async () => {
              const { NotificationsPage } = await import('../features/notifications/pages/notifications-page')
              return { element: <NotificationsPage /> }
            },
          },
          {
            path: 'open-heavens',
            HydrateFallback: RouteHydrateFallback,
            lazy: async () => {
              const { OpenHeavensPage } = await import('../features/open-heavens/pages/open-heavens-page')
              return { element: <OpenHeavensPage /> }
            },
          },
          {
            path: 'lighthouse',
            HydrateFallback: RouteHydrateFallback,
            lazy: async () => {
              const { LighthousePage } = await import('../features/lighthouse/pages/lighthouse-page')
              return { element: <LighthousePage /> }
            },
          },
          {
            path: 'ai-assistant',
            HydrateFallback: RouteHydrateFallback,
            lazy: async () => {
              const { AiAssistantPage } = await import('../features/ai-assistant/pages/ai-assistant-page')
              return { element: <AiAssistantPage /> }
            },
          },
        ],
      },
      {
        path: 'website',
        element: <AdminLayout />,
        children: [
          {
            index: true,
            HydrateFallback: RouteHydrateFallback,
            lazy: async () => {
              const { WebsiteManager } = await import('../features/academy/pages/website-manager')
              return { element: <WebsiteManager view="content" /> }
            },
          },
          {
            path: 'content/:partId',
            HydrateFallback: RouteHydrateFallback,
            lazy: async () => {
              const { WebsiteManager } = await import('../features/academy/pages/website-manager')
              return { element: <WebsiteManager view="content" /> }
            },
          },
          {
            path: 'inbox',
            HydrateFallback: RouteHydrateFallback,
            lazy: async () => {
              const { WebsiteManager } = await import('../features/academy/pages/website-manager')
              return { element: <WebsiteManager view="inbox" /> }
            },
          },
          {
            path: 'events',
            HydrateFallback: RouteHydrateFallback,
            lazy: async () => {
              const { WebsiteEventsPage } = await import('../features/academy/pages/website-events')
              return { element: <WebsiteEventsPage /> }
            },
          },
          {
            path: 'academy',
            HydrateFallback: RouteHydrateFallback,
            lazy: async () => {
              const { AcademyPage } = await import('../features/academy/pages/academy-page')
              return { element: <AcademyPage area="website" /> }
            },
          },
          {
            path: 'users',
            HydrateFallback: RouteHydrateFallback,
            lazy: async () => {
              const { UsersPage } = await import('../features/users/pages/users-page')
              return { element: <UsersPage /> }
            },
          },
          {
            path: 'users/:id',
            HydrateFallback: RouteHydrateFallback,
            lazy: async () => {
              const { UserDetailsPage } = await import('../features/users/pages/user-details-page')
              return { element: <UserDetailsPage /> }
            },
          },
        ],
      },
      // Addresses from before the dashboard was split in two.
      { path: 'users', element: <Navigate to="/app/users" replace /> },
      { path: 'users/:id', loader: ({ params }) => redirect(`/app/users/${params.id}`) },
      { path: 'lighthouse', element: <Navigate to="/app/lighthouse" replace /> },
      { path: 'ai-assistant', element: <Navigate to="/app/ai-assistant" replace /> },
      { path: 'open-heavens', element: <Navigate to="/app/open-heavens" replace /> },
      { path: 'events', element: <Navigate to="/website/events" replace /> },
      { path: 'academy', element: <Navigate to="/website" replace /> },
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
