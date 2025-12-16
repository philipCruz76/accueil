import { ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import DOMPurify from "isomorphic-dompurify";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export async function generateChecksum(file: File) {
  const buffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray
    .map((bytes) => bytes.toString(16).padStart(2, "0"))
    .join("");
  return hashHex;
}
export function getLocalStorage(key: string) {
  if (typeof window !== "undefined") {
    return JSON.parse(localStorage.getItem(key) || "[]");
  }
  return [];
}

export async function generateDocumentId(bytes = 32) {
  const crypto = await import("crypto");
  return crypto.randomBytes(bytes).toString("hex");
}

// Utility function to format bytes to readable format
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B";

  if (bytes < 1024) {
    return `${bytes} B`;
  }

  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${kb.toFixed(1)} KB`;
  }

  const mb = kb / 1024;
  return `${mb.toFixed(1)} MB`;
}

export function normalizeVector(vector: number[]): number[] {
  const norm = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0));
  return vector.map((value) => value / norm);
}

export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      // Remove the data URL prefix (e.g., "data:application/pdf;base64,")
      const base64 = (reader.result as string).split(",")[1];
      resolve(base64);
    };
    reader.onerror = reject;
  });
};

export async function generateRandomFileName(bytes = 32) {
  const crypto = await import("crypto");
  return crypto.randomBytes(bytes).toString("hex");
}

// URL normalization helper
export function normalizeUrl(url: string): string {
  try {
    const parsed = new URL(url);
    // Remove trailing slashes, fragments, etc.
    return parsed.origin + parsed.pathname.replace(/\/$/, "") + parsed.search;
  } catch {
    throw new Error("Invalid URL");
  }
}

export function sanitizeText(text: string): string {
  // 1. Basic trimming and normalization
  let sanitized = text.trim();

  // 2. Remove any HTML/XML tags (in case user tries to inject)
  // DOMPurify with text-only mode
  sanitized = DOMPurify.sanitize(sanitized, {
    ALLOWED_TAGS: [], // No HTML tags allowed
    ALLOWED_ATTR: [], // No attributes
    KEEP_CONTENT: true, // Keep text content
  });

  // 3. Normalize whitespace
  sanitized = sanitized.replace(/\s+/g, " ");

  // 4. Remove zero-width characters and other invisible unicode
  sanitized = sanitized.replace(/[\u200B-\u200D\uFEFF]/g, "");

  // 5. Remove control characters except newlines/tabs
  sanitized = sanitized.replace(/[\x00-\x08\x0B-\x0C\x0E-\x1F\x7F]/g, "");

  return sanitized;
}
