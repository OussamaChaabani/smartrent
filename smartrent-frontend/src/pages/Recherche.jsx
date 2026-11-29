import { useState } from 'react'
import { Link } from 'react-router-dom'
import Collapsible from '../components/Collapsible'
import FilterSidebar from '../components/FilterSidebar'
import ListingCard from '../components/ListingCard'
import { SearchMap } from '../components/MapPlaceholder'
import PageLayout from '../components/PageLayout'
import { AsyncContent, EmptyState } from '../components/states'
import { useAsync } from '../hooks/useAsync'
import { formatDistance, formatPrice } from '../lib/format'
import { sortListings } from '../lib/listing'
import { searchListings } from '../services/listings'
import './Recherche.css'

const SORTS = [
  { key: 'score', label: 'Compatibilité' },
  { key: 'price', label: 'Prix' },
  { key: 'distance', label: 'Distance' },
]

function Results({ data }) {
  const { listings, context, pins } = data
  const [sort, setSort] = useState('score')
  // Favoris locaux : ils seront enregistrés en phase 4
  const [favorites, setFavorites] = useState(() => new Set(data.favoriteIds))

  const toggleFavorite = (id) =>
    setFavorites((current) => {
      const next = new Set(current)
      if (!next.delete(id)) next.add(id)
      return next
    })

  return (
    <div className="search__columns">
      <Collapsible className="search__filters" showLabel="Filtres" hideLabel="Masquer les filtres">
        <FilterSidebar context={context} />
      </Collapsible>

      <section className="search__results">
        <div className="search__sort">
          <span className="search__count"><strong>{listings.length} {listings.length > 1 ? 'logements' : 'logement'}</strong> · trier par</span>
          {SORTS.map(({ key, label }) => (
            <button key={key} type="button" className="search__chip" aria-pressed={sort === key} onClick={() => setSort(key)}>{label}</button>
          ))}
        </div>
        {sortListings(listings, sort).map((listing) => (
          <ListingCard key={listing.id} listing={listing} favorite={favorites.has(listing.id)} onToggleFavorite={() => toggleFavorite(listing.id)} />
        ))}
      </section>

      <Collapsible className="search__map-slot" showLabel="Afficher la carte" hideLabel="Masquer la carte">
        <section className="search__map">
          <div className="search__map-title">Carte</div>
          <SearchMap listings={listings} pins={pins} />
          <div className="search__map-legend">
            <span>● Rayon de {formatDistance(context.distance_max_km)} autour de l’université</span>
            <span>Prix en DT / mois</span>
          </div>
        </section>
      </Collapsible>
    </div>
  )
}

export default function Recherche() {
  const state = useAsync(searchListings)
  const context = state.data?.context

  return (
    <PageLayout active="search" className="pg-recherche" mainClassName="search">
      <div className="search__header">
        <div>
          <h1 className="ui-title search__title">Logements recommandés pour vous</h1>
          {context && (
            <p className="ui-text search__subtitle">Autour de l’{context.place} · budget {formatPrice(context.budget_max)} max · classés selon votre profil</p>
          )}
        </div>
        <Link to="/comparer" className="ui-btn ui-btn--primary ui-btn--sm">Comparer la sélection (3)</Link>
      </div>

      <AsyncContent
        state={state}
        isEmpty={(data) => data.listings.length === 0}
        empty={
          <EmptyState title="Aucun logement trouvé" text="Élargissez vos critères pour voir davantage d’annonces.">
            <Link to="/profil" className="ui-btn ui-btn--primary">Modifier mon profil</Link>
          </EmptyState>
        }
      >
        {(data) => <Results data={data} />}
      </AsyncContent>
    </PageLayout>
  )
}
