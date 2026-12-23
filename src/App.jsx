
import { useState } from 'react'
import {
  Activity,
  ArrowUpRight,
  Boxes,
  BrainCircuit,
  Building2,
  CircleDot,
  Command,
  GitBranch,
  Leaf,
  Layers3,
  MapPin,
  Network,
  Recycle,
  ScanLine,
  Search,
  Settings2,
  Sparkles,
  Waypoints,
} from 'lucide-react'

const navigation = [
  { name: 'Command Center', icon: Command },
  { name: 'Material Registry', icon: Boxes },
  { name: 'Forecast Lab', icon: BrainCircuit },
  { name: 'Exchange Network', icon: Network },
  { name: 'Impact Observatory', icon: Leaf },
]

const resources = [
  {
    id: 'MAT-001',
    name: 'Structural steel',
    type: 'METAL / GRADE FE-500',
    amount: '12.4 T',
    status: 'Potential surplus',
    progress: 78,
  },
  {
    id: 'MAT-002',
    name: 'Concrete blocks',
    type: 'MASONRY / STANDARD',
    amount: '4,800 U',
    status: 'Available',
    progress: 56,
  },
  {
    id: 'MAT-003',
    name: 'Timber panels',
    type: 'WOOD / ENGINEERED',
    amount: '2.8 T',
    status: 'Forecasting',
    progress: 34,
  },
]

