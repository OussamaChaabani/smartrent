export function createProfileService(profiles) {
  return {
    // Le profil est normalement créé à l'inscription (trigger handle_new_user) ;
    // il est créé ici avec les valeurs par défaut s'il manque.
    async get(auth) {
      return (await profiles.findById(auth)) ?? profiles.save(auth, {})
    },

    update(auth, changes) {
      return profiles.save(auth, changes)
    },
  }
}
