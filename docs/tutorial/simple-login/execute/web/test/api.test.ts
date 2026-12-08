import { describe, expect, test, vi } from 'vitest'
import { createApiClient } from '../src/api.ts'
import { loadCase, stubFetch } from './fixtures.ts'

const client = createApiClient('')
const body = (name: string) => loadCase(name).response.body
const creds = (name: string) => loadCase(name).request.body as { username: string; password: string }

const answer = (status: number, text: string) =>
  vi.stubGlobal('fetch', async () => new Response(text, { status }))

describe('signIn against the fixtures', () => {
  test.each(['login-ayu', 'login-budi'])('%s resolves ok with the 200 body', async (name) => {
    stubFetch(name)
    const { username, password } = creds(name)
    const r = await client.signIn(username, password)
    expect(r.ok).toBe(true)
    if (r.ok) {
      const expected = body(name) as { token: string }
      expect(r.value).toEqual(expected)
    }
  })

  test.each([
    ['login-empty-password', 'VALIDATION_FAILED'],
    ['login-empty-username', 'VALIDATION_FAILED'],
    ['login-password-case', 'INVALID_CREDENTIALS'],
    ['login-unknown-username', 'INVALID_CREDENTIALS'],
    ['login-username-case', 'INVALID_CREDENTIALS'],
    ['login-username-spaces', 'INVALID_CREDENTIALS'],
    ['login-wrong-password', 'INVALID_CREDENTIALS'],
  ])('%s resolves to %s', async (name, code) => {
    stubFetch(name)
    const { username, password } = creds(name)
    expect(await client.signIn(username, password)).toEqual({ ok: false, code })
  })

  test('uses the base URL as a prefix', async () => {
    const calls: string[] = []
    vi.stubGlobal('fetch', async (u: string) => (calls.push(u), new Response('x', { status: 500 })))
    await createApiClient('http://h:1').signIn('a', 'b')
    expect(calls).toEqual(['http://h:1/api/login'])
  })
})

describe('fetchProfile against the fixtures', () => {
  test.each([
    ['login-ayu', 'me-ayu'],
    ['login-budi', 'me-budi'],
  ])('%s then %s resolves ok with the profile', async (login, me) => {
    stubFetch(login, me)
    const { username, password } = creds(login)
    const s = await client.signIn(username, password)
    if (!s.ok) throw new Error('sign-in failed')
    expect(await client.fetchProfile(s.value.token)).toEqual({ ok: true, value: body(me) })
  })

  test('me-unknown-token resolves to UNAUTHORIZED', async () => {
    const c = loadCase('me-unknown-token')
    stubFetch('me-unknown-token')
    const token = c.request.headers.authorization!.replace('Bearer ', '')
    expect(await client.fetchProfile(token)).toEqual({ ok: false, code: 'UNAUTHORIZED' })
  })

  // stubFetch cannot replay `expired-session:*` (it only resolves `session:*` tokens), so the
  // answer of the fixture is served directly.
  test('me-expired-token resolves to UNAUTHORIZED', async () => {
    const c = loadCase('me-expired-token')
    vi.stubGlobal('fetch', async () => new Response(JSON.stringify(c.response.body), { status: c.response.status }))
    expect(await client.fetchProfile('any')).toEqual({ ok: false, code: 'UNAUTHORIZED' })
  })
})

describe('UNAVAILABLE', () => {
  test('a rejected fetch', async () => {
    vi.stubGlobal('fetch', async () => { throw new TypeError('network') })
    expect(await client.signIn('a', 'b')).toEqual({ ok: false, code: 'UNAVAILABLE' })
    expect(await client.fetchProfile('t')).toEqual({ ok: false, code: 'UNAVAILABLE' })
  })

  test('a 502 answer with a text body', async () => {
    answer(502, 'Bad Gateway')
    expect(await client.signIn('a', 'b')).toEqual({ ok: false, code: 'UNAVAILABLE' })
    expect(await client.fetchProfile('t')).toEqual({ ok: false, code: 'UNAVAILABLE' })
  })

  test('a status and code pair the endpoint does not give', async () => {
    const err = (code: string) => JSON.stringify({ error: { code, message: 'm' } })
    answer(401, err('UNAUTHORIZED'))
    expect(await client.signIn('a', 'b')).toEqual({ ok: false, code: 'UNAVAILABLE' })
    answer(401, err('INVALID_CREDENTIALS'))
    expect(await client.fetchProfile('t')).toEqual({ ok: false, code: 'UNAVAILABLE' })
    answer(400, err('VALIDATION_FAILED'))
    expect(await client.fetchProfile('t')).toEqual({ ok: false, code: 'UNAVAILABLE' })
    answer(401, err('SOMETHING_ELSE'))
    expect(await client.signIn('a', 'b')).toEqual({ ok: false, code: 'UNAVAILABLE' })
    answer(401, JSON.stringify({ nope: 1 }))
    expect(await client.signIn('a', 'b')).toEqual({ ok: false, code: 'UNAVAILABLE' })
  })

  test('the message never decides', async () => {
    answer(401, JSON.stringify({ error: { code: 'INVALID_CREDENTIALS', message: 'anything' } }))
    expect(await client.signIn('a', 'b')).toEqual({ ok: false, code: 'INVALID_CREDENTIALS' })
  })

  test.each(['token', 'tokenType', 'expiresAt'])('a 200 sign-in body without or with a non-string %s', async (field) => {
    const ok = { ...(body('login-ayu') as Record<string, unknown>) }
    answer(200, JSON.stringify({ ...ok, [field]: undefined }))
    expect(await client.signIn('a', 'b')).toEqual({ ok: false, code: 'UNAVAILABLE' })
    answer(200, JSON.stringify({ ...ok, [field]: 7 }))
    expect(await client.signIn('a', 'b')).toEqual({ ok: false, code: 'UNAVAILABLE' })
  })

  test.each(['id', 'username', 'displayName', 'email', 'memberSince'])('a 200 profile without or with a non-string %s', async (field) => {
    const ok = { ...(body('me-ayu') as Record<string, unknown>) }
    answer(200, JSON.stringify({ ...ok, [field]: undefined }))
    expect(await client.fetchProfile('t')).toEqual({ ok: false, code: 'UNAVAILABLE' })
    answer(200, JSON.stringify({ ...ok, [field]: null }))
    expect(await client.fetchProfile('t')).toEqual({ ok: false, code: 'UNAVAILABLE' })
  })

  test('a 200 body that is not JSON, and a JSON body that is not an object', async () => {
    answer(200, 'not json')
    expect(await client.signIn('a', 'b')).toEqual({ ok: false, code: 'UNAVAILABLE' })
    answer(200, 'null')
    expect(await client.fetchProfile('t')).toEqual({ ok: false, code: 'UNAVAILABLE' })
  })

  test('a port where nothing listens, with the real fetch', async () => {
    const dead = createApiClient('http://127.0.0.1:1')
    expect(await dead.signIn('a', 'b')).toEqual({ ok: false, code: 'UNAVAILABLE' })
    expect(await dead.fetchProfile('t')).toEqual({ ok: false, code: 'UNAVAILABLE' })
  })
})
