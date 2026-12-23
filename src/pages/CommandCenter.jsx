import { Activity, ArrowUpRight, Boxes, BrainCircuit, Network } from 'lucide-react'
import { useMemo } from 'react'
import useAppStore from '../store/appStore'

function CommandCenter() {
  const materials = useAppStore((state) => state.materials)
  const forecasts = useAppStore((state) => state.forecasts)
  const transactions = useAppStore((state) => state.transactions)

  const quantityByUnit = useMemo(() => {
    return materials.reduce((totals, material) => {
      const unit = material.unit?.trim() || 'unspecified'
      const quantity = Number(material.quantity) || 0

      totals[unit] = (totals[unit] || 0) + quantity
      return totals
    }, {})
  }, [materials])

  const quantitySummary = Object.entries(quantityByUnit)
    .map(([unit, quantity]) =>
      `${quantity.toLocaleString('en-IN')} ${unit}`,
    )
    .join(' · ')

  const metrics = [
    {
      label: 'REGISTERED MATERIALS',
      value: materials.length.toString().padStart(2, '0'),
      detail: 'Material records',
      icon: Boxes,
    },
    {
      label: 'AVAILABLE QUANTITY',
      value: quantitySummary || '—',
      detail: 'Quantities grouped by measurement unit',
      icon: Activity,
    },
    {
      label: 'FORECAST RUNS',
      value: forecasts.length.toString().padStart(2, '0'),
      detail: 'Saved forecasts',
      icon: BrainCircuit,
    },
    {
      label: 'EXCHANGE ACTIVITY',
      value: transactions.length.toString().padStart(2, '0'),
      detail: 'Recorded transactions',
      icon: Network,
    },
  ]

  return (
    <div className="page-content">
      <section className="intro-row">
        <div>
          <p className="eyebrow">CIRCULAR MATERIAL INTELLIGENCE / OVERVIEW</p>
          <h1>
            Matter, <span>in motion.</span>
          </h1>
          <p className="intro-description">
            Monitor resources, anticipate surplus and turn unused
            construction materials into new opportunities.
          </p>
        </div>
        <div className="live-indicator">
          <span className="status-dot" />
          LIVE WORKSPACE
        </div>
      </section>

      <section className="metrics" aria-label="Platform metrics">
        {metrics.map(({ label, value, detail, icon: Icon }) => (
          <article className="metric" key={label}>
            <div className="metric-top">
              <span className="metric-label">{label}</span>
              <Icon size={17} strokeWidth={1.6} />
            </div>
            <strong className="metric-value">{value}</strong>
            <span className="metric-detail">{detail}</span>
          </article>
        ))}
      </section>

      <section className="registry-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">RESOURCE INTELLIGENCE</p>
            <h2>Material overview</h2>
          </div>
          <span className="record-count">
            {materials.length} RECORDS
          </span>
        </div>

        {materials.length === 0 ? (
          <div className="empty-state">
            <Boxes size={28} />
            <h3>No material records yet</h3>
            <p>Add materials in the Material Registry to populate this overview.</p>
          </div>
        ) : (
          <div className="resource-table">
            <div className="table-header">
              <span>MATERIAL</span>
              <span>CATEGORY</span>
              <span>QUANTITY</span>
              <span>LOCATION</span>
              <span>STATUS</span>
            </div>

            {materials.slice(0, 6).map((material) => (
              <div className="resource-row" key={material.id}>
                <div className="resource-name">
                  <span className="resource-symbol">
                    <Boxes size={16} />
                  </span>
                  <div>
                    <strong>{material.name}</strong>
                    <small>{material.id}</small>
                  </div>
                </div>
                <span className="resource-type">{material.category}</span>
                <span>
                  {Number(material.quantity).toLocaleString('en-IN')} {material.unit}
                </span>
                <span>{material.location}</span>
                <span className="resource-status">
                  <span className="status-dot" />
                  {material.status}
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="section-footer">
          <span>Showing up to 6 recent material records</span>
          <span className="footer-mark">
            RE:MATTER <ArrowUpRight size={13} />
          </span>
        </div>
      </section>

      <footer className="app-footer">
        <span>RE:MATTER / CIRCULAR CONSTRUCTION INTELLIGENCE</span>
        <span>NOTHING WASTED. EVERYTHING REVALUED.</span>
      </footer>
    </div>
  )
}

export default CommandCenter
