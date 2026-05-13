import { create } from 'zustand';

interface AppState {
  ready: boolean;
}

interface AppActions {
  setReady: (ready: boolean) => void;
}

export const useAppStore = create<AppState & AppActions>((set) => ({
  ready: false,
  setReady: (ready) => set({ ready }),
}));
