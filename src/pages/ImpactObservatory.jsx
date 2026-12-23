import { useMemo } from 'react'
import {
  Activity,
  ArrowLeftRight,
  BarChart3,
  Boxes,
  CheckCircle2,
  Leaf,
  PackageCheck,
  ShieldAlert,
  Truck,
} from 'lucide-react'
import useAppStore from '../store/appStore'
import './ImpactObservatory.css'

function formatQuantity(value) {
  return Number(value).toLocaleString(undefined, {
    maximumFractionDigits: 2,
  })
}

function ImpactObservatory() {
  const materials = useAppStore((state) => state.materials)
  const forecasts = useAppStore((state) => state.forecasts)
  const transactions = useAppStore((state) => state.transactions)

  const metrics = useMemo(() => {
    const availableMaterials = materials.filter(
      (material) => material.status === 'Available',
    )

    const surplusForecasts = forecasts.filter(
      (forecast) => Number(forecast.surplusQuantity) > 0,
    )

    const shortageForecasts = forecasts.filter(
      (forecast) => Number(forecast.surplusQuantity) < 0,
    )

    const proposals = transactions.filter(
      (transaction) =>
        transaction.type === 'material_exchange_proposal',
    )

    const completedProposals = proposals.filter(
      (transaction) => transaction.status === 'Completed',
    )

    const activeProposals = proposals.filter(
      (transaction) => transaction.status !== 'Completed',
    )

    const surplusByUnit = Object.entries(
      surplusForecasts.reduce((totals, forecast) => {
        const unit = forecast.unit || 'unspecified'
        totals[unit] =
          (totals[unit] || 0) +
          Number(forecast.surplusQuantity)
        return totals
      }, {}),
    )

    const activeByUnit = Object.entries(
      activeProposals.reduce((totals, transaction) => {
        const unit = transaction.unit || 'unspecified'
        totals[unit] =
          (totals[unit] || 0) +
          Number(transaction.quantity)
        return totals
      }, {}),
    )

    const completedByUnit = Object.entries(
      completedProposals.reduce((totals, transaction) => {
        const unit = transaction.unit || 'unspecified'
        totals[unit] =
          (totals[unit] || 0) +
          Number(transaction.quantity)
        return totals
      }, {}),
    )

    const categoryCounts = Object.entries(
      materials.reduce((counts, material) => {
        const category = material.category || 'Uncategorized'
        counts[category] = (counts[category] || 0) + 1
        return counts
      }, {}),
    ).sort((a, b) => b[1] - a[1])

    return {
      availableMaterials,
      surplusForecasts,
      shortageForecasts,
      proposals,
      completedProposals,
      activeProposals,
      surplusByUnit,
      activeByUnit,
      completedByUnit,
      categoryCounts,
    }
  }, [materials, forecasts, transactions])

  const maxCategoryCount = Math.max(
    1,
    ...metrics.categoryCounts.map(([, count]) => count),
  )

  return (
    <div className="page-content impact-page">
      <section className="intro-row">
        <div>
          <span className="eyebrow">SUSTAINABILITY INTELLIGENCE / 01</span>
          <h1>Impact Observatory</h1>
          <p>
            Monitor material circulation, forecast opportunities and
            exchange activity across the RE:MATTER ecosystem.
          </p>
        </div>

        <div className="impact-live-status">
          <span className="status-dot" />
          LIVE APPLICATION DATA
        </div>
      </section>

      <section className="impact-metric-grid">
        <article className="impact-metric-card">
          <div className="impact-metric-icon">
            <Boxes size={19} />
          </div>
          <span>REGISTERED MATERIALS</span>
          <strong>{materials.length}</strong>
          <small>Material records in registry</small>
        </article>

        <article className="impact-metric-card">
          <div className="impact-metric-icon">
            <PackageCheck size={19} />
          </div>
          <span>AVAILABLE RECORDS</span>
          <strong>{metrics.availableMaterials.length}</strong>
          <small>Currently marked available</small>
        </article>

        <article className="impact-metric-card">
          <div className="impact-metric-icon">
            <Activity size={19} />
          </div>
          <span>SURPLUS FORECASTS</span>
          <strong>{metrics.surplusForecasts.length}</strong>
          <small>Potential reuse opportunities</small>
        </article>

        <article className="impact-metric-card">
          <div className="impact-metric-icon">
            <ArrowLeftRight size={19} />
          </div>
          <span>EXCHANGE PROPOSALS</span>
          <strong>{metrics.proposals.length}</strong>
          <small>Proposals recorded</small>
        </article>
      </section>

      <section className="impact-verification-panel">
        <div className="impact-verification-icon">
          <ShieldAlert size={21} />
        </div>
        <div>
          <strong>Measured activity is not the same as verified impact</strong>
          <p>
            A forecast indicates a potential opportunity. A proposal
            indicates an intended exchange. Completion records a
            user-confirmed application status; it does not independently
            prove physical reuse or environmental savings.
          </p>
        </div>
        <span className="impact-verification-tag">
          {metrics.completedProposals.length} COMPLETED
        </span>
      </section>

      <div className="impact-analysis-grid">
        <section className="impact-panel">
          <div className="impact-panel-heading">
            <div>
              <span className="eyebrow">RESOURCE OPPORTUNITIES</span>
              <h2>Potential surplus</h2>
            </div>
            <Leaf size={20} />
          </div>

          {metrics.surplusByUnit.length === 0 ? (
            <div className="impact-empty">
              <p>No positive-surplus forecasts have been recorded.</p>
            </div>
          ) : (
            <div className="impact-unit-list">
              {metrics.surplusByUnit.map(([unit, quantity]) => (
                <div className="impact-unit-row" key={unit}>
                  <div>
                    <strong>{formatQuantity(quantity)} {unit}</strong>
                    <span>Forecast surplus</span>
                  </div>
                  <span className="impact-unit-indicator">POTENTIAL</span>
                </div>
              ))}
            </div>
          )}

          <p className="impact-panel-note">
            Quantities are grouped by unit. Different measurement units
            are never combined into one total.
          </p>
        </section>

        <section className="impact-panel">
          <div className="impact-panel-heading">
            <div>
              <span className="eyebrow">EXCHANGE PIPELINE</span>
              <h2>Open / in-progress transfers</h2>
            </div>
            <ArrowLeftRight size={20} />
          </div>

          {metrics.activeByUnit.length === 0 ? (
            <div className="impact-empty">
              <p>No open or in-progress transfers remain.</p>
            </div>
          ) : (
            <div className="impact-unit-list">
              {metrics.activeByUnit.map(([unit, quantity]) => (
                <div className="impact-unit-row" key={unit}>
                  <div>
                    <strong>{formatQuantity(quantity)} {unit}</strong>
                    <span>Not yet completed</span>
                  </div>
                  <span className="impact-unit-indicator">IN PIPELINE</span>
                </div>
              ))}
            </div>
          )}

          <p className="impact-panel-note">
            Includes Proposed, Accepted and In Transit transactions.
            Completed quantities are excluded.
          </p>
        </section>
      </div>

      <section className="impact-panel impact-completed-panel">
        <div className="impact-panel-heading">
          <div>
            <span className="eyebrow">TRANSACTION OUTCOMES</span>
            <h2>Completed transfer quantities</h2>
          </div>
          <Truck size={20} />
        </div>

        <div className="impact-completed-summary">
          <div>
            <span>COMPLETED TRANSACTIONS</span>
            <strong>{metrics.completedProposals.length}</strong>
          </div>
          <div>
            <span>COMPLETED QUANTITY GROUPS</span>
            <strong>{metrics.completedByUnit.length}</strong>
          </div>
        </div>

        {metrics.completedByUnit.length === 0 ? (
          <div className="impact-empty">
            <p>No completed transfer quantities have been recorded yet.</p>
          </div>
        ) : (
          <div className="impact-unit-list">
            {metrics.completedByUnit.map(([unit, quantity]) => (
              <div className="impact-unit-row" key={unit}>
                <div>
                  <strong>{formatQuantity(quantity)} {unit}</strong>
                  <span>User-confirmed completed transfer quantity</span>
                </div>
                <span className="impact-unit-indicator impact-completed-indicator">
                  COMPLETED
                </span>
              </div>
            ))}
          </div>
        )}

        <p className="impact-panel-note">
          These totals reflect transactions marked Completed in RE:MATTER.
          They are not independently verified physical reuse quantities.
        </p>
      </section>

      <section className="impact-panel impact-category-panel">
        <div className="impact-panel-heading">
          <div>
            <span className="eyebrow">MATERIAL COMPOSITION</span>
            <h2>Registry by category</h2>
          </div>
          <BarChart3 size={20} />
        </div>

        {metrics.categoryCounts.length === 0 ? (
          <div className="impact-empty">
            <p>No material categories have been registered.</p>
          </div>
        ) : (
          <div className="impact-category-list">
            {metrics.categoryCounts.map(([category, count]) => (
              <div className="impact-category-row" key={category}>
                <div className="impact-category-label">
                  <span>{category}</span>
                  <strong>{count}</strong>
                </div>
                <div className="impact-category-track">
                  <div
                    className="impact-category-fill"
                    style={{
                      width: `${(count / maxCategoryCount) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="impact-data-quality">
        <div className="impact-data-quality-heading">
          <CheckCircle2 size={18} />
          <strong>Measurement and verification status</strong>
        </div>

        <div className="impact-quality-grid">
          <div>
            <span>Material records</span>
            <strong>{materials.length} recorded</strong>
          </div>
          <div>
            <span>Forecast records</span>
            <strong>{forecasts.length} recorded</strong>
          </div>
          <div>
            <span>Shortage forecasts</span>
            <strong>{metrics.shortageForecasts.length} identified</strong>
          </div>
          <div>
            <span>Completed proposals</span>
            <strong>{metrics.completedProposals.length} recorded</strong>
          </div>
        </div>

        <p>
          Carbon emissions avoided, landfill diversion, water savings and
          verified financial benefits are not calculated in this version.
          Those metrics require validated material-specific factors,
          transaction completion evidence and reliable source data.
        </p>
      </section>
    </div>
  )
}

export default ImpactObservatory