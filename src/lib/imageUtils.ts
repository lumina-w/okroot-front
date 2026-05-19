export type SupportedMediaType = 'image/jpeg' | 'image/png' | 'image/webp';

const ALLOWED_TYPES: SupportedMediaType[] = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

export async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== 'string') {
        reject(new Error('FileReader returned non-string result'));
        return;
      }
      const comma = result.indexOf(',');
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.onerror = () => reject(reader.error ?? new Error('FileReader error'));
    reader.readAsDataURL(file);
  });
}

export function getMediaType(file: File): SupportedMediaType {
  if (file.type === 'image/jpeg' || file.type === 'image/png' || file.type === 'image/webp') {
    return file.type;
  }
  return 'image/jpeg';
}

export interface ImageValidation {
  valid: boolean;
  error?: string;
}

export function validateImageFile(file: File): ImageValidation {
  if (!ALLOWED_TYPES.includes(file.type as SupportedMediaType)) {
    return { valid: false, error: 'Solo .jpg, .png, .webp permitidos' };
  }
  if (file.size > MAX_SIZE_BYTES) {
    return { valid: false, error: 'Imagen > 5MB' };
  }
  return { valid: true };
}
