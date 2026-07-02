import React from 'react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    // eslint-disable-next-line no-console
    console.error('HyperAI error boundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-6 text-center">
          <span className="font-heading text-lg font-semibold text-[hsl(var(--text-1))]">Something went wrong</span>
          <span className="text-sm text-[hsl(var(--text-3))]">Please reload the app — your data is safe.</span>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-2 rounded-xl bg-[hsl(var(--gold))] px-5 py-2.5 text-sm font-semibold text-[hsl(var(--primary-foreground))]"
          >
            Reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
