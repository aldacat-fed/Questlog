import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import App from '../../src/App'
import LanguageProvider from '../../src/i18n/LanguageProvider'

// Låtsasdata som det mockade API:et svarar med
const games = [
  { id: '1', title: 'Hades', platform: 'PC', status: 'playing', rating: 4, coverUrl: '', notes: '' },
  { id: '2', title: 'Celeste', platform: 'Switch', status: 'completed', rating: 5, coverUrl: '', notes: '' },
]

function renderApp() {
  render(
    <MemoryRouter>
      <LanguageProvider>
        <App />
      </LanguageProvider>
    </MemoryRouter>,
  )
}

afterEach(() => {
  vi.unstubAllGlobals()
})

it('visar spelen som API:et skickar', async () => {
  const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(games)))
  vi.stubGlobal('fetch', fetchMock)
  renderApp()

  expect(await screen.findByText('Hades')).toBeInTheDocument()
  expect(screen.getByText('Celeste')).toBeInTheDocument()
})

it('visar en text när listan är tom (gränsfall)', async () => {
  const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify([])))
  vi.stubGlobal('fetch', fetchMock)
  renderApp()

  expect(await screen.findByText('No games here yet.')).toBeInTheDocument()
})

it('visar fel vid 500 och hämtar igen när man klickar på Retry', async () => {
  const fetchMock = vi
    .fn()
    .mockResolvedValueOnce(new Response('{}', { status: 500 }))
    .mockResolvedValueOnce(new Response(JSON.stringify(games)))
  vi.stubGlobal('fetch', fetchMock)
  renderApp()

  expect(await screen.findByText('Something went wrong.')).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Retry' }))

  expect(await screen.findByText('Hades')).toBeInTheDocument()
})