import { Component } from 'react';
import { AlertTriangle, RotateCcw, Home } from 'lucide-react';

/**
 * Boundary global capturant les erreurs React non gérées afin d'éviter un écran blanc.
 */
export default class ErrorBoundary extends Component {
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

  handleReload = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  handleGoHome = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div
          role="alert"
          className="min-h-screen flex items-center justify-center bg-white px-4 py-12"
        >
          <div className="max-w-md w-full bg-white rounded-none border border-[#080808] p-8 text-center">
            <div className="mx-auto mb-4 w-14 h-14 rounded-none bg-[#fff5f4] border border-[#e12a12] text-[#e12a12] flex items-center justify-center">
              <AlertTriangle size={28} aria-hidden="true" />
            </div>
            <h1 className="text-xl font-bold text-slate-900">
              Une erreur inattendue est survenue
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Désolé, quelque chose s&apos;est mal passé lors de l&apos;affichage de cette page.
              Vous pouvez réessayer ou revenir à l&apos;accueil.
            </p>
            {import.meta.env.DEV && this.state.error?.message && (
              <pre className="mt-4 p-3 text-left text-xs bg-slate-100 text-rose-700 rounded-xl overflow-auto max-h-36">
                {this.state.error.message}
              </pre>
            )}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={this.handleReload}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-none bg-[#080808] hover:bg-[#2c2c2b] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <RotateCcw size={16} aria-hidden="true" />
                Recharger la page
              </button>
              <button
                type="button"
                onClick={this.handleGoHome}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-none bg-white hover:bg-[#f1f1f1] border border-[#080808] text-[#080808] text-sm font-semibold transition-colors cursor-pointer"
              >
                <Home size={16} aria-hidden="true" />
                Accueil
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
