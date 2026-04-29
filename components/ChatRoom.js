"use client";

import { Component } from "react";
import socketService from "@/lib/SocketService";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";
import PaymentButton from "./PaymentButton";

export default class ChatRoom extends Component {
  constructor(props) {
    super(props);
    this.state = {
      messages: [],
      connected: false,
      error: null,
      isPremium: false,
      suggestLoading: false,
      suggestedText: "",
      authToken: null,
    };
    this._onNewMessage = this._onNewMessage.bind(this);
    this._onHistory = this._onHistory.bind(this);
    this._onPremiumUnlocked = this._onPremiumUnlocked.bind(this);
    this._onSend = this._onSend.bind(this);
    this._onSuggestReply = this._onSuggestReply.bind(this);
    this._onPaymentSuccess = this._onPaymentSuccess.bind(this);
  }

  async componentDidMount() {
    // Fetch raw JWT for socket auth and API calls
    try {
      const res = await fetch("/api/auth/session-token");
      if (!res.ok) throw new Error("Not authenticated");
      const { token } = await res.json();
      this.setState({ authToken: token });

      const backendUrl =
        process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:4000";

      // Fetch premium status on load so refresh keeps premium mode active.
      const statusRes = await fetch(`${backendUrl}/api/payment/status`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (statusRes.ok) {
        const { isPremium } = await statusRes.json();
        if (isPremium) {
          this.setState({ isPremium: true });
        }
      }

      await socketService.connect(backendUrl);

      socketService.on("history", this._onHistory);
      socketService.on("new_message", this._onNewMessage);
      socketService.on("premium_unlocked", this._onPremiumUnlocked);

      this.setState({ connected: true });
    } catch (err) {
      this.setState({ error: err.message });
    }
  }

  componentWillUnmount() {
    socketService.off("history", this._onHistory);
    socketService.off("new_message", this._onNewMessage);
    socketService.off("premium_unlocked", this._onPremiumUnlocked);
    socketService.disconnect();
  }

  _onHistory(messages) {
    this.setState({ messages });
  }

  _onNewMessage(message) {
    this.setState((prev) => {
      // Check if message already exists to prevent duplicates
      const exists = prev.messages.some((msg) => msg.id === message.id);
      if (exists) return prev;
      return {
        messages: [...prev.messages, message],
      };
    });
  }

  _onPremiumUnlocked() {
    this.setState({ isPremium: true });
  }

  _onSend(text) {
    socketService.emit("send_message", { text });
    this.setState({ suggestedText: "" });
  }

  async _onSuggestReply() {
    const { authToken } = this.state;
    const backendUrl =
      process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:4000";
    this.setState({ suggestLoading: true });
    try {
      const res = await fetch(`${backendUrl}/api/ai/suggest-reply`, {
        method: "POST",
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "AI request failed");
      }
      const { suggestion } = await res.json();
      this.setState({ suggestedText: suggestion });
    } catch (err) {
      console.error("Suggest reply error:", err);
    } finally {
      this.setState({ suggestLoading: false });
    }
  }

  _onPaymentSuccess() {
    // isPremium is also set via WebSocket premium_unlocked event
    this.setState({ isPremium: true });
  }

  render() {
    const { session } = this.props;
    const {
      messages,
      connected,
      error,
      isPremium,
      suggestLoading,
      suggestedText,
      authToken,
    } = this.state;
    const user = session?.user;

    if (error) {
      return (
        <div style={styles.errorBox}>
          <p>Connection error: {error}</p>
        </div>
      );
    }

    return (
      <div style={styles.container}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.headerLeft}>
            <div
              style={{
                ...styles.statusDot,
                background: connected ? "#22c55e" : "#64748b",
              }}
            />
            <span style={styles.roomName}>Global Chat</span>
          </div>
          <div style={styles.headerRight}>
            {isPremium ? (
              <span style={styles.premiumBadge}>⭐ Premium</span>
            ) : (
              <PaymentButton
                user={{ name: user?.name, email: user?.email }}
                authToken={authToken}
                onSuccess={this._onPaymentSuccess}
              />
            )}
            <img
              src={
                user?.image ||
                `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || "U")}&background=60a5fa&color=fff`
              }
              alt={user?.name}
              style={styles.userAvatar}
              referrerPolicy="no-referrer"
            />
            <span style={styles.userName}>{user?.name}</span>
          </div>
        </div>

        {/* Messages */}
        <MessageList messages={messages} currentUserId={user?.id} />

        {/* Input */}
        <MessageInput
          onSend={this._onSend}
          isPremium={isPremium}
          onSuggestReply={this._onSuggestReply}
          suggestLoading={suggestLoading}
          suggestedText={suggestedText}
        />
      </div>
    );
  }
}

const styles = {
  container: {
    display: "flex",
    flexDirection: "column",
    height: "100vh",
    background: "#0f172a",
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "12px 20px",
    background: "#1e293b",
    borderBottom: "1px solid #334155",
    flexShrink: 0,
  },
  headerLeft: {
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  headerRight: {
    display: "flex",
    alignItems: "center",
    gap: 12,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: "50%",
  },
  roomName: {
    fontWeight: 700,
    fontSize: 16,
    color: "#e2e8f0",
  },
  premiumBadge: {
    background: "linear-gradient(135deg, #f59e0b, #ef4444)",
    color: "#fff",
    borderRadius: 6,
    padding: "4px 10px",
    fontSize: 12,
    fontWeight: 700,
  },
  userAvatar: {
    width: 34,
    height: 34,
    borderRadius: "50%",
    border: "2px solid #334155",
  },
  userName: {
    fontSize: 14,
    color: "#94a3b8",
  },
  errorBox: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    height: "100vh",
    color: "#f87171",
  },
};
