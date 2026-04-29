import { io } from 'socket.io-client';

class SocketService {
  constructor() {
    this._socket = null;
    this._listeners = new Map();
  }

  async connect(backendUrl) {
    if (this._socket?.connected) return;

    // Fetch raw JWT from our session-token endpoint
    const res = await fetch('/api/auth/session-token');
    if (!res.ok) throw new Error('Not authenticated');
    const { token } = await res.json();

    this._socket = io(backendUrl, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
    });

    return new Promise((resolve, reject) => {
      this._socket.on('connect', () => resolve());
      this._socket.on('connect_error', (err) => reject(err));
    });
  }

  on(event, handler) {
    if (!this._socket) return;
    this._socket.on(event, handler);
    // Track for cleanup
    if (!this._listeners.has(event)) this._listeners.set(event, []);
    this._listeners.get(event).push(handler);
  }

  off(event, handler) {
    if (!this._socket) return;
    this._socket.off(event, handler);
  }

  emit(event, data) {
    if (!this._socket) return;
    this._socket.emit(event, data);
  }

  disconnect() {
    if (this._socket) {
      this._socket.disconnect();
      this._socket = null;
      this._listeners.clear();
    }
  }

  get connected() {
    return this._socket?.connected || false;
  }
}

// Singleton
const socketService = new SocketService();
export default socketService;
