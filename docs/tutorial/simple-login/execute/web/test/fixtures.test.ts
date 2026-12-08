import { describe, expect, test } from 'vitest'
import type { LoginSuccess, Profile } from '../src/types.ts'
import { loadCase, stubFetch, takeMismatches } from './fixtures.ts'

describe('loadCase', () => {
  test('reads a fixture in place', () => {
    expect(loadCase('login-ayu').response.status).toBe(200)
    expect(loadCase('me-ayu').given).toBe('session:ayu')
  })

  test('200 bodies fit the types', () => {
    const login = loadCase('login-ayu').response.body as LoginSuccess
    const me = loadCase('me-ayu').response.body as Profile
    expect(login.tokenType).toBe('Bearer')
    expect(me.id).toBe('u1')
  })
})

describe('stubFetch', () => {
  const json = { 'content-type': 'application/json' }
  const login = (body: unknown, extra: RequestInit = {}) =>
    fetch('/api/login', { method: 'POST', headers: json, body: JSON.stringify(body), ...extra })
  const ayu = loadCase('login-ayu').request.body
  const tokenOf = (n: string) => (loadCase(n).response.body as LoginSuccess).token
  const mismatches = () => takeMismatches().length

  test('answers the n-th request with the n-th case', async () => {
    stubFetch('login-ayu', 'me-ayu')
    const a = await login(ayu)
    expect(a.status).toBe(200)
    const b = await fetch('/api/me', { headers: { authorization: `Bearer ${tokenOf('login-ayu')}` } })
    expect(await b.json()).toEqual(loadCase('me-ayu').response.body)
    expect(mismatches()).toBe(0)
  })

  test('me-ayu answers only with the ayu token', async () => {
    stubFetch('login-budi', 'me-ayu')
    await login(loadCase('login-budi').request.body)
    await expect(
      fetch('/api/me', { headers: { authorization: `Bearer ${tokenOf('login-budi')}` } }),
    ).rejects.toThrow()
    expect(mismatches()).toBe(1)
  })

  test('rejects a wrong method, path, body or an extra request', async () => {
    stubFetch('login-ayu', 'login-ayu', 'login-ayu', 'login-ayu')
    await expect(login(ayu, { method: 'PUT' })).rejects.toThrow()
    await expect(fetch('/api/other', { method: 'POST', headers: json, body: JSON.stringify(ayu) })).rejects.toThrow()
    await expect(login({ username: 'ayu', password: 'x' })).rejects.toThrow()
    await expect(login(ayu, { headers: {} })).rejects.toThrow()
    stubFetch('login-ayu')
    await login(ayu)
    await expect(login(ayu)).rejects.toThrow()
    expect(mismatches()).toBe(5)
  })

  test('sends rawBody unchanged and no body when the case has none', async () => {
    stubFetch('login-body-not-json', 'me-no-header')
    const raw = loadCase('login-body-not-json').request.rawBody
    expect((await login(raw, { body: raw })).status).toBe(400)
    expect((await fetch('/api/me')).status).toBe(401)
    expect(mismatches()).toBe(0)
  })
})
