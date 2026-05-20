export interface NormalizedError {
  message: string;
  code: string;
  field?: string;
  status?: number;
}

const FALLBACK_MSG = 'Ocurrió un error inesperado.';

export function normalizeError(error: unknown, status?: number): NormalizedError {
  if (!error || typeof error !== 'object') {
    return { message: FALLBACK_MSG, code: 'unknown_error', status };
  }

  const e = error as Record<string, unknown>;

  if (typeof e.error === 'string') {
    return {
      message: e.error,
      code: e.error.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, ''),
      status,
    };
  }

  if (typeof e.detail === 'string') {
    return {
      message: e.detail,
      code: typeof e.code === 'string' ? e.code : 'unknown_error',
      status,
    };
  }

  if (e.detail && typeof e.detail === 'object') {
    const det = e.detail as Record<string, unknown>;
    const firstField = Object.keys(det)[0];
    if (firstField) {
      const val = det[firstField];
      const message = Array.isArray(val) ? String(val[0]) : String(val);
      return {
        message,
        code: 'validation_error',
        field: firstField,
        status,
      };
    }
  }

  for (const [field, val] of Object.entries(e)) {
    if (Array.isArray(val) && val.length > 0 && val.every((v) => typeof v === 'string')) {
      return {
        message: String((val as string[])[0]),
        code: 'validation_error',
        field,
        status,
      };
    }
  }

  if (typeof e.message === 'string') {
    return {
      message: e.message,
      code: typeof e.code === 'string' ? e.code : 'unknown_error',
      status,
    };
  }

  return { message: FALLBACK_MSG, code: 'unknown_error', status };
}
