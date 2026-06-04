export type ScanVerdict = "ok" | "caution" | "no" | "unknown";
export type ScanRiskLevel = "safe" | "trace_risk" | "contains" | "unknown";

/** Why an image couldn't be read (backend enum). null = legible / service error. */
export type UnreadableReason =
  | "blurry"
  | "low_resolution"
  | "poor_lighting"
  | "glare"
  | "cropped_text"
  | "no_ingredients_list";

/**
 * Estimated macros for the scanned product. Keys mirror the backend serializer;
 * every field is optional/nullable and rendered defensively (confirm exact key
 * names with backend if a value doesn't show).
 */
export interface ScanMacros {
  calories?: number | null;
  protein_g?: number | null;
  carbs_g?: number | null;
  fat_g?: number | null;
  fiber_g?: number | null;
}

export interface ScanEntry {
  id: number | string;
  verdict: ScanVerdict;
  risk_level: ScanRiskLevel;
  analysis_text: string;
  triggered_conditions: string[];
  product_name?: string | null;
  brand?: string | null;
  unreadable_reason?: UnreadableReason | null;
  cross_contamination_warning?: boolean;
  hidden_ingredients?: string[];
  suggested_complements?: string[];
  macros?: ScanMacros | null;
  tokens_used?: number;
  scanned_at?: string;
  created_at?: string;
  image_url?: string | null;
  thumbnail_url?: string | null;
}

export interface AnalyzeRequest {
  image_base64: string;
  media_type?: "image/jpeg" | "image/png" | "image/webp";
  idempotency_key?: string | null;
}

export interface AnalyzeResponse {
  data: ScanEntry;
  message?: string;
}

/** Paginated history (GET /scanner/history/, DRF). */
export interface ScanHistoryResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: ScanEntry[];
}
