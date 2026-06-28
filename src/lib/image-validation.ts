export const MAX_IMAGE_BYTES = 15 * 1024 * 1024;

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/heic",
  "image/heif",
]);

const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".heic", ".heif"]);

export function formatMaxImageSize(): string {
  return "15 MB";
}

function extensionOf(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot >= 0 ? name.slice(dot).toLowerCase() : "";
}

export function isAllowedImageFile(file: File): boolean {
  if (ALLOWED_MIME_TYPES.has(file.type)) return true;
  if (file.type.startsWith("image/")) return true;
  return ALLOWED_EXTENSIONS.has(extensionOf(file.name));
}

export function validateImageFile(file: File): string | null {
  if (!isAllowedImageFile(file)) {
    return "Unsupported file type. Use JPEG, PNG, or WebP.";
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return `Image is too large (max ${formatMaxImageSize()}). Try a smaller screenshot.`;
  }
  if (file.size === 0) {
    return "That file appears to be empty.";
  }
  return null;
}

export function validateImageFiles(files: File[]): { valid: File[]; errors: string[] } {
  const valid: File[] = [];
  const errors: string[] = [];

  for (const file of files) {
    const error = validateImageFile(file);
    if (error) {
      errors.push(`${file.name}: ${error}`);
    } else {
      valid.push(file);
    }
  }

  return { valid, errors };
}
