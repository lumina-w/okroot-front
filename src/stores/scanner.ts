import axios from 'axios';
import { create } from 'zustand';

import { apiClient, apiRoutes } from '@/lib/api';
import type { ScanResult } from '@/types';

interface AnalyzeResponse {
  data: ScanResult;
}

interface HistoryResponse {
  data: {
    results: ScanResult[];
    count: number;
    next: string | null;
    previous: string | null;
  };
}

interface AnalyzePayload {
  image_base64: string;
  media_type: string;
  idempotency_key?: string;
}

interface ScannerState {
  currentResult: ScanResult | null;
  isLoading: boolean;
  error: string | null;

  history: ScanResult[];
  historyPage: number;
  historyHasMore: boolean;
  historyLoading: boolean;
}

interface ScannerActions {
  analyzeScan: (imageBase64: string, mediaType: string) => Promise<void>;
  fetchHistory: (page?: number) => Promise<void>;
  deleteEntry: (id: number) => Promise<void>;
  clearError: () => void;
  clearResult: () => void;
}

function parseErrorDetail(err: unknown, fallback: string): string {
  if (!axios.isAxiosError(err)) return fallback;
  if (!err.response) return 'Error de conexión. Verificá tu internet.';
  const detail = (err.response.data as { detail?: string } | undefined)?.detail;
  return detail ?? fallback;
}

export const useScannerStore = create<ScannerState & ScannerActions>((set, get) => ({
  currentResult: null,
  isLoading: false,
  error: null,

  history: [],
  historyPage: 1,
  historyHasMore: false,
  historyLoading: false,

  analyzeScan: async (imageBase64, mediaType) => {
    set({ isLoading: true, error: null, currentResult: null });
    try {
      const payload: AnalyzePayload = {
        image_base64: imageBase64,
        media_type:   mediaType,
      };
      const { data } = await apiClient.post<AnalyzeResponse>(
        apiRoutes.scanner.analyze,
        payload,
      );
      set({ currentResult: data.data, isLoading: false });
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 429) {
        set({
          error:
            'Alcanzaste el límite de 10 escaneos en 24 hs del plan Free. Suscribite a Pro para escaneos ilimitados.',
          isLoading: false,
        });
        return;
      }
      set({
        error: parseErrorDetail(err, 'No pudimos analizar la etiqueta. Intentá de nuevo.'),
        isLoading: false,
      });
    }
  },

  fetchHistory: async (page = 1) => {
    set({ historyLoading: true, error: null });
    try {
      const { data } = await apiClient.get<HistoryResponse>(
        apiRoutes.scanner.history,
        { params: { page } },
      );
      const { results, next } = data.data;
      set((state) => ({
        history: page === 1 ? results : [...state.history, ...results],
        historyPage:    page,
        historyHasMore: Boolean(next),
        historyLoading: false,
      }));
    } catch (err) {
      set({
        error: parseErrorDetail(err, 'No pudimos cargar el historial.'),
        historyLoading: false,
      });
    }
  },

  deleteEntry: async (id) => {
    try {
      await apiClient.delete(apiRoutes.scanner.historyDetail(id));
      // Drop the entry locally and refresh from page 1 so pagination
      // stays consistent.
      set((state) => ({ history: state.history.filter((h) => h.id !== id) }));
      await get().fetchHistory(1);
    } catch (err) {
      set({ error: parseErrorDetail(err, 'No pudimos eliminar la entrada.') });
    }
  },

  clearError:  () => set({ error: null }),
  clearResult: () => set({ currentResult: null }),
}));
