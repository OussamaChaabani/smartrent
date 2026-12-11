import { useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import ListingForm from '../components/ListingForm'
import PageLayout from '../components/PageLayout'
import { AsyncContent, EmptyState } from '../components/states'
import { useAuth } from '../context/AuthContext'
import { useAsync } from '../hooks/useAsync'
import { t } from '../i18n'
import { estimateNotice } from '../lib/estimate'
import { createListing, getMyListings, updateListing } from '../services/myListings'
import { getPlaces } from '../services/places'
import './Publier.css'

const SAVED = ['active', 'draft', 'archived']

const savedMessage = (listing) => [SAVED.includes(listing.status) ? t(`mine.saved.${listing.status}`) : '', estimateNotice(listing)].filter(Boolean).join(' ')

function Wizard({ listing, places }) {
  const { profile } = useAuth()
  const navigate = useNavigate()
  const leave = (message) => navigate('/mes-annonces', { state: message ? { message } : undefined })

  const submit = async (payload) => {
    if (listing) {
      // Rien à envoyer si aucun champ n'a changé
      if (!Object.keys(payload).length) return leave(t('mine.noChange'))
      return leave(savedMessage(await updateListing(listing.id, payload)))
    }
    return leave(savedMessage(await createListing(payload)))
  }

  return (
    <section className="ui-card publish__card">
      <ListingForm
        listing={listing}
        region={profile?.region}
        places={places}
        onSubmit={submit}
        onCancel={() => leave()}
      />
    </section>
  )
}

export default function Publier() {
  const { id } = useParams()
  const load = useCallback(async () => {
    const [mine, places] = await Promise.all([
      id ? getMyListings() : Promise.resolve(null),
      // Sans la liste des lieux, les quartiers ne sont simplement pas proposés
      getPlaces().then((data) => data.places, () => []),
    ])
    return { listing: mine ? mine.listings.find((l) => l.id === id) ?? null : undefined, places }
  }, [id])
  const state = useAsync(load)

  return (
    <PageLayout active="mine" className="pg-publier" mainClassName="publish">
      <AsyncContent
        state={state}
        isEmpty={(data) => data.listing === null}
        empty={<EmptyState title={t('detail.notFoundTitle')} text={t('detail.notFoundText')} />}
      >
        {(data) => <Wizard key={id ?? 'new'} listing={data.listing} places={data.places} />}
      </AsyncContent>
    </PageLayout>
  )
}
