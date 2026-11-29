import './CompareToggle.css'

export default function CompareToggle({ checked, onChange }) {
  return (
    <label className="compare-toggle">
      <input type="checkbox" checked={checked} onChange={onChange} /> Comparer
    </label>
  )
}
