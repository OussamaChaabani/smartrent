import ListingForm from '../components/ListingForm'
import MyListingItem from '../components/MyListingItem'
import PageLayout from '../components/PageLayout'
import { AsyncContent, EmptyState } from '../components/states'
import { useAsync } from '../hooks/useAsync'
import { getMyListings } from '../services/myListings'
import './MesAnnonces.css'

export default function MesAnnonces() {
  const state = useAsync(getMyListings)

  return (
    <PageLayout active="mine" className="pg-mesannonces">
      <h1 className="ui-title my__title">Mes annonces</h1>
      <p className="ui-text my__subtitle">Publiez, modifiez ou retirez vos annonces. Le prix conseillé vous aide à fixer un loyer cohérent.</p>
      <AsyncContent state={state}>
        {({ listings, draft, suggestion }) => (
          <div className="my__columns">
            <section className="ui-card my__list">
              <h2 className="ui-card__title">Annonces publiées ({listings.length})</h2>
              {listings.length === 0 ? (
                <EmptyState title="Aucune annonce" text="Ajoutez votre première annonce avec le formulaire." />
              ) : (
                listings.map((listing) => <MyListingItem key={listing.id} listing={listing} />)
              )}
            </section>
            <section className="ui-card my__form">
              <h2 className="ui-card__title">Ajouter une annonce</h2>
              <ListingForm draft={draft} suggestion={suggestion} />
            </section>
          </div>
        )}
      </AsyncContent>
    </PageLayout>
  )
}
