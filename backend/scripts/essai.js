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

const money = (listing) => `${listing.price} DT, ${listing.total_cost} DT tout compris`

// Recherche, fiche et lieux. Le lieu du profil est remplacé le temps de l'essai, puis rétabli.
async function checkSearch(call, user, userId, profile) {
  console.log('\nRecherche (phase 3B)')
  const places = await call('/places')
  const reference = places.body.places?.find((p) => p.name === 'Université de la Manouba')
  check('Liste des lieux', places.status === 200 && Boolean(reference), places.status)
  if (!reference || !profile) return

  const { workplace_name, workplace_lat, workplace_lng } = profile
  const moved = await call('/profile', {
    method: 'PATCH',
    body: { workplace_name: reference.name, workplace_lat: reference.lat, workplace_lng: reference.lng },
  })
  check('Lieu temporaire : Université de la Manouba', moved.status === 200, moved.status)

  try {
    const search = await call('/listings?region=Grand%20Tunis&limit=50')
    const found = search.body.listings ?? []
    check('Recherche dans le Grand Tunis', search.status === 200 && found.length > 0, search.body.error?.message ?? search.status)
    check('Classement par compatibilité', found.every((l, i) => !i || found[i - 1].compatibility.score >= l.compatibility.score))
    check('Distance et coût global calculés', found.every((l) => l.total_cost >= l.price) && found.some((l) => l.distance_km !== null))
    check('Propriétaire non communiqué', found.every((l) => !('owner_id' in l)))

    console.log(`       ${search.body.total} annonces ; les 5 mieux classées pour votre profil :`)
    for (const l of found.slice(0, 5)) {
      console.log(`       ${String(l.compatibility.score).padStart(3)} %  ${l.title} · ${l.district} · ${l.distance_km ?? '?'} km · ${money(l)}`)
    }

    const cheap = await call('/listings?region=Grand%20Tunis&price_max=450&sort=price')
    const prices = cheap.body.listings?.map((l) => l.price) ?? []
    check('Filtre et tri par prix', cheap.status === 200 && prices.every((p, i) => p <= 450 && (!i || prices[i - 1] <= p)))
    const near = await call('/listings?distance_max_km=3&sort=distance')
    check('Filtre par distance', near.status === 200 && near.body.listings.every((l) => l.distance_km <= 3))
    const elsewhere = await call('/listings?region=Tozeur')
    check('Région sans annonce de test', elsewhere.status === 200, elsewhere.status)
    check('Filtre inconnu refusé', (await call('/listings?couleur=bleu')).status === 400)

    if (found.length) {
      const countViews = async () =>
        (await user.from('listing_views').select('id', { count: 'exact', head: true }).eq('user_id', userId)).count
      const before = await countViews()
      const detail = await call(`/listings/${found[0].id}`)
      check('Fiche d’une annonce', detail.status === 200, detail.body.error?.message ?? detail.status)
      check('Consultation enregistrée', (await countViews()) === before + 1)
      const listing = detail.body.listing
      if (listing) {
        console.log(`       Explication du score de « ${listing.title} » :`)
        for (const d of listing.compatibility.details) console.log(`       ${String(d.score).padStart(3)} %  ${d.label}`)
        console.log(`       Coût : loyer ${listing.price} + transport ${listing.transport_cost_est} + charges ${listing.charges_est} = ${listing.total_cost} DT`)
      }
    }
    const missing = await call('/listings/00000000-0000-4000-8000-000000000000')
    check('Annonce inconnue : 404', missing.status === 404, missing.status)
  } finally {
    const restored = await call('/profile', { method: 'PATCH', body: { workplace_name, workplace_lat, workplace_lng } })
    check('Lieu du profil rétabli', restored.status === 200, restored.body.error?.message ?? restored.status)
  }
}

