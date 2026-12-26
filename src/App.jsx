import { useCallback, useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import MainLayout from './layouts/MainLayout'
import CommandCenter from './pages/CommandCenter'
import MaterialRegistry from './pages/MaterialRegistry'
import ForecastLab from './pages/ForecastLab'
import ExchangeNetwork from './pages/ExchangeNetwork'
import ImpactObservatory from './pages/ImpactObservatory'
import AuthScreen from './components/AuthScreen'
import { api, getAccessToken, setAccessToken } from './services/api'
import { connectBackend, disconnectBackend } from './services/backendSync'
import useAppStore from './store/appStore'

function App() {
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(true)
  const [authError, setAuthError] = useState('')

  const logout = useCallback(() => {
    disconnectBackend()
    setAccessToken(null)
    setUser(null)
    useAppStore.setState({ materials: [], forecasts: [], transactions: [] })
  }, [])

  useEffect(() => {
    let active = true
    const onUnauthorized = () => logout()
    window.addEventListener('rematter:unauthorized', onUnauthorized)
    const token = getAccessToken()
    if (!token) {
      setChecking(false)
      return () => {
        active = false
        window.removeEventListener('rematter:unauthorized', onUnauthorized)
      }
    }
    api.me().then(account => {
      if (active) setUser(account)
    }).catch(() => {
      setAccessToken(null)
    }).finally(() => {
      if (active) setChecking(false)
    })
    return () => {
      active = false
      window.removeEventListener('rematter:unauthorized', onUnauthorized)
    }
  }, [logout])

  useEffect(() => {
    if (!user) return undefined
    let active = true
    connectBackend().catch(error => {
      if (active) setAuthError(error.message || 'Could not connect to the RE:MATTER database.')
    })
    return () => {
      active = false
      disconnectBackend()
    }
  }, [user])

  function authenticated(result) {
    setAccessToken(result.accessToken)
    setAuthError('')
    setUser(result.user)
  }

  if (checking) return <div className="auth-loading">RE:MATTER <span>Verifying secure session…</span></div>
  if (!user) return <AuthScreen onAuthenticated={authenticated} />

  return (
    <BrowserRouter>
      <div className="authenticated-session">
        <div className="session-bar">
          <span>{user.name} <small>{user.role === 'admin' ? 'ADMINISTRATOR' : 'ACCOUNT'}</small></span>
          <button type="button" onClick={logout}><LogOut size={15} /> Sign out</button>
        </div>
        {authError && <div className="session-error" role="alert">{authError}</div>}
        <Routes>
          <Route element={<MainLayout />}>
            <Route index element={<CommandCenter />} />
            <Route path="materials" element={<MaterialRegistry />} />
            <Route path="forecast" element={<ForecastLab />} />
            <Route path="exchange" element={<ExchangeNetwork />} />
            <Route path="impact" element={<ImpactObservatory />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </div>
    </BrowserRouter>
  )
}

export default App
