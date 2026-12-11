// @vitest-environment jsdom
import { act, renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { getFavorites } from '../services/listings'
import { adjustFavoriteCount, resetFavoriteCount, setFavoriteCount, useFavoriteCount } from './favoriteCount'

vi.mock('../services/listings', () => ({ getFavorites: vi.fn() }))

describe('nombre de favoris du menu', () => {
  it('est lu une fois, puis suit les ajouts et les retraits sans descendre sous 0', async () => {
    getFavorites.mockResolvedValue({ listings: [{}, {}] })
    resetFavoriteCount()
    const { result } = renderHook(() => useFavoriteCount(true))
    await waitFor(() => expect(result.current).toBe(2))
    act(() => adjustFavoriteCount(1))
    expect(result.current).toBe(3)
    act(() => adjustFavoriteCount(-10))
    expect(result.current).toBe(0)
    act(() => setFavoriteCount(4))
    expect(result.current).toBe(4)
    expect(getFavorites).toHaveBeenCalledTimes(1)
  })
})
