import { api } from './api'
import useAppStore from '../store/appStore'

let stopSubscription = null
let saveTimer = null
let initializing = false
let syncQueue = Promise.resolve()
let baseline = { materials: [], forecasts: [], transactions: [] }

function snapshotOf(state = useAppStore.getState()) {
  return {
    materials: state.materials || [],
    forecasts: state.forecasts || [],
    transactions: state.transactions || [],
  }
}

function byId(rows) {
  return new Map(rows.map(row => [row.id, row]))
}

function changed(a, b) {
  return JSON.stringify(a) !== JSON.stringify(b)
}

async function synchronize(next) {
  const previous = baseline
  const oldMaterials = byId(previous.materials)
  const newMaterials = byId(next.materials)
  const oldForecasts = byId(previous.forecasts)
  const newForecasts = byId(next.forecasts)
  const oldTransactions = byId(previous.transactions)
  const newTransactions = byId(next.transactions)

  for (const [id, record] of newMaterials) {
    const old = oldMaterials.get(id)
    if (!old) await api.createMaterial(record)
    else if (changed(old, record)) await api.updateMaterial(id, record)
  }
  for (const id of oldMaterials.keys()) if (!newMaterials.has(id)) await api.deleteMaterial(id)

  for (const [id, record] of newForecasts) if (!oldForecasts.has(id)) await api.createForecast(record)
  for (const id of oldForecasts.keys()) if (!newForecasts.has(id)) await api.deleteForecast(id)

  for (const [id, record] of newTransactions) {
    const old = oldTransactions.get(id)
    if (!old) {
      await api.createExchange(record)
      let current = 'Proposed'
      const order = { Proposed: 'Accepted', Accepted: 'In Transit', 'In Transit': 'Completed' }
      while (current !== record.status && order[current]) {
        current = order[current]
        await api.transitionExchange(id, current)
      }
      if (current !== record.status) throw new Error(`Unsupported initial exchange status for ${id}`)
    } else if (old.status !== record.status) {
      let current = old.status
      const order = { Proposed: 'Accepted', Accepted: 'In Transit', 'In Transit': 'Completed' }
      while (current !== record.status && order[current]) {
        current = order[current]
        await api.transitionExchange(id, current)
      }
      if (current !== record.status) throw new Error(`Unsupported exchange status change for ${id}`)
    }
  }

  baseline = next
}

export async function connectBackend() {
  if (initializing) return
  initializing = true
  try {
    const [materials, forecasts, transactions] = await Promise.all([
      api.materials(), api.forecasts(), api.exchanges(),
    ])
    baseline = { materials, forecasts, transactions }
    useAppStore.setState({ materials, forecasts, transactions })

    if (stopSubscription) stopSubscription()
    stopSubscription = useAppStore.subscribe(() => {
      clearTimeout(saveTimer)
      saveTimer = setTimeout(() => {
        const next = snapshotOf()
        syncQueue = syncQueue.then(() => synchronize(next)).catch(error => {
          console.error('[RE:MATTER] Owner-scoped synchronisation failed:', error)
        })
      }, 350)
    })

    console.info('[RE:MATTER] Authenticated database connection established.', {
      materials: materials.length, forecasts: forecasts.length, exchanges: transactions.length,
    })
  } finally {
    initializing = false
  }
}

export function disconnectBackend() {
  if (stopSubscription) stopSubscription()
  stopSubscription = null
  clearTimeout(saveTimer)
  baseline = { materials: [], forecasts: [], transactions: [] }
  syncQueue = Promise.resolve()
}
