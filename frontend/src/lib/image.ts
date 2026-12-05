export const MAX_UPLOAD_SIZE_BYTES = 8 * 1024 * 1024; // 8 MB
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const COMPRESS_MAX_DIMENSION = 1600;
export const COMPRESS_JPEG_QUALITY = 0.8;

export interface ImageValidationResult {
  valid: boolean;
  errorKey?: 'photoTooBig' | 'photoInvalidType';
}

export function validateImageFile(file: File): ImageValidationResult {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    return { valid: false, errorKey: 'photoInvalidType' };
  }
  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    return { valid: false, errorKey: 'photoTooBig' };
  }
  return { valid: true };
}

/**
 * Compresses an image client-side to max 1600px on the longest edge and JPEG q=0.8.
 * Returns a data URL suitable for Phase 1 localStorage persistence.
 */
export async function compressImageToDataUrl(file: File): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Failed to load image'));
      el.src = objectUrl;
    });

    const scale = Math.min(
      1,
      COMPRESS_MAX_DIMENSION / Math.max(img.width, img.height),
    );
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas 2D context unavailable');
    }
    ctx.drawImage(img, 0, 0, width, height);
    return canvas.toDataURL('image/jpeg', COMPRESS_JPEG_QUALITY);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

