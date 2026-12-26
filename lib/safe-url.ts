/**
 * Validate that a URL is either a relative path ("/...") or an http(s) URL.
 * Rejects javascript:, data:, vbscript:, file:, etc.
 */
export function isSafeUrl(url: unknown): boolean {
  if (typeof url !== "string") return false;
  const trimmed = url.trim();
  if (trimmed.includes("\\") || Array.from(trimmed).some(c => c.charCodeAt(0) < 32 || c.charCodeAt(0) === 127)) return false;
  if (!trimmed) return true; // empty string is allowed for optional fields
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Sanitize a URL for safe use in href/src at render time.
 * Returns "#" if the URL has a dangerous scheme.
 */
export function safeHref(url: unknown, fallback = "#"): string {
  if (typeof url !== "string" || !url.trim()) return fallback;
  return isSafeUrl(url) ? url.trim() : fallback;
}
