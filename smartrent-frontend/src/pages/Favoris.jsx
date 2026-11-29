import { Link } from 'react-router-dom'
import FavoriteCard from '../components/FavoriteCard'
import PageLayout from '../components/PageLayout'
import { AsyncContent, EmptyState } from '../components/states'
import { useAsync } from '../hooks/useAsync'
import { getFavorites } from '../services/listings'
import './Favoris.css'

const countLabel = (n) => `${n} ${n > 1 ? 'logements sauvegardés' : 'logement sauvegardé'}`

export default function Favoris() {
  const state = useAsync(getFavorites)
  const count = state.data?.length ?? 0

  return (
    <PageLayout active="fav" className="pg-favoris">
      <div className="favorites__header">
        <div>
          <h1 className="ui-title favorites__title">Mes favoris</h1>
          {state.data && <p className="ui-text">{countLabel(count)}</p>}
        </div>
        {count > 1 && <Link to="/comparer" className="ui-btn ui-btn--primary ui-btn--sm">Comparer les {count} logements</Link>}
      </div>

      <AsyncContent
        state={state}
        isEmpty={(listings) => listings.length === 0}
        empty={
          <EmptyState title="Aucun favori pour le moment" text="Ajoutez des logements à vos favoris pour les retrouver ici.">
            <Link to="/recherche" className="ui-btn ui-btn--primary">Trouver des logements</Link>
          </EmptyState>
        }
      >
        {(listings) => (
          <div className="favorites__grid">
            {listings.map((listing, i) => <FavoriteCard key={listing.id} listing={listing} tone={i} />)}
            <Link to="/recherche" className="favorites__more">
              <span aria-hidden="true">+</span>
              Trouver d’autres logements
            </Link>
          </div>
        )}
      </AsyncContent>
    </PageLayout>
  )
}
