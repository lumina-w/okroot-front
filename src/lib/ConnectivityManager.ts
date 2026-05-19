import { syncManager } from '@/services/SyncManager';

type Listener = (online: boolean) => void;

export class ConnectivityManager {
  private online: boolean;
  private listeners = new Set<Listener>();
  private bound = false;

  constructor() {
    this.online = typeof navigator !== 'undefined' ? navigator.onLine : true;
  }

  init(): void {
    if (this.bound) return;
    this.bound = true;
    if (typeof window === 'undefined') return;
    window.addEventListener('online', this.handleOnline);
    window.addEventListener('offline', this.handleOffline);
  }

  destroy(): void {
    if (!this.bound) return;
    this.bound = false;
    if (typeof window === 'undefined') return;
    window.removeEventListener('online', this.handleOnline);
    window.removeEventListener('offline', this.handleOffline);
    this.listeners.clear();
  }

  isOnline(): boolean {
    return this.online;
  }

  onChange(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private handleOnline = (): void => {
    this.online = true;
    this.notify();
    void syncManager.syncAll();
  };

  private handleOffline = (): void => {
    this.online = false;
    this.notify();
  };

  private notify(): void {
    for (const l of this.listeners) {
      try {
        l(this.online);
      } catch {
        /* ignore */
      }
    }
  }
}

export const connectivityManager = new ConnectivityManager();
