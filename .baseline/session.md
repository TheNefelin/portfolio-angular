# Sesión

> Checkpoint local (fuera de Git): punto de continuación de la tarea en curso.

## Tarea activa

Cerrada: pen testing (SQLi, XSS, CSRF) y revisión de seguridad del BFF. Sin cambios de código.

## Último avance comprobado

- SQLi: no hay SQL crudo en el backend; SQLAlchemy parametriza. Payloads en login devolvieron 401 (el log muestra `$1::VARCHAR` con el texto literal). Sin 500.
- XSS: no hay `innerHTML`, `bypassSecurityTrust`, `eval` ni `DomSanitizer`; Angular escapa por defecto y sanea `[href]`.
- CSRF: doble envío + chequeo de Origin en `csrfGuard`. Verificado: POST con cookies y sin `X-CSRF-Token` -> 403; con token coincidente -> pasa al backend (401). Cookies `SameSite=Lax`, HttpOnly para access/refresh.
- Traversal/SSRF en el BFF: allowlist + normalización de URL; intentos `..` y `%5c` -> 404 (contenidos).
- Rate limiting: verificado 429 en `/ssr-api/auth/login`.
- Auditoría de logins: evento `login_failed` confirmado en el log real.

## Hallazgo pendiente

- Faltan cabeceras de seguridad: CSP, X-Frame-Options/frame-ancestors, X-Content-Type-Options, Referrer-Policy. Solo hay `X-Powered-By: Express`. El comentario de `server.ts` dice "CSP con nonce" pero no está implementado.

## Pruebas ejecutadas y resultado real

- Dinámicas contra localhost (BFF 4200 + API 8000, levantados para la prueba y detenidos después).
- No probado: XSS almacenado (requiere sesión admin) y mismatch de Origin (no se puede forjar desde el navegador).

## Bloqueos

- Ninguno.

## Siguiente paso

- Decidir si se agregan las cabeceras de seguridad al BFF.
