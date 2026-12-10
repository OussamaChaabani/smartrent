import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BEDROOM_FILTERS, BUDGET_RANGE, DISTANCE_RANGE, EQUIPMENTS, FURNISHED_PREFERENCES, SEARCH_REGIONS,
} from '../constants/options'
import { t } from '../i18n'
import { formatDistance, formatPrice } from '../lib/format'
import { NO_FILTERS } from '../lib/searchFilters'
import { CheckboxPills, RangeField, SelectOptions } from './form'
import './FilterSidebar.css'

const regionOptions = () => [{ value: '', label: t('filters.regionProfile') }, ...SEARCH_REGIONS]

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
      display={value === null ? t('filters.unlimited') : format(value)}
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
      <h2 className="filters__title">{t('filters.title')}</h2>
      <div className="ui-field">
        <label className="ui-label" htmlFor="f-region">{t('filters.region')}</label>
        <select id="f-region" className="ui-input ui-input--sm" {...field('region')}><SelectOptions options={regionOptions()} /></select>
      </div>
      <LimitField id="f-prix" label={t('filters.priceMax')} range={BUDGET_RANGE} value={draft.price_max} onChange={set('price_max')} format={formatPrice} />
      <LimitField id="f-distance" label={t('filters.distanceMax')} range={DISTANCE_RANGE} value={draft.distance_max_km} onChange={set('distance_max_km')} format={formatDistance} />
      <div className="ui-field">
        <label className="ui-label" htmlFor="f-surface">{t('filters.surfaceMin')}</label>
        <input id="f-surface" className="ui-input ui-input--sm" type="number" min="0" max="10000" step="1" placeholder={t('filters.surfacePlaceholder')} {...field('surface_min')} />
      </div>
      <div className="ui-field">
        <label className="ui-label" htmlFor="f-chambres">{t('filters.bedrooms')}</label>
        <select id="f-chambres" className="ui-input ui-input--sm" {...field('bedrooms')}><SelectOptions options={BEDROOM_FILTERS} /></select>
      </div>
      <div className="ui-field">
        <label className="ui-label" htmlFor="f-meuble">{t('filters.furnishing')}</label>
        <select id="f-meuble" className="ui-input ui-input--sm" {...field('furnished')}><SelectOptions options={FURNISHED_PREFERENCES} /></select>
      </div>
      <CheckboxPills
        stacked
        legend={t('filters.amenities')}
        items={EQUIPMENTS.map(({ column, label }) => ({ key: column, label, checked: draft.equipments.includes(column) }))}
        onToggle={toggleEquipment}
      />
      <button type="submit" className="ui-btn ui-btn--primary ui-btn--sm">{t('filters.apply')}</button>
      <button type="button" className="ui-btn ui-btn--secondary ui-btn--sm" onClick={() => onApply(NO_FILTERS)}>{t('filters.reset')}</button>
      <Link to="/profil" className="filters__profile">{t('filters.editProfile')}</Link>
    </form>
  )
}
