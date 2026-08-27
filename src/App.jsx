import { Routes, Route, Navigate, NavLink, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import clsx from 'clsx'
import Home from './pages/Home.jsx'
import ScenarioIndex from './pages/ScenarioIndex.jsx'
import ScenarioDetail from './pages/ScenarioDetail.jsx'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function TopNav() {
  const link = ({ isActive }) =>
    clsx(
      'border px-4 py-2 text-[16px] font-medium transition-colors',
      isActive
        ? 'border-accent bg-accent text-surface'
        : 'border-line bg-transparent text-ink hover:border-ink'
    )

  return (
    <header className="sticky top-0 z-40 flex items-center justify-between gap-6 border-b border-line bg-surface px-10 py-3.5">
      <div className="flex items-baseline gap-4">
        <span className="caps text-label font-semibold tracking-capsWide text-ink">
          BESS / Frequency Regulation
        </span>
        <span className="font-mono text-meta text-muted">
          University of Ruhuna &middot; EIE
        </span>
      </div>
      <nav className="flex gap-2">
        <NavLink to="/" end className={link}>
          Home
        </NavLink>
        <NavLink to="/scenarios" className={link}>
          Scenarios
        </NavLink>
      </nav>
    </header>
  )
}

export default function App() {
  return (
    <div className="min-h-screen text-ink">
      <ScrollToTop />
      <TopNav />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/scenarios" element={<ScenarioIndex />} />
        <Route path="/scenarios/:id" element={<ScenarioDetail />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  )
}
