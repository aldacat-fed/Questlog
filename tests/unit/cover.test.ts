import { expect, it } from 'vitest'
import { slugify } from '../../src/utils/cover'

it('gör om en titel till små bokstäver med bindestreck', () => {
  expect(slugify('Hollow Knight')).toBe('hollow-knight')
})