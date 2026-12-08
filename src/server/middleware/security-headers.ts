import type { RequestHandler } from 'express';

export interface SecurityHeaderOptions {
  /** En HTTPS se agrega HSTS. */
  secure: boolean;
}

/**
 * CSP pragmática para el SSR de Angular.
 *
 * - `script-src 'unsafe-inline'`: Angular SSR inyecta scripts inline
 *   (hydratación y transfer state) sin nonce. Una CSP con nonce exige
 *   post-procesar el HTML y es un paso aparte.
 * - Se permiten los orígenes que el front ya usa: Google Identity Services,
 *   Google Fonts, Cloudinary y avatares de Google/GitHub.
 */
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://accounts.google.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob: https://res.cloudinary.com https://*.googleusercontent.com https://avatars.githubusercontent.com",
  "connect-src 'self' https://accounts.google.com https://oauth2.googleapis.com",
  "frame-src https://accounts.google.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

export function securityHeadersFor({ secure }: SecurityHeaderOptions): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Security-Policy': CONTENT_SECURITY_POLICY,
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  };

  if (secure) {
    headers['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains';
  }

  return headers;
}

/** Agrega las cabeceras de seguridad a todas las respuestas (BFF, estáticos y SSR). */
export const securityHeaders: RequestHandler = (req, res, next) => {
  const secure = req.secure || req.headers['x-forwarded-proto'] === 'https';
  for (const [name, value] of Object.entries(securityHeadersFor({ secure }))) {
    res.setHeader(name, value);
  }
  next();
};
