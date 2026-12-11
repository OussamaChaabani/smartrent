// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import FilterSidebar from './FilterSidebar'
import GoogleButton from './GoogleButton'
import ListingForm from './ListingForm'
import ListingPhoto from './ListingPhoto'
import PhotoGallery from './PhotoGallery'
import MapView from './MapView'
import PriceAnalysis from './PriceAnalysis'
import RentChart from './RentChart'
import { NO_FILTERS } from '../lib/searchFilters'

afterEach(cleanup)

const OK = {
  price: 900, estimated_price: 1200, estimate_low: 970, estimate_high: 1470, price_gap_pct: -25, price_flag: 'good',
  estimate_status: 'ok', district: 'La Marsa', equipment_declared: true,
}

describe('PriceAnalysis', () => {
  it('affiche l’estimation, la fourchette et un message d’aide à la décision', () => {
    render(<PriceAnalysis listing={OK} />)
    expect(screen.getByText('Prix estimé par l’IA')).toBeTruthy()
    expect(screen.getByText(/Fourchette conseillée/)).toBeTruthy()
    expect(screen.getByText(/inférieur à l’estimation/)).toBeTruthy()
    expect(screen.getByText(/aide à la décision/)).toBeTruthy()
    expect(document.body.textContent).not.toMatch(/fraude|arnaque/i)
  })

  it('signale un quartier peu représenté ou absent', () => {
    const { rerender } = render(<PriceAnalysis listing={{ ...OK, estimate_status: 'ok_quartier_peu_represente' }} />)
    expect(screen.getByText(/peu représenté dans nos données/)).toBeTruthy()
    rerender(<PriceAnalysis listing={{ ...OK, district: '', is_owner: true }} />)
    expect(screen.getByText(/Aucun quartier n’est indiqué.*précisez le quartier/)).toBeTruthy()
  })

  it('signale une annonce sans équipement et une estimation indisponible', () => {
    const { rerender } = render(<PriceAnalysis listing={{ ...OK, equipment_declared: false }} />)
    expect(screen.getByText(/Aucun équipement n’est indiqué/)).toBeTruthy()
    rerender(<PriceAnalysis listing={{ price: 350, estimate_status: 'type_non_couvert', estimated_price: null }} />)
    expect(screen.getByText(/Estimation non disponible pour ce type de logement/)).toBeTruthy()
    expect(screen.queryByText(/Fourchette conseillée/)).toBeNull()
  })
})

describe('ListingForm', () => {
  const places = [{ id: 1, type: 'quartier', region: 'Tunis', name: 'La Marsa' }]
  const setup = () => render(<ListingForm region="Tunis" places={places} onSubmit={async () => {}} />)

  const next = () => fireEvent.click(screen.getByRole('button', { name: 'Continuer' }))

  it('invite à préciser le quartier et à cocher les équipements, puis cesse quand c’est fait', () => {
    setup()
    expect(screen.getByText(/Précise le quartier/)).toBeTruthy()

    fireEvent.change(screen.getByLabelText('Quartier'), { target: { value: 'La Marsa' } })
    expect(screen.queryByText(/Précise le quartier/)).toBeNull()
    next()
    expect(screen.getByText(/Coche les équipements du logement/)).toBeTruthy()
    fireEvent.click(screen.getByText('Meublé'))
    expect(screen.queryByText(/Coche les équipements du logement/)).toBeNull()
  })

  it('refuse une annonce sans titre et affiche l’erreur', async () => {
    setup()
    next()
    next()
    next()
    expect(screen.getByText('4 sur 4')).toBeTruthy()
    fireEvent.click(screen.getByText('Publier l’annonce'))
    expect((await screen.findByRole('alert')).textContent).toMatch(/titre/i)
  })
})

describe('MapView', () => {
  it('explique l’absence de position au lieu d’afficher une carte vide', () => {
    render(<MemoryRouter><MapView listings={[{ id: 'a', lat: null, lng: null }]} origin={null} /></MemoryRouter>)
    expect(screen.getByText(/Aucune position connue/)).toBeTruthy()
  })
})

