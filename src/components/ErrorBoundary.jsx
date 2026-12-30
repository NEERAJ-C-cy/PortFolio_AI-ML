import { Component } from 'react';

/** Stops a WebGL/React failure from taking down the whole page. */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    // Deliberately a warning: a failed optional 3D layer is not a page error.
    console.warn('[3d] layer disabled after an error:', error?.message, info?.componentStack);
  }

  render() {
    if (this.state.hasError) return this.props.fallback ?? null;
    return this.props.children;
  }
}
