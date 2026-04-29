'use client';

import { Component } from 'react';

export default class PaymentButton extends Component {
  constructor(props) {
    super(props);
    this.state = { loading: false, error: null };
    this._handleClick = this._handleClick.bind(this);
  }

  async _handleClick() {
    const { user, authToken, onSuccess } = this.props;
    this.setState({ loading: true, error: null });
    try {
      const paymentService = (await import('@/lib/PaymentService')).default;
      await paymentService.initiatePayment(user, authToken, onSuccess);
    } catch (err) {
      if (err.message !== 'Payment cancelled') {
        this.setState({ error: err.message });
      }
    } finally {
      this.setState({ loading: false });
    }
  }

  render() {
    const { loading, error } = this.state;

    return (
      <div style={styles.wrapper}>
        {error && <p style={styles.error}>{error}</p>}
        <button
          style={{ ...styles.btn, opacity: loading ? 0.7 : 1 }}
          onClick={this._handleClick}
          disabled={loading}
        >
          {loading ? 'Processing...' : '⭐ Upgrade to Premium — ₹99'}
        </button>
      </div>
    );
  }
}

const styles = {
  wrapper: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 6,
  },
  btn: {
    background: 'linear-gradient(135deg, #f59e0b, #ef4444)',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    padding: '8px 18px',
    fontSize: 13,
    fontWeight: 700,
    cursor: 'pointer',
  },
  error: {
    color: '#f87171',
    fontSize: 12,
  },
};
