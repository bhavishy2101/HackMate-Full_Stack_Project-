// ============================================================
// ERROR BOUNDARY COMPONENT - Dark Zinc Design System
// ============================================================
import React from 'react';
import { AlertCircle, RefreshCw, Home } from 'lucide-react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[50vh] flex items-center justify-center p-6 bg-surface-950">
          <div className="pro-card rounded-xl border border-rose-800/60 p-8 max-w-lg w-full text-center shadow-2xl">
            <div className="w-12 h-12 bg-rose-500/10 text-rose-400 rounded-lg flex items-center justify-center mx-auto mb-4 border border-rose-500/30">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-display font-bold text-zinc-100 mb-2">
              Something went wrong on this page
            </h2>
            <p className="text-xs text-zinc-400 mb-6 leading-relaxed">
              An unexpected error occurred while rendering this section. You can reload or return to the main dashboard.
            </p>
            {this.state.error?.message && (
              <div className="p-3 bg-rose-500/10 rounded-md text-left text-xs font-mono text-rose-300 mb-6 border border-rose-500/30 truncate">
                {this.state.error.message}
              </div>
            )}
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={this.handleReset}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs rounded-md transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Reload Page
              </button>
              <a
                href="/"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-semibold text-xs rounded-md border border-zinc-700 transition-colors"
              >
                <Home className="w-3.5 h-3.5" />
                Return Home
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
