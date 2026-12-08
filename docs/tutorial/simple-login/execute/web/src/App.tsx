import { useState } from 'react'
import { Home } from './Home.tsx'
import { Login } from './Login.tsx'
import { forgetToken, readToken, saveToken } from './session.ts'
import { EXPIRED_TEXT } from './text.ts'
import type { ApiClient } from './types.ts'

/** The one screen App shows. The token lives in sessionStorage and, while Home shows, here. */
type View = { screen: 'login'; notice: string } | { screen: 'home'; token: string }

const initialView = (): View => {
  const token = readToken()
  return token === null ? { screen: 'login', notice: '' } : { screen: 'home', token }
}

export function App({ client }: { client: ApiClient }) {
  const [view, setView] = useState<View>(initialView)

  const signedIn = (token: string) => {
    saveToken(token)
    setView({ screen: 'home', token })
  }
  const leaveHome = (notice: string) => {
    forgetToken()
    setView({ screen: 'login', notice })
  }

  return view.screen === 'home' ? (
    <Home
      client={client}
      token={view.token}
      onSignOut={() => leaveHome('')}
      onExpired={() => leaveHome(EXPIRED_TEXT)}
    />
  ) : (
    <Login client={client} notice={view.notice} onSignedIn={signedIn} />
  )
}
