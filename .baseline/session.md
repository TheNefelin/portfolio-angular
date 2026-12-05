# Sesión

> Checkpoint local (fuera de Git): punto de continuación de la tarea en curso.

## Tarea activa

Auth con submit nativo, rutas de auth alineadas y formulario de proyectos corregido.

## Último avance comprobado

- Login/registro y `project-form-component` usan `(submit)` nativo + `preventDefault()`; sin `FormsModule`, `(ngSubmit)` no se dispara.
- Callback de GitHub en `/login/github/callback`; `/auth` y `/auth/github/callback` redirigen preservando el query string.
- Login/registro redirigen por rol (admin -> `/admin`, user -> HOME); el 401 de `auth/me` no abre modal.

## Archivos tocados

- src/app/app.routes.ts, src/app/app.routes.server.ts
- src/app/core/services/auth-github-service.ts
- src/app/core/interceptors/error-interceptor.ts
- src/app/features/auth/components/{auth-login-component,auth-register-component}/*
- src/app/features/auth/pages/{login-page,register-page}/*
- src/app/features/project/components/project-form-component/*
- src/app/core/guards/auth-guard.spec.ts
- DEVELOPMENT.md
- .baseline/session.md

## Pruebas ejecutadas y resultado real

- pnpm lint: limpio.
- pnpm build: OK (warning de budget inicial, 503.96 kB).
- pnpm test --watch=false: 58 archivos, 97/97.
- Manual: `/auth` -> `/login`; callback legacy con query preservado; `/admin` sin sesión -> `/login` sin modal; login inválido -> POST + modal 401; URL de GitHub con `redirect_uri=/login/github/callback`.

## Bloqueos

- Sin credenciales de admin no se probó el guardado de proyectos; sin actualizar la OAuth App no se probó el retorno real de GitHub.

## Siguiente paso

- Registrar `.../login/github/callback` en la OAuth App y agregar `state` al flujo OAuth de GitHub.
