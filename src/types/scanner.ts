export type ScanVerdict = 'ok' | 'caution' | 'no' | 'unknown';
export type ScanRiskLevel = 'safe' | 'trace_risk' | 'contains' | 'unknown';

export interface ScanEntry {
  id: number | string;
  verdict: ScanVerdict;
  risk_level: ScanRiskLevel;
  analysis_text: string;
  triggered_conditions: string[];
  product_name?: string | null;
  brand?: string | null;
  scanned_at?: string;
  image_url?: string | null;
}

export interface AnalyzeRequest {
  image_base64: string;
  media_type: 'image/jpeg' | 'image/png' | 'image/webp';
  idempotency_key?: string | null;
}

export interface AnalyzeResponse {
  data: ScanEntry;
  message?: string;
}
