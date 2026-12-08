# Sesión

> Checkpoint local (fuera de Git): punto de continuación de la tarea en curso.

## Tarea activa

En curso: feature de detalle de proyecto. Front: modelos y form del admin listos; falta el render en la detail (la hace el usuario).

## Último avance comprobado

- `project-model.ts`: `ProjectStatusModel`, `SaveProjectModel` con `year/role/duration/project_status_id/related_ids`, `ProjectModel` con la ficha y `ProjectDetailModel` con `related`.
- `ProjectService.getStatuses()` y `getById()` devuelve `ProjectDetailModel`.
- Form del admin: año, rol, duración, estado (select desde la API) y multi-select de proyectos relacionados; se excluye el proyecto actual.
- Ficha rápida y relacionados en la detail: pendientes de diseño.

## Archivos tocados

- src/app/features/project/models/project-model.ts
- src/app/features/project/services/project-service.ts
- src/app/features/project/components/project-form-component/*
- src/app/features/project/pages/project-form-page/*

## Pruebas ejecutadas y resultado real

- pnpm lint: limpio.
- pnpm build: OK.
- pnpm test --watch=false: 61 archivos, 105/105.
- En navegador: `/project/6` sigue renderizando la detail con sus datos.

## Bloqueos

- Sin sesión admin no se pudo probar el form en navegador.

## Siguiente paso

- Render de la ficha y los relacionados en la detail.
- Cargar las descripciones de `PROJECT_DESCRIPTIONS.txt`.
