import { useState } from 'react'
import { detailsText } from '../lib/apiDetails'
import { EQUIPMENTS, LISTING_ROOMS, PROPERTY_TYPES, REGIONS } from '../constants/options'
import { rareDistrictText, estimateLabel, estimateState, isRareDistrict, rangeText, unavailableText } from '../lib/estimate'
import { emptyForm, formOf, toListingPayload } from '../lib/listingForm'
import { formatPrice } from '../lib/format'
import { t } from '../i18n'
import { CheckboxPills, SelectOptions } from './form'
import PhotoPicker from './PhotoPicker'
import './ListingForm.css'

const checkboxes = () => [{ column: 'furnished', label: t('format.furnished') }, ...EQUIPMENTS]
const regionOptions = () => [{ value: '', label: t('listingForm.regionPlaceholder') }, ...REGIONS]

// Équipements pris en compte par le modèle d'estimation
const MODEL_EQUIPMENTS = ['furnished', 'parking', 'air_conditioning', 'heating', 'elevator']

// Estimation enregistrée de l'annonce modifiée (recalculée à l'enregistrement)
function EstimateSummary({ listing }) {
  const state = estimateState(listing)
  const range = rangeText(listing)
  return (
    <p className="ui-note listing-form__estimate" aria-live="polite">
      {state === 'unavailable' && unavailableText(listing)}
      {state === 'pending' && t('listingForm.estimatePending')}
      {(state === 'ok' || state === 'test') && (
        <>
          {estimateLabel(listing)} : <strong>{formatPrice(listing.estimated_price)}</strong>
          {range && <> ({t('estimate.range', { range })})</>}
          . {t('listingForm.estimateRecalc')}{isRareDistrict(listing) && ` ${rareDistrictText()}`}
        </>
      )}
    </p>
  )
}

// Boutons selon l'annonce : le premier est l'action principale (touche Entrée)
function actionsFor(listing) {
  const publish = { label: t('listingForm.publish'), status: 'active' }
  if (!listing) return [publish, { label: t('listingForm.saveDraft'), status: 'draft' }]
  const save = { label: t('listingForm.save') }
  return listing.status === 'active'
    ? [save, { label: t('listingForm.withdraw'), status: 'archived' }]
    : [publish, save]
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
      const details = detailsText(failure.details).join(' ')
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
      {input('title', t('listingForm.title'), { maxLength: 120, placeholder: t('listingForm.titlePlaceholder') })}
      <div className="listing-form__row">
        {select('property_type', t('listingForm.type'), PROPERTY_TYPES)}
        {select('region', t('listingForm.region'), regionOptions())}
        {input('district', t('listingForm.district'), { maxLength: 80, list: 'a-districts' })}
      </div>
      <datalist id="a-districts">
        {districts.map((d) => <option key={d.id} value={d.name} />)}
      </datalist>
      <p className="ui-hint">{t('listingForm.districtHint')}</p>
      {!form.district.trim() && (
        <p className="ui-hint listing-form__invite">
          {t('listingForm.districtInvite')}
        </p>
      )}
      {input('address', t('listingForm.address'), { maxLength: 200, placeholder: t('listingForm.addressPlaceholder') })}
      <div className="listing-form__row listing-form__row--compact">
        {input('price', t('listingForm.price'), { type: 'number', min: 1 })}
        {input('charges_est', t('listingForm.charges'), { type: 'number', min: 0, placeholder: t('listingForm.optional') })}
        {input('surface', t('listingForm.surface'), { type: 'number', min: 1 })}
        {select('rooms', t('listingForm.rooms'), rooms)}
        {input('floor', t('listingForm.floor'), { type: 'number', min: -2 })}
      </div>
      <CheckboxPills
        legend={t('listingForm.amenities')}
        items={checkboxes().map((e) => ({ key: e.column, label: e.label, checked: form[e.column] }))}
        onToggle={(column) => set(column, !form[column])}
      />
      {!MODEL_EQUIPMENTS.some((column) => form[column]) && (
        <p className="ui-hint listing-form__invite">
          {t('listingForm.amenitiesInvite')}
        </p>
      )}
      {listing && <EstimateSummary listing={listing} />}
      <div className="ui-field">
        <label className="ui-label" htmlFor="a-description">{t('listingForm.description')}</label>
        <textarea className="ui-input listing-form__description" maxLength={3000} placeholder={t('listingForm.descriptionPlaceholder')} {...field('description')} />
      </div>
      <PhotoPicker photos={form.photos} onChange={(photos) => set('photos', photos)} />
      {error && <p className="ui-alert ui-alert--error" role="alert">{error}</p>}
      <div className="listing-form__actions">
        {onCancel && <button type="button" className="ui-btn ui-btn--secondary" onClick={onCancel}>{t('listingForm.cancel')}</button>}
        {actions.slice(1).map(({ label, status }) => (
          <button key={label} type="button" className="ui-btn ui-btn--secondary" disabled={saving} onClick={() => send(status)}>{label}</button>
        ))}
        <button type="submit" className="ui-btn ui-btn--primary" disabled={saving}>{actions[0].label}</button>
      </div>
    </form>
  )
}
