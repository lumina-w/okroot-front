import { useCallback } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { scannerApi } from "@/features/scanner/api/scannerApi";
import {
  deleteScanFromCache,
  listCachedScans,
  saveScansToCache,
} from "@/shared/db/db";
import { mapScanEntry } from "@/features/scanner/mappers/scannerMapper";
import type { ApiError } from "@/shared/types/http";
import type {
  ScanEntry,
  ScanResultDomain,
} from "@/features/scanner/types/scanner";

const HISTORY_KEY = ["scans", "history"] as const;

export interface UseScanHistoryResult {
  scans: ScanResultDomain[];
  isLoading: boolean;
  isError: boolean;
  error: ApiError | null;
  remove: (id: number | string) => Promise<void>;
  isRemoving: boolean;
  refetch: () => void;
}

export function useScanHistory(): UseScanHistoryResult {
  const queryClient = useQueryClient();

  const query = useQuery<ScanEntry[], ApiError>({
    queryKey: HISTORY_KEY,
    queryFn: async () => {
      try {
        const res = await scannerApi.listScans();
        void saveScansToCache(res.results).catch(() => {});
        return res.results;
      } catch (err) {
        // Offline / server error → serve the local cache if we have it.
        const cached = await listCachedScans().catch(() => []);
        if (cached.length > 0) return cached;
        throw err;
      }
    },
    staleTime: 30 * 1000,
  });

  const removeMutation = useMutation<void, ApiError, number | string>({
    mutationFn: async (id) => {
      await scannerApi.deleteScan(id);
      await deleteScanFromCache(id).catch(() => {});
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: HISTORY_KEY });
    },
  });

  const remove = useCallback(
    (id: number | string) => removeMutation.mutateAsync(id),
    [removeMutation],
  );

  return {
    scans: (query.data ?? []).map(mapScanEntry),
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error ?? null,
    remove,
    isRemoving: removeMutation.isPending,
    refetch: () => void query.refetch(),
  };
}
