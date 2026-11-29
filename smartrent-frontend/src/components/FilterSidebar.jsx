import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BEDROOM_FILTERS, BUDGET_RANGE, DISTANCE_RANGE, EQUIPMENTS, FURNISHED_PREFERENCES,
  NO_PREFERENCE, SEARCH_REGIONS,
} from '../constants/options'
import { formatDistance, formatPrice } from '../lib/format'
import './FilterSidebar.css'

const FILTERED_EQUIPMENTS = ['parking', 'near_transport', 'air_conditioning']
const CHECKED_BY_DEFAULT = ['parking', 'near_transport']

const options = (list) => list.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)

// Les filtres ne modifient pas encore les résultats (phase 4)
export default function FilterSidebar({ context }) {
  const [price, setPrice] = useState(context.budget_max)
  const [distance, setDistance] = useState(context.distance_max_km)

  return (
    <aside className="filters">
      <h2 className="filters__title">Filtres</h2>
      <div className="ui-field">
        <div className="ui-row"><label className="ui-label" htmlFor="f-prix">Prix maximum</label><strong>{formatPrice(price)}</strong></div>
        <input id="f-prix" type="range" {...BUDGET_RANGE} value={price} onChange={(e) => setPrice(Number(e.target.value))} />
      </div>
      <div className="ui-field">
        <label className="ui-label" htmlFor="f-region">Région</label>
        <select id="f-region" className="ui-input ui-input--sm">{options(SEARCH_REGIONS)}</select>
      </div>
      <div className="ui-field">
        <div className="ui-row"><label className="ui-label" htmlFor="f-distance">Distance max</label><strong>{formatDistance(distance)}</strong></div>
        <input id="f-distance" type="range" {...DISTANCE_RANGE} value={distance} onChange={(e) => setDistance(Number(e.target.value))} />
      </div>
      <div className="ui-field">
        <label className="ui-label" htmlFor="f-surface">Surface minimale (m²)</label>
        <input id="f-surface" className="ui-input ui-input--sm" type="number" min="0" defaultValue={context.surface_min} />
      </div>
      <div className="ui-field">
        <label className="ui-label" htmlFor="f-chambres">Chambres</label>
        <select id="f-chambres" className="ui-input ui-input--sm">{options(BEDROOM_FILTERS)}</select>
      </div>
      <div className="ui-field">
        <label className="ui-label" htmlFor="f-meuble">Ameublement</label>
        <select id="f-meuble" className="ui-input ui-input--sm" defaultValue={NO_PREFERENCE}>{options(FURNISHED_PREFERENCES)}</select>
      </div>
      <fieldset className="filters__equipments">
        <legend className="ui-label">Équipements</legend>
        {EQUIPMENTS.filter((e) => FILTERED_EQUIPMENTS.includes(e.column)).map((e) => (
          <label key={e.column} className="filters__pill">
            <input type="checkbox" defaultChecked={CHECKED_BY_DEFAULT.includes(e.column)} /> {e.label}
          </label>
        ))}
      </fieldset>
      <Link to="/profil" className="filters__profile">Modifier mon profil de recherche</Link>
    </aside>
  )
}
