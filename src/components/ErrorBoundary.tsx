import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    let message = 'An unexpected error occurred while rendering this view.';
    try {
      const parsed = JSON.parse(error.message);
      if (parsed && typeof parsed.error === 'string') {
        message = parsed.error.includes('permission')
          ? 'Access denied. Please verify your session permissions and try again.'
          : parsed.error;
      }
    } catch {
      if (error.message) message = error.message;
    }
    return { hasError: true, message };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F5F7FA] px-6 py-16">
          <div className="max-w-lg w-full bg-white border border-slate-200 rounded-2xl p-8">
            <h2 className="text-xl font-semibold text-[#020B2D]">Unable to display this section</h2>
            <p className="mt-3 text-sm text-slate-600 leading-relaxed">{this.state.message}</p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.hash = '#/';
              }}
              className="mt-6 px-5 py-2.5 text-sm font-medium bg-[#020B2D] text-white rounded-lg hover:bg-[#0A1B52] transition-colors cursor-pointer"
            >
              Return to homepage
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
