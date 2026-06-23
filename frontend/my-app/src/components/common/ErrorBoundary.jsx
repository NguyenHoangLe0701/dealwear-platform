import { Component } from 'react';
import PropTypes from 'prop-types';

/**
 * ErrorBoundary — Bắt lỗi JavaScript runtime ở bất kỳ component con nào.
 *
 * Khi một component crash, thay vì white screen chết cứng,
 * hiển thị fallback UI thân thiện cho người dùng.
 *
 * Sử dụng: Wrap quanh App hoặc từng page/section.
 * <ErrorBoundary>
 *   <ComponentCóThểLỗi />
 * </ErrorBoundary>
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    // Log lỗi — có thể gửi tới Sentry/LogRocket sau này
    console.error('[ErrorBoundary] Caught error:', error, errorInfo);
  }

  handleReload = () => {
    this.setState({ hasError: false, error: null });
    globalThis.location.reload();
  };

  handleGoHome = () => {
    this.setState({ hasError: false, error: null });
    globalThis.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={styles.container}>
          <div style={styles.card}>
            <div style={styles.iconWrapper}>
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            </div>
            <h2 style={styles.title}>Đã xảy ra lỗi</h2>
            <p style={styles.message}>
              Hệ thống gặp sự cố không mong muốn. Vui lòng thử tải lại trang.
            </p>
            {this.state.error && (
              <details style={styles.details}>
                <summary style={styles.summary}>Chi tiết lỗi (dành cho kỹ thuật)</summary>
                <pre style={styles.errorText}>{this.state.error.toString()}</pre>
              </details>
            )}
            <div style={styles.actions}>
              <button type="button" onClick={this.handleReload} style={styles.primaryButton}>
                Tải lại trang
              </button>
              <button type="button" onClick={this.handleGoHome} style={styles.secondaryButton}>
                Về trang chủ
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

ErrorBoundary.propTypes = {
  /** Các component con được bọc bởi ErrorBoundary */
  children: PropTypes.node.isRequired,
};

const styles = {
  container: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    backgroundColor: '#0f0f0f',
    padding: '1rem',
    fontFamily: "'Inter', 'Segoe UI', sans-serif",
  },
  card: {
    background: 'linear-gradient(145deg, #1a1a1a, #1f1f1f)',
    border: '1px solid #2a2a2a',
    borderRadius: '16px',
    padding: '3rem 2rem',
    maxWidth: '480px',
    width: '100%',
    textAlign: 'center',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
  },
  iconWrapper: {
    marginBottom: '1.5rem',
  },
  title: {
    color: '#f5f5f5',
    fontSize: '1.5rem',
    fontWeight: '600',
    margin: '0 0 0.75rem 0',
  },
  message: {
    color: '#a1a1a1',
    fontSize: '0.95rem',
    lineHeight: '1.6',
    margin: '0 0 1.5rem 0',
  },
  details: {
    textAlign: 'left',
    marginBottom: '1.5rem',
    background: '#111',
    borderRadius: '8px',
    padding: '0.75rem',
    border: '1px solid #333',
  },
  summary: {
    color: '#888',
    cursor: 'pointer',
    fontSize: '0.8rem',
    fontWeight: '500',
  },
  errorText: {
    color: '#ef4444',
    fontSize: '0.75rem',
    marginTop: '0.5rem',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
    fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
  },
  actions: {
    display: 'flex',
    gap: '0.75rem',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  primaryButton: {
    background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    padding: '0.75rem 1.5rem',
    fontSize: '0.9rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'transform 0.2s, box-shadow 0.2s',
  },
  secondaryButton: {
    background: 'transparent',
    color: '#a1a1a1',
    border: '1px solid #333',
    borderRadius: '10px',
    padding: '0.75rem 1.5rem',
    fontSize: '0.9rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'transform 0.2s',
  },
};
