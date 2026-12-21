import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { Layout } from './components/Layout'
import { ErrorBoundary } from './components/ErrorBoundary'
import { ToastProvider } from './components/ui'
import { useStore } from './lib/store'
import './lib/theme'
import Home from './pages/Home'
import Cases from './pages/Cases'
import CasePlayer from './pages/CasePlayer'
import Laws from './pages/Laws'
import LawPage from './pages/LawPage'
import Play from './pages/Play'
import Casebook from './pages/Casebook'
import { Help, Privacy, NotFound } from './pages/Static'

export default function App() {
  const reduce = useStore((s) => s.reduceMotion)
  const { pathname } = useLocation()
  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', reduce)
  }, [reduce])
  return (
    <ToastProvider>
      <ErrorBoundary resetKey={pathname}>
      <Routes>
        <Route path="/cases/:slug" element={<CasePlayer />} />
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/cases" element={<Cases />} />
          <Route path="/laws" element={<Laws />} />
          <Route path="/laws/:id" element={<LawPage />} />
          <Route path="/play" element={<Play />} />
          <Route path="/casebook" element={<Casebook />} />
          <Route path="/help" element={<Help />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
      </ErrorBoundary>
    </ToastProvider>
  )
}
