// Champs de formulaire communs
import './form.css'

export const SelectOptions = ({ options }) =>
  options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)

// Curseur dont la valeur choisie est affichée à côté du libellé
export function RangeField({ id, label, display, value, onChange, ...range }) {
  return (
    <div className="ui-field range-field">
      <div className="ui-row"><label className="ui-label" htmlFor={id}>{label}</label><strong>{display}</strong></div>
      <input id={id} type="range" {...range} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  )
}

// items : [{ key, label, checked?, defaultChecked? }]
export function CheckboxPills({ legend, items, onToggle, stacked = false }) {
  return (
    <fieldset className="checkbox-pills">
      <legend className="ui-label">{legend}</legend>
      <div className={stacked ? 'checkbox-pills__list checkbox-pills__list--stacked' : 'checkbox-pills__list'}>
        {items.map(({ key, label, ...input }) => (
          <label key={key} className="checkbox-pills__item">
            <input type="checkbox" {...input} onChange={onToggle ? () => onToggle(key) : undefined} /> {label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
