"use client";

import { Component, type ReactNode } from "react";
import { ShieldAlertIcon } from "./Icons";

type Props = { children: ReactNode };
type State = { hasError: boolean; error: Error | null };

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("[ErrorBoundary]", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)] flex items-center justify-center p-8">
          <div className="max-w-md w-full rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-card p-7 text-center space-y-4">
            <div className="w-12 h-12 mx-auto rounded-lg bg-[var(--danger-soft)] border border-[var(--danger-border)] text-[var(--danger)] flex items-center justify-center">
              <ShieldAlertIcon size={24} />
            </div>
            <h1 className="font-serif text-[24px] font-normal">
              Workspace encountered an error
            </h1>
            <p className="text-[13.5px] text-[var(--ink-secondary)] leading-relaxed">
              An unexpected render issue occurred. Retry to restore the desk or reload the page.
            </p>
            {this.state.error && (
              <pre className="text-left font-mono text-[11px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] rounded-md p-3 text-[var(--danger)] overflow-x-auto max-h-28">
                {this.state.error.message}
              </pre>
            )}
            <div className="flex items-center justify-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => this.setState({ hasError: false, error: null })}
                className="h-9 px-4 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] text-[12.5px] font-medium hover:opacity-90 cursor-pointer"
              >
                Try Again
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="h-9 px-4 rounded-md border border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--ink-primary)] text-[12.5px] font-medium hover:bg-[var(--bg-hover)] cursor-pointer"
              >
                Reload
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
