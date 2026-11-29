import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BEDROOM_FILTERS, BUDGET_RANGE, DISTANCE_RANGE, EQUIPMENTS, FURNISHED_PREFERENCES,
  NO_PREFERENCE, SEARCH_REGIONS,
} from '../constants/options'
import { formatDistance, formatPrice } from '../lib/format'
import { CheckboxPills, RangeField, SelectOptions } from './form'
import './FilterSidebar.css'

const FILTERED_EQUIPMENTS = ['parking', 'near_transport', 'air_conditioning']
const CHECKED_BY_DEFAULT = ['parking', 'near_transport']

// Les filtres ne modifient pas encore les résultats (phase 4)
export default function FilterSidebar({ context }) {
  const [price, setPrice] = useState(context.budget_max)
  const [distance, setDistance] = useState(context.distance_max_km)

  return (
    <aside className="filters">
      <h2 className="filters__title">Filtres</h2>
      <RangeField id="f-prix" label="Prix maximum" {...BUDGET_RANGE} value={price} onChange={setPrice} display={formatPrice(price)} />
      <div className="ui-field">
        <label className="ui-label" htmlFor="f-region">Région</label>
        <select id="f-region" className="ui-input ui-input--sm"><SelectOptions options={SEARCH_REGIONS} /></select>
      </div>
      <RangeField id="f-distance" label="Distance max" {...DISTANCE_RANGE} value={distance} onChange={setDistance} display={formatDistance(distance)} />
      <div className="ui-field">
        <label className="ui-label" htmlFor="f-surface">Surface minimale (m²)</label>
        <input id="f-surface" className="ui-input ui-input--sm" type="number" min="0" defaultValue={context.surface_min} />
      </div>
      <div className="ui-field">
        <label className="ui-label" htmlFor="f-chambres">Chambres</label>
        <select id="f-chambres" className="ui-input ui-input--sm"><SelectOptions options={BEDROOM_FILTERS} /></select>
      </div>
      <div className="ui-field">
        <label className="ui-label" htmlFor="f-meuble">Ameublement</label>
        <select id="f-meuble" className="ui-input ui-input--sm" defaultValue={NO_PREFERENCE}><SelectOptions options={FURNISHED_PREFERENCES} /></select>
      </div>
      <CheckboxPills
        stacked
        legend="Équipements"
        items={EQUIPMENTS.filter((e) => FILTERED_EQUIPMENTS.includes(e.column)).map((e) => ({
          key: e.column, label: e.label, defaultChecked: CHECKED_BY_DEFAULT.includes(e.column),
        }))}
      />
      <Link to="/profil" className="filters__profile">Modifier mon profil de recherche</Link>
    </aside>
  )
}
