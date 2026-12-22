import { expect, it } from 'vitest'
import { localCoverPaths, slugify } from '../../src/utils/cover'

it('gör om en titel till små bokstäver med bindestreck', () => {
  expect(slugify('Hollow Knight')).toBe('hollow-knight')
})

it('tar bort accenter och specialtecken', () => {
  expect(slugify('Pokémon: Röd!')).toBe('pokemon-rod')
})

it('ger en tom sträng för en tom titel (gränsfall)', () => {
  expect(slugify('')).toBe('')
})

it('ger en sökväg per filformat', () => {
  expect(localCoverPaths('Celeste')).toEqual([
    '/covers/celeste.jpg',
    '/covers/celeste.jpeg',
    '/covers/celeste.png',
    '/covers/celeste.webp'
  ])
})

it('ger inga sökvägar när titeln saknar bokstäver a-z och siffror (gränsfall)', () => {
  expect(localCoverPaths('東京')).toEqual([])
})