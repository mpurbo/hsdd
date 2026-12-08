import { expectTypeOf, test } from 'vitest'
import type { ApiClient, LoginSuccess, Profile } from '../src/types.ts'

test('result codes of each call', () => {
  type SignIn = Awaited<ReturnType<ApiClient['signIn']>>
  type Fetch = Awaited<ReturnType<ApiClient['fetchProfile']>>
  expectTypeOf<Extract<SignIn, { ok: false }>['code']>().toEqualTypeOf<
    'VALIDATION_FAILED' | 'INVALID_CREDENTIALS' | 'UNAVAILABLE'
  >()
  expectTypeOf<Extract<Fetch, { ok: false }>['code']>().toEqualTypeOf<'UNAUTHORIZED' | 'UNAVAILABLE'>()
  expectTypeOf<Extract<SignIn, { ok: true }>['value']>().toEqualTypeOf<LoginSuccess>()
  expectTypeOf<Extract<Fetch, { ok: true }>['value']>().toEqualTypeOf<Profile>()
})
