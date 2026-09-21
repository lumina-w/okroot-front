import { useCallback } from "react";
import {
  useMutation,
  useQueryClient,
  type UseMutationResult,
} from "@tanstack/react-query";

import { isApiError } from "@/shared/api";
import { scannerApi } from "@/features/scanner/api/scannerApi";
import { useScannerStore } from "@/features/scanner/stores/scanner";
import { connectivityManager } from "@/shared/connectivity/connectivity";
import { saveScanToCache, savePendingOp } from "@/shared/db/db";
import {
  assessImageQuality,
  fileToBase64,
  getMediaType,
  validateImageFile,
} from "@/shared/lib/imageUtils";
import type { ApiError } from "@/shared/types/http";
import type { ScanResult } from "@/shared/types";
import type {
  AnalyzeResponse,
  ScanEntry,
} from "@/features/scanner/types/scanner";

export interface ScannerError extends ApiError {
  validation?: boolean;
}

export interface UseScannerResult {
  analyze: (file: File) => Promise<AnalyzeResponse>;
  result: ScanEntry | undefined;
  isPending: boolean;
  error: ScannerError | null;
  reset: () => void;
  mutation: UseMutationResult<AnalyzeResponse, ScannerError, File>;
}

function validationError(message: string): ScannerError {
  return {
    status: 0,
    code: "validation_error",
    message,
    validation: true,
  };
}

/**
 * Adapts the API's ScanEntry into the ScanResult shape the shared
 * scanner store keeps (used by useRecentScans). Not a full mapper —
 * only the fields the store already declares.
 */
function toScanResult(entry: ScanEntry): ScanResult {
  return {
    id: typeof entry.id === "number" ? entry.id : Number(entry.id),
    verdict: entry.verdict,
    analysis_text: entry.analysis_text,
    thumbnail_url: entry.thumbnail_url ?? undefined,
    risk_level: entry.risk_level,
    cross_contamination_warning: entry.cross_contamination_warning,
    triggered_conditions: entry.triggered_conditions,
    hidden_ingredients: entry.hidden_ingredients,
    tokens_used: entry.tokens_used,
    created_at:
      entry.created_at ?? entry.scanned_at ?? new Date().toISOString(),
  };
}

export function useScanner(): UseScannerResult {
  const queryClient = useQueryClient();

  const mutation = useMutation<AnalyzeResponse, ScannerError, File>({
    mutationFn: async (file: File) => {
      const v = validateImageFile(file);
      if (!v.valid) throw validationError(v.error ?? "Imagen inválida");

      const q = await assessImageQuality(file);
      if (!q.valid)
        throw validationError(q.error ?? "No se pudo leer la imagen");

      const image_base64 = await fileToBase64(file);
      const media_type = getMediaType(file);
      const idempotency_key =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

      if (!connectivityManager.isOnline()) {
        await savePendingOp({
          idempotencyKey: idempotency_key,
          type: "scan",
          endpoint: "/scanner/analyze/",
          payload: { image_base64, media_type },
        });
        const err: ScannerError = {
          status: 0,
          code: "offline",
          message:
            "Sin conexión. Tu escaneo se procesará cuando vuelva la red.",
        };
        throw err;
      }

      try {
        return await scannerApi.analyze({
          image_base64,
          media_type,
          idempotency_key,
        });
      } catch (err) {
        if (isApiError(err) && err.status === 0) {
          await savePendingOp({
            idempotencyKey: idempotency_key,
            type: "scan",
            endpoint: "/scanner/analyze/",
            payload: { image_base64, media_type },
          });
        }
        throw err;
      }
    },
    onSuccess: (res) => {
      void saveScanToCache(res.data).catch(() => {});
      useScannerStore.getState().setResult(toScanResult(res.data));
      // Backend owns the monthly quota — refresh it after a successful scan.
      void queryClient.invalidateQueries({ queryKey: ["subscription"] });
    },
    onError: (err) => {
      if (isApiError(err) && err.status === 429) {
        void queryClient.invalidateQueries({ queryKey: ["subscription"] });
      }
    },
  });

  const analyze = useCallback(
    (file: File) => mutation.mutateAsync(file),
    [mutation],
  );

  const reset = useCallback(() => {
    mutation.reset();
  }, [mutation]);

  return {
    analyze,
    result: mutation.data?.data,
    isPending: mutation.isPending,
    error: mutation.error,
    reset,
    mutation,
  };
}
