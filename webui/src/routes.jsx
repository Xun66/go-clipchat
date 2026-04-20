import RootRedirectPage from './pages/RootRedirectPage'
import RoomShellPage from './pages/RoomShellPage'
import NotFoundPage from './pages/NotFoundPage'
import RouteErrorBoundary from './pages/RouteErrorBoundary'

const rawRoutes = [
  {
    path: '/',
    Component: RootRedirectPage,
    entry: 'src/pages/RootRedirectPage.jsx'
  },
  {
    path: '/app-shell',
    Component: RoomShellPage,
    entry: 'src/pages/RoomShellPage.jsx'
  },
  {
    path: '/:lang',
    lazy: () => import('./pages/seo/LandingPage')
  },
  {
    path: '/:lang/about',
    lazy: () => import('./pages/seo/AboutPage')
  },
  {
    path: '/:lang/privacy',
    lazy: () => import('./pages/seo/PrivacyPage')
  },
  {
    path: '/:lang/room/:roomId',
    Component: RoomShellPage,
    entry: 'src/pages/RoomShellPage.jsx'
  },
  {
    path: '*',
    Component: NotFoundPage,
    entry: 'src/pages/NotFoundPage.jsx'
  }
]

export const routes = rawRoutes.map((route) => ({
  ...route,
  ErrorBoundary: RouteErrorBoundary
}))
