import type { SignInCode } from './types.ts'

/** The message line's text for a failed sign-in (D3); undefined means keep the line as it is (D5). */
export const signInText = (code: SignInCode): string | undefined =>
  ({
    INVALID_CREDENTIALS: 'Incorrect username or password.',
    VALIDATION_FAILED: 'Enter your username and password.',
    UNAVAILABLE: undefined,
  })[code]

export const EXPIRED_TEXT = 'Your session has expired. Please sign in again.'

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const

/**
 * Writes `YYYY-MM-DD` as "14 March 2024" from the string's own digits, never through `Date`,
 * so no time zone can shift the day. Any other string is returned as it came.
 */
export const formatMemberSince = (date: string): string => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date)
  const month = m === null ? undefined : MONTHS[Number(m[2]) - 1]
  return m === null || month === undefined ? date : `${Number(m[3])} ${month} ${m[1]}`
}
