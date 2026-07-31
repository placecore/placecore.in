import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an unhandled error:", error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    if (this.props.onReset) {
      this.props.onReset();
    } else {
      window.location.reload();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[300px] flex flex-col items-center justify-center p-6 m-4 rounded-2xl border border-red-100 bg-red-50/50 text-center dark:border-red-900/30 dark:bg-red-950/20">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400 mb-3">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">Something went wrong</h2>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400 max-w-md">
            An unexpected error occurred while displaying this section.
          </p>
          {this.state.error?.message && (
            <code className="mt-3 p-2 text-xs bg-red-100/60 dark:bg-red-900/40 text-red-800 dark:text-red-300 rounded font-mono max-w-lg truncate">
              {this.state.error.message}
            </code>
          )}
          <button
            onClick={this.handleReset}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors shadow-sm"
          >
            <RefreshCw className="h-4 w-4" />
            Reload Component
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
