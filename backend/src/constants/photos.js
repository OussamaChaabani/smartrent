// Photos d'annonce : au plus 10, rangées dans le bucket « listing-photos » sous <id utilisateur>/<id>.<extension>
export const MAX_PHOTOS = 10
export const PHOTO_PATH = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}\/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}\.(jpg|png|webp)$/
