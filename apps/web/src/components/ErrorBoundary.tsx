import { Component, type ErrorInfo, type ReactNode } from 'react';
import type { Language } from '@republica/game-engine';
import { storedLanguage } from '../lib/i18n.js';
import { reloadIfFileIsMissing } from '../lib/staleBuild.js';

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
      className="flex min-h-dvh flex-col items-center justify-center gap-5 p-6 text-center text-smoke-100"
      role="alert"
    >
      <h1 className="text-4xl">{text.title}</h1>
      <p className="max-w-md text-xl">{text.body}</p>
      <button onClick={() => window.location.reload()} className="play-button">
        {text.retry}
      </button>
      <a href="/" className="text-xl underline">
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
    if (reloadIfFileIsMissing(error)) return;
    console.error('Game rendering failed', error, info.componentStack);
  }
  render() {
    return this.state.failed ? <RecoveryScreen /> : this.props.children;
  }
}
