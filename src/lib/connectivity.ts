export type ConnectivityState = 'online' | 'offline';

type Listener = (state: ConnectivityState) => void;

class ConnectivityManager {
  private state: ConnectivityState;
  private listeners: Set<Listener> = new Set();

  constructor() {
    const initialOnline =
      typeof navigator !== 'undefined' ? navigator.onLine !== false : true;
    this.state = initialOnline ? 'online' : 'offline';

    if (typeof window !== 'undefined') {
      window.addEventListener('online',  () => this.setState('online'));
      window.addEventListener('offline', () => this.setState('offline'));
    }
  }

  private setState(next: ConnectivityState): void {
    if (this.state === next) return;
    this.state = next;
    this.listeners.forEach((l) => {
      try { l(next); } catch { /* listener errors must not block others */ }
    });
  }

  getState(): ConnectivityState { return this.state; }

  isOnline(): boolean { return this.state === 'online'; }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  }
}

export const connectivityManager = new ConnectivityManager();
