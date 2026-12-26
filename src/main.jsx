import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { applyPageMeta, installSpaNavigation, redirectLegacyHash } from './routes'

if (!redirectLegacyHash()) {
  const root = document.getElementById('root')
  const app = (
    <StrictMode>
      <App />
    </StrictMode>
  )

  installSpaNavigation()
  applyPageMeta()

  if (root.hasChildNodes()) {
    hydrateRoot(root, app)
  } else {
    createRoot(root).render(app)
  }
}
