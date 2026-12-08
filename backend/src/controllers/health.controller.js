// Santé du serveur. Toujours 200 tant qu'Express répond : un service IA arrêté n'empêche pas
// d'utiliser l'application (les annonces sont enregistrées sans estimation), il est seulement signalé.
export function createHealthController(checkAi = null) {
  return async (req, res) => {
    const ai = checkAi ? ((await checkAi()) ? 'ok' : 'injoignable') : 'non_configuree'
    res.json({ status: 'ok', ai })
  }
}
