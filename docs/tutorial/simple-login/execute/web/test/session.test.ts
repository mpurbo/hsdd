import { beforeEach, expect, test } from 'vitest'
import { forgetToken, readToken, saveToken } from '../src/session.ts'

beforeEach(() => sessionStorage.clear())

test('readToken is null when nothing is saved', () => {
  expect(readToken()).toBeNull()
})

test('saveToken keeps the token under simple-login.token', () => {
  saveToken('abc')
  expect(sessionStorage.getItem('simple-login.token')).toBe('abc')
  expect(readToken()).toBe('abc')
})

test('forgetToken removes it', () => {
  saveToken('abc')
  forgetToken()
  expect(readToken()).toBeNull()
  expect(sessionStorage.getItem('simple-login.token')).toBeNull()
})
