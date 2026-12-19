import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/noto-sans'
import '@fontsource-variable/noto-sans-armenian'
import '@fontsource-variable/noto-serif'
import '@fontsource-variable/noto-serif-armenian'
import './i18n'
import { App } from './app/App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
