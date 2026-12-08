import '@testing-library/jest-dom/vitest'
import { act, cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'
import type { ApiClient, LoginSuccess } from '../src/types.ts'
import { loadCase } from './fixtures.ts'

// Vitest globals are off, so Testing Library cannot register its own cleanup.
afterEach(() => {
  cleanup()
  sessionStorage.clear()
})

export const ayuToken = (loadCase('login-ayu').response.body as LoginSuccess).token

/** Wraps a client so a test can wait, inside act, for every call a screen made. */
export const recording = (inner: ApiClient): { client: ApiClient; settle: () => Promise<void> } => {
  const calls: Promise<unknown>[] = []
  const keep = <T>(p: Promise<T>): Promise<T> => (calls.push(p), p)
  return {
    client: {
      signIn: (username, password) => keep(inner.signIn(username, password)),
      fetchProfile: (token) => keep(inner.fetchProfile(token)),
    },
    settle: () =>
      act(async () => {
        await Promise.all(calls)
      }),
  }
}

/**
 * Installs a global fetch that hands every request to `stub` at once, so a `stubFetch` stub sees
 * the requests in the order they are sent, and holds back only the first answer until `release()`.
 */
export const holdFirst = (stub: typeof fetch): (() => void) => {
  let release = (): void => {}
  const gate = new Promise<void>((resolve) => (release = resolve))
  let n = 0
  vi.stubGlobal('fetch', (input: RequestInfo | URL, init?: RequestInit) => {
    const answer = stub(input, init)
    return n++ === 0 ? gate.then(() => answer) : answer
  })
  return () => release()
}
