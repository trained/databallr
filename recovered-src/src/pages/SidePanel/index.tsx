import React from 'react';
import { createRoot } from 'react-dom/client';
import EspnApp from '@/espn/EspnApp';

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { error: Error | null }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error) {
    console.error('[NBA side panel] crashed:', error);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="e-empty" style={{ minHeight: '100vh' }}>
          <div className="e-empty-title">Something went wrong</div>
          <p className="e-empty-text">The side panel hit an error. Reload it to try again.</p>
          <button className="e-btn" onClick={() => this.setState({ error: null })}>
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const container = document.getElementById('app-container');

if (container) {
  createRoot(container).render(
    <ErrorBoundary>
      <EspnApp />
    </ErrorBoundary>,
  );
}
