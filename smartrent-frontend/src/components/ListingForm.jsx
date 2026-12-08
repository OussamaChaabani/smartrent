import { useState } from 'react'
import { EQUIPMENTS, LISTING_ROOMS, PROPERTY_TYPES, REGIONS } from '../constants/options'
import { RARE_DISTRICT_TEXT, estimateLabel, estimateState, isRareDistrict, rangeText, unavailableText } from '../lib/estimate'
import { emptyForm, formOf, toListingPayload } from '../lib/listingForm'
import { formatPrice } from '../lib/format'
import { CheckboxPills, SelectOptions } from './form'
import './ListingForm.css'

const CHECKBOXES = [{ column: 'furnished', label: 'Meublé' }, ...EQUIPMENTS]
const REGION_OPTIONS = [{ value: '', label: 'Choisir un gouvernorat' }, ...REGIONS]

// Équipements pris en compte par le modèle d'estimation
const MODEL_EQUIPMENTS = ['furnished', 'parking', 'air_conditioning', 'heating', 'elevator']

// Estimation enregistrée de l'annonce modifiée (recalculée à l'enregistrement)
function EstimateSummary({ listing }) {
  const state = estimateState(listing)
  const range = rangeText(listing)
  return (
    <p className="ui-note listing-form__estimate" aria-live="polite">
      {state === 'unavailable' && unavailableText(listing)}
      {state === 'pending' && 'Estimation du prix : elle sera calculée à l’enregistrement.'}
      {(state === 'ok' || state === 'test') && (
        <>
          {estimateLabel(listing)} : <strong>{formatPrice(listing.estimated_price)}</strong>
          {range && <> (fourchette conseillée : {range})</>}
          . Elle est recalculée quand vous enregistrez des modifications.{isRareDistrict(listing) && ` ${RARE_DISTRICT_TEXT}`}
        </>
      )}
    </p>
  )
}

// Boutons selon l'annonce : le premier est l'action principale (touche Entrée)
function actionsFor(listing) {
  if (!listing) return [{ label: 'Publier l’annonce', status: 'active' }, { label: 'Enregistrer en brouillon', status: 'draft' }]
  const save = { label: 'Enregistrer les modifications' }
  return listing.status === 'active'
    ? [save, { label: 'Retirer de la recherche', status: 'archived' }]
    : [{ label: 'Publier l’annonce', status: 'active' }, save]
}

// onSubmit(payload) enregistre l'annonce ; elle rejette en cas d'échec
export default function ListingForm({ listing, region, places, onSubmit, onCancel }) {
  const [form, setForm] = useState(() => (listing ? formOf(listing) : emptyForm(region)))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const actions = actionsFor(listing)
  const districts = places.filter((p) => p.type === 'quartier' && p.region === form.region)
  const rooms = [{ value: '', label: '—' }, ...LISTING_ROOMS]
  // Une valeur hors de la liste est conservée
  if (form.rooms && !rooms.some((r) => String(r.value) === form.rooms)) rooms.push({ value: form.rooms, label: `S+${form.rooms}` })

  const set = (column, value) => setForm((current) => ({ ...current, [column]: value }))
  const field = (column) => ({ id: `a-${column}`, value: form[column], onChange: (e) => set(column, e.target.value) })

  const send = async (status) => {
    if (saving) return
    const { payload, error: invalid } = toListingPayload(form, { status, original: listing })
    if (invalid) return setError(invalid)
    setError('')
    setSaving(true)
    try {
      await onSubmit(payload)
    } catch (failure) {
      const details = failure.details?.map?.((d) => d.message).join(' ')
      setError([failure.message, details].filter(Boolean).join(' '))
    } finally {
      setSaving(false)
    }
  }

  const input = (column, label, props) => (
    <div className="ui-field">
      <label className="ui-label" htmlFor={`a-${column}`}>{label}</label>
      <input className="ui-input" type="text" {...field(column)} {...props} />
    </div>
  )
  const select = (column, label, options) => (
    <div className="ui-field">
      <label className="ui-label" htmlFor={`a-${column}`}>{label}</label>
      <select className="ui-input" {...field(column)}><SelectOptions options={options} /></select>
    </div>
  )

  return (
    <form
      className="listing-form"
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        send(actions[0].status)
      }}
    >
      {input('title', 'Titre', { maxLength: 120, placeholder: 'Ex. S+1 meublé' })}
      <div className="listing-form__row">
        {select('property_type', 'Type de logement', PROPERTY_TYPES)}
        {select('region', 'Région', REGION_OPTIONS)}
        {input('district', 'Quartier', { maxLength: 80, list: 'a-districts' })}
      </div>
      <datalist id="a-districts">
        {districts.map((d) => <option key={d.id} value={d.name} />)}
      </datalist>
      <p className="ui-hint">Choisissez un quartier proposé dans la liste pour que la distance au logement puisse être calculée.</p>
      {!form.district.trim() && (
        <p className="ui-hint listing-form__invite">
          Précisez le quartier : l’estimation du prix en dépend beaucoup, et sans lui elle reste approximative.
        </p>
      )}
      {input('address', 'Adresse (facultative)', { maxLength: 200, placeholder: 'Rue, ville' })}
      <div className="listing-form__row listing-form__row--compact">
        {input('price', 'Loyer (DT / mois)', { type: 'number', min: 1 })}
        {input('charges_est', 'Charges (DT / mois)', { type: 'number', min: 0, placeholder: 'Facultatif' })}
        {input('surface', 'Superficie (m²)', { type: 'number', min: 1 })}
        {select('rooms', 'Pièces', rooms)}
        {input('floor', 'Étage (0 = RDC)', { type: 'number', min: -2 })}
      </div>
      <CheckboxPills
        legend="Équipements"
        items={CHECKBOXES.map((e) => ({ key: e.column, label: e.label, checked: form[e.column] }))}
        onToggle={(column) => set(column, !form[column])}
      />
      {!MODEL_EQUIPMENTS.some((column) => form[column]) && (
        <p className="ui-hint listing-form__invite">
          Cochez les équipements du logement (meublé, parking, climatisation, chauffage, ascenseur) : l’estimation du prix est plus fiable et ne compare pas votre loyer à un logement sans équipement.
        </p>
      )}
      {listing && <EstimateSummary listing={listing} />}
      <div className="ui-field">
        <label className="ui-label" htmlFor="a-description">Description</label>
        <textarea className="ui-input listing-form__description" maxLength={3000} placeholder="Décrivez le logement" {...field('description')} />
      </div>
      {error && <p className="ui-alert ui-alert--error" role="alert">{error}</p>}
      <div className="listing-form__actions">
        {onCancel && <button type="button" className="ui-btn ui-btn--secondary" onClick={onCancel}>Annuler</button>}
        {actions.slice(1).map(({ label, status }) => (
          <button key={label} type="button" className="ui-btn ui-btn--secondary" disabled={saving} onClick={() => send(status)}>{label}</button>
        ))}
        <button type="submit" className="ui-btn ui-btn--primary" disabled={saving}>{actions[0].label}</button>
      </div>
    </form>
  )
}
