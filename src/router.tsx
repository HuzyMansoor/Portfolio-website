import { createBrowserRouter, createMemoryRouter, type RouteObject } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'

// Project and About pages are code-split: the markdown parser only loads on project pages.
const routes: RouteObject[] = [
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/projects/:slug', lazy: () => import('./pages/ProjectPage').then((m) => ({ Component: m.ProjectPage })) },
      { path: '/reach-out', lazy: () => import('./pages/ReachOut').then((m) => ({ Component: m.ReachOut })) },
      { path: '/about', lazy: () => import('./pages/About').then((m) => ({ Component: m.About })) },
      { path: '*', element: <NotFound /> },
    ],
  },
  // Admin portal: separate layout, lazy-loaded, not linked from the public site.
  { path: '/admin/*', lazy: () => import('./admin/AdminApp') },
]

// The artifact preview runs in a sandboxed frame that doesn't pass URL paths through, so it keeps history in memory.
export const router = import.meta.env.MODE === 'artifact' ? createMemoryRouter(routes) : createBrowserRouter(routes)
