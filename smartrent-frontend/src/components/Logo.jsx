// Pastille bleue avec la maison ; `withName` ajoute le nom à côté
export function LogoMark({ size = 36 }) {
  return (
    <span className="logo-mark" style={{ width: size, height: size }} aria-hidden="true">
      <svg width={size * 0.56} height={size * 0.56} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 11l9-7 9 7" />
        <path d="M5 10v10h14V10" />
        <path d="M10 20v-6h4v6" />
      </svg>
    </span>
  )
}

export default function Logo({ size = 36 }) {
  return (
    <>
      <LogoMark size={size} />
      <span style={{ fontWeight: 800, fontSize: 19, letterSpacing: '-0.01em' }}>SmartRent</span>
    </>
  )
}
