import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { createApiClient } from '../src/api.ts'
import { App } from '../src/App.tsx'
import { readToken, saveToken } from '../src/session.ts'
import { loadCase, stubFetch } from './fixtures.ts'
import { ayuToken, holdFirst, recording } from './ui.ts'

const unknownToken = loadCase('me-unknown-token').request.headers.authorization!.replace('Bearer ', '')
const ayu = loadCase('login-ayu').request.body as { username: string; password: string }
const EXPIRED = 'Your session has expired. Please sign in again.'

const renderApp = () => {
  const { client, settle } = recording(createApiClient(''))
  render(<App client={client} />)
  return settle
}

/** Signs in as ayu and waits for Home's heading; settle() would also wait for a held read. */
const signInAsAyu = async () => {
  const user = userEvent.setup()
  await user.type(screen.getByRole('textbox', { name: 'Username' }), ayu.username)
  await user.type(screen.getByLabelText('Password'), ayu.password)
  await user.click(screen.getByRole('button', { name: 'Sign in' }))
  await screen.findByRole('heading', { name: 'Hello, Ayu Lestari' })
}

const expectEmptyLogin = () => {
  expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
  expect(screen.getByRole('textbox', { name: 'Username' })).toHaveValue('')
  expect(screen.getByLabelText('Password')).toHaveValue('')
  expect(screen.getByRole('status')).toHaveTextContent(/^$/)
}

test('no token: Login, and no request (AC-1.1)', () => {
  const fetchSpy = vi.fn()
  vi.stubGlobal('fetch', fetchSpy)
  renderApp()
  expectEmptyLogin()
  expect(fetchSpy).not.toHaveBeenCalled()
})

test('a saved token: Home with the profile, as after a reload (AC-2.2)', async () => {
  saveToken(ayuToken)
  stubFetch('me-ayu')
  const settle = renderApp()
  await settle()
  expect(screen.getByRole('heading', { name: 'Hello, Ayu Lestari' })).toBeInTheDocument()
})

test('a successful sign-in saves the token and shows Home (AC-1.1)', async () => {
  stubFetch('login-ayu', 'me-ayu')
  const settle = renderApp()
  await signInAsAyu()
  await settle()
  expect(readToken()).toBe(ayuToken)
  expect(screen.getByRole('heading', { name: 'Hello, Ayu Lestari' })).toBeInTheDocument()
})

test('Sign out forgets the token and shows an empty Login, with no request (AC-3.1)', async () => {
  saveToken(ayuToken)
  const fetchSpy = vi.fn(stubFetch('me-ayu'))
  vi.stubGlobal('fetch', fetchSpy)
  const settle = renderApp()
  await settle()
  await userEvent.setup().click(screen.getByRole('button', { name: 'Sign out' }))
  expect(readToken()).toBeNull()
  expectEmptyLogin()
  expect(fetchSpy).toHaveBeenCalledTimes(1)
})

test('UNAUTHORIZED for an unknown token: forget it, Login with the expired text (D4)', async () => {
  saveToken(unknownToken)
  stubFetch('me-unknown-token')
  const settle = renderApp()
  await settle()
  expect(readToken()).toBeNull()
  expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
  expect(screen.getByRole('status')).toHaveTextContent(EXPIRED)
})

// stubFetch cannot replay `expired-session:ayu`, so me-expired-token's answer is served directly.
test('UNAUTHORIZED for an expired session: the same (AC-2.3)', async () => {
  saveToken(ayuToken)
  const answer = loadCase('me-expired-token').response
  vi.stubGlobal('fetch', async () => new Response(JSON.stringify(answer.body), { status: answer.status }))
  const settle = renderApp()
  await settle()
  expect(readToken()).toBeNull()
  expect(screen.getByRole('status')).toHaveTextContent(EXPIRED)
})

test('UNAVAILABLE profile read: Home with only Sign out, token kept (D5)', async () => {
  saveToken(ayuToken)
  vi.stubGlobal('fetch', async () => { throw new TypeError('network') })
  const settle = renderApp()
  await settle()
  expect(readToken()).toBe(ayuToken)
  expect(screen.getByRole('button', { name: 'Sign out' })).toBeInTheDocument()
  expect(screen.queryByRole('heading')).toBeNull()
})

test('a late UNAUTHORIZED from a Home already left does not touch a new session', async () => {
  saveToken(unknownToken)
  const release = holdFirst(stubFetch('me-unknown-token', 'login-ayu', 'me-ayu'))
  const settle = renderApp()
  await userEvent.setup().click(screen.getByRole('button', { name: 'Sign out' }))
  await signInAsAyu()
  expect(screen.getByRole('heading', { name: 'Hello, Ayu Lestari' })).toBeInTheDocument()
  release()
  await settle()
  expect(readToken()).toBe(ayuToken)
  expect(screen.getByRole('heading', { name: 'Hello, Ayu Lestari' })).toBeInTheDocument()
})
