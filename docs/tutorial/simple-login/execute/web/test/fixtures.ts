import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { isDeepStrictEqual } from 'node:util'
import { afterEach, vi } from 'vitest'

export type FixtureCase = {
  case: string
  given: string
  request: {
    method: string
    path: string
    headers: Record<string, string>
    body?: unknown
    rawBody?: string
  }
  response: { status: number; body: unknown }
  guarantees?: string[]
}

const dir = resolve(import.meta.dirname, '../../hsdd/contract/fixture/login-api')

export const loadCase = (name: string): FixtureCase =>
  JSON.parse(readFileSync(resolve(dir, `${name}.json`), 'utf8'))

let mismatches: string[] = []

/** Returns the recorded mismatches and clears them. */
export const takeMismatches = (): string[] => {
  const taken = mismatches
  mismatches = []
  return taken
}

afterEach(() => {
  vi.unstubAllGlobals()
  const left = takeMismatches()
  if (left.length > 0) throw new Error(`stubFetch mismatches:\n${left.join('\n')}`)
})

const tokenFor = (given: string): string | undefined => {
  const account = /^session:(ayu|budi)$/.exec(given)?.[1]
  return account === undefined
    ? undefined
    : (loadCase(`login-${account}`).response.body as { token: string }).token
}

const mismatch = (reason: string): never => {
  mismatches.push(reason)
  throw new Error(reason)
}

const check = (c: FixtureCase, input: RequestInfo | URL, init: RequestInit | undefined): void => {
  const method = (init?.method ?? 'GET').toUpperCase()
  if (method !== c.request.method) mismatch(`${c.case}: method ${method}`)
  const url = input instanceof Request ? input.url : String(input)
  const path = new URL(url, 'http://localhost').pathname
  if (path !== c.request.path) mismatch(`${c.case}: path ${path}`)
  const token = tokenFor(c.given)
  const headers = new Headers(init?.headers)
  for (const [name, want] of Object.entries(c.request.headers)) {
    const expected = token === undefined ? want : want.replaceAll('{{token}}', token)
    if (headers.get(name) !== expected) mismatch(`${c.case}: header ${name}`)
  }
  const body = init?.body
  if (c.request.rawBody !== undefined) {
    if (body !== c.request.rawBody) mismatch(`${c.case}: rawBody`)
  } else if (c.request.body !== undefined) {
    const same = typeof body === 'string' && isDeepStrictEqual(safeParse(body), c.request.body)
    if (!same) mismatch(`${c.case}: body`)
  } else if (body !== undefined && body !== null) {
    mismatch(`${c.case}: unexpected body`)
  }
}

const safeParse = (s: string): unknown => {
  try {
    return JSON.parse(s)
  } catch {
    return undefined
  }
}

/** Answers the n-th request with the response of the n-th named case; also installs itself as global fetch. */
export const stubFetch = (...names: string[]): typeof fetch => {
  const cases = names.map(loadCase)
  let n = 0
  const stub = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const c = cases[n++]
    if (c === undefined) return mismatch(`unexpected request ${n} beyond ${cases.length} cases`)
    check(c, input, init)
    return new Response(JSON.stringify(c.response.body), {
      status: c.response.status,
      headers: { 'content-type': 'application/json' },
    })
  }
  vi.stubGlobal('fetch', stub)
  return stub
}
