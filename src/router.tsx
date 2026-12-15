import { createBrowserRouter } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'

// Project and About pages are code-split: the markdown parser only loads on project pages.
export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/projects/:slug', lazy: () => import('./pages/ProjectPage').then((m) => ({ Component: m.ProjectPage })) },
      { path: '/about', lazy: () => import('./pages/About').then((m) => ({ Component: m.About })) },
      { path: '*', element: <NotFound /> },
    ],
  },
])
