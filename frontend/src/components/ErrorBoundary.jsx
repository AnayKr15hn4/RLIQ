import React from "react";

// Catches render errors anywhere below it, so a crash shows a message
// instead of leaving the page blank.
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("Page crashed:", error, info?.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center px-6" data-testid="error-boundary">
        <div className="hud-clip border border-white/10 bg-[#0a0a0a] p-8 max-w-md text-center">
          <div className="font-mono-rl text-xs tracking-[0.3em] text-[#ff6b00] mb-3">/// SOMETHING BROKE</div>
          <h1 className="font-display font-black uppercase text-3xl mb-3">This page hit an error</h1>
          <p className="text-zinc-400 text-sm mb-6">
            Try reloading. If it keeps happening, the quiz server may be down.
          </p>
          <div className="flex gap-3 justify-center">
            <button className="btn-boost hud-clip px-5 py-2 text-sm" onClick={() => window.location.reload()}>
              Reload
            </button>
            <a href="/" className="border border-white/20 px-5 py-2 text-sm hover:bg-white/5">
              Home
            </a>
          </div>
        </div>
      </div>
    );
  }
}
