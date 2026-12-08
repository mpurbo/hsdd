import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createServer, type AddressInfo, type Socket } from 'node:net'
import { test } from 'node:test'
import {
  accountSteps,
  fixture,
  POLL_MS,
  rejectionSteps,
  replayStep,
  runIntegration,
  WAIT_MS,
  type ApiClient,
  type Shell,
  type Signal,
  type Step,
} from './run.ts'

type Login = { username: string; password: string }
type LoginSuccess = { token: string; tokenType: 'Bearer'; expiresAt: string }
type Profile = { id: string; username: string; displayName: string; email: string; memberSince: string }

/**
 * A client of web D1 whose answers are the fixtures of login-api@v1 (ADR-003):
 * it signs in only with the request bodies of login-ayu and login-budi, and
 * reads a profile only for their fixture tokens.
 */
const fixtureClient = (): ApiClient => {
  const accounts = ['ayu', 'budi'].map((a) => ({
    login: fixture(`login-${a}`).request.body as Login,
    success: fixture(`login-${a}`).response.body as LoginSuccess,
    profile: fixture(`me-${a}`).response.body as Profile,
  }))
  return {
    signIn: async (username, password) => {
      const a = accounts.find((x) => x.login.username === username && x.login.password === password)
      return a ? { ok: true, value: a.success } : { ok: false, code: 'INVALID_CREDENTIALS' }
    },
    fetchProfile: async (token) => {
      const a = accounts.find((x) => x.success.token === token)
      return a ? { ok: true, value: a.profile } : { ok: false, code: 'UNAUTHORIZED' }
    },
  }
}

const problemsOf = async (steps: readonly Step[]) =>
  Object.fromEntries(await Promise.all(steps.map(async (s) => [s.name, await s.run()] as const)))

/**
 * A shell whose clock moves only by `sleep`, and whose probe answers from a script (the last value repeats).
 * `fire` delivers a signal to the handler the run registered, if any; `exit` is recorded, not taken.
 */
const fakeShell = (answers: readonly boolean[], opts: { exitsAtStart?: boolean } = {}) => {
  const events: string[] = []
  let time = 0
  let probes = 0
  let handler: ((signal: Signal) => Promise<void>) | undefined
  const shell: Shell = {
    answers: async () => answers[Math.min(probes++, answers.length - 1)] ?? false,
    start: () => {
      events.push('start')
      return { exited: () => opts.exitsAtStart === true, stop: async () => void events.push('stop') }
    },
    sleep: async (ms) => void (time += ms),
    now: () => time,
    onSignals: (h) => {
      events.push('signals on')
      handler = h
      return () => {
        events.push('signals off')
        handler = undefined
      }
    },
    exit: (code) => void events.push(`exit ${code}`),
  }
  const fire = async (signal: Signal) => {
    events.push(signal)
    await handler?.(signal)
  }
  return { shell, events, elapsed: () => time, fire }
}

const collect = () => {
  const lines: string[] = []
  return { lines, out: (line: string) => void lines.push(line) }
}

const step = (name: string, events: string[], result: () => readonly string[]): Step => ({
  name,
  run: async () => {
    events.push(`step ${name}`)
    return result()
  },
})

test('fails at once when port 3000 already answers', async () => {
  const { shell, events } = fakeShell([true])
  const { lines, out } = collect()
  assert.equal(await runIntegration(shell, [], out), 1)
  assert.deepEqual(events, [])
  assert.equal(lines.length, 1)
  assert.match(lines[0] ?? '', /port 3000/)
})

test('fails when the service does not answer within 10 seconds, and stops it', async () => {
  const { shell, events, elapsed } = fakeShell([false])
  const { lines, out } = collect()
  assert.equal(await runIntegration(shell, [step('a', [], () => [])], out), 1)
  assert.deepEqual(events, ['start', 'signals on', 'stop', 'signals off'])
  assert.ok(lines.some((l) => /10 s/.test(l)), lines.join('\n'))
  assert.ok(elapsed() >= WAIT_MS && elapsed() < WAIT_MS + POLL_MS, `elapsed ${elapsed()}`)
})

test('fails at once when the service exits before it answers', async () => {
  const { shell, events, elapsed } = fakeShell([false], { exitsAtStart: true })
  const { lines, out } = collect()
  assert.equal(await runIntegration(shell, [], out), 1)
  assert.deepEqual(events, ['start', 'signals on', 'stop', 'signals off'])
  assert.ok(lines.some((l) => /exited/.test(l)), lines.join('\n'))
  assert.ok(elapsed() < 1000, `elapsed ${elapsed()}`)
})

