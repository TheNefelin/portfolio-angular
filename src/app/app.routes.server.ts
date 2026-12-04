import { RenderMode, ServerRoute } from '@angular/ssr';

/**
 * Modos de renderizado por ruta (Angular SSR):
 *
 * - Prerender: el HTML se genera en BUILD TIME (ng build). Es estático:
 *   los datos de la API se "congelan" en el HTML. Si los datos cambian
 *   (ej. renombrar un proyecto en el admin), hay que rebuild + redeploy
 *   para que el HOME refleje los cambios. Ventaja: CDN, SEO, carga instantánea.
 *
 * - Server: el HTML se genera en CADA REQUEST (SSR). Siempre datos frescos,
 *   pero más lento y no cacheable en CDN. Usar para páginas dinámicas
 *   o que dependen de la sesión del usuario.
 *
 * - Client: se renderiza solo en el navegador (CSR). El servidor envía un
 *   shell vacío. Usar para páginas privadas (admin, dashboard).
 *
 * NOTA: el HOME está en Prerender. Si los datos del HOME cambian (proyectos,
 * urls, etc.), hay que rebuild + redeploy para actualizar el HTML prerenderizado.
 * El fetch del cliente (rxResource) NO sobrescribe el prerender automáticamente.
 */
export const serverRoutes: ServerRoute[] = [
  // HOME: prerenderizado en build time. Datos congelados hasta el próximo build.
  // Si cambias proyectos/urls en el admin, rebuild + redeploy para ver los cambios.
  { path: '', renderMode: RenderMode.Prerender },
  // Auth: login público, se renderiza en el servidor (datos por request).
  { path: 'login', renderMode: RenderMode.Server },
  { path: 'login/**', renderMode: RenderMode.Server },
  // Legacy del auth anterior (/auth): redirigen a /login (ver app.routes.ts).
  { path: 'auth', renderMode: RenderMode.Server },
  { path: 'auth/**', renderMode: RenderMode.Server },
  { path: 'register', renderMode: RenderMode.Server },
  { path: 'register/**', renderMode: RenderMode.Server },
  // Admin: privado, sin SEO. Se renderiza en el navegador (client-side).
  { path: 'admin', renderMode: RenderMode.Client },
  { path: 'admin/**', renderMode: RenderMode.Client },
  // Forbidden: página de acceso denegado (server-rendered).
  { path: 'forbidden', renderMode: RenderMode.Server },
  // Privacy policy: contenido estático (server-rendered).
  { path: 'privacy-policy', renderMode: RenderMode.Server },
  { path: 'privacy-policy/**', renderMode: RenderMode.Server },
  { path: 'navaja-suiza/privacy-policy', renderMode: RenderMode.Server },
  // Cualquier otra URL: renderiza NotFoundPage y responde 404 real.
  { path: '**', renderMode: RenderMode.Server, status: 404 },
];
