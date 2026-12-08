import { spawn, type ChildProcess } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { constants } from 'node:os'
import { fileURLToPath } from 'node:url'
import { isDeepStrictEqual } from 'node:util'
import { createApiClient } from '../web/src/api.ts'

/** The API client of simple-login.web D1, typed through its factory only. */
export type ApiClient = ReturnType<typeof createApiClient>

/** The service under test (simple-login.backend D1, RFC §1). */
export const BASE_URL = 'http://localhost:3000'
/** The longest wait for the service's first answer (integration D1). */
export const WAIT_MS = 10_000
export const POLL_MS = 100

/**
 * One check of the run. It answers its problems; an empty list is a pass.
 * A step that owns a process has `stop`, which ends it and resolves once it has exited.
 */
export type Step = {
  readonly name: string
  readonly run: () => Promise<readonly string[]>
  readonly stop?: () => Promise<void>
}

export type Service = { readonly exited: () => boolean; readonly stop: () => Promise<void> }

/** The signals that end the run early: a stop request (CI cancel, `timeout`), Ctrl-C, a closed terminal. */
export const SIGNALS = ['SIGTERM', 'SIGINT', 'SIGHUP'] as const
export type Signal = (typeof SIGNALS)[number]

/** Every effect of the run, so that its order and its rules are testable with fakes. */
export type Shell = {
  answers(): Promise<boolean>
  start(): Service
  sleep(ms: number): Promise<void>
  now(): number
  /** Calls `handler` on each of SIGNALS until the returned function is called. */
  onSignals(handler: (signal: Signal) => Promise<void>): () => void
  exit(code: number): void
}

export type FixtureCase = {
  readonly case: string
  readonly request: { readonly headers: Readonly<Record<string, string>>; readonly body?: unknown }
  readonly response: { readonly status: number; readonly body: unknown }
}

const root = new URL('../', import.meta.url)

/** Reads a fixture of login-api@v1 in place (ADR-003). */
export const fixture = (name: string): FixtureCase =>
  JSON.parse(readFileSync(new URL(`hsdd/contract/fixture/login-api/${name}.json`, root), 'utf8'))

const runStep = async (step: Step): Promise<readonly string[]> => {
  try {
    return await step.run()
  } catch (e) {
    return [`threw ${e instanceof Error ? e.message : String(e)}`]
  }
}

/** Polls until the service answers. Answers undefined once it does, or the reason it never will. */
const waitForService = async (shell: Shell, service: Service): Promise<string | undefined> => {
  const deadline = shell.now() + WAIT_MS
  for (;;) {
    if (await shell.answers()) return undefined
    if (service.exited()) return 'the service exited before it answered on port 3000'
    if (shell.now() >= deadline) return `the service did not answer on port 3000 within ${WAIT_MS / 1000} s`
    await shell.sleep(POLL_MS)
  }
}

/** What the run's signal handler needs from the step loop, and tells it. */
type Progress = { readonly running: (step: Step | undefined) => void; readonly stopping: () => boolean }

const runSteps = async (steps: readonly Step[], out: (line: string) => void, progress: Progress): Promise<0 | 1> => {
  let passed = 0
  let failed = 0
  for (const step of steps) {
    if (progress.stopping()) break
    progress.running(step)
    const problems = await runStep(step)
    progress.running(undefined)
    if (problems.length === 0) {
      passed += 1
      out(`pass ${step.name}`)
    } else {
      failed += 1
      out(`FAIL ${step.name}: ${problems.join('; ')}`)
    }
  }
  out(`${passed} passed, ${failed} failed`)
  return failed === 0 && passed === steps.length ? 0 : 1
}

/**
 * The integration run: refuses a port 3000 that already answers, starts the
 * service, waits for its first answer, runs every step, stops the service
 * (also when a step fails), and checks that port 3000 no longer answers.
 * Answers the exit status.
 */
export async function runIntegration(shell: Shell, steps: readonly Step[], out: (line: string) => void): Promise<0 | 1> {
  if (await shell.answers()) {
    out('FAIL port 3000 already answers, so this run would test a service it did not start: stop it (for example `npm run dev`) and run again')
    return 1
  }
  const service = shell.start()
  let current: Step | undefined
  let signalled = false
  // A signal sent to the run's pid alone reaches none of its children, so the run stops them
  // itself: first the running step's process, whose stdout is a pipe into this process and
  // would fail with EPIPE once the run has exited, then the service. No later step starts.
  const offSignals = shell.onSignals(async (signal) => {
    signalled = true
    out(`FAIL ${signal} received: stopping the service`)
    await current?.stop?.()
    await service.stop()
    shell.exit(128 + constants.signals[signal])
  })
  let status: 0 | 1
  try {
    const notReady = await waitForService(shell, service)
    if (notReady === undefined) {
      status = await runSteps(steps, out, { running: (step) => (current = step), stopping: () => signalled })
    } else {
      out(`FAIL ${notReady}`)
      status = 1
    }
  } finally {
    await service.stop()
    offSignals()
  }
  if (await shell.answers()) {
    out('FAIL port 3000 still answers after the service was stopped')
    return 1
  }
  return status
}

const backendDir = fileURLToPath(new URL('backend/', root))

/**
 * Runs `npm run replay` in backend/ (simple-login.backend D1) against `baseUrl`,
 * which sends every fixture case but the expired-token one. Its output goes to `show`.
 */