test('runs every step after the first answer and stops the service after the last', async () => {
  const { shell, events } = fakeShell([false, false, true, false])
  const { lines, out } = collect()
  const steps = [step('a', events, () => []), step('b', events, () => [])]
  assert.equal(await runIntegration(shell, steps, out), 0)
  assert.deepEqual(events, ['start', 'signals on', 'step a', 'step b', 'stop', 'signals off'])
  assert.deepEqual(lines, ['pass a', 'pass b', '2 passed, 0 failed'])
})

test('a failing or throwing step fails the run, later steps still run, and the service is stopped', async () => {
  const { shell, events } = fakeShell([false, true, false])
  const { lines, out } = collect()
  const steps = [
    step('a', events, () => []),
    step('b', events, () => ['x']),
    step('c', events, () => {
      throw new Error('boom')
    }),
  ]
  assert.equal(await runIntegration(shell, steps, out), 1)
  assert.deepEqual(events, ['start', 'signals on', 'step a', 'step b', 'step c', 'stop', 'signals off'])
  assert.deepEqual(lines.slice(0, 2), ['pass a', 'FAIL b: x'])
  assert.match(lines[2] ?? '', /^FAIL c: .*boom/)
  assert.equal(lines[3], '1 passed, 2 failed')
})

test('fails when port 3000 still answers after the stop', async () => {
  const { shell, events } = fakeShell([false, true, true])
  const { lines, out } = collect()
  assert.equal(await runIntegration(shell, [step('a', [], () => [])], out), 1)
  assert.deepEqual(events, ['start', 'signals on', 'stop', 'signals off'])
  assert.match(lines.at(-1) ?? '', /port 3000 still answers/)
})

for (const [signal, code] of [['SIGTERM', 143], ['SIGINT', 130], ['SIGHUP', 129]] as const) {
  test(`on ${signal} the run stops the service it started and exits with ${code}`, async () => {
    const { shell, events, fire } = fakeShell([false, true, false])
    const { lines, out } = collect()
    const steps = [{ name: 'a', run: async () => (await fire(signal), []) }]
    await runIntegration(shell, steps, out)
    // The handler stops the service and exits; the fake exit returns, so the run then ends as usual.
    assert.deepEqual(events.slice(0, 5), ['start', 'signals on', signal, 'stop', `exit ${code}`])
    assert.equal(events.at(-1), 'signals off')
    assert.ok(lines.some((l) => l.includes(signal)), lines.join('\n'))
  })
}

test('on a signal during a step that owns a process, the run stops that step first, then the service, and starts no later step', async () => {
  const { shell, events, fire } = fakeShell([false, true, false])
  const steps: Step[] = [
    { name: 'a', run: async () => [], stop: async () => void events.push('a stopped') },
    { name: 'b', run: async () => (await fire('SIGTERM'), []), stop: async () => void events.push('b stopped') },
    step('c', events, () => []),
  ]
  await runIntegration(shell, steps, collect().out)
  assert.deepEqual(events.slice(0, 6), ['start', 'signals on', 'SIGTERM', 'b stopped', 'stop', 'exit 143'])
  assert.ok(!events.includes('step c'), events.join(', '))
})

test('the replay step runs the backend replay script and fails when it fails', async () => {
  // Named mutant: a base URL where no service listens, so every replayed case fails.
  let shown = ''
  const s = replayStep('http://127.0.0.1:9', (t) => void (shown += t))
  assert.equal(s.name, 'replay')
  const problems = await s.run()
  assert.deepEqual(problems, ['replay exited with status 1'])
  assert.match(shown, /FAIL login-ayu: fetch failed/)
  assert.match(shown, /0 passed, 1 skipped, 19 failed/)
})

test('both demo accounts sign in and read their own profile', async () => {
  assert.deepEqual(await problemsOf(accountSteps(fixtureClient())), {
    'login-ayu then me-ayu': [],
    'login-budi then me-budi': [],
  })
})

test('mutant: a profile of the other account fails the step', async () => {
  const budi = fixture('me-budi').response.body as Profile
  const client: ApiClient = { ...fixtureClient(), fetchProfile: async () => ({ ok: true, value: budi }) }
  const problems = await problemsOf(accountSteps(client))
  assert.equal(problems['login-ayu then me-ayu']?.length, 1)
  assert.match(problems['login-ayu then me-ayu']?.[0] ?? '', /profile/)
  assert.deepEqual(problems['login-budi then me-budi'], [])
})

test('mutant: a sign-in that fails fails the step, and no profile is read', async () => {
  let reads = 0
  const client: ApiClient = {
    signIn: async () => ({ ok: false, code: 'UNAVAILABLE' }),
    fetchProfile: async () => {
      reads += 1
      return { ok: false, code: 'UNAVAILABLE' }
    },
  }
  const problems = await problemsOf(accountSteps(client))
  assert.deepEqual(problems['login-ayu then me-ayu'], ['sign-in answered {"ok":false,"code":"UNAVAILABLE"}'])
  assert.equal(problems['login-budi then me-budi']?.length, 1)
  assert.equal(reads, 0)
})

