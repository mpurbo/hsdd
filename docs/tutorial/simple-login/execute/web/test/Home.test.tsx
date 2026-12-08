import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { createApiClient } from '../src/api.ts'
import { Home } from '../src/Home.tsx'
import type { LoginSuccess } from '../src/types.ts'
import { loadCase, stubFetch } from './fixtures.ts'
import { ayuToken, holdFirst, recording } from './ui.ts'

const unknownToken = loadCase('me-unknown-token').request.headers.authorization!.replace('Bearer ', '')
const budiToken = (loadCase('login-budi').response.body as LoginSuccess).token

const renderHome = (token: string) => {
  const { client, settle } = recording(createApiClient(''))
  const onSignOut = vi.fn()
  const onExpired = vi.fn()
  const view = render(<Home client={client} token={token} onSignOut={onSignOut} onExpired={onExpired} />)
  return { ...view, settle, onSignOut, onExpired }
}

/** The rows as [term, definition] pairs, in order. */
const rows = () =>
  screen.queryAllByRole('term').map((dt) => [dt.textContent, dt.nextElementSibling?.textContent])

const onlySignOut = () => {
  expect(screen.getByRole('button', { name: 'Sign out' })).toBeInTheDocument()
  expect(screen.queryByRole('heading')).toBeNull()
  expect(rows()).toEqual([])
}

test('while the profile read is pending, only Sign out shows (D4)', async () => {
  const release = holdFirst(stubFetch('me-ayu'))
  const { settle } = renderHome(ayuToken)
  onlySignOut()
  release()
  await settle()
})

test('the profile of ayu: heading, rows, member since as "14 March 2024" (AC-2.1)', async () => {
  stubFetch('me-ayu')
  const { settle } = renderHome(ayuToken)
  await settle()
  expect(screen.getByRole('heading', { level: 1, name: 'Hello, Ayu Lestari' })).toBeInTheDocument()
  expect(rows()).toEqual([
    ['Username', 'ayu'],
    ['Email', 'ayu@example.com'],
    ['Member since', '14 March 2024'],
  ])
  expect(screen.getByRole('button', { name: 'Sign out' })).toBeInTheDocument()
})

test('the profile of budi', async () => {
  stubFetch('me-budi')
  const { settle } = renderHome(budiToken)
  await settle()
  expect(screen.getByRole('heading', { name: 'Hello, Budi Santoso' })).toBeInTheDocument()
  expect(rows()).toContainEqual(['Member since', '9 January 2025'])
})

test('UNAVAILABLE keeps only Sign out and does not expire (D5)', async () => {
  vi.stubGlobal('fetch', async () => { throw new TypeError('network') })
  const { settle, onExpired } = renderHome(ayuToken)
  await settle()
  onlySignOut()
  expect(onExpired).not.toHaveBeenCalled()
})

test('UNAUTHORIZED calls onExpired once (AC-2.3, D4)', async () => {
  stubFetch('me-unknown-token')
  const { settle, onExpired } = renderHome(unknownToken)
  await settle()
  expect(onExpired).toHaveBeenCalledTimes(1)
})

test('Sign out calls onSignOut and sends no request (AC-3.1, ADR-001)', async () => {
  const fetchSpy = vi.fn(stubFetch('me-ayu'))
  vi.stubGlobal('fetch', fetchSpy)
  const { settle, onSignOut } = renderHome(ayuToken)
  await settle()
  await userEvent.setup().click(screen.getByRole('button', { name: 'Sign out' }))
  expect(onSignOut).toHaveBeenCalledTimes(1)
  expect(fetchSpy).toHaveBeenCalledTimes(1)
})

// App passes new callback functions on every render; that must not start another read.
test('one profile read per showing, whatever the callbacks', async () => {
  const fetchSpy = vi.fn(stubFetch('me-ayu'))
  vi.stubGlobal('fetch', fetchSpy)
  const { client, settle } = recording(createApiClient(''))
  const view = (onExpired: () => void) => (
    <Home client={client} token={ayuToken} onSignOut={() => {}} onExpired={onExpired} />
  )
  const { rerender } = render(view(() => {}))
  rerender(view(() => {}))
  await settle()
  expect(fetchSpy).toHaveBeenCalledTimes(1)
})

test('UNAUTHORIZED calls the onExpired of the latest render', async () => {
  const release = holdFirst(stubFetch('me-unknown-token'))
  const { client, settle } = recording(createApiClient(''))
  const first = vi.fn()
  const latest = vi.fn()
  const view = (onExpired: () => void) => (
    <Home client={client} token={unknownToken} onSignOut={() => {}} onExpired={onExpired} />
  )
  const { rerender } = render(view(first))
  rerender(view(latest))
  release()
  await settle()
  expect(first).not.toHaveBeenCalled()
  expect(latest).toHaveBeenCalledTimes(1)
})

test('an answer that arrives after Home is left changes nothing', async () => {
  const release = holdFirst(stubFetch('me-unknown-token'))
  const { settle, onExpired, unmount } = renderHome(unknownToken)
  unmount()
  release()
  await settle()
  expect(onExpired).not.toHaveBeenCalled()
})
