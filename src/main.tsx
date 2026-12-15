import 'katex/dist/katex.min.css';
import React from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { LanguageProvider } from './utils/i18n.tsx';

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: unknown) {
    return {
      hasError: true,
      message: error instanceof Error ? error.message : 'unexpected rendering error',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'grid',
            placeItems: 'center',
            padding: 24,
            background: '#252b24',
            color: '#f4f7ed',
            fontFamily: 'system-ui, sans-serif',
          }}
        >
          <div
            style={{
              maxWidth: 460,
              background: '#1d241c',
              border: '1px solid #3c4738',
              borderRadius: 16,
              padding: 24,
            }}
          >
            <h2 style={{ margin: '0 0 8px', color: '#c6ff35' }}>john browser</h2>
            <p style={{ margin: '0 0 14px', fontSize: 14, color: '#dce5cd' }}>
              something interrupted the page ({this.state.message}).
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{
                background: '#c6ff35',
                color: '#17200f',
                border: 0,
                borderRadius: 10,
                padding: '9px 16px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              reload page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <AppErrorBoundary>
    <LanguageProvider>
      <App />
    </LanguageProvider>
  </AppErrorBoundary>
);
