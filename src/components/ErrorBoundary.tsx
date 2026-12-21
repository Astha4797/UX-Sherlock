import { Component, type ErrorInfo, type ReactNode } from 'react'

type Props = { children: ReactNode; resetKey?: string }
type State = { failed: boolean }

/* Catches a crash in any page so people see a way out instead of a blank screen.
   Moving to another page (a new resetKey) clears the error. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('UX Sherlock page error', error, info.componentStack)
  }

  componentDidUpdate(prev: Props) {
    if (this.state.failed && prev.resetKey !== this.props.resetKey) this.setState({ failed: false })
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="wrap" role="alert" style={{ padding: '80px 16px', textAlign: 'center' }}>
        <div className="eyebrow" style={{ marginBottom: 10 }}>Something broke</div>
        <h1 className="h1" style={{ marginBottom: 10 }}>This page hit a bug</h1>
        <p className="muted" style={{ marginBottom: 24 }}>Your progress is safe in this browser. Reload to try again, or go back home.</p>
        <div className="row" style={{ gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>Reload the page</button>
          <a href="/" className="btn btn-ghost">Go home</a>
        </div>
      </div>
    )
  }
}
