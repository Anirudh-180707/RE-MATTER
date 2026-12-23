import { useMemo, useState } from 'react'
import {
  ArrowLeftRight,
  CheckCircle2,
  Package,
  Plus,
  RefreshCw,
  Scale,
} from 'lucide-react'
import useAppStore from '../store/appStore'
import './ExchangeNetwork.css'

function ExchangeNetwork() {
  const forecasts = useAppStore((state) => state.forecasts)
  const transactions = useAppStore((state) => state.transactions)
  const addTransaction = useAppStore((state) => state.addTransaction)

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

  const proposalCount = transactions.filter(
    (transaction) =>
      transaction.type === 'material_exchange_proposal',
  ).length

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
          <p className="exchange-success">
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
            {transactions
              .filter(
                (transaction) =>
                  transaction.type === 'material_exchange_proposal',
              )
              .slice()
              .reverse()
              .map((transaction) => (
                <article
                  className="exchange-proposal-row"
                  key={transaction.id}
                >
                  <div>
                    <strong>{transaction.materialName}</strong>
                    <span>
                      {transaction.sourceLocation} →{' '}
                      {transaction.destinationLocation}
                    </span>
                  </div>
                  <strong>
                    {transaction.quantity} {transaction.unit}
                  </strong>
                  <span className="exchange-proposal-status">
                    {transaction.status}
                  </span>
                </article>
              ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default ExchangeNetwork
