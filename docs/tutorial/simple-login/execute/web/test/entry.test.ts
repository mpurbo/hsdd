import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { act, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { saveToken } from '../src/session.ts'
import { stubFetch } from './fixtures.ts'
import { ayuToken } from './ui.ts'

// main.tsx renders with createRoot, outside Testing Library, so each test gets its own #root
// and a fresh module instance.
beforeEach(() => {
  vi.resetModules()
  document.body.innerHTML = '<div id="root"></div>'
})
afterEach(() => {
  document.body.innerHTML = ''
})

const start = () =>
  act(async () => {
    await import('../src/main.tsx')
  })

test('index.html has #root and loads /src/main.tsx as a module', () => {
  const html = readFileSync(resolve(import.meta.dirname, '../index.html'), 'utf8')
  const doc = new DOMParser().parseFromString(html, 'text/html')
  expect(doc.querySelectorAll('#root')).toHaveLength(1)
  const scripts = [...doc.querySelectorAll('script')]
  expect(scripts.map((s) => [s.type, s.getAttribute('src')])).toEqual([['module', '/src/main.tsx']])
})

test('main.tsx renders App: Login when no token is saved', async () => {
  const fetchSpy = vi.fn()
  vi.stubGlobal('fetch', fetchSpy)
  await start()
  expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
  expect(fetchSpy).not.toHaveBeenCalled()
})

test('main.tsx uses createApiClient(""): the profile read goes to /api/me on the page origin (D1)', async () => {
  saveToken(ayuToken)
  const fetchSpy = vi.fn(stubFetch('me-ayu'))
  vi.stubGlobal('fetch', fetchSpy)
  await start()
  expect(await screen.findByRole('heading', { name: 'Hello, Ayu Lestari' })).toBeInTheDocument()
  expect(fetchSpy).toHaveBeenCalledTimes(1)
  expect(fetchSpy.mock.calls[0]![0]).toBe('/api/me')
})
