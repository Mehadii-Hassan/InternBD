import DOMPurify from "isomorphic-dompurify";

export function sanitizeHtml(input: string): string {
  if (!input) return "";
  return DOMPurify.sanitize(input, {
    ALLOWED_TAGS: [
      "p", "br", "strong", "b", "em", "i", "u", "ul", "ol", "li",
      "a", "h1", "h2", "h3", "h4", "h5", "h6", "blockquote", "code", "pre"
    ],
    ALLOWED_ATTR: ["href", "target", "rel", "class"],
    ALLOWED_URI_REGEXP: /^(https?|mailto):/,
  });
}

export function sanitizeText(input: string): string {
  if (!input) return "";
  return input
    .replace(/[<>]/g, "")
    .replace(/javascript:/gi, "")
    .replace(/on\w+=/gi, "")
    .replace(/data:/gi, "")
    .trim();
}

export function sanitizeForSearch(input: string): string {
  if (!input) return "";
  return input
    .replace(/[<>]/g, "")
    .replace(/javascript:/gi, "")
    .replace(/on\w+=/gi, "")
    .trim()
    .slice(0, 200);
}

export function sanitizeEmail(input: string): string {
  if (!input) return "";
  const email = input.trim().toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email) ? email : "";
}

export function sanitizePhone(input: string): string {
  if (!input) return "";
  return input.replace(/[^\d+\-() ]/g, "").trim();
}

export function sanitizeUrl(input: string): string {
  if (!input) return "";
  const url = input.trim();
  try {
    const urlObj = new URL(url);
    if (!["http:", "https:"].includes(urlObj.protocol)) {
      return "";
    }
    return url;
  } catch {
    return "";
  }
}

export function sanitizeNumber(input: string | number): number {
  const num = typeof input === "string" ? parseFloat(input) : input;
  return isNaN(num) ? 0 : Math.max(0, Math.floor(num));
}

export function sanitizeBoolean(input: string | boolean): boolean {
  if (typeof input === "boolean") return input;
  return input === "true" || input === "1" || input === "yes";
}

export function sanitizeArray(input: unknown, itemSanitizer: (item: unknown) => unknown = String): unknown[] {
  if (!Array.isArray(input)) return [];
  return input.map(itemSanitizer).filter(Boolean);
}