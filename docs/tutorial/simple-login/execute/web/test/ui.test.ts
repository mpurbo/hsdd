import { expect, test } from 'vitest'
import { createApiClient } from '../src/api.ts'
import { loadCase, stubFetch } from './fixtures.ts'
import { ayuToken, holdFirst, recording } from './ui.ts'

const creds = (name: string) => loadCase(name).request.body as { username: string; password: string }

test('ayuToken is the 43-character token of login-ayu', () => {
  expect(ayuToken).toBe((loadCase('login-ayu').response.body as { token: string }).token)
  expect(ayuToken).toHaveLength(43)
})

test('settle waits for every call the recording client made', async () => {
  stubFetch('login-ayu')
  const { client, settle } = recording(createApiClient(''))
  let done = false
  void client.signIn(creds('login-ayu').username, creds('login-ayu').password).then(() => (done = true))
  await settle()
  expect(done).toBe(true)
})

test('holdFirst delays only the first answer, and passes requests on in order', async () => {
  const release = holdFirst(stubFetch('login-ayu', 'login-budi'))
  const client = createApiClient('')
  let first: unknown
  const a = client.signIn(creds('login-ayu').username, creds('login-ayu').password).then((r) => (first = r))
  const b = await client.signIn(creds('login-budi').username, creds('login-budi').password)
  expect(b.ok).toBe(true)
  expect(first).toBeUndefined()
  release()
  await a
  expect(first).toMatchObject({ ok: true, value: { token: ayuToken } })
})
