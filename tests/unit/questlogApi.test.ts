import { afterEach, expect, it, vi } from 'vitest'
import { getGame, getGames } from '../../src/api/questlogApi'

// Ta bort mocken efter varje test
afterEach(() => {
  vi.unstubAllGlobals()
})

it('returnerar spelen när API:et svarar 200', async () => {
  const games = [{ id: '1', title: 'Hades' }]
  const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(games)))
  vi.stubGlobal('fetch', fetchMock)

  await expect(getGames('all')).resolves.toEqual(games)
})

it('kastar errors.notFound när spelet inte finns (404)', async () => {
  const fetchMock = vi.fn().mockResolvedValue(new Response('{}', { status: 404 }))
  vi.stubGlobal('fetch', fetchMock)

  await expect(getGame('999')).rejects.toThrow('errors.notFound')
})

it('kastar errors.generic när spelet inte finns (500)', async () => {
  const fetchMock = vi.fn().mockResolvedValue(new Response('{}', { status: 500 }))
  vi.stubGlobal('fetch', fetchMock)

  await expect(getGame('999')).rejects.toThrow('errors.generic')
})