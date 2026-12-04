# Sesión

> Checkpoint local (fuera de Git): punto de continuación de la tarea en curso.

## Tarea activa

Login/registro por credenciales y enrutamiento de auth (callback de GitHub y destinos post-login).

## Último avance comprobado

Causa raíz del "no funciona / no redirige": los formularios usaban `(ngSubmit)` sin `FormsModule` y recargaban sin llamar a la API. Ahora usan `(submit)` nativo + `preventDefault()`. El 401 de `auth/me` ya no abre modal. Rutas alineadas: callback de GitHub en `/login/github/callback`; login/registro redirigen por rol (admin -> `/admin`, user -> HOME); `/auth` y `/auth/github/callback` redirigen preservando el query string. Verificado en navegador (localhost:4200).

## Archivos tocados

- src/app/app.routes.ts, src/app/app.routes.server.ts
- src/app/core/services/auth-github-service.ts
- src/app/core/interceptors/error-interceptor.ts
- src/app/features/auth/components/{auth-login-component,auth-register-component}/*
- src/app/features/auth/pages/{login-page,register-page}/*
- src/app/core/guards/auth-guard.spec.ts
- DEVELOPMENT.md
- .baseline/session.md

## Pruebas ejecutadas y resultado real

- pnpm lint: limpio.
- pnpm build: OK (warning de budget inicial, 503.96 kB).
- pnpm test --watch=false: 58 archivos, 97/97.
- Manual: `/auth` -> `/login`; `/auth/github/callback?code=test123&state=xyz` -> `/login/github/callback` con query; `/admin` sin sesión -> `/login` sin modal; login inválido -> POST + modal 401; la URL de autorización de GitHub usa `redirect_uri=/login/github/callback`.

## Bloqueos

- No se probó login/registro exitoso (sin credenciales) ni el retorno real de GitHub (requiere actualizar la OAuth App).

## Siguiente paso

- Registrar `.../login/github/callback` como callback URL en la OAuth App de GitHub (dev y prod).
