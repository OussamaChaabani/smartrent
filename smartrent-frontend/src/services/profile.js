import { PROFILE_DEFAULTS, SCORE_WEIGHTS } from '../constants/options'
import { PROFILE } from '../data/profile'
import { respond } from './respond'

// Profil d'une personne qui n'a encore rien renseigné
const emptyProfile = () => ({
  ...PROFILE_DEFAULTS,
  full_name: '',
  workplace_name: '',
  ...Object.fromEntries(SCORE_WEIGHTS.map((w) => [w.column, w.defaultValue])),
})

export const getProfile = () => respond(PROFILE, emptyProfile())
