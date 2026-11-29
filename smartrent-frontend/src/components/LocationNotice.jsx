import { Link } from 'react-router-dom'
import './LocationNotice.css'

// Sans lieu dans le profil, les distances et le coût du transport ne peuvent pas être calculés
export default function LocationNotice() {
  return (
    <p className="location-notice">
      Choisissez votre lieu d’étude ou de travail pour voir les distances et un coût de transport adapté.{' '}
      <Link to="/profil">Compléter mon profil</Link>
    </p>
  )
}