function App() {
  const [activePage, setActivePage] = useState('Command Center')
  const [search, setSearch] = useState('')

  return (
    <main className="app-shell">
      <aside className="rail">
        <div className="brand-mark">
          <Recycle size={23} />
        </div>

        <div className="rail-line" />

        <nav className="rail-nav">
          {navigation.map((item) => {
            const Icon = item.icon
            const active = activePage === item.name

            return (
              <button
                key={item.name}
                className={`rail-button ${active ? 'active' : ''}`}
                title={item.name}
                aria-label={item.name}
                onClick={() => setActivePage(item.name)}
              >
                <Icon size={19} strokeWidth={1.7} />
              </button>
            )
          })}
        </nav>

        <div className="rail-bottom">
          <button className="rail-button" title="Settings">
            <Settings2 size={19} />
          </button>
          <div className="user-orbit">R</div>
        </div>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div className="breadcrumb">
            <span>RE:MATTER</span>
            <span className="breadcrumb-slash">/</span>
            <span className="breadcrumb-current">{activePage.toUpperCase()}</span>
          </div>

          <div className="topbar-right">
            <span className="system-status">
              <span className="status-dot" />
              SYSTEM READY
            </span>
            <button className="icon-action" aria-label="Search">
              <Search size={18} />
            </button>
            <button className="icon-action" aria-label="Settings">
              <Settings2 size={18} />
            </button>
          </div>
        </header>

        <div className="page-content">
          <section className="intro-row">
            <div>
              <div className="eyebrow">
                <ScanLine size={13} />
                RESOURCE INTELLIGENCE / OVERVIEW
              </div>

              <h1>
                Matter,
                <span> in motion.</span>
              </h1>

              <p className="intro-copy">
                See what your projects have. Discover what they will need.
                Connect the space between.
              </p>
            </div>

            <div className="date-marker">
              <span>OPERATIONAL VIEW</span>
              <strong>GLOBAL / LOCAL</strong>
              <small>DEMO ENVIRONMENT</small>
            </div>
          </section>

          <section className="metrics">
            <article className="metric">
              <span className="metric-label">MATERIAL RECORDS</span>
              <div className="metric-value">03 <Boxes size={18} /></div>
              <span className="metric-foot">Illustrative dataset</span>
            </article>

            <article className="metric">
              <span className="metric-label">SURPLUS SIGNALS</span>
              <div className="metric-value green">01 <Activity size={18} /></div>
              <span className="metric-foot">Awaiting forecast validation</span>
            </article>

            <article className="metric">
              <span className="metric-label">POTENTIAL CONNECTIONS</span>
              <div className="metric-value">02 <GitBranch size={18} /></div>
              <span className="metric-foot">Illustrative opportunities</span>
            </article>

            <article className="metric">
              <span className="metric-label">IMPACT TRACKING</span>
              <div className="metric-value">ON <Leaf size={18} /></div>
              <span className="metric-foot">Awaiting verified transactions</span>
            </article>
          </section>

          <section className="intelligence-layout">
            <article className="flow-panel">
              <div className="panel-heading">
                <div>
                  <div className="eyebrow">
                    <Waypoints size={14} />
                    SPATIAL INTELLIGENCE
                  </div>
                  <h2>The MatterFlow network</h2>
                </div>
                <span className="panel-index">MF / 001</span>
              </div>

              <div className="network-stage">
                <div className="network-grid" />

                <svg
                  className="network-lines"
                  viewBox="0 0 700 390"
                  preserveAspectRatio="none"
                >
                  <path d="M130 105 C240 105 240 185 350 185" />
                  <path d="M350 185 C465 185 470 90 580 90" />
                  <path d="M350 185 C465 185 470 290 580 290" />
                  <path d="M130 105 C220 250 230 290 350 290" />
                  <circle cx="350" cy="185" r="4" />
                </svg>

                <div className="network-node node-surplus">
                  <span className="node-symbol"><Layers3 size={19} /></span>
                  <span className="node-name">SURPLUS SOURCE</span>
                  <strong>Project Alpha</strong>
                  <small>Structural steel</small>
                </div>

                <div className="network-node node-core">
                  <span className="core-ring" />
                  <Sparkles size={23} />
                  <strong>MATTER</strong>
                  <small>INTELLIGENCE</small>
                </div>

                <div className="network-node node-demand">
                  <span className="node-symbol"><Building2 size={19} /></span>
                  <span className="node-name">DEMAND NODE</span>
                  <strong>Project Beta</strong>
                  <small>Material requirement</small>
                </div>

                <div className="network-node node-secondary">
                  <span className="node-symbol"><CircleDot size={19} /></span>
                  <span className="node-name">RESOURCE NODE</span>
                  <strong>Project Gamma</strong>
                  <small>Potential demand</small>
                </div>

                <div className="network-legend">
                  <span><i className="legend-green" /> SURPLUS</span>
                  <span><i className="legend-white" /> DEMAND</span>
                  <span><i className="legend-muted" /> CONNECTION</span>
                </div>

                <div className="network-coordinates">
                  MF / SPATIAL VIEW<br />
                  SIMULATED NETWORK
                </div>
              </div>

              <div className="flow-footer">
                <span><span className="status-dot" /> NETWORK VISUALIZATION</span>
                <span>SELECT A NODE TO INSPECT IN FUTURE MODULE</span>
              </div>
            </article>

            <aside className="signal-panel">
              <div className="eyebrow">
                <BrainCircuit size={14} />
                PREDICTIVE INTELLIGENCE
              </div>

              <h2>Signals from the future.</h2>

              <div className="signal-feature">
                <div className="signal-icon"><Sparkles size={18} /></div>
                <div>
                  <span className="signal-tag">FORECAST ENGINE</span>
                  <h3>Surplus detection</h3>
                  <p>Identify material that may remain unused before project completion.</p>
                </div>
              </div>

              <div className="signal-divider" />

              <div className="signal-feature">
                <div className="signal-icon"><GitBranch size={18} /></div>
                <div>
                  <span className="signal-tag">ALLOCATION ENGINE</span>
                  <h3>Compatibility matching</h3>
                  <p>Compare predicted supply with material specifications and demand.</p>
                </div>
              </div>

              <div className="signal-divider" />

              <div className="signal-feature">
                <div className="signal-icon"><Leaf size={18} /></div>
                <div>
                  <span className="signal-tag">IMPACT ENGINE</span>
                  <h3>Reuse intelligence</h3>
                  <p>Track verified reuse and estimate its environmental contribution.</p>
                </div>
              </div>

              <div className="signal-note">
                <Activity size={15} />
                <span>Prediction engine not connected yet.</span>
              </div>
            </aside>
          </section>

          <section className="registry-section">
            <div className="registry-heading">
              <div>
                <div className="eyebrow">
                  <Boxes size={14} />
                  MATERIAL INTELLIGENCE
                </div>
                <h2>Resource observations</h2>
              </div>

              <div className="registry-search">
                <Search size={15} />
                <input
                  placeholder="Find a material..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>
            </div>

            <div className="resource-table">
              <div className="resource-header">
                <span>IDENTIFIER / MATERIAL</span>
                <span>CLASSIFICATION</span>
                <span>QUANTITY</span>
                <span>STATE</span>
                <span>INDEX</span>
              </div>

              {resources
                .filter((resource) =>
                  `${resource.name} ${resource.id}`
                    .toLowerCase()
                    .includes(search.toLowerCase())
                )
                .map((resource) => (
                  <div className="resource-row" key={resource.id}>
                    <div className="resource-name">
                      <strong>{resource.name}</strong>
                      <small>{resource.id}</small>
                    </div>
                    <span className="resource-type">{resource.type}</span>
                    <strong>{resource.amount}</strong>
                    <span className="resource-state">{resource.status}</span>
                    <div className="resource-index">
                      <span><i style={{ width: `${resource.progress}%` }} /></span>
                      <small>{resource.progress}</small>
                    </div>
                  </div>
                ))}
            </div>
          </section>

          <footer className="app-footer">
            <span>RE:MATTER / NOTHING WASTED. EVERYTHING REVALUED.</span>
            <span>DEVELOPMENT BUILD <ArrowUpRight size={12} /></span>
          </footer>
        </div>
      </section>
    </main>
  )
}

export default App