export const replayStep = (baseUrl: string, show: (text: string) => void = (t) => void process.stdout.write(t)): Step => {
  let live: { readonly child: ChildProcess; readonly closed: Promise<void> } | undefined
  return {
    name: 'replay',
    run: () =>
      new Promise((resolve, reject) => {
        const child = spawn('npm', ['run', '--silent', 'replay'], {
          cwd: backendDir,
          env: { ...process.env, BASE_URL: baseUrl },
          stdio: ['ignore', 'pipe', 'inherit'],
        })
        const closed = new Promise<void>((done) => child.once('close', () => done()))
        live = { child, closed }
        child.stdout.setEncoding('utf8').on('data', show)
        child.once('error', reject)
        child.once('close', (code, signal) => {
          live = undefined
          if (code === 0) resolve([])
          else resolve([code === null ? `replay was stopped by ${signal}` : `replay exited with status ${code}`])
        })
      }),
    // npm forwards SIGTERM to `node src/replay-main.ts`.
    stop: async () => {
      if (live === undefined) return
      live.child.kill('SIGTERM')
      await live.closed
    },
  }
}

/** A sign-in and its profile read must finish in under 3 seconds (PRD Success). */
export const LIMIT_MS = 3_000

const shown = (v: unknown): string => JSON.stringify(v)

const expect = (what: string, got: unknown, want: unknown): readonly string[] =>
  isDeepStrictEqual(got, want) ? [] : [`${what} answered ${shown(got)}, expected ${shown(want)}`]

/** The request body of a sign-in fixture. */
const credentials = (name: string) => fixture(name).request.body as { username: string; password: string }

/**
 * For each demo account: `signIn` with the request body of `login-{a}`, then
 * `fetchProfile` with the token it answered, expecting the body of `me-{a}`
 * (AC-1.1, AC-2.1), both within LIMIT_MS.
 */
export const accountSteps = (client: ApiClient, now: () => number = () => performance.now()): readonly Step[] =>
  ['ayu', 'budi'].map((a) => ({
    name: `login-${a} then me-${a}`,
    run: async () => {
      const { username, password } = credentials(`login-${a}`)
      const started = now()
      const login = await client.signIn(username, password)
      if (!login.ok) return [`sign-in answered ${shown(login)}`]
      const profile = await client.fetchProfile(login.value.token)
      const took = now() - started
      return [
        ...expect('profile read', profile, { ok: true, value: fixture(`me-${a}`).response.body }),
        ...(took < LIMIT_MS ? [] : [`sign-in and profile read took ${Math.round(took)} ms, the limit is under ${LIMIT_MS} ms`]),
      ]
    },
  }))

/**
 * Sign-ins with the request bodies of `login-wrong-password` and
 * `login-unknown-username` (AC-1.2), and profile reads with an empty token and
 * the token of `me-unknown-token`. No expired-session case (integration D2);
 * `me-no-header` is sent by the replay step.
 */
export const rejectionSteps = (client: ApiClient): readonly Step[] => [
  ...['login-wrong-password', 'login-unknown-username'].map((name) => ({
    name,
    run: async () => {
      const { username, password } = credentials(name)
      return expect('sign-in', await client.signIn(username, password), { ok: false, code: 'INVALID_CREDENTIALS' })
    },
  })),
  ...[
    { name: 'me-empty-token', token: () => '' },
    { name: 'me-unknown-token', token: () => (fixture('me-unknown-token').request.headers['authorization'] ?? '').replace(/^Bearer /, '') },
  ].map(({ name, token }) => ({
    name,
    run: async () => expect('profile read', await client.fetchProfile(token()), { ok: false, code: 'UNAUTHORIZED' }),
  })),
]

// ---- The shell: real effects, used only when this file is run. ----

const STOP_GRACE_MS = 5_000

/** Any HTTP answer counts. The request is `me-no-header`'s, so the answer is one login-api@v1 defines (401). */
const answers = async (): Promise<boolean> => {
  try {
    const res = await fetch(`${BASE_URL}/api/me`, { signal: AbortSignal.timeout(1_000) })
    await res.arrayBuffer()
    return true
  } catch {
    return false
  }
}

/** Starts `npm start` in backend/ (simple-login.backend D1), its log discarded and its errors shown. */
const startService = (): Service => {
  const child = spawn('npm', ['start'], { cwd: backendDir, stdio: ['ignore', 'ignore', 'inherit'] })
  let exited = false
  const exit = new Promise<void>((resolve) => child.once('exit', () => resolve()))
  void exit.then(() => (exited = true))
  return {
    exited: () => exited,
    async stop() {
      if (exited) return
      // npm forwards SIGTERM to `node src/main.ts`, which closes the service.
      child.kill('SIGTERM')
      const timer = setTimeout(() => child.kill('SIGKILL'), STOP_GRACE_MS)
      await exit
      clearTimeout(timer)
    },
  }
}

const realShell: Shell = {
  answers,
  start: startService,
  sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  now: () => performance.now(),
  onSignals: (handler) => {
    const listeners = SIGNALS.map((signal) => [signal, () => void handler(signal)] as const)
    for (const [signal, listener] of listeners) process.on(signal, listener)
    return () => {
      for (const [signal, listener] of listeners) process.off(signal, listener)
    }
  },
  exit: (code) => process.exit(code),
}

if (import.meta.main) {
  const client = createApiClient(BASE_URL)
  const steps: readonly Step[] = [replayStep(BASE_URL), ...accountSteps(client), ...rejectionSteps(client)]
  process.exit(await runIntegration(realShell, steps, console.log))
}
