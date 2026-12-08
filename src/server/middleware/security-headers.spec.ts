import { securityHeadersFor } from './security-headers';

describe('securityHeadersFor', () => {
  it('incluye las cabeceras básicas de endurecimiento', () => {
    const headers = securityHeadersFor({ secure: false });

    expect(headers['X-Content-Type-Options']).toBe('nosniff');
    expect(headers['X-Frame-Options']).toBe('DENY');
    expect(headers['Referrer-Policy']).toBe('strict-origin-when-cross-origin');
    expect(headers['Content-Security-Policy']).toContain("frame-ancestors 'none'");
    expect(headers['Content-Security-Policy']).toContain("object-src 'none'");
  });

  it('no agrega HSTS fuera de HTTPS', () => {
    expect(securityHeadersFor({ secure: false })['Strict-Transport-Security']).toBeUndefined();
  });

  it('agrega HSTS en HTTPS', () => {
    expect(securityHeadersFor({ secure: true })['Strict-Transport-Security']).toContain('max-age=');
  });
});
