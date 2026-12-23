import { Component } from 'react';
import { Button } from './Button.jsx';
import { StateMessage } from './StateMessage.jsx';

/**
 * Catches unexpected errors while a page is drawn and shows a friendly message instead of a
 * blank screen. (API errors are already handled on each page; this is the safety net for bugs.)
 * React only supports this as a class component.
 */
export class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('WatchNext page error:', error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="container">
        <StateMessage
          level={1}
          icon="alert"
          tone="error"
          title="This page ran into a problem"
          message="Reload to try again. Your ratings and watchlist are safe."
          action={
            <Button icon="refresh" onClick={() => window.location.reload()}>
              Reload page
            </Button>
          }
        />
      </div>
    );
  }
}
