import { create } from 'zustand';
import type { ScanResult } from '@/types';

const SEED: ScanResult[] = [
  {
    id: 'seed-galletas',
    name: 'Galletas de arroz integral',
    verdict: 'ok',
    analysis: 'Apto para tu perfil. Bajo IG y sin trazas de gluten declaradas. Buen snack entre comidas.',
    tags: ['Sin TACC', 'Sin lactosa', 'Bajo IG'],
    macros: { kcal: 120, protein: 3, carbs: 22, fat: 2 },
    scannedAt: new Date().toISOString(),
  },
  {
    id: 'seed-yogur',
    name: 'Yogur de frutilla 0%',
    verdict: 'caution',
    analysis: 'Contiene 9g de azúcar agregada por porción. Considerá yogur natural sin azúcar como alternativa.',
    tags: ['Sin TACC', 'Sin lactosa', 'Azúcar añadida'],
    macros: { kcal: 95, protein: 4, carbs: 14, fat: 0 },
    scannedAt: new Date().toISOString(),
  },
  {
    id: 'seed-pan',
    name: 'Pan multicereal artesanal',
    verdict: 'no',
    analysis: 'Contiene trigo, centeno y avena no certificada. No es apto para celíacas.',
    tags: ['Contiene TACC', 'Contiene gluten'],
    macros: { kcal: 240, protein: 8, carbs: 42, fat: 3 },
    scannedAt: new Date().toISOString(),
  },
];

interface ScannerState {
  history: ScanResult[];
}

interface ScannerActions {
  addScan: (result: Omit<ScanResult, 'id' | 'scannedAt'>) => void;
  clearHistory: () => void;
}

export const useScannerStore = create<ScannerState & ScannerActions>((set) => ({
  history: SEED,

  addScan: (result) =>
    set((state) => ({
      history: [
        { ...result, id: crypto.randomUUID(), scannedAt: new Date().toISOString() },
        ...state.history,
      ],
    })),

  clearHistory: () => set({ history: [] }),
}));
