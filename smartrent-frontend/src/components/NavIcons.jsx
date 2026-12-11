// Icônes de la navigation (traits arrondis, héritent de la couleur du texte)
const base = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }

export const SearchIcon = (props) => <svg {...base} {...props}><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
export const HeartIcon = (props) => <svg {...base} {...props}><path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z" /></svg>
export const HomeIcon = (props) => <svg {...base} {...props}><path d="M3 11l9-7 9 7" /><path d="M5 10v10h14V10" /></svg>
export const ChartIcon = (props) => <svg {...base} {...props}><path d="M5 20V11M12 20V5M19 20v-6" /></svg>
export const MapIcon = (props) => <svg {...base} {...props}><path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2z" /><path d="M9 4v14M15 6v14" /></svg>
export const UserIcon = (props) => <svg {...base} {...props}><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg>
export const ChevronIcon = (props) => <svg {...base} {...props}><path d="M6 9l6 6 6-6" /></svg>
