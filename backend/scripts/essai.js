// Essai de l'API et des protections de la base avec un vrai compte de test.
// Utilise backend/.env. N'affiche ni l'adresse, ni le mot de passe, ni le jeton.
import { createClient } from '@supabase/supabase-js'
import { buildApp } from '../src/bootstrap.js'
import { readConfig } from '../src/config/env.js'

const DENIED = '42501' // PostgreSQL : droits insuffisants

let failures = 0
function check(label, ok, detail = '') {
  if (!ok) failures += 1
  console.log(`${ok ? '  OK  ' : 'ÉCHEC '} ${label}${!ok && detail ? ` (${detail})` : ''}`)
}

async function main() {
  const config = readConfig()
  const { TEST_EMAIL: email, TEST_PASSWORD: password } = process.env
  if (!email || !password) throw new Error('Renseignez TEST_EMAIL et TEST_PASSWORD dans backend/.env.')

  const options = { auth: { persistSession: false, autoRefreshToken: false } }
  const visitor = createClient(config.supabaseUrl, config.supabaseKey, options)
  const user = createClient(config.supabaseUrl, config.supabaseKey, options)

  const { data: login, error: loginError } = await user.auth.signInWithPassword({ email, password })
  if (loginError) throw new Error(`Connexion du compte de test refusée : ${loginError.message}`)
  const token = login.session.access_token

  const server = buildApp(config).listen(0)
  const base = `http://localhost:${server.address().port}/api`
  const call = async (path, { auth = token, method = 'GET', body } = {}) => {
    const response = await fetch(base + path, {
      method,
      headers: {
        ...(auth && { Authorization: `Bearer ${auth}` }),
        ...(body && { 'Content-Type': 'application/json' }),
      },
      body: body && JSON.stringify(body),
    })
    return { status: response.status, body: await response.json() }
  }

  try {
    console.log('\nAPI')
    const health = await call('/health', { auth: null })
    check('Serveur disponible', health.status === 200, health.status)
    const anonymous = await call('/profile', { auth: null })
    check('Profil refusé sans connexion', anonymous.status === 401, anonymous.status)
    const forged = await call('/profile', { auth: `${token.slice(0, -6)}AAAAAA` })
    check('Profil refusé avec un jeton modifié', forged.status === 401, forged.status)

    const read = await call('/profile')
    check('Lecture du profil', read.status === 200, read.body.error?.message ?? read.status)
    const profile = read.body.profile
    if (profile) {
      console.log(`       statut : ${profile.status} · budget : ${profile.budget_max} DT`)
      // Réenregistre la même valeur : le profil n'est pas modifié
      const saved = await call('/profile', { method: 'PATCH', body: { budget_max: profile.budget_max } })
      check('Enregistrement du profil', saved.status === 200, saved.body.error?.message ?? saved.status)
    }
    const invalid = await call('/profile', { method: 'PATCH', body: { w_budget: 11 } })
    check('Valeur invalide refusée', invalid.status === 400, invalid.status)

    console.log('\nProtections de la base (phase3.sql)')
    const publicRead = await visitor.from('listings').select('id').limit(1)
    check('Annonces illisibles sans connexion', publicRead.error?.code === DENIED || publicRead.data?.length === 0)
    const memberRead = await user.from('listings').select('id').limit(1)
    check('Annonces lisibles une fois connecté', memberRead.data?.length === 1, memberRead.error?.message)

    // Brouillon temporaire, supprimé à la fin
    const draft = { owner_id: login.user.id, title: 'Essai automatique', region: 'Tunis', price: 500, status: 'draft' }
    const forbiddenInsert = await user.from('listings').insert({ ...draft, estimated_price: 1 }).select('id')
    check('Création avec prix estimé refusée', forbiddenInsert.error?.code === DENIED, forbiddenInsert.error?.message)
    const created = await user.from('listings').insert(draft).select('id').single()
    check('Création d’un brouillon autorisée', !created.error, created.error?.message)

    try {
      if (created.data) {
        for (const [column, value] of [['estimated_price', 1], ['price_flag', 'good'], ['source', 'seed']]) {
          const { error } = await user.from('listings').update({ [column]: value }).eq('id', created.data.id)
          check(`Écriture de ${column} refusée`, error?.code === DENIED, error?.message ?? 'écriture acceptée')
        }
        const { error } = await user.from('listings').update({ price: 520 }).eq('id', created.data.id)
        check('Modification du loyer autorisée', !error, error?.message)
      }
    } finally {
      // Les brouillons créés par erreur ci-dessus sont supprimés aussi
      const { error } = await user.from('listings').delete().eq('owner_id', login.user.id).eq('title', draft.title)
      check('Brouillon d’essai supprimé', !error, error?.message)
    }
  } finally {
    server.close()
    await user.auth.signOut({ scope: 'local' })
  }

  console.log(failures ? `\n${failures} vérification(s) en échec.` : '\nTout est bon.')
  process.exitCode = failures ? 1 : 0
}

main().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
