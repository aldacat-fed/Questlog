import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import GameForm from '../../src/components/GameForm'
import LanguageProvider from '../../src/i18n/LanguageProvider'

it('skickar titel, plattform och status till onSubmit', async () => {
  const onSubmit = vi.fn()
  render(
    <LanguageProvider>
      <GameForm onSubmit={onSubmit} submitting={false} error={null} />
    </LanguageProvider>,
  )

  await userEvent.type(screen.getByLabelText('Title *'), 'Hades')
  await userEvent.type(screen.getByLabelText('Platform *'), 'PC')
  await userEvent.click(screen.getByRole('button', { name: 'Save game' }))

  expect(onSubmit).toHaveBeenCalledWith({ title: 'Hades', platform: 'PC', status: 'want' })
})

it('skickar inte formuläret när titeln bara är mellanslag (gränsfall)', async () => {
  const onSubmit = vi.fn()
  render(
    <LanguageProvider>
      <GameForm onSubmit={onSubmit} submitting={false} error={null} />
    </LanguageProvider>,
  )

  await userEvent.type(screen.getByLabelText('Title *'), '   ')
  await userEvent.type(screen.getByLabelText('Platform *'), 'PC')
  await userEvent.click(screen.getByRole('button', { name: 'Save game' }))

  expect(screen.getByRole('alert')).toHaveTextContent('Title and platform are required.')
  expect(onSubmit).not.toHaveBeenCalled()
})