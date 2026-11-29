import './AmenityPills.css'

export default function AmenityPills({ items }) {
  return (
    <ul className="amenity-pills">
      {items.map((item) => <li key={item}>{item}</li>)}
    </ul>
  )
}
