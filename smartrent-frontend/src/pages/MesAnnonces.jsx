import { useRef, useState } from 'react'
import ListingForm from '../components/ListingForm'
import MyListingItem from '../components/MyListingItem'
import PageLayout from '../components/PageLayout'
import { AsyncContent, EmptyState } from '../components/states'
import { useAuth } from '../context/AuthContext'
import { estimateNotice } from '../lib/estimate'
import { useAsync } from '../hooks/useAsync'
import { createListing, deleteListing, getMyListings, updateListing } from '../services/myListings'
import { getPlaces } from '../services/places'
import './MesAnnonces.css'

const load = async () => {
  const [{ listings }, places] = await Promise.all([
    getMyListings(),
    // Sans la liste des lieux, les quartiers ne sont simplement pas proposés
    getPlaces().then((data) => data.places, () => []),
  ])
  return { listings, places }
}

const SAVED = {
  active: 'Annonce enregistrée : elle est en ligne.',
  draft: 'Annonce enregistrée en brouillon.',
  archived: 'Annonce retirée de la recherche.',
}

const savedMessage = (listing) => [SAVED[listing.status], estimateNotice(listing)].filter(Boolean).join(' ')

function Manager({ initial, places }) {
  const { profile } = useAuth()
  const [listings, setListings] = useState(initial)
  const [editingId, setEditingId] = useState(null)
  // Change après une publication pour vider le formulaire
  const [blank, setBlank] = useState(0)
  const [message, setMessage] = useState('')
  const formSection = useRef(null)
  const editing = listings.find((l) => l.id === editingId)

  const edit = (id) => {
    setMessage('')
    setEditingId(id)
    formSection.current.scrollIntoView({ behavior: 'smooth' })
  }

  const submit = async (payload) => {
    setMessage('')
    if (editing) {
      // Rien à envoyer si aucun champ n'a changé
      if (Object.keys(payload).length) {
        const saved = await updateListing(editing.id, payload)
        setListings((all) => all.map((l) => (l.id === saved.id ? { ...saved, views: l.views } : l)))
        setMessage(savedMessage(saved))
      } else {
        setMessage('Aucune modification à enregistrer.')
      }
      setEditingId(null)
      return
    }
    const created = await createListing(payload)
    // « views » reste inconnu si le comptage n'est pas disponible
    setListings((all) => [{ ...created, views: all.some((l) => l.views === null) ? null : 0 }, ...all])
    setMessage(savedMessage(created))
    setBlank((n) => n + 1)
  }

  const remove = async (id) => {
    await deleteListing(id)
    setListings((all) => all.filter((l) => l.id !== id))
    if (id === editingId) setEditingId(null)
    setMessage('Annonce supprimée.')
  }

  return (
    <>
      <div className="my__message" aria-live="polite">
        {message && <p className="ui-alert ui-alert--success">{message}</p>}
      </div>
      <div className="my__columns">
        <section className="ui-card my__list">
          <h2 className="ui-card__title">Mes annonces ({listings.length})</h2>
          {listings.length === 0 ? (
            <EmptyState title="Aucune annonce" text="Ajoutez votre première annonce avec le formulaire." />
          ) : (
            listings.map((listing) => (
              <MyListingItem
                key={listing.id}
                listing={listing}
                editing={listing.id === editingId}
                onEdit={() => edit(listing.id)}
                onDelete={() => remove(listing.id)}
              />
            ))
          )}
        </section>
        <section className="ui-card my__form" ref={formSection}>
          <h2 className="ui-card__title">{editing ? 'Modifier l’annonce' : 'Ajouter une annonce'}</h2>
          <ListingForm
            key={editingId ?? `nouvelle-${blank}`}
            listing={editing}
            region={profile?.region}
            places={places}
            onSubmit={submit}
            onCancel={editing ? () => setEditingId(null) : undefined}
          />
        </section>
      </div>
    </>
  )
}

export default function MesAnnonces() {
  const state = useAsync(load)

  return (
    <PageLayout active="mine" className="pg-mesannonces">
      <h1 className="ui-title my__title">Mes annonces</h1>
      <p className="ui-text my__subtitle">Publiez, modifiez ou retirez vos annonces.</p>
      <AsyncContent state={state}>
        {(data) => <Manager initial={data.listings} places={data.places} />}
      </AsyncContent>
    </PageLayout>
  )
}
