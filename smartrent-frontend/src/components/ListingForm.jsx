import { Link } from 'react-router-dom'
import { EQUIPMENTS, LISTING_ROOMS, PROPERTY_TYPES, REGIONS } from '../constants/options'
import { formatPrice } from '../lib/format'
import { CheckboxPills, SelectOptions } from './form'
import './ListingForm.css'

const CHECKBOXES = [{ column: 'furnished', label: 'Meublé' }, ...EQUIPMENTS]

// La publication, les photos et le prix conseillé seront actifs en phases 4 à 6
export default function ListingForm({ draft, suggestion }) {
  const input = (column, label, props) => (
    <div className="ui-field">
      <label className="ui-label" htmlFor={`a-${column}`}>{label}</label>
      <input id={`a-${column}`} name={column} className="ui-input" type="text" defaultValue={draft[column]} {...props} />
    </div>
  )
  const select = (column, label, options) => (
    <div className="ui-field">
      <label className="ui-label" htmlFor={`a-${column}`}>{label}</label>
      <select id={`a-${column}`} name={column} className="ui-input" defaultValue={draft[column]}>
        <SelectOptions options={options} />
      </select>
    </div>
  )

  return (
    <form className="listing-form" onSubmit={(e) => e.preventDefault()}>
      {input('title', 'Titre')}
      <div className="listing-form__row">
        {select('property_type', 'Type de logement', PROPERTY_TYPES)}
        {select('region', 'Région', REGIONS)}
        {input('district', 'Quartier')}
      </div>
      {input('address', 'Adresse (pour la carte)', { placeholder: 'Rue, ville' })}
      <div className="listing-form__row listing-form__row--compact">
        {input('surface', 'Superficie (m²)', { type: 'number', min: 1 })}
        {select('rooms', 'Pièces', LISTING_ROOMS)}
        {input('floor', 'Étage', { type: 'number', min: 0 })}
        {input('price', 'Loyer (DT / mois)', { type: 'number', min: 1 })}
      </div>
      <CheckboxPills
        legend="Équipements"
        items={CHECKBOXES.map((e) => ({ key: e.column, label: e.label, defaultChecked: Boolean(draft[e.column]) }))}
      />
      <div className="ui-field">
        <label className="ui-label" htmlFor="a-description">Description</label>
        <textarea id="a-description" name="description" className="ui-input listing-form__description" defaultValue={draft.description} placeholder="Décrivez le logement" />
      </div>
      <div className="listing-form__photos">Glissez vos photos ici ou parcourez vos fichiers</div>
      <div className="listing-form__suggestion">
        <div>
          <div className="listing-form__suggestion-label">Prix conseillé par l’IA</div>
          <div className="listing-form__suggestion-value">{suggestion.min} – {formatPrice(suggestion.max)}</div>
        </div>
        <p>{suggestion.message}</p>
      </div>
      <div className="listing-form__actions">
        <Link to="/mes-annonces" className="ui-btn ui-btn--secondary">Enregistrer en brouillon</Link>
        <Link to="/mes-annonces" className="ui-btn ui-btn--primary">Publier l’annonce</Link>
      </div>
    </form>
  )
}
