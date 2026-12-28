import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import { TRPCProvider } from "@/providers/trpc"
import App from './App.tsx'
import { preloadLanding } from './landing/landingLoader'

const container = document.getElementById('root')!
const app = (
  <StrictMode>
    <BrowserRouter>
      <TRPCProvider>
        <App />
      </TRPCProvider>
    </BrowserRouter>
  </StrictMode>
)

// "/" is served prerendered (scripts/prerender.mjs): load the landing chunk, then hydrate the
// existing markup. The server sends the same file for every other route, where an inline script
// has hidden that markup: clear it and render the app normally.
if (window.location.pathname === '/' && container.firstElementChild) {
  preloadLanding()
    .then(() => hydrateRoot(container, app))
    .catch(() => createRoot(container).render(app))
} else {
  container.replaceChildren()
  document.documentElement.removeAttribute('data-app')
  createRoot(container).render(app)
}
