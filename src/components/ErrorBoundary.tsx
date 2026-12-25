import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, Home, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import i18n from '../i18n';

interface BoundaryProps {
  children: ReactNode;
  scope?: 'global' | 'experience';
  resetKey?: string;
}

interface BoundaryState {
  hasError: boolean;
  errorMessage: string | null;
}

export class ErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = {
    hasError: false,
    errorMessage: null,
  };

  static getDerivedStateFromError(error: Error): BoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || null,
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error(`[Christmasverse ErrorBoundary:${this.props.scope ?? 'global'}]`, error, info);
  }

  componentDidUpdate(prevProps: BoundaryProps): void {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false, errorMessage: null });
    }
  }

  private handleReset = (): void => {
    this.setState({ hasError: false, errorMessage: null });
  };

  render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const isExperience = this.props.scope === 'experience';
    const title = isExperience
      ? i18n.t('errors.experienceTitle')
      : i18n.t('errors.globalTitle');
    const body = isExperience
      ? i18n.t('errors.experienceBody')
      : i18n.t('errors.globalBody');

    return (
      <div
        role="alert"
        className="mx-auto flex min-h-[55vh] w-full max-w-xl flex-col items-center justify-center px-6 py-16 text-center"
      >
        <div className="glass-panel w-full rounded-3xl p-8 shadow-2xl">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-300 ring-1 ring-amber-300/30">
            <AlertTriangle className="h-7 w-7" />
          </div>
          <h2 className="font-display text-2xl font-semibold text-white">{title}</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">{body}</p>
          {this.state.errorMessage && (
            <p className="mt-4 rounded-xl bg-black/30 px-3 py-2 font-mono text-xs text-rose-200/90">
              {this.state.errorMessage}
            </p>
          )}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={isExperience ? this.handleReset : () => window.location.reload()}
              className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-300"
            >
              <RefreshCw className="h-4 w-4" />
              {isExperience ? i18n.t('errors.retry') : i18n.t('errors.reload')}
            </button>
            {isExperience && (
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-slate-100 transition hover:bg-white/10"
              >
                <Home className="h-4 w-4" />
                {i18n.t('errors.home')}
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }
}

export function GlobalErrorBoundary({ children }: { children: ReactNode }) {
  return <ErrorBoundary scope="global">{children}</ErrorBoundary>;
}

export function ExperienceErrorBoundary({
  children,
  resetKey,
}: {
  children: ReactNode;
  resetKey?: string;
}) {
  return (
    <ErrorBoundary scope="experience" resetKey={resetKey}>
      {children}
    </ErrorBoundary>
  );
}
