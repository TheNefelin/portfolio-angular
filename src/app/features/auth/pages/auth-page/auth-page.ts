import { Component, computed, inject, signal } from '@angular/core';
import { AuthGoogleComponent } from '@features/auth/components/auth-google-component/auth-google-component';
import { AuthGithubComponent } from '@features/auth/components/auth-github-component/auth-github-component';
import { AuthAppleComponent } from '@features/auth/components/auth-apple-component/auth-apple-component';
import { AuthLoginComponent } from '@features/auth/components/auth-login-component/auth-login-component';
import { ErrorService } from '@core/services/error-service';
import { ToastService } from '@core/services/toast-service';
import { AuthGoogleService } from '@core/services/auth-google-service';
import { AuthGithubService } from '@core/services/auth-github-service';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '@core/services/auth-service';
import { Router } from '@angular/router';
import { ROUTES_CONSTANTS } from '@shared/constants/routes-constant';
import { SessionService } from '@core/services/session-service';

type AuthProvider = 'google' | 'github' | 'apple' | 'credentials';

@Component({
  imports: [AuthGoogleComponent, AuthGithubComponent, AuthAppleComponent, AuthLoginComponent],
  selector: 'app-auth-page',
  templateUrl: './auth-page.html',
})
export class AuthPage {
  private readonly router = inject(Router);

  private readonly session = inject(SessionService);
  private readonly authGoogleService = inject(AuthGoogleService);
  private readonly authGithubService = inject(AuthGithubService);
  private readonly authService = inject(AuthService);
  private readonly errorService = inject(ErrorService);
  private readonly toastService = inject(ToastService);

  protected readonly busy = signal<AuthProvider | null>(null);
  protected readonly disabled = computed(() => this.busy() !== null);

  protected isBusy(provider: AuthProvider): boolean {
    return this.busy() === provider;
  }

  protected async loginGoogle(): Promise<void> {
    return this.run('google', async () => {
      const googleToken = await this.authGoogleService.getAccessToken();
      await firstValueFrom(this.authService.loginGoogle({ googleToken }));
  
      // Vuelve a preguntar al servidor: sin esto el guard sigue creyendo que no hay sesión.
      const user = await firstValueFrom(this.session.getUser(true));
      if (!user) throw new Error('No se pudo iniciar sesión');
  
      await this.router.navigateByUrl(ROUTES_CONSTANTS.ADMIN.DASHBOARD);
    });
  }

  protected async loginGitHub(): Promise<void> {
    return this.run('github', async () => {
      const code = await this.authGithubService.getAuthorizationCode();
      await firstValueFrom(this.authService.loginGithub({ code }));
      const user = await firstValueFrom(this.session.getUser(true));
      if (!user) throw new Error('No se pudo iniciar sesión');
      await this.router.navigateByUrl(ROUTES_CONSTANTS.ADMIN.DASHBOARD);
    });
  }

  protected async loginApple(): Promise<void> {
    return this.run('apple');
  }

  protected async loginAuth(): Promise<void> {
    return this.run('credentials');
  }

  // Solo Google tiene backend. Los demás avisan en vez de comer el click.
  private async run(provider: AuthProvider, action?: () => Promise<void>): Promise<void> {
    if (this.busy()) return;

    if (!action) {
      this.toastService.show('Disponible próximamente', 'info');
      return;
    }

    this.busy.set(provider);
    try {
      await action();
    } catch (error) {
      this.errorService.show(error instanceof Error ? error.message : 'Error al iniciar sesión');
    } finally {
      this.busy.set(null);
    }
  }
}
