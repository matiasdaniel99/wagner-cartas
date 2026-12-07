import React from 'react';

interface CloudErrorBoundaryState {
  hasError: boolean;
  errorMessage: string | null;
}

export class CloudErrorBoundary extends React.Component<
  { children: React.ReactNode },
  CloudErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: null };
  }

  static getDerivedStateFromError(error: Error): CloudErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Error inesperado en la aplicación.',
    };
  }

  override componentDidCatch(error: Error): void {
    console.error('App ErrorBoundary:', error);
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#09090b] text-[#f5efe6] flex items-center justify-center p-4">
          <div className="obsidian-panel max-w-md w-full rounded-2xl p-6 text-center space-y-4 border border-amber-400/40">
            <h1 className="font-display text-2xl font-bold text-amber-300 uppercase">
              Ocurrió un inconveniente
            </h1>
            <p className="text-sm text-zinc-300">
              Tus cartas y progreso siguen resguardados. Recargá el juego para continuar normalmente.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-display text-sm font-black uppercase tracking-wider cursor-pointer"
            >
              Recargar Juego
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
