import { Outlet, useLocation } from 'react-router-dom'
import { Activity, Search, Settings2 } from 'lucide-react'
import Navigation from '../components/core/Navigation'

const pageNames = {
  '/': 'COMMAND CENTER',
  '/materials': 'MATERIAL REGISTRY',
  '/forecast': 'FORECAST LAB',
  '/exchange': 'EXCHANGE NETWORK',
  '/impact': 'IMPACT OBSERVATORY',
}

function MainLayout() {
  const location = useLocation()
  const currentPage = pageNames[location.pathname] ?? 'RE:MATTER'

  return (
    <main className="app-shell">
      <Navigation />

      <section className="workspace">
        <header className="topbar">
          <div className="breadcrumb">
            <span>RE:MATTER</span>
            <span className="breadcrumb-slash">/</span>
            <span className="breadcrumb-current">{currentPage}</span>
          </div>

          <div className="topbar-right">
            <span className="system-status">
              <span className="status-dot" />
              SYSTEM READY
            </span>
            <button className="icon-action" type="button" aria-label="Activity">
              <Activity size={18} />
            </button>
            <button className="icon-action" type="button" aria-label="Search">
              <Search size={18} />
            </button>
            <button className="icon-action" type="button" aria-label="Settings">
              <Settings2 size={18} />
            </button>
          </div>
        </header>

        <Outlet />
      </section>
    </main>
  )
}

export default MainLayout
