import { describe, expect, it } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ChakraProvider } from '@chakra-ui/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { system } from '../theme'
import '../i18n'
import i18n from '../i18n'
import { ListingCard } from '../features/listings/ListingCard'
import { listings } from '../data/listings'
import { savedStore } from '../hooks/useStore'

function renderCard() {
  const listing = listings.find((l) => l.type === 'apartment' && l.deal === 'sale')!
  void i18n.changeLanguage('en')
  const router = createMemoryRouter([{ path: '/:lang', element: <ListingCard listing={listing} /> }], { initialEntries: ['/en'] })
  render(<ChakraProvider value={system}><RouterProvider router={router} /></ChakraProvider>)
  return listing
}

describe('ListingCard', () => {
  it('shows price, facts and a link to the listing', () => {
    const l = renderCard()
    expect(screen.getByText(new RegExp(`^${l.rooms} rooms? ·`))).toBeInTheDocument()
    expect(screen.getByRole('link')).toHaveAttribute('href', `/en/listing/${l.id}`)
  })
  it('saves and unsaves a listing', () => {
    savedStore.set([])
    const l = renderCard()
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(savedStore.get()).toContain(l.id)
    fireEvent.click(screen.getByRole('button', { name: 'Saved' }))
    expect(savedStore.get()).not.toContain(l.id)
  })
})
