import { useEffect, useRef, useState, type FormEvent } from 'react'
import { signInText } from './text.ts'
import type { ApiClient } from './types.ts'

type Props = {
  client: ApiClient
  /** The message line's starting text: '' for an empty Login. */
  notice: string
  onSignedIn: (token: string) => void
}

export function Login({ client, notice, onSignedIn }: Props) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState(notice)
  const ready = username !== '' && password !== ''

  // False once Login is left, so a sign-in that answers later changes nothing.
  const active = useRef(true)
  useEffect(() => {
    active.current = true
    return () => {
      active.current = false
    }
  }, [])

  const submit = async (e: FormEvent) => {
    // No `ready` check here: a disabled default button blocks implicit submission (HTML), and a
    // test pins that Enter with an empty field sends nothing.
    e.preventDefault()
    const result = await client.signIn(username, password)
    if (!active.current) return
    if (result.ok) return onSignedIn(result.value.token)
    const text = signInText(result.code)
    if (text !== undefined) setMessage(text)
  }

  return (
    <form onSubmit={submit}>
      <h1>Sign in</h1>
      <label>
        Username
        <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} />
      </label>
      <label>
        Password
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      <button type="submit" disabled={!ready}>
        Sign in
      </button>
      <p role="status">{message}</p>
    </form>
  )
}
