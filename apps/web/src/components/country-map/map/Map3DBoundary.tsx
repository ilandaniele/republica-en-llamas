import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

interface Map3DBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

/** A failed 3D chunk or WebGL context drops back to the 2D map instead of the app recovery screen. */
export class Map3DBoundary extends Component<Map3DBoundaryProps, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.warn('3D map unavailable, showing 2D', error, info.componentStack);
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
