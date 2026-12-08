import { afterEach, describe, expect, test } from 'vitest'
import { EXPIRED_TEXT, formatMemberSince, signInText } from '../src/text.ts'

describe('signInText (D3, D5)', () => {
  test.each([
    ['INVALID_CREDENTIALS', 'Incorrect username or password.'],
    ['VALIDATION_FAILED', 'Enter your username and password.'],
  ] as const)('%s shows "%s"', (code, text) => {
    expect(signInText(code)).toBe(text)
  })

  test('UNAVAILABLE has no text, so the message line stays as it is', () => {
    expect(signInText('UNAVAILABLE')).toBeUndefined()
  })
})

test('EXPIRED_TEXT (AC-2.3)', () => {
  expect(EXPIRED_TEXT).toBe('Your session has expired. Please sign in again.')
})

describe('formatMemberSince', () => {
  const tz = process.env.TZ
  afterEach(() => {
    if (tz === undefined) delete process.env.TZ
    else process.env.TZ = tz
  })

  test.each([
    ['2024-03-14', '14 March 2024'],
    ['2024-03-05', '5 March 2024'],
    ['2025-01-01', '1 January 2025'],
    ['2023-12-31', '31 December 2023'],
  ])('%s is written "%s"', (date, text) => {
    expect(formatMemberSince(date)).toBe(text)
  })

  test.each(['Pacific/Pago_Pago', 'Pacific/Kiritimati'])('no time zone shifts the day (%s)', (zone) => {
    process.env.TZ = zone
    expect(formatMemberSince('2024-03-14')).toBe('14 March 2024')
  })

  test.each(['14/03/2024', '2024-13-01', '2024-00-10', ''])('%j, not YYYY-MM-DD, is shown as it came', (s) => {
    expect(formatMemberSince(s)).toBe(s)
  })
})
