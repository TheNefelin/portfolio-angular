# Desarrollo — portfolio-angular

> Memoria operativa: cómo funciona el proyecto hoy, qué está decidido y qué falta.
> Sin historial de cambios; para eso está git.

## Mapa

| Área | Dónde mirar | Cuándo |
|---|---|---|
| Bootstrap y providers | `src/main.ts`, `src/app/app.config.ts` | al agregar providers |
| Rutas y render | `src/app/app.routes.ts`, `src/app/app.routes.server.ts`, `src/app/features/*/*.routes.ts` | al agregar páginas o cambiar prerender/SSR |
| Layouts | `src/app/layouts/` (main, admin) | al cambiar el shell |
| HOME | `src/app/features/home/` | al ajustar secciones del inicio |
| Admin y CRUD | `src/app/features/{dashboard,url-grp,url,language,technology,project}/` | al tocar listados o formularios |
| Auth y guard | `src/app/core/services/{auth-service,auth-google-service,auth-github-service,session-service}.ts`, `src/app/core/models/auth-profile.ts`, `src/app/core/guards/auth-guard.ts` | al cablear el login o proteger rutas |
| API y BFF | `src/app/core/services/api-service.ts`, `src/server.ts`, `src/server/bff.ts`, `src/server/auth/*`, `src/server/crud/proxy.ts`, `src/server/config/*` | al cambiar rutas, métodos o el proxy |
| Feedback | `src/app/core/services/{error,toast,confirm,mutation}-service.ts`, `src/app/shared/components/{modal-error,modal-confirm,toast}-component/` | al cambiar mensajes o modales |
| Listados, UI y navegación | `src/app/shared/base/crud-page.ts`, `src/app/shared/components/`, `src/app/shared/constants/routes-constant.ts` | al cambiar paginación, filtro o navegación |
| Config | `angular.json`, `tsconfig.json`, `eslint.config.js`, `src/environments/environment.ts`, `.env.example` | al cambiar build, paths, lint o entorno |

## Cómo funciona

- Angular 22 standalone con SSR, Tailwind 4 + DaisyUI 5, rutas lazy por feature y ESLint (`angular-eslint`) vía `pnpm lint`. Alias `@core/*`, `@features/*`, `@layouts/*` y `@shared/*` en `tsconfig.json`.
- `/` monta `MainLayoutComponent` (HOME y auth); `/admin` monta `AdminLayoutComponent` (dashboard y CRUD); `/privacy-policy/navaja-suiza` es pública.
- Render: `/` Prerender, `/login` y `/register` Server, `/admin/**` Client, resto Server/404. En prerender no hay origen y las listas quedan vacías.
- `ApiService` llama a `/ssr-api/{ruta}` **sin** `/api`: `API_URL` ya termina en `/api` y el BFF concatena. `src/server.ts` agrega `X-API-Key` y reenvía status y JSON.
- Feedback: `errorInterceptor` → `ErrorService` → `modal-error`; `ConfirmService` (promesa) → `modal-confirm`; `MutationService` → `ToastService` → `toast`. Se montan una vez en `app.html`.
- CRUD: `url-grp`, `url`, `language` y `technology` usan modal; `project` usa `/admin/project/form` y `/admin/project/form/:id`.
- Auth: `/login` (`LoginPage`) y `/register` (`RegisterPage`) cableados end-to-end; tras login, admin -> `/admin` y el resto -> `/forbidden`; tras registro (auto-login) -> HOME. Callback de GitHub: `/login/github/callback`; `/auth` y `/auth/github/callback` son redirects legacy. La sesión vive en cookies HttpOnly del BFF (ver Seguridad). `SessionService` cachea el perfil; `authGuard` protege `/admin` y redirige a `/login`.

## Decisiones

| Estado | Decisión | Motivo |
|---|---|---|
| Aceptado | App única: HOME público + admin de portfolio. | Un solo despliegue. |
| Aceptado | BFF `/ssr-api/{ruta}` sin namespace; `API_URL` ya incluye `/api` y la key solo vive en el proceso del servidor. | Evita `/api/api/...` y que la key quede en el bundle. |
| Aceptado | Entorno con `process.loadEnvFile()`; el entorno del proceso manda. | Sin dependencias extra. |
| Aceptado | `allowedHosts` explícito con `NG_ALLOWED_HOSTS`. | Angular rechaza hosts no declarados. |
| Aceptado | Render por ruta: `/` Prerender, `/login` y `/register` Server, `/admin/**` Client, resto Server/404. | HOME estático con SEO; el admin es privado. |
| Aceptado | Feedback con componentes montados una vez en `app.html`. | Sin consumidor, `confirm()` nunca resuelve y el borrado cuelga. |
| Aceptado | `project` con página de formulario; el resto en modal. | Tiene selects y subida de imagen. |
| Aceptado | `ProjectModel.sort` editable en el form admin; listado admin muestra columna Orden. | Control manual del orden del HOME. |
| Aceptado | Se mantienen las dos URLs de privacy policy. | No romper enlaces publicados. |
| Aceptado | Client ID de Google desde el BFF (`GET /ssr-api/config`), cacheado en `AuthGoogleService`. | Fuente única de verdad: el `.env` del BFF; nada hardcodeado en el front. |
| Aceptado | Sesión en cookies HttpOnly emitidas por el BFF, con CSRF y rate limiting. | Los tokens no llegan al bundle del navegador; el BFF los gestiona. |
| Aceptado | Formularios con `(submit)` nativo y `preventDefault()`; sin `FormsModule`, `(ngSubmit)` no se dispara. | Evita recargas de página silenciosas. |
| Aceptado | Los modelos de `features/*/models` reflejan los DTO del backend (campos reales; el response no hereda del request). | El tipo no miente sobre lo que llega por HTTP. |
| Aceptado | Cabeceras de seguridad en el BFF (CSP con `'unsafe-inline'` por scripts inline del SSR, XFO DENY, nosniff, Referrer-Policy, HSTS en HTTPS). | Mitiga clickjacking y sniffing. |
| Aceptado | Un 401 fuera de login limpia la sesión y redirige a `/login` con aviso único. | La caché dejaba pasar el guard con sesión vencida. |

## Pendientes

- Registro: MVP con auto-login -> HOME; falta verificación por correo (fase 2).
- Seguridad: email verificado, reset de password y name/lastname en el registro.

## Seguridad

- `.env` (en `.gitignore`) nunca se versiona; `.env.example` es la plantilla. La API key solo existe en el proceso del servidor, nunca en el bundle del navegador.
- Sesión en cookies HttpOnly del BFF (`access_token`, `refresh_token`, `csrf_token`); el front no accede a los tokens. El `crudProxy` renueva la sesión al recibir 401.

## Estado

- `pnpm test --watch=false`: 61 archivos, 105/105.
- `pnpm build` OK; `pnpm lint` limpio.
