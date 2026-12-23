import { useMemo, useState } from 'react'
import {
  ArrowLeftRight,
  CheckCircle2,
  Clock3,
  Package,
  Plus,
  RefreshCw,
  Scale,
  Truck,
} from 'lucide-react'
import useAppStore from '../store/appStore'
import './ExchangeNetwork.css'

const nextStatus = {
  Proposed: 'Accepted',
  Accepted: 'In Transit',
  'In Transit': 'Completed',
}

const statusAction = {
  Proposed: 'Accept proposal',
  Accepted: 'Mark in transit',
  'In Transit': 'Confirm delivery',
}

const statusIcon = {
  Proposed: Clock3,
  Accepted: CheckCircle2,
  'In Transit': Truck,
  Completed: Package,
}

function formatTimestamp(timestamp) {
  if (!timestamp) return 'Timestamp unavailable'

  const date = new Date(timestamp)

  if (Number.isNaN(date.getTime())) return 'Timestamp unavailable'

  return date.toLocaleString()
}

function ExchangeNetwork() {
  const forecasts = useAppStore((state) => state.forecasts)
  const transactions = useAppStore((state) => state.transactions)
  const addTransaction = useAppStore((state) => state.addTransaction)
  const transitionTransaction = useAppStore(
    (state) => state.transitionTransaction,
  )

  const [savedMessage, setSavedMessage] = useState('')

  const { surplusRecords, shortageRecords, matches } = useMemo(() => {
    const surplus = forecasts.filter(
      (forecast) =>
        Number(forecast.surplusQuantity) > 0 &&
        forecast.category &&
        forecast.unit,
    )

    const shortage = forecasts.filter(
      (forecast) =>
        Number(forecast.surplusQuantity) < 0 &&
        forecast.category &&
        forecast.unit,
    )

    const compatibleMatches = []

    surplus.forEach((supply) => {
      shortage.forEach((demand) => {
        if (
          supply.id === demand.id ||
          supply.category !== demand.category ||
          supply.unit.trim().toLowerCase() !==
            demand.unit.trim().toLowerCase()
        ) {
          return
        }

        const transferableQuantity = Math.min(
          Number(supply.surplusQuantity),
          Math.abs(Number(demand.surplusQuantity)),
        )

        if (transferableQuantity <= 0) return

        const alreadyProposed = transactions.some(
          (transaction) =>
            transaction.type === 'material_exchange_proposal' &&
            transaction.supplyForecastId === supply.id &&
            transaction.demandForecastId === demand.id,
        )

        compatibleMatches.push({
          id: `${supply.id}-${demand.id}`,
          supply,
          demand,
          transferableQuantity,
          alreadyProposed,
        })
      })
    })

    return {
      surplusRecords: surplus,
      shortageRecords: shortage,
      matches: compatibleMatches,
    }
  }, [forecasts, transactions])

  const handleProposal = (match) => {
    if (match.alreadyProposed) return

    addTransaction({
      type: 'material_exchange_proposal',
      supplyForecastId: match.supply.id,
      demandForecastId: match.demand.id,
      materialName: match.supply.materialName,
      category: match.supply.category,
      quantity: match.transferableQuantity,
      unit: match.supply.unit,
      sourceLocation: match.supply.location,
      destinationLocation: match.demand.location,
      status: 'Proposed',
      matchingBasis: [
        'Same material category',
        'Same measurement unit',
        'Transfer quantity does not exceed either forecast',
      ],
    })

    setSavedMessage(
      `Exchange proposal saved for ${match.supply.materialName}.`,
    )
  }

  const handleTransition = (transaction) => {
    const targetStatus = nextStatus[transaction.status]

    if (!targetStatus) return

    if (
      targetStatus === 'Completed' &&
      !window.confirm(
        'Confirm that this transfer has been delivered and received? This will mark the proposal as completed in RE:MATTER.',
      )
    ) {
      return
    }

    const result = transitionTransaction(transaction.id, targetStatus)
    setSavedMessage(result.message)
  }

  const proposals = transactions.filter(
    (transaction) =>
      transaction.type === 'material_exchange_proposal',
  )

  const proposalCount = proposals.length

  return (
    <div className="page-content exchange-page">
      <section className="intro-row">
        <div>
          <span className="eyebrow">CIRCULAR COMMERCE / 01</span>
          <h1>Exchange Network</h1>
          <p>
            Connect predicted material surplus with projects that may
            need additional resources.
          </p>
        </div>

        <div className="exchange-engine-status">
          <span className="status-dot" />
          MATCHING ENGINE READY
        </div>
      </section>

      <section className="exchange-summary">
        <article className="exchange-summary-card">
          <span>SUPPLY OPPORTUNITIES</span>
          <strong>{surplusRecords.length}</strong>
          <small>Positive surplus forecasts</small>
        </article>

        <article className="exchange-summary-card">
          <span>DEMAND OPPORTUNITIES</span>
          <strong>{shortageRecords.length}</strong>
          <small>Negative shortage forecasts</small>
        </article>

        <article className="exchange-summary-card">
          <span>COMPATIBLE MATCHES</span>
          <strong>{matches.length}</strong>
          <small>Category and unit compatible</small>
        </article>

        <article className="exchange-summary-card">
          <span>SAVED PROPOSALS</span>
          <strong>{proposalCount}</strong>
          <small>Recorded exchange proposals</small>
        </article>
      </section>

      <section className="exchange-method">
        <div className="exchange-method-icon">
          <Scale size={20} />
        </div>
        <div>
          <strong>Transparent compatibility rules</strong>
          <p>
            A match requires the same material category and measurement
            unit. Transferable quantity is limited to the smaller
            available surplus or forecast shortage. This version does
            not yet evaluate transport cost, material grade, or delivery
            feasibility.
          </p>
        </div>
      </section>

      <section className="exchange-results">
        <div className="exchange-section-heading">
          <div>
            <span className="eyebrow">NETWORK INTELLIGENCE</span>
            <h2>Potential exchange opportunities</h2>
          </div>
          <span className="exchange-result-count">
            {matches.length} MATCHES
          </span>
        </div>

        {savedMessage && (
          <p className="exchange-success" role="status">
            <CheckCircle2 size={16} />
            {savedMessage}
          </p>
        )}

        {matches.length === 0 ? (
          <div className="empty-state exchange-empty">
            <RefreshCw size={28} />
            <strong>No compatible exchanges found</strong>
            <p>
              Generate at least one positive-surplus forecast and one
              negative-shortage forecast with matching categories and
              measurement units.
            </p>
          </div>
        ) : (
          <div className="exchange-match-list">
            {matches.map((match) => (
              <article className="exchange-match-card" key={match.id}>
                <div className="exchange-match-top">
                  <div className="exchange-material">
                    <div className="exchange-material-icon">
                      <Package size={20} />
                    </div>
                    <div>
                      <strong>{match.supply.materialName}</strong>
                      <span>
                        {match.supply.category} · {match.supply.unit}
                      </span>
                    </div>
                  </div>

                  <span className="exchange-compatible">
                    <CheckCircle2 size={14} />
                    COMPATIBLE
                  </span>
                </div>

                <div className="exchange-route">
                  <div className="exchange-route-point">
                    <span className="route-marker supply-marker" />
                    <div>
                      <small>SUPPLY PROJECT</small>
                      <strong>{match.supply.location}</strong>
                      <span>
                        Available surplus:{' '}
                        {match.supply.surplusQuantity} {match.supply.unit}
                      </span>
                    </div>
                  </div>

                  <div className="exchange-route-connector">
                    <ArrowLeftRight size={18} />
                  </div>

                  <div className="exchange-route-point">
                    <span className="route-marker demand-marker" />
                    <div>
                      <small>RECEIVING PROJECT</small>
                      <strong>{match.demand.location}</strong>
                      <span>
                        Forecast shortage:{' '}
                        {Math.abs(match.demand.surplusQuantity)}{' '}
                        {match.demand.unit}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="exchange-match-footer">
                  <div className="exchange-transfer">
                    <span>MAXIMUM TRANSFER QUANTITY</span>
                    <strong>
                      {match.transferableQuantity.toLocaleString()}{' '}
                      {match.supply.unit}
                    </strong>
                  </div>

                  <button
                    className="primary-action exchange-propose-button"
                    type="button"
                    disabled={match.alreadyProposed}
                    onClick={() => handleProposal(match)}
                  >
                    {match.alreadyProposed ? (
                      <>
                        <CheckCircle2 size={16} />
                        Proposal saved
                      </>
                    ) : (
                      <>
                        <Plus size={16} />
                        Propose exchange
                      </>
                    )}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="exchange-records">
        <div className="exchange-section-heading">
          <div>
            <span className="eyebrow">TRANSACTION LEDGER</span>
            <h2>Exchange proposals</h2>
            <p className="exchange-ledger-description">
              Track each proposal from acceptance through delivery confirmation.
            </p>
          </div>
        </div>

        {proposalCount === 0 ? (
          <div className="empty-state">
            <ArrowLeftRight size={25} />
            <strong>No proposals recorded</strong>
            <p>Compatible opportunities can be proposed above.</p>
          </div>
        ) : (
          <div className="exchange-proposal-list">
            {proposals
              .slice()
              .reverse()
              .map((transaction) => {
                const currentStatus = transaction.status || 'Proposed'
                const upcomingStatus = nextStatus[currentStatus]
                const StatusIcon = statusIcon[currentStatus] || Clock3

                const history =
                  Array.isArray(transaction.history) &&
                  transaction.history.length > 0
                    ? transaction.history
                    : [
                        {
                          status: currentStatus,
                          action: 'Proposal recorded',
                          timestamp: transaction.createdAt,
                        },
                      ]

                return (
                  <article
                    className="exchange-proposal-row"
                    key={transaction.id}
                  >
                    <div className="exchange-proposal-main">
                      <div className="exchange-proposal-details">
                        <strong>{transaction.materialName}</strong>
                        <span>
                          {transaction.sourceLocation} →{' '}
                          {transaction.destinationLocation}
                        </span>
                        <span className="exchange-proposal-quantity">
                          {transaction.quantity} {transaction.unit}
                        </span>
                      </div>

                      <span
                        className={`exchange-proposal-status status-${currentStatus
                          .toLowerCase()
                          .replace(/\s+/g, '-')}`}
                      >
                        <StatusIcon size={14} />
                        {currentStatus}
                      </span>
                    </div>

                    <div className="exchange-lifecycle-controls">
                      {upcomingStatus && (
                        <button
                          className="primary-action exchange-lifecycle-button"
                          type="button"
                          onClick={() => handleTransition(transaction)}
                        >
                          {upcomingStatus === 'Accepted' && (
                            <CheckCircle2 size={15} />
                          )}
                          {upcomingStatus === 'In Transit' && (
                            <Truck size={15} />
                          )}
                          {upcomingStatus === 'Completed' && (
                            <Package size={15} />
                          )}
                          {statusAction[currentStatus]}
                        </button>
                      )}

                      {currentStatus === 'Completed' && (
                        <span className="exchange-completed-label">
                          <CheckCircle2 size={15} />
                          Lifecycle completed
                        </span>
                      )}
                    </div>

                    <details className="exchange-history">
                      <summary>
                        <Clock3 size={15} />
                        Transaction history ({history.length})
                      </summary>

                      <ol className="exchange-history-list">
                        {history.map((entry, index) => (
                          <li key={`${transaction.id}-history-${index}`}>
                            <span className="exchange-history-marker" />
                            <div>
                              <strong>{entry.status}</strong>
                              <span>{entry.action}</span>
                              <time>
                                {formatTimestamp(entry.timestamp)}
                              </time>
                            </div>
                          </li>
                        ))}
                      </ol>
                    </details>
                  </article>
                )
              })}
          </div>
        )}

        <p className="exchange-lifecycle-disclaimer">
          Completion represents a user-confirmed status in this application.
          It is not independent proof of physical delivery, material reuse,
          or environmental impact.
        </p>
      </section>
    </div>
  )
}

export default ExchangeNetwork