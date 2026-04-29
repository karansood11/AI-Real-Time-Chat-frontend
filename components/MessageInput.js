'use client';

import { Component } from 'react';

export default class MessageInput extends Component {
  constructor(props) {
    super(props);
    this.state = { text: '' };
    this._handleSubmit = this._handleSubmit.bind(this);
    this._handleKeyDown = this._handleKeyDown.bind(this);
  }

  // Allow parent to set the input value (for AI suggestions)
  componentDidUpdate(prevProps) {
    if (
      this.props.suggestedText !== prevProps.suggestedText &&
      this.props.suggestedText
    ) {
      this.setState({ text: this.props.suggestedText });
    }
  }

  _handleSubmit(e) {
    e.preventDefault();
    const text = this.state.text.trim();
    if (!text) return;
    this.props.onSend(text);
    this.setState({ text: '' });
  }

  _handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      this._handleSubmit(e);
    }
  }

  render() {
    const { isPremium, onSuggestReply, suggestLoading } = this.props;
    const { text } = this.state;

    return (
      <div style={styles.wrapper}>
        <div style={styles.aiBar}>
          <button
            style={{
              ...styles.suggestBtn,
              opacity: isPremium ? 1 : 0.5,
              cursor: isPremium ? 'pointer' : 'not-allowed',
            }}
            onClick={isPremium ? onSuggestReply : undefined}
            disabled={suggestLoading}
            title={isPremium ? 'AI Suggest Reply' : 'Premium feature — upgrade to unlock'}
          >
            {suggestLoading ? '⏳ Thinking...' : isPremium ? '✨ Suggest Reply' : '🔒 Suggest Reply (Premium)'}
          </button>
        </div>
        <form style={styles.form} onSubmit={this._handleSubmit}>
          <textarea
            style={styles.textarea}
            value={text}
            onChange={(e) => this.setState({ text: e.target.value })}
            onKeyDown={this._handleKeyDown}
            placeholder="Type a message..."
            rows={2}
          />
          <button
            type="submit"
            style={{ ...styles.sendBtn, opacity: text.trim() ? 1 : 0.5 }}
            disabled={!text.trim()}
          >
            Send
          </button>
        </form>
      </div>
    );
  }
}

const styles = {
  wrapper: {
    borderTop: '1px solid #334155',
    padding: '8px 16px 16px',
    background: '#1e293b',
  },
  aiBar: {
    marginBottom: 8,
  },
  suggestBtn: {
    background: 'linear-gradient(135deg, #7c3aed, #2563eb)',
    color: '#fff',
    border: 'none',
    borderRadius: 6,
    padding: '6px 14px',
    fontSize: 13,
    fontWeight: 600,
  },
  form: {
    display: 'flex',
    gap: 8,
    alignItems: 'flex-end',
  },
  textarea: {
    flex: 1,
    background: '#0f172a',
    border: '1px solid #334155',
    borderRadius: 8,
    padding: '10px 14px',
    color: '#e2e8f0',
    fontSize: 14,
    resize: 'none',
    outline: 'none',
    fontFamily: 'inherit',
    lineHeight: 1.5,
  },
  sendBtn: {
    background: '#2563eb',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    padding: '10px 20px',
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
    height: 44,
  },
};
