import './ForecastLab.css'
import { useMemo, useState } from 'react'
import {
  ArrowDownRight,
  ArrowUpRight,
  BrainCircuit,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  TrendingUp,
  Trash2,
} from 'lucide-react'
import useAppStore from '../store/appStore'

const categories = [
  'Metal',
  'Concrete',
  'Timber',
  'Glass',
  'Plastic',
  'Other',
]

const initialForm = {
  materialName: '',
  category: 'Metal',
  plannedQuantity: '',
  requiredQuantity: '',
  unit: 'tonnes',
  expectedDate: '',
  location: '',
}

function assessForecast(plannedQuantity, requiredQuantity, surplusQuantity) {
  if (surplusQuantity === 0) {
    return {
      riskLevel: 'Low',
      riskReason: 'Planned supply matches the expected requirement.',
      recommendation:
        'Monitor actual material consumption and update the forecast if project requirements change.',
    }
  }

  if (surplusQuantity > 0) {
    const percentage = (surplusQuantity / plannedQuantity) * 100

    const riskLevel =
      percentage >= 30
        ? 'High'
        : percentage >= 10
          ? 'Moderate'
          : 'Low'

    return {
      riskLevel,
      riskReason:
        `${percentage.toFixed(1)}% of planned material may remain unused.`,
      recommendation:
        riskLevel === 'High'
          ? 'Review storage capacity and prioritise reuse or exchange opportunities.'
          : 'Evaluate whether the remaining material can be reused in another project.',
    }
  }

  const percentage =
    (Math.abs(surplusQuantity) / requiredQuantity) * 100

  const riskLevel =
    percentage >= 20
      ? 'High'
      : percentage >= 10
        ? 'Moderate'
        : 'Low'

  return {
    riskLevel,
    riskReason:
      `Expected demand exceeds planned supply by ${percentage.toFixed(1)}%.`,
    recommendation:
      riskLevel === 'High'
        ? 'Review procurement requirements and identify alternative material sources.'
        : 'Review material requirements and consider additional procurement.',
  }
}

