# Sesión

> Checkpoint local (fuera de Git): punto de continuación de la tarea en curso.

## Tarea activa

Campo `sort` integrado en el frontend: `ProjectModel.sort` editable en el form admin (input numérico "Orden") y columna "Orden" en el listado admin. Backend ya tenía `sort` (sort ASC, name ASC).

## Último avance comprobado

Prerender documentado en app.routes.server.ts (los 3 modos + aviso de rebuild). DEVELOPMENT.md actualizado (decisión sort + estado de tests). Build OK, lint limpio, 95/96 tests (1 preexistente por Router provider en auth-register).

## Archivos tocados

- src/app/features/project/models/project-model.ts
- src/app/features/project/components/project-form-component/project-form-component.ts
- src/app/features/project/components/project-form-component/project-form-component.html
- src/app/features/project/pages/project-list-page/project-list-page.html
- src/app/app.routes.server.ts
- DEVELOPMENT.md
- .baseline/session.md

## Pruebas ejecutadas y resultado real

- pnpm build: OK, 1 ruta prerenderizada (warning de budget preexistente).
- pnpm lint: limpio.
- pnpm test --watch=false: 57 archivos, 95/96 (1 preexistente).

## Bloqueos

- Ninguno.

## Siguiente paso

Ninguno pendiente de funcionalidad. Commit pendiente de ejecutar por el usuario.