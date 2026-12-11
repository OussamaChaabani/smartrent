import { useEffect } from 'react'
import { Navigate, Routes, Route, useLocation } from 'react-router-dom'
import Home from './pages/Home'
import Login from './pages/Login'
import NouveauMotDePasse from './pages/NouveauMotDePasse'
import Profil from './pages/Profil'
import Recherche from './pages/Recherche'
import Detail from './pages/Detail'
import Comparer from './pages/Comparer'
import Favoris from './pages/Favoris'
import Dashboard from './pages/Dashboard'
import MesAnnonces from './pages/MesAnnonces'
import Publier from './pages/Publier'
import NotFound from './pages/NotFound'
import ErrorBoundary from './components/ErrorBoundary'
import ProtectedRoute from './components/ProtectedRoute'
import SplashScreen from './components/SplashScreen'
import { AuthProvider, useAuth } from './context/AuthContext'
import { useLanguage } from './i18n'

const NEW_PASSWORD_PATH = '/nouveau-mot-de-passe'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function AppRoutes() {
  const { loading, recovery } = useAuth()
  const { pathname } = useLocation()

  // Rien n'est affiché tant que la session n'est pas connue (évite les flashs)
  if (loading) return <SplashScreen />
  // Lien de réinitialisation qui n'arrive pas directement sur la bonne page
  if (recovery && pathname !== NEW_PASSWORD_PATH) return <Navigate to={NEW_PASSWORD_PATH} replace />

  return (
    <ErrorBoundary resetKey={pathname}>
      <Routes>
        {/* Pages publiques */}
        <Route path="/login" element={<Login />} />
        <Route path={NEW_PASSWORD_PATH} element={<NouveauMotDePasse />} />

        {/* Pages privées */}
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<Home />} />
          <Route path="/profil" element={<Profil />} />
          <Route path="/recherche" element={<Recherche />} />
          <Route path="/logement" element={<Detail />} />
          <Route path="/logement/:id" element={<Detail />} />
          <Route path="/comparer" element={<Comparer />} />
          <Route path="/favoris" element={<Favoris />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/mes-annonces" element={<MesAnnonces />} />
          <Route path="/publier" element={<Publier />} />
          <Route path="/publier/:id" element={<Publier />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </ErrorBoundary>
  )
}

export default function App() {
  // Changer de langue recrée les pages : tous les textes sont relus dans la nouvelle langue
  const language = useLanguage()
  return (
    <AuthProvider>
      <ScrollToTop />
      <AppRoutes key={language} />
    </AuthProvider>
  )
}
