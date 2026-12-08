import { expect, test } from 'vitest'
import config from '../vite.config.ts'

test('dev server serves on 5173 and proxies /api to 3000', () => {
  expect(config.server?.port).toBe(5173)
  const proxy = config.server?.proxy?.['/api']
  expect(proxy).toMatchObject({ target: 'http://localhost:3000' })
})

test('vitest uses jsdom', () => {
  expect(config.test?.environment).toBe('jsdom')
})