test('mutant: a sign-in and profile read of 3000 ms or more fail the step; 2999 ms passes', async () => {
  const clock = (end: number) => {
    let calls = 0
    return () => (calls++ % 2 === 0 ? 0 : end)
  }
  const [slow] = accountSteps(fixtureClient(), clock(3000))
  assert.deepEqual(await slow?.run(), ['sign-in and profile read took 3000 ms, the limit is under 3000 ms'])
  const [fast] = accountSteps(fixtureClient(), clock(2999))
  assert.deepEqual(await fast?.run(), [])
})

test('wrong credentials and bad tokens are rejected with the codes of login-api@v1', async () => {
  assert.deepEqual(await problemsOf(rejectionSteps(fixtureClient())), {
    'login-wrong-password': [],
    'login-unknown-username': [],
    'me-empty-token': [],
    'me-unknown-token': [],
  })
})

test('the unknown token is the one of me-unknown-token.json, and the empty token is sent as ""', async () => {
  const tokens: string[] = []
  const client: ApiClient = {
    ...fixtureClient(),
    fetchProfile: async (token) => (tokens.push(token), { ok: false, code: 'UNAUTHORIZED' }),
  }
  await problemsOf(rejectionSteps(client))
  const header = fixture('me-unknown-token').request.headers['authorization'] ?? ''
  const unknown = /^Bearer (\S{43})$/.exec(header)?.[1]
  assert.ok(unknown !== undefined, header)
  assert.deepEqual(tokens.sort(), ['', unknown])
})

test('mutant: a sign-in that answers UNAVAILABLE fails both credential steps', async () => {
  const client: ApiClient = { ...fixtureClient(), signIn: async () => ({ ok: false, code: 'UNAVAILABLE' }) }
  const problems = await problemsOf(rejectionSteps(client))
  assert.deepEqual(problems['login-wrong-password'], [
    'sign-in answered {"ok":false,"code":"UNAVAILABLE"}, expected {"ok":false,"code":"INVALID_CREDENTIALS"}',
  ])
  assert.equal(problems['login-unknown-username']?.length, 1)
  assert.deepEqual(problems['me-empty-token'], [])
})

test('mutant: a profile read that answers a profile for any token fails both token steps', async () => {
  const ayu = fixture('me-ayu').response.body as Profile
  const client: ApiClient = { ...fixtureClient(), fetchProfile: async () => ({ ok: true, value: ayu }) }
  const problems = await problemsOf(rejectionSteps(client))
  assert.equal(problems['me-empty-token']?.length, 1)
  assert.match(problems['me-unknown-token']?.[0] ?? '', /expected \{"ok":false,"code":"UNAUTHORIZED"\}/)
  assert.deepEqual(problems['login-wrong-password'], [])
})

test('stopping the replay step ends its process', { timeout: 5_000 }, async (t) => {
  // A server that accepts and never answers, so the replay waits on its first case until stopped.
  const sockets: Socket[] = []
  let connected = (): void => {}
  const firstConnection = new Promise<void>((resolve) => (connected = resolve))
  const server = createServer((socket) => {
    sockets.push(socket)
    connected()
  })
  // Also after a timeout: closing the server lets a replay that was not stopped finish on its own.
  t.after(() => {
    for (const socket of sockets) socket.destroy()
    server.close()
  })
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  const { port } = server.address() as AddressInfo
  const s = replayStep(`http://127.0.0.1:${port}`, () => {})
  const problems = s.run()
  await firstConnection
  await s.stop?.()
  const result = await problems
  assert.equal(result.length, 1)
  assert.deepEqual(result, ['replay was stopped by SIGTERM'])
})

test('the root package.json has the scripts of D1, concurrently as its only dev dependency, and no workspaces', () => {
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
  assert.deepEqual(Object.keys(pkg.scripts).sort(), ['dev', 'test:e2e'])
  assert.match(pkg.scripts['test:e2e'], /node e2e\/run\.ts$/)
  const dev: string = pkg.scripts.dev
  assert.match(dev, /^concurrently --kill-others /)
  assert.ok(dev.includes('"cd backend && npm start"'), dev)
  assert.ok(dev.includes('"cd web && npx vite"'), dev)
  assert.deepEqual(Object.keys(pkg.devDependencies ?? {}), ['concurrently'])
  assert.equal(pkg.dependencies, undefined)
  assert.equal(pkg.workspaces, undefined)
})
