import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { ThemeProvider } from './context/ThemeContext'
import { LanguageProvider } from './context/LanguageContext'
import './index.css'

import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <LanguageProvider>
          <App />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              fontFamily: 'var(--font-body, sans-serif)',
              borderRadius: '12px',
              padding: '12px 16px',
              fontSize: '14px',
              boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
            },
            success: {
              style: {
                background: '#0D2E2A',
                color: '#2DD4B4',
                border: '1px solid rgba(45,212,180,0.2)',
              },
              iconTheme: { primary: '#2DD4B4', secondary: '#0D2E2A' },
            },
            error: {
              style: {
                background: '#2E0D0D',
                color: '#E1483D',
                border: '1px solid rgba(225,72,61,0.2)',
              },
              iconTheme: { primary: '#E1483D', secondary: '#2E0D0D' },
            },
          }}
        />
        </LanguageProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
)