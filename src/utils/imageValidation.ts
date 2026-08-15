/**
 * Cryptographic, magic-byte inspection, and image memory management utilities
 */

export interface ValidationResult {
  valid: boolean;
  format: string;
  mimeType: string;
  sizeBytes: number;
  error?: string;
}

export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB Strict Limit

/**
 * Validates actual binary magic bytes rather than trusting filename extensions.
 */
export async function validateFileMagicBytes(file: File | Blob): Promise<ValidationResult> {
  const sizeBytes = file.size;
  if (sizeBytes > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      format: "UNKNOWN",
      mimeType: file.type || "application/octet-stream",
      sizeBytes,
      error: `File size (${(sizeBytes / (1024 * 1024)).toFixed(2)} MB) exceeds the strict 5MB limit.`,
    };
  }

  try {
    const slice = file.slice(0, 16);
    const arrayBuffer = await slice.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);

    // PNG: 89 50 4E 47 0D 0A 1A 0A
    if (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    ) {
      return { valid: true, format: "PNG", mimeType: "image/png", sizeBytes };
    }

    // JPEG: FF D8 FF
    if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
      return { valid: true, format: "JPEG", mimeType: "image/jpeg", sizeBytes };
    }

    // WebP: RIFF ... WEBP (bytes 0-3: 52 49 46 46, bytes 8-11: 57 45 42 50)
    if (
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50
    ) {
      return { valid: true, format: "WEBP", mimeType: "image/webp", sizeBytes };
    }

    // PDF: %PDF- (25 50 44 46)
    if (bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46) {
      return { valid: true, format: "PDF", mimeType: "application/pdf", sizeBytes };
    }

    // GIF: GIF87a or GIF89a (47 49 46 38 37 61 or 47 49 46 38 39 61)
    if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38) {
      return { valid: true, format: "GIF", mimeType: "image/gif", sizeBytes };
    }

    return {
      valid: false,
      format: "UNKNOWN",
      mimeType: file.type || "application/octet-stream",
      sizeBytes,
      error: "Invalid file format. Only verified PNG, JPEG, WebP, and PDF files are allowed.",
    };
  } catch (err: any) {
    return {
      valid: false,
      format: "UNKNOWN",
      mimeType: file.type || "application/octet-stream",
      sizeBytes,
      error: "Failed to read and validate file header magic bytes: " + err.message,
    };
  }
}

/**
 * Computes client-side SHA-256 checksum for payload verification and deduplication
 */
export async function computeClientSha256(data: ArrayBuffer | Blob | string): Promise<string> {
  let buffer: ArrayBuffer;
  if (typeof data === "string") {
    // If base64 or text
    if (data.startsWith("data:")) {
      const base64Data = data.split(",")[1] || data;
      const binaryString = atob(base64Data);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      buffer = bytes.buffer;
    } else {
      buffer = new TextEncoder().encode(data).buffer;
    }
  } else if (data instanceof Blob) {
    buffer = await data.arrayBuffer();
  } else {
    buffer = data;
  }

  const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Safely creates an Object URL and tracks it for deterministic memory revocation
 */
export class SafeObjectUrlManager {
  private urls = new Set<string>();

  public create(blob: Blob | File): string {
    const url = URL.createObjectURL(blob);
    this.urls.add(url);
    return url;
  }

  public revoke(url: string | null | undefined): void {
    if (!url) return;
    if (this.urls.has(url)) {
      URL.revokeObjectURL(url);
      this.urls.delete(url);
    }
  }

  public revokeAll(): void {
    for (const url of this.urls) {
      URL.revokeObjectURL(url);
    }
    this.urls.clear();
  }
}
