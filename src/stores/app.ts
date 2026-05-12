import { create } from 'zustand';

export type AppState = {
  ready: boolean;
  theme: 'cream';
};

export type AppActions = {
  setReady: (ready: boolean) => void;
};

export const useAppStore = create<AppState & AppActions>((set) => ({
  ready: false,
  theme: 'cream',
  setReady: (ready) => set({ ready }),
}));
