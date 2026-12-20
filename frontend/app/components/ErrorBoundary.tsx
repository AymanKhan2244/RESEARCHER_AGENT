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
        <div className="min-h-screen nb-grid-bg flex items-center justify-center p-8">
          <div className="nb-card-lg max-w-md w-full bg-white p-7 text-center space-y-4">
            <div className="w-14 h-14 mx-auto bg-[#ff6b6b] border-[2.5px] border-[#111111] shadow-[4px_4px_0_#111] flex items-center justify-center text-[#111111]">
              <ShieldAlertIcon size={28} />
            </div>
            <h1 className="font-display text-[26px] font-bold uppercase text-[#111111]">
              System Fault
            </h1>
            <p className="text-[13.5px] font-semibold text-[#5a5a55]">
              A render error occurred. Hit retry to reboot the interface.
            </p>
            {this.state.error && (
              <pre className="text-left font-mono text-[11px] bg-[#111111] text-[#fde047] border-2 border-[#111111] p-3 overflow-x-auto max-h-28">
                {this.state.error.message}
              </pre>
            )}
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => this.setState({ hasError: false, error: null })}
                className="nb-btn h-9 px-4 bg-[#a3e635] text-[#111111] font-mono text-[11px] font-extrabold uppercase cursor-pointer"
              >
                Retry
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="nb-btn h-9 px-4 bg-white text-[#111111] font-mono text-[11px] font-extrabold uppercase cursor-pointer"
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
