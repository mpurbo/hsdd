import type { ApiClient, ApiResult, LoginSuccess, Profile } from './types.ts'

type Raw = { status: number; json: unknown } | undefined

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

const request = async (url: string, init: RequestInit): Promise<Raw> => {
  try {
    const res = await fetch(url, init)
    return { status: res.status, json: JSON.parse(await res.text()) }
  } catch {
    return undefined
  }
}

const errorCode = (json: unknown): string | undefined =>
  isRecord(json) && isRecord(json.error) && typeof json.error.code === 'string'
    ? json.error.code
    : undefined

const hasStrings = (json: unknown, fields: readonly string[]): json is Record<string, string> =>
  isRecord(json) && fields.every((f) => typeof json[f] === 'string')

const loginFields = ['token', 'tokenType', 'expiresAt'] as const
const profileFields = ['id', 'username', 'displayName', 'email', 'memberSince'] as const

/** Decides by status and error.code only; anything login-api@v1 does not give for the endpoint is UNAVAILABLE. */
const decide = <T, C extends string>(
  raw: Raw,
  fields: readonly string[],
  errors: Readonly<Record<string, C>>,
): ApiResult<T, C | 'UNAVAILABLE'> => {
  if (raw === undefined) return { ok: false, code: 'UNAVAILABLE' }
  if (raw.status === 200) {
    return hasStrings(raw.json, fields)
      ? { ok: true, value: raw.json as T }
      : { ok: false, code: 'UNAVAILABLE' }
  }
  const code = errors[`${raw.status} ${errorCode(raw.json)}`]
  return { ok: false, code: code ?? 'UNAVAILABLE' }
}

export const createApiClient = (baseUrl: string): ApiClient => ({
  async signIn(username, password) {
    const raw = await request(`${baseUrl}/api/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ username, password }),
    })
    return decide<LoginSuccess, 'VALIDATION_FAILED' | 'INVALID_CREDENTIALS'>(raw, loginFields, {
      '400 VALIDATION_FAILED': 'VALIDATION_FAILED',
      '401 INVALID_CREDENTIALS': 'INVALID_CREDENTIALS',
    })
  },
  async fetchProfile(token) {
    const raw = await request(`${baseUrl}/api/me`, {
      method: 'GET',
      headers: { authorization: `Bearer ${token}` },
    })
    return decide<Profile, 'UNAUTHORIZED'>(raw, profileFields, {
      '401 UNAUTHORIZED': 'UNAUTHORIZED',
    })
  },
})
