import { Component, type ErrorInfo, type ReactNode } from 'react';
import type { Language } from '@republica/game-engine';
import { storedLanguage } from '../lib/i18n.js';

// This screen also covers a failed translation download, so it carries its own text.
const RECOVERY_TEXT: Record<Language, { title: string; body: string; retry: string; home: string }> = {
  es: {
    title: 'No pudimos cargar el juego',
    body: 'Reintentá la carga. Tu partida guardada se conserva en este navegador.',
    retry: 'Volver a intentar',
    home: 'Ir al inicio',
  },
  en: {
    title: 'We could not load the game',
    body: 'Try loading it again. Your saved run is kept in this browser.',
    retry: 'Try again',
    home: 'Go to home',
  },
};

export function RecoveryScreen() {
  const text = RECOVERY_TEXT[storedLanguage()];
  return (
    <main
      className="flex min-h-screen flex-col items-center justify-center gap-6 bg-navy-900 p-6 text-center text-smoke-100"
      role="alert"
    >
      <h1 className="font-serif text-sm text-gold-400">{text.title}</h1>
      <p className="max-w-md font-mono text-xl">{text.body}</p>
      <button
        onClick={() => window.location.reload()}
        className="pixel-border-gold bg-navy-800 px-6 py-4 font-mono text-xl text-gold-400"
      >
        {text.retry}
      </button>
      <a href="/" className="font-mono text-xl underline">
        {text.home}
      </a>
    </main>
  );
}

export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Game rendering failed', error, info.componentStack);
  }
  render() {
    return this.state.failed ? <RecoveryScreen /> : this.props.children;
  }
}
