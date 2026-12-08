// Lecture et contrôle des variables d'environnement.
// Les messages ne reprennent jamais les valeurs lues.
export function readConfig(env = process.env) {
  const supabaseUrl = env.SUPABASE_URL?.trim()
  const supabaseKey = env.SUPABASE_PUBLISHABLE_KEY?.trim()
  const missing = [
    !supabaseUrl && 'SUPABASE_URL',
    !supabaseKey && 'SUPABASE_PUBLISHABLE_KEY',
  ].filter(Boolean)

  if (missing.length) {
    throw new Error(`Variables manquantes dans backend/.env : ${missing.join(', ')} (voir .env.example).`)
  }
  // Avec la clé secrète, les règles RLS seraient ignorées
  if (supabaseKey.startsWith('sb_secret_')) {
    throw new Error('SUPABASE_PUBLISHABLE_KEY contient une clé secrète : utilisez la clé publique (sb_publishable_…).')
  }

  const port = Number(env.PORT || 3001)
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new Error('PORT doit être un nombre entre 0 et 65535.')
  }

  const corsOrigins = (env.CORS_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)

  // Estimation par l'IA : facultative, active seulement si la clé secrète et la clé du service IA sont là
  const secretKey = env.SUPABASE_SECRET_KEY?.trim()
  const aiKey = env.AI_SERVICE_KEY?.trim()
  if (secretKey && !secretKey.startsWith('sb_secret_')) {
    throw new Error('SUPABASE_SECRET_KEY doit être la clé secrète (sb_secret_…).')
  }
  const estimation = secretKey && aiKey
    ? { secretKey, ai: { url: env.AI_SERVICE_URL?.trim() || 'http://127.0.0.1:8000', key: aiKey } }
    : null

  return { supabaseUrl, supabaseKey, port, corsOrigins, estimation }
}
