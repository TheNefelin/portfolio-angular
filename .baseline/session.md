# Sesión

> Checkpoint local (fuera de Git): punto de continuación de la tarea en curso.

## Tarea activa

Cerrada: pen testing y cabeceras de seguridad en el BFF. Commit pendiente del usuario.

## Último avance comprobado

- Nuevo `server/middleware/security-headers.ts`: CSP, `X-Frame-Options: DENY`, nosniff, Referrer-Policy, Permissions-Policy y HSTS (solo HTTPS). Se monta en `server.ts`, que además desactiva `X-Powered-By`.
- CSP con `'unsafe-inline'` en script/style porque el SSR de Angular inyecta scripts inline sin nonce; permite Google Identity Services, Google Fonts, Cloudinary y avatares de Google/GitHub.
- Pen testing: SQLi en login sin bypass (consulta parametrizada); XSS sin sinks inseguros; CSRF verificado (403 sin header, pasa con token); traversal del BFF contenido; rate limit 429 confirmado; evento `login_failed` visible en el log real.

## Verificación

- `pnpm lint` limpio; `pnpm build` OK; `pnpm test --watch=false`: 59 archivos, 100/100.
- Dinámico (dev server levantado y detenido): `/login` responde con CSP y sin `X-Powered-By`; HOME y `/login` cargan sin violaciones de CSP; GIS y las imágenes siguen cargando.

## No verificado

- XSS almacenado (requiere sesión admin) y mismatch de `Origin` en CSRF (no se puede forjar desde el navegador).

## Siguiente paso

- Decidir si se pasa la CSP a nonce (post-proceso del HTML SSR).
- Verificación de email en el registro (fase 2).