function ForecastLab() {
  const forecasts = useAppStore((state) => state.forecasts)
  const addForecast = useAppStore((state) => state.addForecast)
  const deleteForecast = useAppStore((state) => state.deleteForecast)

  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const planned = Number(form.plannedQuantity)
  const required = Number(form.requiredQuantity)

  const surplus = useMemo(() => {
    if (
      form.plannedQuantity === '' ||
      form.requiredQuantity === '' ||
      !Number.isFinite(planned) ||
      !Number.isFinite(required)
    ) {
      return null
    }

    return planned - required
  }, [form.plannedQuantity, form.requiredQuantity, planned, required])

  const liveAssessment = useMemo(() => {
    if (
      surplus === null ||
      form.plannedQuantity === '' ||
      form.requiredQuantity === '' ||
      planned <= 0 ||
      required < 0
    ) {
      return null
    }

    return assessForecast(planned, required, surplus)
  }, [planned, required, surplus, form.plannedQuantity, form.requiredQuantity])

  const updateField = (event) => {
    const { name, value } = event.target

    setForm((current) => ({
      ...current,
      [name]: value,
    }))

    setError('')
    setSuccess('')
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    const plannedQuantity = Number(form.plannedQuantity)
    const requiredQuantity = Number(form.requiredQuantity)

    if (!form.materialName.trim()) {
      setError('Enter a material name.')
      return
    }

    if (
      form.plannedQuantity === '' ||
      !Number.isFinite(plannedQuantity) ||
      plannedQuantity <= 0
    ) {
      setError('Planned quantity must be greater than zero.')
      return
    }

    if (
      form.requiredQuantity === '' ||
      !Number.isFinite(requiredQuantity) ||
      requiredQuantity < 0
    ) {
      setError('Required quantity cannot be negative.')
      return
    }

    if (!form.expectedDate) {
      setError('Select the expected material availability date.')
      return
    }

    if (!form.location.trim()) {
      setError('Enter the project location.')
      return
    }

    const estimatedSurplus = plannedQuantity - requiredQuantity

    const assessment = assessForecast(
      plannedQuantity,
      requiredQuantity,
      estimatedSurplus,
    )

    addForecast({
      materialName: form.materialName.trim(),
      category: form.category,
      plannedQuantity,
      requiredQuantity,
      unit: form.unit.trim() || 'units',
      expectedDate: form.expectedDate,
      location: form.location.trim(),
      surplusQuantity: estimatedSurplus,
      ...assessment,
      resultType:
        estimatedSurplus > 0
          ? 'Potential Surplus'
          : estimatedSurplus < 0
            ? 'Potential Shortage'
            : 'Balanced Requirement',
      method: 'Rule-based quantity comparison',
    })

    setForm(initialForm)
    setSuccess('Forecast saved successfully.')
  }

  const surplusCount = forecasts.filter(
    (forecast) => forecast.surplusQuantity > 0,
  ).length

  const shortageCount = forecasts.filter(
    (forecast) => forecast.surplusQuantity < 0,
  ).length

  const highRiskCount = forecasts.filter(
    (forecast) => forecast.riskLevel === 'High',
  ).length

  return (
    <div className="page-content forecast-page">
      <section className="intro-row">
        <div>
          <span className="eyebrow">PREDICTIVE INTELLIGENCE / 01</span>
          <h1>Forecast Lab</h1>
          <p>
            Estimate future material availability and identify potential
            surplus before it becomes waste.
          </p>
        </div>

        <div className="forecast-status">
          <BrainCircuit size={19} />
          <span>ESTIMATION ENGINE</span>
        </div>
      </section>

      <section className="forecast-summary">
        <article className="forecast-summary-card">
          <span className="forecast-summary-label">TOTAL FORECASTS</span>
          <strong>{forecasts.length}</strong>
          <span>Saved estimates</span>
        </article>

        <article className="forecast-summary-card">
          <span className="forecast-summary-label">POTENTIAL SURPLUS</span>
          <strong>{surplusCount}</strong>
          <span>Surplus opportunities</span>
        </article>

        <article className="forecast-summary-card">
          <span className="forecast-summary-label">POTENTIAL SHORTAGE</span>
          <strong>{shortageCount}</strong>
          <span>Demand exceeds supply</span>
        </article>

        <article className="forecast-summary-card">
          <span className="forecast-summary-label">HIGH-RISK FORECASTS</span>
          <strong>{highRiskCount}</strong>
          <span>Require additional review</span>
        </article>
      </section>

      <div className="forecast-layout">
        <section className="forecast-form-panel">
          <div className="forecast-panel-heading">
            <div>
              <span className="eyebrow">NEW ANALYSIS</span>
              <h2>Material forecast</h2>
            </div>
            <TrendingUp size={20} />
          </div>

          <p className="forecast-description">
            Enter planned material quantities and expected project
            requirements to estimate the remaining material.
          </p>

          <form className="forecast-form" onSubmit={handleSubmit}>
            <label className="forecast-field forecast-field-full">
              <span>Material name</span>
              <input
                name="materialName"
                value={form.materialName}
                onChange={updateField}
                placeholder="e.g. Structural Steel"
                maxLength={100}
              />
            </label>

            <label className="forecast-field">
              <span>Material category</span>
              <select
                name="category"
                value={form.category}
                onChange={updateField}
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>

            <label className="forecast-field">
              <span>Unit of measurement</span>
              <input
                name="unit"
                value={form.unit}
                onChange={updateField}
                placeholder="e.g. tonnes, units"
                maxLength={30}
              />
            </label>

            <label className="forecast-field">
              <span>Planned quantity</span>
              <input
                type="number"
                name="plannedQuantity"
                value={form.plannedQuantity}
                onChange={updateField}
                placeholder="Total planned quantity"
                min="0"
                step="any"
              />
            </label>

            <label className="forecast-field">
              <span>Required quantity</span>
              <input
                type="number"
                name="requiredQuantity"
                value={form.requiredQuantity}
                onChange={updateField}
                placeholder="Expected project requirement"
                min="0"
                step="any"
              />
            </label>

            <label className="forecast-field">
              <span>Expected availability</span>
              <input
                type="date"
                name="expectedDate"
                value={form.expectedDate}
                onChange={updateField}
              />
            </label>

            <label className="forecast-field">
              <span>Project location</span>
              <input
                name="location"
                value={form.location}
                onChange={updateField}
                placeholder="City, State"
                maxLength={120}
              />
            </label>

            {surplus !== null && (
              <div
                className={`forecast-preview ${
                  surplus > 0
                    ? 'is-surplus'
                    : surplus < 0
                      ? 'is-shortage'
                      : 'is-balanced'
                }`}
              >
                <div>
                  <span className="forecast-preview-label">
                    LIVE ESTIMATE
                  </span>
                  <strong>
                    {surplus > 0 ? '+' : ''}
                    {surplus.toLocaleString()} {form.unit}
                  </strong>
                  <span>
                    {surplus > 0
                      ? 'Potential surplus'
                      : surplus < 0
                        ? 'Potential shortage'
                        : 'No surplus or shortage'}
                  </span>
                </div>

                {surplus > 0 ? (
                  <ArrowUpRight size={25} />
                ) : surplus < 0 ? (
                  <ArrowDownRight size={25} />
                ) : (
                  <CheckCircle2 size={25} />
                )}
              </div>
            )}

            {liveAssessment && (
              <div className="forecast-live-assessment">
                <div className="forecast-assessment-heading">
                  <ClipboardList size={17} />
                  <strong>LIVE RISK ASSESSMENT</strong>
                  <span className={`risk-level risk-${liveAssessment.riskLevel.toLowerCase()}`}>
                    {liveAssessment.riskLevel} Risk
                  </span>
                </div>

                <p>{liveAssessment.riskReason}</p>

                <div className="forecast-recommendation">
                  <strong>RECOMMENDED ACTION</strong>
                  <p>{liveAssessment.recommendation}</p>
                </div>
              </div>
            )}

            {error && <p className="forecast-error">{error}</p>}
            {success && <p className="forecast-success">{success}</p>}

            <button className="primary-action forecast-submit" type="submit">
              <TrendingUp size={17} />
              Generate forecast
            </button>
          </form>
        </section>

        <section className="forecast-method-panel">
          <div className="forecast-panel-heading">
            <div>
              <span className="eyebrow">HOW IT WORKS</span>
              <h2>Estimation logic</h2>
            </div>
            <ClipboardList size={20} />
          </div>

          <div className="forecast-equation">
            <span>PLANNED QUANTITY</span>
            <strong>−</strong>
            <span>REQUIRED QUANTITY</span>
            <strong>=</strong>
            <span>ESTIMATED SURPLUS</span>
          </div>

          <div className="forecast-outcome">
            <span className="forecast-outcome-indicator surplus-indicator" />
            <div>
              <strong>Positive result</strong>
              <p>Material may remain available for reuse or exchange.</p>
            </div>
          </div>

          <div className="forecast-outcome">
            <span className="forecast-outcome-indicator shortage-indicator" />
            <div>
              <strong>Negative result</strong>
              <p>Project requirements may exceed planned supply.</p>
            </div>
          </div>

          <div className="forecast-outcome">
            <span className="forecast-outcome-indicator balanced-indicator" />
            <div>
              <strong>Zero result</strong>
              <p>Planned quantity matches the expected requirement.</p>
            </div>
          </div>

          <div className="forecast-risk-guide">
            <strong>RISK CLASSIFICATION</strong>
            <div>
              <span className="risk-level risk-low">Low</span>
              <p>Surplus below 10%, or balanced requirements.</p>
            </div>
            <div>
              <span className="risk-level risk-moderate">Moderate</span>
              <p>Surplus 10–29.9%, or shortage 10–19.9%.</p>
            </div>
            <div>
              <span className="risk-level risk-high">High</span>
              <p>Surplus 30% or more, or shortage 20% or more.</p>
            </div>
          </div>

          <div className="forecast-disclaimer">
            <CalendarDays size={17} />
            <p>
              This version uses rule-based estimates from user-provided
              quantities. Risk thresholds are prototype assumptions.
              It does not yet use historical project data, machine learning,
              or a trained predictive model.
            </p>
          </div>
        </section>
      </div>

      <section className="forecast-history">
        <div className="forecast-history-heading">
          <div>
            <span className="eyebrow">ANALYSIS RECORDS</span>
            <h2>Saved forecasts</h2>
          </div>
          <span>{forecasts.length} RECORDS</span>
        </div>

        {forecasts.length === 0 ? (
          <div className="empty-state forecast-empty">
            <BrainCircuit size={27} />
            <strong>No forecasts generated yet</strong>
            <p>
              Complete the analysis form to create your first material
              forecast.
            </p>
          </div>
        ) : (
          <div className="forecast-record-list">
            {[...forecasts].reverse().map((forecast) => (
              <article className="forecast-record" key={forecast.id}>
                <div className="forecast-record-main">
                  <strong>{forecast.materialName}</strong>
                  <span>
                    {forecast.category} · {forecast.location}
                  </span>
                  <small>
                    Expected: {forecast.expectedDate}
                  </small>
                </div>

                <div className="forecast-record-quantities">
                  <span>
                    Planned: {forecast.plannedQuantity} {forecast.unit}
                  </span>
                  <span>
                    Required: {forecast.requiredQuantity} {forecast.unit}
                  </span>
                </div>

                <div className="forecast-record-result">
                  <strong>
                    {forecast.surplusQuantity > 0 ? '+' : ''}
                    {forecast.surplusQuantity.toLocaleString()} {forecast.unit}
                  </strong>
                  <span>{forecast.resultType}</span>
                </div>

                <button
                  className="forecast-delete-button"
                  type="button"
                  onClick={() => {
                    const confirmed = window.confirm(
                      `Delete the forecast for ${forecast.materialName}?`,
                    )

                    if (confirmed) {
                      deleteForecast(forecast.id)
                    }
                  }}
                  aria-label={`Delete forecast for ${forecast.materialName}`}
                  title="Delete forecast"
                >
                  <Trash2 size={17} />
                </button>

                <div className="forecast-record-assessment">
                  <div className="forecast-assessment-heading">
                    <strong>RISK ASSESSMENT</strong>
                    {forecast.riskLevel ? (
                      <span className={`risk-level risk-${forecast.riskLevel.toLowerCase()}`}>
                        {forecast.riskLevel} Risk
                      </span>
                    ) : (
                      <span className="risk-level risk-low">
                        Legacy forecast
                      </span>
                    )}
                  </div>

                  <p>
                    {forecast.riskReason ||
                      'This forecast was created before risk assessment was introduced.'}
                  </p>

                  {forecast.recommendation && (
                    <div className="forecast-recommendation">
                      <strong>RECOMMENDED ACTION</strong>
                      <p>{forecast.recommendation}</p>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default ForecastLab
