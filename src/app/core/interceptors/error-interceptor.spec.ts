import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { ErrorService } from '@core/services/error-service';
import { SessionService } from '@core/services/session-service';
import { ToastService } from '@core/services/toast-service';
import { errorInterceptor } from './error-interceptor';

describe('errorInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  const session = { user: vi.fn(), clear: vi.fn() };
  const router = { navigate: vi.fn() };
  const errorService = { show: vi.fn() };
  const toastService = { show: vi.fn() };

  beforeEach(() => {
    vi.clearAllMocks();
    session.user.mockReturnValue(null);

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
        { provide: SessionService, useValue: session },
        { provide: Router, useValue: router },
        { provide: ErrorService, useValue: errorService },
        { provide: ToastService, useValue: toastService },
      ],
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  function flush401(url: string, method: 'GET' | 'POST' = 'GET'): void {
    const request$ = method === 'GET' ? http.get(url) : http.post(url, {});
    request$.subscribe({ error: () => undefined });
    httpMock.expectOne(url).flush({ detail: 'Unauthorized' }, { status: 401, statusText: 'Unauthorized' });
  }

  it('en un 401 de un recurso protegido limpia la sesión y va a /login', () => {
    session.user.mockReturnValue({ id: '1' });

    flush401('/ssr-api/project/pagination');

    expect(session.clear).toHaveBeenCalledTimes(1);
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
    expect(toastService.show).toHaveBeenCalledTimes(1);
    expect(errorService.show).not.toHaveBeenCalled();
  });

  it('avisa una sola vez si varias peticiones fallan con 401', () => {
    session.user.mockReturnValueOnce({ id: '1' }).mockReturnValue(null);

    flush401('/ssr-api/project/pagination');
    flush401('/ssr-api/url');

    expect(session.clear).toHaveBeenCalledTimes(2);
    expect(toastService.show).toHaveBeenCalledTimes(1);
  });

  it('no redirige en un 401 del login (credenciales inválidas)', () => {
    flush401('/ssr-api/auth/login', 'POST');

    expect(session.clear).not.toHaveBeenCalled();
    expect(router.navigate).not.toHaveBeenCalled();
    expect(errorService.show).toHaveBeenCalledTimes(1);
  });

  it('no muestra modal ni redirige en el 401 de la sonda de sesión', () => {
    flush401('/ssr-api/auth/me');

    expect(session.clear).not.toHaveBeenCalled();
    expect(router.navigate).not.toHaveBeenCalled();
    expect(errorService.show).not.toHaveBeenCalled();
  });
});
