import { useEffect, useEffectEvent, useState } from 'react'
import { formatMemberSince } from './text.ts'
import type { ApiClient, Profile } from './types.ts'

type Props = {
  client: ApiClient
  token: string
  onSignOut: () => void
  onExpired: () => void
}

export function Home({ client, token, onSignOut, onExpired }: Props) {
  // null while the read is pending, and after it ends with UNAVAILABLE (D5).
  const [profile, setProfile] = useState<Profile | null>(null)
  // An effect event: the read uses the latest onExpired without re-running when it changes.
  const expired = useEffectEvent(onExpired)

  // One read each time Home is shown (D4). The flag drops an answer that arrives after Home is left.
  useEffect(() => {
    let left = false
    void client.fetchProfile(token).then((result) => {
      if (left) return
      if (result.ok) setProfile(result.value)
      else if (result.code === 'UNAUTHORIZED') expired()
    })
    return () => {
      left = true
    }
  }, [client, token])

  return (
    <main>
      {profile !== null && (
        <>
          <h1>Hello, {profile.displayName}</h1>
          <dl>
            <dt>Username</dt>
            <dd>{profile.username}</dd>
            <dt>Email</dt>
            <dd>{profile.email}</dd>
            <dt>Member since</dt>
            <dd>{formatMemberSince(profile.memberSince)}</dd>
          </dl>
        </>
      )}
      <button type="button" onClick={onSignOut}>
        Sign out
      </button>
    </main>
  )
}
