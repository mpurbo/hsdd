export type LoginSuccess = {
  token: string
  tokenType: 'Bearer'
  expiresAt: string
}

export type Profile = {
  id: string
  username: string
  displayName: string
  email: string
  memberSince: string
}

export type ApiResult<T, C extends string> =
  | { ok: true; value: T }
  | { ok: false; code: C }

export type SignInCode = 'VALIDATION_FAILED' | 'INVALID_CREDENTIALS' | 'UNAVAILABLE'
export type ProfileCode = 'UNAUTHORIZED' | 'UNAVAILABLE'

export interface ApiClient {
  signIn(username: string, password: string): Promise<ApiResult<LoginSuccess, SignInCode>>
  fetchProfile(token: string): Promise<ApiResult<Profile, ProfileCode>>
}
