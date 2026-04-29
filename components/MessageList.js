"use client";

import { Component, createRef } from "react";

export default class MessageList extends Component {
  constructor(props) {
    super(props);
    this._bottomRef = createRef();
  }

  componentDidUpdate() {
    this._bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  render() {
    const { messages, currentUserId } = this.props;

    return (
      <div style={styles.list}>
        {messages.length === 0 && (
          <p style={styles.empty}>No messages yet. Say hello!</p>
        )}
        {messages.map((msg, index) => {
          const isOwn = msg.userId === currentUserId;
          return (
            <div
              key={`${msg.id}-${index}`}
              style={{
                ...styles.messageRow,
                justifyContent: isOwn ? "flex-end" : "flex-start",
              }}
            >
              {!isOwn && (
                <img
                  src={
                    msg.picture ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(msg.name)}&background=60a5fa&color=fff`
                  }
                  alt={msg.name}
                  style={styles.avatar}
                  referrerPolicy="no-referrer"
                />
              )}
              <div
                style={{
                  ...styles.bubble,
                  background: isOwn ? "#2563eb" : "#334155",
                  borderRadius: isOwn
                    ? "16px 16px 4px 16px"
                    : "16px 16px 16px 4px",
                }}
              >
                {!isOwn && <p style={styles.senderName}>{msg.name}</p>}
                <p style={styles.text}>{msg.text}</p>
                <p style={styles.time}>
                  {new Date(msg.timestamp).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
              {isOwn && (
                <img
                  src={
                    msg.picture ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(msg.name)}&background=60a5fa&color=fff`
                  }
                  alt={msg.name}
                  style={styles.avatar}
                  referrerPolicy="no-referrer"
                />
              )}
            </div>
          );
        })}
        <div ref={this._bottomRef} />
      </div>
    );
  }
}

const styles = {
  list: {
    flex: 1,
    overflowY: "auto",
    padding: "16px",
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },
  empty: {
    textAlign: "center",
    color: "#64748b",
    marginTop: 40,
    fontSize: 14,
  },
  messageRow: {
    display: "flex",
    alignItems: "flex-end",
    gap: 8,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: "50%",
    flexShrink: 0,
    border: "2px solid #334155",
  },
  bubble: {
    maxWidth: "65%",
    padding: "10px 14px",
    color: "#e2e8f0",
  },
  senderName: {
    fontSize: 11,
    color: "#60a5fa",
    marginBottom: 4,
    fontWeight: 600,
  },
  text: {
    fontSize: 14,
    lineHeight: 1.5,
    wordBreak: "break-word",
  },
  time: {
    fontSize: 10,
    color: "#94a3b8",
    marginTop: 4,
    textAlign: "right",
  },
};
