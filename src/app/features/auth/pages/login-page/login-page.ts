import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { AuthGoogleComponent } from '@features/auth/components/auth-google-component/auth-google-component';
import { AuthGithubComponent } from '@features/auth/components/auth-github-component/auth-github-component';
import { AuthAppleComponent } from '@features/auth/components/auth-apple-component/auth-apple-component';
import { AuthLoginComponent } from '@features/auth/components/auth-login-component/auth-login-component';
import { Router } from '@angular/router';
import { SessionService } from '@core/services/session-service';
import { AuthGoogleService } from '@core/services/auth-google-service';
import { AuthGithubService } from '@core/services/auth-github-service';
import { AuthService } from '@core/services/auth-service';
import { ErrorService } from '@core/services/error-service';
import { ToastService } from '@core/services/toast-service';
import { UserProfile } from '@core/models/auth-profile';
import { firstValueFrom } from 'rxjs';
import { Role, ROUTES_CONSTANTS } from '@shared/constants/routes-constant';
import { LoginForm } from '@features/auth/models/auth-model';

type AuthProvider = 'google' | 'github' | 'apple' | 'credentials';

@Component({
  imports: [AuthGoogleComponent, AuthGithubComponent, AuthAppleComponent, AuthLoginComponent],
  selector: 'app-login-page',
  templateUrl: './login-page.html',
})
export class LoginPage {
  //-- SERVICES --------------------------------------------------------------
  private readonly router = inject(Router);
  private readonly session = inject(SessionService);
  private readonly authGoogleService = inject(AuthGoogleService);
  private readonly authGithubService = inject(AuthGithubService);
  private readonly authService = inject(AuthService);
  private readonly errorService = inject(ErrorService);
  private readonly toastService = inject(ToastService);

  //-- STATES ---------------------------------------------------------------
  protected readonly busy = signal<AuthProvider | null>(null);
  protected readonly disabled = computed(() => this.busy() !== null);

  protected isBusy(provider: AuthProvider): boolean {
    return this.busy() === provider;
  }

  // FETCH-SERVICES-STATES --------------------------------------------------
  protected async loginGoogle(): Promise<void> {
    return this.run('google', async () => {
      const googleToken = await this.authGoogleService.getAccessToken();
      await firstValueFrom(this.authService.loginGoogle({ googleToken }));

      // Vuelve a preguntar al servidor: sin esto el guard sigue creyendo que no hay sesión.
      await this.goAfterLogin();
    });
  }

  // -- CRUD -----------------------------------------------------------------
  protected async loginGitHub(): Promise<void> {
    return this.run('github', async () => {
      const code = await this.authGithubService.getAuthorizationCode();
      await firstValueFrom(this.authService.loginGithub({ code }));
      await this.goAfterLogin();
    });
  }

  protected async loginApple(): Promise<void> {
    return this.run('apple');
  }

  protected async loginAuth(form: LoginForm): Promise<void> {
    return this.run('credentials', async () => {
      await firstValueFrom(this.authService.login({
        email: form.email.trim(),
        password: form.password,
      }));
      await this.goAfterLogin();
    });
  }

  // Apple todavía no tiene backend: avisa en vez de comer el click.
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
      // Los errores HTTP ya los muestra el errorInterceptor (modal global).
      if (!(error instanceof HttpErrorResponse)) {
        this.errorService.show(error instanceof Error ? error.message : 'Error al iniciar sesión');
      }
    } finally {
      this.busy.set(null);
    }
  }

  /** Refresca la sesión y lleva al panel solo si es admin; el resto va al FORBIDDEN. */
  private async goAfterLogin(): Promise<void> {
    const user = await firstValueFrom(this.session.getUser(true));
    if (!user) throw new Error('No se pudo iniciar sesión');

    const target: string = this.isAdmin(user) ? ROUTES_CONSTANTS.ADMIN.DASHBOARD : ROUTES_CONSTANTS.FORBIDDEN;
    await this.router.navigateByUrl(target);
  }

  private isAdmin(user: UserProfile): boolean {
    return user.role === Role.Admin;
  }

  //-- METHODS --------------------------------------------------------------
  protected navigateToRegister(): void {
    this.router.navigate([ROUTES_CONSTANTS.REGISTER]);
  }
}
