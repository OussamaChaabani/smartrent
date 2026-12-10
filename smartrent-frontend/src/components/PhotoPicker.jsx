import { useId, useRef, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { t } from '../i18n'
import { ACCEPTED_TYPES, MAX_PHOTOS, fileProblem, photoUrl, uploadPhoto } from '../lib/photos'
import './PhotoPicker.css'

// Photos du formulaire d'annonce : envoi (réduit dans le navigateur), suppression, choix de la couverture.
// `photos` : chemins dans le bucket ; la première est la couverture. Les fichiers retirés sont effacés par l'API à l'enregistrement.
export default function PhotoPicker({ photos, onChange }) {
  const { user } = useAuth() ?? {}
  const input = useRef(null)
  const hintId = useId()
  const [busy, setBusy] = useState(0)
  const [error, setError] = useState('')
  const room = MAX_PHOTOS - photos.length - busy

  const add = async (event) => {
    const files = [...event.target.files]
    event.target.value = ''
    if (!files.length || !user) return
    setError('')
    const chosen = files.slice(0, Math.max(room, 0))
    if (files.length > chosen.length) setError(t('photos.errors.max', { max: MAX_PHOTOS }))
    setBusy((n) => n + chosen.length)
    const added = []
    for (const file of chosen) {
      try {
        if (fileProblem(file)) throw Object.assign(new Error('type'), { code: 'type' })
        added.push(await uploadPhoto(user.id, file))
      } catch (failure) {
        setError(t(`photos.errors.${failure.code ?? 'upload'}`, { name: file.name }))
      } finally {
        setBusy((n) => n - 1)
      }
    }
    if (added.length) onChange([...photos, ...added])
  }

  const remove = (path) => onChange(photos.filter((p) => p !== path))
  const makeCover = (path) => onChange([path, ...photos.filter((p) => p !== path)])

  return (
    <fieldset className="photo-picker">
      <legend className="ui-label">{t('photos.legend', { count: photos.length, max: MAX_PHOTOS })}</legend>
      <p className="ui-hint" id={hintId}>{t('photos.hint')}</p>
      {photos.length > 0 && (
        <ul className="photo-picker__list">
          {photos.map((path, i) => (
            <li key={path} className="photo-picker__item">
              <img src={photoUrl(path)} alt={t('photos.alt', { n: i + 1 })} loading="lazy" />
              {i === 0 ? (
                <span className="ui-badge ui-badge--success photo-picker__cover">{t('photos.cover')}</span>
              ) : (
                <button type="button" className="ui-btn ui-btn--secondary photo-picker__make" onClick={() => makeCover(path)}>{t('photos.makeCover')}</button>
              )}
              <button type="button" className="photo-picker__remove" aria-label={t('photos.remove', { n: i + 1 })} onClick={() => remove(path)}>×</button>
            </li>
          ))}
        </ul>
      )}
      <input ref={input} type="file" accept={ACCEPTED_TYPES.join(',')} multiple hidden onChange={add} aria-describedby={hintId} />
      <div>
        <button type="button" className="ui-btn ui-btn--secondary" disabled={room <= 0} onClick={() => input.current?.click()}>
          {busy > 0 ? t('photos.uploading') : t('photos.add')}
        </button>
      </div>
      {error && <p className="ui-alert ui-alert--error" role="alert">{error}</p>}
    </fieldset>
  )
}
