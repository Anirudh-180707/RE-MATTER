const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8001/api'
const TOKEN_KEY = 'rematter-access-token'

let accessToken = sessionStorage.getItem(TOKEN_KEY)

export function setAccessToken(token) {
  accessToken = token || null
  if (accessToken) sessionStorage.setItem(TOKEN_KEY, accessToken)
  else sessionStorage.removeItem(TOKEN_KEY)
}

export function getAccessToken() {
  return accessToken
}

async function request(path, options = {}) {
  const headers = { ...options.headers }
  if (options.body !== undefined && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
  }
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`

  const response = await fetch(`${API_BASE}${path}`, { ...options, headers })
  if (!response.ok) {
    let message = `RE:MATTER API ${response.status}`
    try {
      const payload = await response.json()
      message = payload.detail || message
    } catch {
      // Keep the generic response message when the server does not return JSON.
    }
    if (response.status === 401) {
      setAccessToken(null)
      window.dispatchEvent(new Event('rematter:unauthorized'))
    }
    throw new Error(message)
  }
  if (response.status === 204) return null
  return response.json()
}

export const api = {
  register: (payload) => request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => request('/auth/me'),
  materials: () => request('/materials'),
  createMaterial: (record) => request('/materials', { method: 'POST', body: JSON.stringify(record) }),
  updateMaterial: (id, record) => request(`/materials/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(record) }),
  deleteMaterial: (id) => request(`/materials/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  forecasts: () => request('/forecasts'),
  createForecast: (record) => request('/forecasts', { method: 'POST', body: JSON.stringify(record) }),
  deleteForecast: (id) => request(`/forecasts/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  exchanges: () => request('/exchanges'),
  createExchange: (record) => request('/exchanges', { method: 'POST', body: JSON.stringify(record) }),
  transitionExchange: (id, status) => request(`/exchanges/${encodeURIComponent(id)}/transition`, {
    method: 'POST', body: JSON.stringify({ status }),
  }),
}
