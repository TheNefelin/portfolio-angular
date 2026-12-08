# Sesión

> Checkpoint local (fuera de Git): punto de continuación de la tarea en curso.

## Tarea activa

Cerrada: un 401 por sesión vencida limpia la sesión y redirige a `/login`. Commit pendiente del usuario.

## Último avance comprobado

- `errorInterceptor`: ante 401 fuera de `/auth/{login,register,google,github,apple}` y de la sonda `auth/me`, llama `SessionService.clear()`, muestra un toast único de "sesión expiró" y navega a `/login`. Ya no abre el modal en ese caso.
- `error-interceptor.spec.ts` (nuevo): 4 tests (redirect, aviso único, login sin redirect, sonda sin modal).
- En navegador, `/admin` sin sesión sigue redirigiendo a `/login` sin errores de DI.

## Archivos tocados

- src/app/core/interceptors/error-interceptor.ts
- src/app/core/interceptors/error-interceptor.spec.ts
- DEVELOPMENT.md
- .baseline/session.md

## Pruebas ejecutadas y resultado real

- pnpm lint: limpio. pnpm build: OK. pnpm test --watch=false: 61 archivos, 105/105.

## Hallazgo ajeno (no tocado)

- La WIP de `project-detail` rompe el SSR: `project-detail.routes.ts` tiene `path: '/:id'` (no puede empezar con `/`) → NG04014 al extraer rutas. Debe ser `':id'`.

## Siguiente paso

- Corregir la ruta de `project-detail` (lo hace el usuario) y terminar esa page.
