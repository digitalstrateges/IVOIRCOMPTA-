import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(_: Error): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center h-screen bg-slate-950 text-white p-8">
          <h2 className="text-2xl font-black mb-4">Oups, une erreur est survenue.</h2>
          <p className="text-slate-400">Notre système a rencontré un problème technique. Veuillez rafraîchir la page.</p>
          <button 
            onClick={() => window.location.reload()}
            className="mt-6 px-6 py-3 bg-indigo-600 rounded-full font-bold"
          >
            Rafraîchir
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
