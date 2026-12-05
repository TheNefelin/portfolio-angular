import { isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID, Service } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ApiService } from '@core/services/api-service';
import { LoggerService } from '@core/services/logger-service';

const GITHUB_AUTHORIZE_URL = 'https://github.com/login/oauth/authorize';
const GITHUB_CALLBACK_PATH = '/login/github/callback';
const POPUP_WIDTH = 600;
const POPUP_HEIGHT = 700;
const POLL_INTERVAL_MS = 500;
const POPUP_TIMEOUT_MS = 120_000;

@Service()
export class AuthGithubService {
  private readonly apiService = inject(ApiService);
  private readonly loggerService = inject(LoggerService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private clientIdPromise: Promise<string> | null = null;

  private async getClientId(): Promise<string> {
    if (this.clientIdPromise) return this.clientIdPromise;
    this.clientIdPromise = firstValueFrom(
      this.apiService.get<{ githubClientId: string }>('config'),
    )
      .then((res) => res?.githubClientId ?? '')
      .catch((error: unknown) => {
        this.clientIdPromise = null;
        throw error;
      });
    return this.clientIdPromise;
  }

  /**
   * Abre un popup de GitHub OAuth y devuelve el authorization code.
   * Rechaza con un Error si el usuario cierra el popup o si hay timeout.
   */
  async getAuthorizationCode(): Promise<string> {
    if (!this.isBrowser) {
      throw new Error('GitHub OAuth solo está disponible en el navegador');
    }

    const clientId = await this.getClientId();
    if (!clientId) {
      throw new Error('GitHub login no configurado: falta GITHUB_CLIENT_ID en el BFF');
    }

    // `state` ata la respuesta a esta petición: GitHub lo devuelve intacto en el
    // callback y así se descarta un code ajeno (CSRF de login / code injection).
    const state = crypto.randomUUID();
    const redirectUri = `${window.location.origin}${GITHUB_CALLBACK_PATH}`;
    const authorizeUrl =
      `${GITHUB_AUTHORIZE_URL}?client_id=${encodeURIComponent(clientId)}` +
      `&scope=user:email&redirect_uri=${encodeURIComponent(redirectUri)}` +
      `&state=${encodeURIComponent(state)}`;

    const popup = window.open(
      authorizeUrl,
      'github-oauth',
      `width=${POPUP_WIDTH},height=${POPUP_HEIGHT},left=${Math.round((window.screen.width - POPUP_WIDTH) / 2)},top=${Math.round((window.screen.height - POPUP_HEIGHT) / 2)}`,
    );

    if (!popup) {
      throw new Error('popup_blocked');
    }

    return new Promise<string>((resolve, reject) => {
      const startTime = Date.now();

      const poll = setInterval(() => {
        // Timeout
        if (Date.now() - startTime > POPUP_TIMEOUT_MS) {
          clearInterval(poll);
          popup.close();
          reject(new Error('popup_timeout'));
          return;
        }

        // Popup cerrado por el usuario
        if (popup.closed) {
          clearInterval(poll);
          reject(new Error('popup_closed'));
          return;
        }

        // Intentar leer la URL del popup (solo funciona cuando está en nuestro origen)
        try {
          const url = popup.location.href;
          if (url.includes(GITHUB_CALLBACK_PATH)) {
            clearInterval(poll);
            const params = new URL(url).searchParams;
            const code = params.get('code');
            const error = params.get('error');
            const returnedState = params.get('state');
            popup.close();

            if (error) {
              reject(new Error(error));
            } else if (returnedState !== state) {
              reject(new Error('invalid_state'));
            } else if (code) {
              resolve(code);
            } else {
              reject(new Error('no_code'));
            }
          }
        } catch {
          // Cross-origin: no podemos leer la URL todavía. Seguir intentando.
        }
      }, POLL_INTERVAL_MS);
    });
  }
}
