import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// Städa efter varje test så att testerna inte påverkar varandra
afterEach(() => {
  cleanup()
  localStorage.clear()
})