describe('RentChart', () => {
  it('liste les quartiers avec leur loyer moyen et rappelle le budget', () => {
    render(<RentChart rows={[{ district: 'Skanes', average: 580, count: 1 }, { district: 'Manouba', average: 375, count: 2 }]} budget={1140} />)
    expect(screen.getByText('Skanes')).toBeTruthy()
    expect(screen.getByText('580')).toBeTruthy()
    expect(screen.getByText('Manouba').getAttribute('title')).toBe('2 annonces')
    expect(screen.getByText(/votre budget/)).toBeTruthy()
  })
})

describe('photos', () => {
  it('affiche la photo d’une annonce, sinon l’emplacement avec son icône', () => {
    const { container, rerender } = render(<ListingPhoto photo="u/a.jpg" icon={44} />)
    expect(container.querySelector('img').getAttribute('src')).toMatch(/listing-photos\/u\/a\.jpg$/)
    expect(container.querySelector('svg')).toBeNull()
    rerender(<ListingPhoto photo={undefined} icon={44} />)
    expect(container.querySelector('img')).toBeNull()
    expect(container.querySelector('svg')).toBeTruthy()
  })

  it('la galerie change de photo, et reste absente sans photo', () => {
    const { container, rerender } = render(<PhotoGallery photos={['u/a.jpg', 'u/b.jpg']} />)
    const main = () => container.querySelector('.photo-gallery__main').getAttribute('src')
    expect(main()).toMatch(/a\.jpg$/)
    fireEvent.click(screen.getByRole('button', { name: /photo 2 sur 2/i }))
    expect(main()).toMatch(/b\.jpg$/)
    rerender(<PhotoGallery photos={[]} />)
    expect(container.firstChild).toBeNull()
  })

  it('le formulaire propose d’ajouter des photos', () => {
    render(<ListingForm region="Tunis" places={[]} onSubmit={async () => {}} />)
    for (let i = 0; i < 3; i += 1) fireEvent.click(screen.getByRole('button', { name: 'Continuer' }))
    expect(screen.getByText(/Photos \(0\/10\)/)).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Ajouter des photos' })).toBeTruthy()
  })
})

describe('FilterSidebar : budget', () => {
  const sidebar = (filters, budget = 700) => render(
    <MemoryRouter><FilterSidebar filters={{ ...NO_FILTERS, ...filters }} onApply={() => {}} budget={budget} /></MemoryRouter>,
  )

  it('affiche le budget du profil au lieu de « Sans limite » tant que rien n’est choisi', () => {
    sidebar({})
    expect(screen.getByText('Ton budget : 700 DT')).toBeTruthy()
    expect(screen.queryByText('Sans limite')).toBeTruthy() // la distance
    expect(document.querySelector('#f-prix').value).toBe('700')
  })

  it('affiche « Sans limite » quand les annonces au-dessus du budget sont demandées', () => {
    sidebar({ over_budget: true })
    expect(screen.getAllByText('Sans limite')).toHaveLength(2)
  })

  it('affiche le loyer maximum choisi', () => {
    sidebar({ price_max: 900 })
    expect(screen.getByText('900 DT')).toBeTruthy()
  })
})

describe('GoogleButton', () => {
  it('affiche « Continuer avec Google » avec le logo G et appelle l’action au clic', () => {
    let clicks = 0
    const { container } = render(<GoogleButton onClick={() => { clicks += 1 }} />)
    fireEvent.click(screen.getByRole('button', { name: 'Continuer avec Google' }))
    expect(clicks).toBe(1)
    expect(container.querySelectorAll('svg path')).toHaveLength(4)
  })

  it('est inactif pendant une connexion en cours', () => {
    render(<GoogleButton onClick={() => {}} disabled />)
    expect(screen.getByRole('button', { name: 'Continuer avec Google' }).disabled).toBe(true)
  })
})
