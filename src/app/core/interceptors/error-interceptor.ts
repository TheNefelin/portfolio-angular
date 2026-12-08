import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { ErrorService } from '@core/services/error-service';
import { SessionService } from '@core/services/session-service';
import { ToastService } from '@core/services/toast-service';
import { ROUTES_CONSTANTS } from '@shared/constants/routes-constant';
import { catchError, throwError } from 'rxjs';

/** Un 401 aquí significa credenciales inválidas, no sesión vencida. */
const AUTH_ENDPOINTS = /\/auth\/(login|register|google|github|apple)$/;
/** Sonda de sesión: el guard ya redirige cuando no hay sesión. */
const SESSION_PROBE = /\/auth\/me$/;

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const errorService = inject(ErrorService);
  const session = inject(SessionService);
  const router = inject(Router);
  const toastService = inject(ToastService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      const status = error.status;
      let message: string;

      if (status === 0) {
        message =
          'No se pudo establecer comunicación con el servidor. ' +
          'Verifica tu conexión o consulta la consola del navegador ' +
          'para comprobar si existe un problema de CORS.';
      } else {
        const detail = error.error?.detail;

        if (typeof detail === 'string') {
          message = detail;
        } else if (Array.isArray(detail)) {
          const first = detail[0];
          const field = first?.loc?.slice(1).join('.') || '';
          const type = first?.type ? ` (${first.type})` : '';

          message = field
            ? `${field}${type}: ${first.msg}`
            : first?.msg || 'Error de validación';
        } else {
          message = error.message || 'Error inesperado';
        }
      }

      // La sonda de sesión (auth/me) responde 401 cuando no hay sesión: es lo
      // esperado y no debe abrir un modal. Sin sesión el guard redirige a /login.
      const isSessionProbe = SESSION_PROBE.test(req.url) && (status === 401 || status === 403);

      // 401 fuera de login/registro: el BFF ya intentó refrescar y la sesión no
      // vale. Se limpia la caché (el guard dejaría pasar con el perfil viejo) y
      // se vuelve al login. Varias peticiones en paralelo comparten un solo aviso.
      const isExpiredSession =
        status === 401 && !AUTH_ENDPOINTS.test(req.url) && !SESSION_PROBE.test(req.url);

      if (isExpiredSession) {
        const hadSession = session.user() !== null;
        session.clear();
        if (hadSession) {
          toastService.show('Tu sesión expiró. Inicia sesión de nuevo.', 'info');
        }
        void router.navigate([ROUTES_CONSTANTS.LOGIN]);
      } else if (!isSessionProbe) {
        errorService.show(`[${status}] ${message}`);
      }

      return throwError(() => error);
    }),
  );
};
