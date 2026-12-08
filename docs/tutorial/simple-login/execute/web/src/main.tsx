import { createRoot } from 'react-dom/client'
import { createApiClient } from './api.ts'
import { App } from './App.tsx'

// No StrictMode: in development it would run Home's effect twice and send two profile reads
// for one showing (D4).
createRoot(document.getElementById('root')!).render(<App client={createApiClient('')} />)
