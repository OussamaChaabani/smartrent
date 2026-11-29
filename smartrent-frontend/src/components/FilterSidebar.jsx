import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BEDROOM_FILTERS, BUDGET_RANGE, DISTANCE_RANGE, EQUIPMENTS, FURNISHED_PREFERENCES, SEARCH_REGIONS,
} from '../constants/options'
import { formatDistance, formatPrice } from '../lib/format'
import { NO_FILTERS } from '../lib/searchFilters'
import { CheckboxPills, RangeField, SelectOptions } from './form'
import './FilterSidebar.css'

const REGION_OPTIONS = [{ value: '', label: 'Celle de mon profil' }, ...SEARCH_REGIONS]

// Curseur dont la dernière position signifie « sans limite »
function LimitField({ id, label, range, value, onChange, format }) {
  const unlimited = range.max + range.step
  return (
    <RangeField
      id={id}
      label={label}
      min={range.min}
      max={unlimited}
      step={range.step}
      value={value ?? unlimited}
      onChange={(n) => onChange(n >= unlimited ? null : n)}
      display={value === null ? 'Sans limite' : format(value)}
    />
  )
}

// Les résultats ne changent qu'après « Appliquer les filtres »
export default function FilterSidebar({ filters, onApply }) {
  const [draft, setDraft] = useState(filters)
  const set = (key) => (value) => setDraft((current) => ({ ...current, [key]: value }))
  const field = (key) => ({ value: draft[key], onChange: (e) => set(key)(e.target.value) })
  const toggleEquipment = (column) =>
    setDraft((current) => ({
      ...current,
      equipments: current.equipments.includes(column)
        ? current.equipments.filter((c) => c !== column)
        : [...current.equipments, column],
    }))

  const submit = (e) => {
    e.preventDefault()
    onApply(draft)
  }

  return (
    <form className="filters" onSubmit={submit}>
      <h2 className="filters__title">Filtres</h2>
      <div className="ui-field">
        <label className="ui-label" htmlFor="f-region">Région</label>
        <select id="f-region" className="ui-input ui-input--sm" {...field('region')}><SelectOptions options={REGION_OPTIONS} /></select>
      </div>
      <LimitField id="f-prix" label="Loyer maximum" range={BUDGET_RANGE} value={draft.price_max} onChange={set('price_max')} format={formatPrice} />
      <LimitField id="f-distance" label="Distance max" range={DISTANCE_RANGE} value={draft.distance_max_km} onChange={set('distance_max_km')} format={formatDistance} />
      <div className="ui-field">
        <label className="ui-label" htmlFor="f-surface">Surface minimale (m²)</label>
        <input id="f-surface" className="ui-input ui-input--sm" type="number" min="0" max="10000" step="1" placeholder="Sans minimum" {...field('surface_min')} />
      </div>
      <div className="ui-field">
        <label className="ui-label" htmlFor="f-chambres">Chambres</label>
        <select id="f-chambres" className="ui-input ui-input--sm" {...field('bedrooms')}><SelectOptions options={BEDROOM_FILTERS} /></select>
      </div>
      <div className="ui-field">
        <label className="ui-label" htmlFor="f-meuble">Ameublement</label>
        <select id="f-meuble" className="ui-input ui-input--sm" {...field('furnished')}><SelectOptions options={FURNISHED_PREFERENCES} /></select>
      </div>
      <CheckboxPills
        stacked
        legend="Équipements"
        items={EQUIPMENTS.map(({ column, label }) => ({ key: column, label, checked: draft.equipments.includes(column) }))}
        onToggle={toggleEquipment}
      />
      <button type="submit" className="ui-btn ui-btn--primary ui-btn--sm">Appliquer les filtres</button>
      <button type="button" className="ui-btn ui-btn--secondary ui-btn--sm" onClick={() => onApply(NO_FILTERS)}>Réinitialiser</button>
      <Link to="/profil" className="filters__profile">Modifier mon profil de recherche</Link>
    </form>
  )
}
