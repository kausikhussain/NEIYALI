/**
 * Input Validation & Safe Output Utilities
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const INDIAN_PIN_RE = /^\d{6}$/;

export function cleanText(input: unknown, maxLen = 500): string {
  if (typeof input !== "string") return "";
  return input.replace(/[\u0000-\u001F\u007F]/g, " ").trim().slice(0, maxLen);
}

export function isValidEmail(email: string): boolean {
  return EMAIL_RE.test(email.trim()) && email.length <= 254;
}

export function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}

export function isValidIndianPin(pin: string): boolean {
  return INDIAN_PIN_RE.test(pin.trim());
}

/**
 * Strips potentially executable tags when formatting text/HTML policies returned by external APIs.
 */
export function sanitizePolicyHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/\son\w+=(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "");
}

/**
 * Validates Origin header on state-changing browser requests to guard against CSRF.
 * Allows requests without an Origin header (e.g. server-to-server calls) and verifies matching host otherwise.
 */
export function isAllowedOrigin(
  originHeader: string | null,
  requestHost: string | null,
  configuredSiteUrl?: string
): boolean {
  if (!originHeader) return true;
  try {
    const parsedOrigin = new URL(originHeader);
    if (requestHost && parsedOrigin.host.toLowerCase() === requestHost.toLowerCase()) {
      return true;
    }
    if (configuredSiteUrl) {
      const siteOrigin = new URL(configuredSiteUrl);
      if (parsedOrigin.host.toLowerCase() === siteOrigin.host.toLowerCase()) {
        return true;
      }
    }
    return false;
  } catch {
    return false;
  }
}

export const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, private",
} as const;
