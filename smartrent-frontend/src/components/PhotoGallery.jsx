import { useState } from 'react'
import { t } from '../i18n'
import { photoUrl } from '../lib/photos'
import './PhotoGallery.css'

// Galerie de la fiche : photo principale et miniatures cliquables ; rien s'il n'y a pas de photo
export default function PhotoGallery({ photos = [] }) {
  const [index, setIndex] = useState(0)
  if (!photos.length) return null
  const current = Math.min(index, photos.length - 1)
  return (
    <section className="photo-gallery" aria-label={t('gallery.label')}>
      <img className="photo-gallery__main" src={photoUrl(photos[current])} alt={t('gallery.photo', { n: current + 1, total: photos.length })} decoding="async" />
      {photos.length > 1 && (
        <ul className="photo-gallery__thumbs">
          {photos.map((path, i) => (
            <li key={path}>
              <button
                type="button"
                className={i === current ? 'photo-gallery__thumb photo-gallery__thumb--current' : 'photo-gallery__thumb'}
                aria-label={t('gallery.show', { n: i + 1, total: photos.length })}
                aria-current={i === current}
                onClick={() => setIndex(i)}
              >
                <img src={photoUrl(path)} alt="" loading="lazy" decoding="async" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
