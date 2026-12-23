import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import CommandCenter from './pages/CommandCenter'
import MaterialRegistry from './pages/MaterialRegistry'
import ForecastLab from './pages/ForecastLab'
import ExchangeNetwork from './pages/ExchangeNetwork'
import ImpactObservatory from './pages/ImpactObservatory'

function App() {
  return (
    <BrowserRouter>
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
    </BrowserRouter>
  )
}

export default App
