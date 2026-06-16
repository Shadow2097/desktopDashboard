import { Component } from 'react';
import Card from './Card';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error(`ErrorBoundary caught an error in ${this.props.name || 'Component'}:`, error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <Card title={this.props.name || 'Widget Error'} dragProps={this.props.dragProps}>
          <div className="widget-error-fallback">
            <span className="widget-error-icon">⚠️</span>
            <span className="widget-error-text">This widget failed to load or run.</span>
          </div>
        </Card>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
