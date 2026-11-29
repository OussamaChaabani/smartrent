import { useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import Home from './pages/Home'
import Login from './pages/Login'
import Profil from './pages/Profil'
import Recherche from './pages/Recherche'
import Detail from './pages/Detail'
import Comparer from './pages/Comparer'
import Favoris from './pages/Favoris'
import Dashboard from './pages/Dashboard'
import MesAnnonces from './pages/MesAnnonces'
import ProtectedRoute from './components/ProtectedRoute'
import { AuthProvider } from './context/AuthContext'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  return (
    <AuthProvider>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/profil" element={<ProtectedRoute><Profil /></ProtectedRoute>} />
        <Route path="/recherche" element={<Recherche />} />
        <Route path="/logement" element={<Detail />} />
        <Route path="/logement/:id" element={<Detail />} />
        <Route path="/comparer" element={<Comparer />} />
        <Route path="/favoris" element={<ProtectedRoute><Favoris /></ProtectedRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/mes-annonces" element={<ProtectedRoute><MesAnnonces /></ProtectedRoute>} />
      </Routes>
    </AuthProvider>
  )
}
