import { NavLink } from 'react-router-dom'
import {
  BrainCircuit,
  Boxes,
  Command,
  Leaf,
  Network,
  Recycle,
  Settings2,
} from 'lucide-react'

const navigationItems = [
  { name: 'Command Center', path: '/', icon: Command },
  { name: 'Material Registry', path: '/materials', icon: Boxes },
  { name: 'Forecast Lab', path: '/forecast', icon: BrainCircuit },
  { name: 'Exchange Network', path: '/exchange', icon: Network },
  { name: 'Impact Observatory', path: '/impact', icon: Leaf },
]

function Navigation() {
  return (
    <aside className="rail">
      <NavLink to="/" className="brand-mark" aria-label="RE:MATTER home">
        <Recycle size={23} />
      </NavLink>

      <div className="rail-line" />

      <nav className="rail-nav" aria-label="Main navigation">
        {navigationItems.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/'}
            title={name}
            aria-label={name}
            className={({ isActive }) =>
              `rail-button ${isActive ? 'active' : ''}`
            }
          >
            <Icon size={19} strokeWidth={1.7} />
          </NavLink>
        ))}
      </nav>

      <div className="rail-bottom">
        <button
          className="rail-button"
          type="button"
          title="Settings"
          aria-label="Settings"
        >
          <Settings2 size={19} />
        </button>
        <div className="user-orbit" title="RE:MATTER user">R</div>
      </div>
    </aside>
  )
}

export default Navigation
