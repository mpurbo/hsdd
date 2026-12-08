import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test, vi } from 'vitest'
import { createApiClient } from '../src/api.ts'
import { Login } from '../src/Login.tsx'
import type { ApiClient } from '../src/types.ts'
import { loadCase, stubFetch } from './fixtures.ts'
import { ayuToken, holdFirst, recording } from './ui.ts'

const creds = (name: string) => loadCase(name).request.body as { username: string; password: string }

const renderLogin = (notice = '', onSignedIn = vi.fn()) => {
  const { client, settle } = recording(createApiClient(''))
  render(<Login client={client} notice={notice} onSignedIn={onSignedIn} />)
  return {
    settle,
    onSignedIn,
    username: screen.getByRole('textbox', { name: 'Username' }) as HTMLInputElement,
    password: screen.getByLabelText('Password') as HTMLInputElement,
    button: screen.getByRole('button', { name: 'Sign in' }),
    line: screen.getByRole('status'),
  }
}

describe('Login structure (PRD Screens)', () => {
  test('heading, fields, button, and the message line below the button', () => {
    const { password, button, line } = renderLogin()
    expect(screen.getByRole('heading', { level: 1, name: 'Sign in' })).toBeInTheDocument()
    expect(password).toHaveAttribute('type', 'password')
    expect(button.compareDocumentPosition(line) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(line).toHaveTextContent(/^$/)
  })

  test('the message line starts with the notice it is given', () => {
    const { line } = renderLogin('A notice.')
    expect(line).toHaveTextContent(/^A notice\.$/)
  })
})

describe('Sign in is disabled while a field has no characters (AC-1.3)', () => {
  test('both fields empty, then one, then both, then one cleared', async () => {
    const user = userEvent.setup()
    const { username, password, button } = renderLogin()
    expect(button).toBeDisabled()
    await user.type(username, 'ayu')
    expect(button).toBeDisabled()
    await user.type(password, 'x')
    expect(button).toBeEnabled()
    await user.clear(username)
    expect(button).toBeDisabled()
  })

  test('spaces are characters: no trimming', async () => {
    const user = userEvent.setup()
    const { username, password, button } = renderLogin()
    await user.type(username, ' ')
    await user.type(password, ' ')
    expect(button).toBeEnabled()
  })
})

describe('Enter in a field', () => {
  test('submits like the button when both fields have characters', async () => {
    const user = userEvent.setup()
    const fetchSpy = vi.fn(stubFetch('login-ayu'))
    vi.stubGlobal('fetch', fetchSpy)
    const { username, password, settle } = renderLogin()
    await user.type(username, creds('login-ayu').username)
    await user.type(password, `${creds('login-ayu').password}{Enter}`)
    await settle()
    expect(fetchSpy).toHaveBeenCalledTimes(1)
  })

  test('sends nothing while the password is empty', async () => {
    const user = userEvent.setup()
    const fetchSpy = vi.fn()
    vi.stubGlobal('fetch', fetchSpy)
    const { username } = renderLogin()
    await user.type(username, 'ayu{Enter}')
    await user.type(screen.getByLabelText('Password'), '{Enter}')
    expect(fetchSpy).not.toHaveBeenCalled()
  })
})

describe('Sign-in results', () => {
  const typeIn = async (name: string, f: ReturnType<typeof renderLogin>) => {
    const user = userEvent.setup()
    await user.type(f.username, creds(name).username)
    await user.type(f.password, creds(name).password)
    await user.click(f.button)
    await f.settle()
  }

  test('success hands the token to onSignedIn', async () => {
    stubFetch('login-ayu')
    const f = renderLogin()
    await typeIn('login-ayu', f)
    expect(f.onSignedIn).toHaveBeenCalledTimes(1)
    expect(f.onSignedIn).toHaveBeenCalledWith(ayuToken)
  })

  test('values are sent exactly as typed (login-username-spaces)', async () => {
    stubFetch('login-username-spaces')
    const f = renderLogin()
    await typeIn('login-username-spaces', f)
    expect(f.line).toHaveTextContent(/^Incorrect username or password\.$/)
    expect(f.onSignedIn).not.toHaveBeenCalled()
  })

  // No fixture has a password with spaces, so a fake ApiClient records the call: a D1 result,
  // not a login-api@v1 payload (ADR-003).
  test('the password is sent exactly as typed, spaces included', async () => {
    const signIn = vi.fn<ApiClient['signIn']>(async () => ({ ok: false, code: 'UNAVAILABLE' }))
    const client: ApiClient = { signIn, fetchProfile: vi.fn() }
    render(<Login client={client} notice="" onSignedIn={vi.fn()} />)
    const user = userEvent.setup()
    await user.type(screen.getByRole('textbox', { name: 'Username' }), 'ayu')
    await user.type(screen.getByLabelText('Password'), ' sunrise-42 ')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))
    await act(async () => {
      await signIn.mock.results[0]?.value
    })
    expect(signIn).toHaveBeenCalledExactlyOnceWith('ayu', ' sunrise-42 ')
  })

  test('INVALID_CREDENTIALS shows its text and keeps the fields (AC-1.2)', async () => {
    stubFetch('login-wrong-password')
    const f = renderLogin()
    await typeIn('login-wrong-password', f)
    expect(f.line).toHaveTextContent(/^Incorrect username or password\.$/)
    expect(f.username).toHaveValue(creds('login-wrong-password').username)
    expect(f.password).toHaveValue(creds('login-wrong-password').password)
  })

  // The screen cannot send an empty value, so login-empty-username's answer is served directly.
  test('VALIDATION_FAILED shows the app text, never the API message (D3)', async () => {
    const answer = loadCase('login-empty-username').response
    vi.stubGlobal('fetch', async () => new Response(JSON.stringify(answer.body), { status: answer.status }))
    const f = renderLogin()
    await typeIn('login-ayu', f)
    expect(f.line).toHaveTextContent(/^Enter your username and password\.$/)
    expect(screen.queryByText(/must be non-empty strings/)).toBeNull()
  })

  test('UNAVAILABLE keeps the fields and the message line as they are (D5)', async () => {
    stubFetch('login-wrong-password')
    const f = renderLogin()
    await typeIn('login-wrong-password', f)
    vi.stubGlobal('fetch', async () => { throw new TypeError('network') })
    await userEvent.setup().click(f.button)
    await f.settle()
    expect(f.line).toHaveTextContent(/^Incorrect username or password\.$/)
    expect(f.username).toHaveValue(creds('login-wrong-password').username)
    expect(f.password).toHaveValue(creds('login-wrong-password').password)
  })

  test('UNAVAILABLE on a fresh Login leaves the line empty', async () => {
    vi.stubGlobal('fetch', async () => { throw new TypeError('network') })
    const f = renderLogin()
    await typeIn('login-ayu', f)
    expect(f.line).toHaveTextContent(/^$/)
    expect(f.onSignedIn).not.toHaveBeenCalled()
  })

  test('UNAVAILABLE keeps a notice too', async () => {
    vi.stubGlobal('fetch', async () => { throw new TypeError('network') })
    const f = renderLogin('A notice.')
    await typeIn('login-ayu', f)
    expect(f.line).toHaveTextContent(/^A notice\.$/)
  })

  test('an answer that arrives after Login is left changes nothing', async () => {
    const release = holdFirst(stubFetch('login-ayu'))
    const onSignedIn = vi.fn()
    const { client, settle } = recording(createApiClient(''))
    const { unmount } = render(<Login client={client} notice="" onSignedIn={onSignedIn} />)
    const user = userEvent.setup()
    await user.type(screen.getByRole('textbox', { name: 'Username' }), creds('login-ayu').username)
    await user.type(screen.getByLabelText('Password'), creds('login-ayu').password)
    await user.click(screen.getByRole('button', { name: 'Sign in' }))
    unmount()
    release()
    await settle()
    expect(onSignedIn).not.toHaveBeenCalled()
  })
})
