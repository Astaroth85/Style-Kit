import {Component, type ErrorInfo, type ReactNode} from 'react';
import {AlertTriangle, RotateCcw, Trash2} from 'lucide-react';

type Props = {
  children: ReactNode;
  storageKeys: string[];
};

type State = {
  hasError: boolean;
  message: string;
};

export class ErrorBoundary extends Component<Props, State> {
  state: State = {hasError: false, message: ''};

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Handled cleanly via studio recovery UI
  }

  handleReload = () => {
    window.location.reload();
  };

  handleClearAndReload = () => {
    try {
      for (const key of this.props.storageKeys) {
        localStorage.removeItem(key);
      }
    } catch {
      // Ignore storage removal errors in restricted frames
    }
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="flex min-h-screen items-center justify-center bg-[#B7D6D0] p-6 text-[#0E0B0D]">
        <div className="w-full max-w-md rounded-2xl border-2 border-[#0E0B0D] bg-[#FAF2DC] p-6 shadow-md">
          <div className="mb-3 flex items-center gap-2.5 text-[#D35230]">
            <AlertTriangle className="h-5 w-5 shrink-0" />
            <h1 className="font-display text-lg font-bold text-[#0E0B0D]">Studio Recovery</h1>
          </div>
          <p className="text-sm leading-relaxed text-[#4E3432]">
            Bobblehead Studio ran into an error while rendering the current character.
          </p>
          <p className="mt-2 rounded-lg border border-[#0E0B0D]/12 bg-[#FBF6E8] px-3 py-2 font-mono text-[11px] text-[#0E0B0D]/75">
            {this.state.message}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={this.handleReload}
              className="flex items-center gap-1.5 rounded-lg border border-[#0E0B0D]/20 bg-[#FBF6E8] px-3.5 py-2 text-xs font-semibold text-[#0E0B0D] transition-colors hover:border-[#0E0B0D]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reload Studio</span>
            </button>
            <button
              type="button"
              onClick={this.handleClearAndReload}
              className="flex items-center gap-1.5 rounded-lg bg-[#D35230] px-3.5 py-2 text-xs font-semibold text-[#FAF2DC] transition-colors hover:bg-[#BD4429]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Reset Local Data &amp; Reload</span>
            </button>
          </div>
        </div>
      </div>
    );
  }
}