// Favoris, comparaisons, annonces personnelles et tableau de bord.
// Tout ce qui est créé ici est supprimé ensuite.
async function checkActions(call, user, userId) {
  console.log('\nActions (phase 3C)')
  const search = await call('/listings?region=Toute%20la%20Tunisie&limit=50')
  const others = (search.body.listings ?? []).filter((l) => !l.is_owner)
  if (others.length < 3) return check('Au moins 3 annonces pour l’essai', false, others.length)

  const target = others.find((l) => !l.is_favorite)
  if (target) {
    const has = async () => (await call('/favorites')).body.listings?.some((l) => l.id === target.id)
    try {
      const added = await call(`/favorites/${target.id}`, { method: 'PUT' })
      check('Ajout d’un favori', added.status === 204, added.body.error?.message ?? added.status)
      const again = await call(`/favorites/${target.id}`, { method: 'PUT' })
      check('Second ajout sans erreur', again.status === 204, again.body.error?.message ?? again.status)
      check('Favori présent dans la liste', (await has()) === true)
    } finally {
      const removed = await call(`/favorites/${target.id}`, { method: 'DELETE' })
      check('Favori retiré', removed.status === 204 && (await has()) === false, removed.status)
    }
  }

  const ids = others.slice(0, 3).map((l) => l.id)
  const compared = await call(`/listings/compare?ids=${ids.join(',')}`)
  check('Comparaison de 3 annonces', compared.status === 200, compared.body.error?.message ?? compared.status)
  if (compared.body.summary) console.log(`       ${compared.body.summary}`)
  const before = (await call('/comparisons')).body.total
  const saved = await call('/comparisons', { method: 'POST', body: { listing_ids: ids } })
  check('Comparaison enregistrée', saved.status === 201, saved.body.error?.message ?? saved.status)
  if (saved.body.comparison) {
    check('Comparaison retrouvée', (await call('/comparisons')).body.total === before + 1)
    const { error } = await user.from('comparisons').delete().eq('id', saved.body.comparison.id)
    check('Comparaison d’essai supprimée', !error, error?.message)
  }

  const title = 'Essai automatique API'
  try {
    const body = { title, region: 'Tunis', district: 'Le Bardo', price: 500, rooms: 1 }
    const forbidden = await call('/listings', { method: 'POST', body: { ...body, estimated_price: 1 } })
    check('Annonce avec prix estimé refusée', forbidden.status === 400, forbidden.status)
    const created = await call('/listings', { method: 'POST', body })
    check('Création d’un brouillon', created.status === 201, created.body.error?.message ?? created.status)
    const id = created.body.listing?.id
    if (id) {
      const noSurface = await call(`/listings/${id}`, { method: 'PATCH', body: { status: 'active' } })
      check('Publication sans surface refusée', noSurface.status === 400, noSurface.status)
      const updated = await call(`/listings/${id}`, { method: 'PATCH', body: { price: 520, surface: 40 } })
      check('Modification de son annonce', updated.body.listing?.price === 520, updated.body.error?.message ?? updated.status)
      const mine = (await call('/me/listings')).body.listings?.find((l) => l.id === id)
      check('Présente dans « mes annonces »', Boolean(mine))
      check('Nombre de consultations disponible (phase3c.sql)', mine?.views === 0, `views = ${mine?.views}`)
      const deleted = await call(`/listings/${id}`, { method: 'DELETE' })
      check('Suppression de son annonce', deleted.status === 204, deleted.body.error?.message ?? deleted.status)
      check('Annonce supprimée introuvable', (await call(`/listings/${id}`)).status === 404)
    }
  } finally {
    const { error } = await user.from('listings').delete().eq('owner_id', userId).eq('title', title)
    check('Aucun brouillon d’essai restant', !error, error?.message)
  }

  const foreign = await call(`/listings/${ids[0]}`, { method: 'PATCH', body: { price: 1 } })
  check('Modification de l’annonce d’autrui refusée', foreign.status === 403, foreign.status)
  const foreignDelete = await call(`/listings/${ids[0]}`, { method: 'DELETE' })
  check('Suppression de l’annonce d’autrui refusée', foreignDelete.status === 403, foreignDelete.status)

  const dashboard = await call('/dashboard')
  check('Tableau de bord', dashboard.status === 200, dashboard.body.error?.message ?? dashboard.status)
  const { stats, budget, rents_by_district: rents, activity } = dashboard.body
  if (stats) {
    console.log(`       consultées ${stats.views} · favoris ${stats.favorites} · comparaisons ${stats.comparisons} · recommandations ${stats.recommendations}`)
    console.log(`       loyers moyens : ${rents.map((r) => `${r.district} : ${r.average} DT`).join(' · ')}`)
    console.log(`       marge sur le budget avec les favoris : ${budget.margin === null ? 'aucun favori' : `${budget.margin} DT`}`)
    for (const event of activity) console.log(`       - ${event.label}`)
  }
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
    const content = await response.text()
    return { status: response.status, body: content ? JSON.parse(content) : {} }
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

    await checkSearch(call, user, login.user.id, profile)
    await checkActions(call, user, login.user.id)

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
