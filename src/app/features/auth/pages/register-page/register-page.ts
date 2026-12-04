import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '@core/services/auth-service';
import { ErrorService } from '@core/services/error-service';
import { SessionService } from '@core/services/session-service';
import { ToastService } from '@core/services/toast-service';
import { AuthRegisterComponent } from '@features/auth/components/auth-register-component/auth-register-component';
import { RegisterForm } from '@features/auth/models/auth-model';
import { ROUTES_CONSTANTS } from '@shared/constants/routes-constant';
import { firstValueFrom } from 'rxjs';

@Component({
  imports: [AuthRegisterComponent],
  selector: 'app-register-page',
  templateUrl: './register-page.html',
})
export class RegisterPage {
  //-- SERVICES --------------------------------------------------------------
  private readonly router = inject(Router);
  private readonly session = inject(SessionService);
  private readonly authService = inject(AuthService);
  private readonly errorService = inject(ErrorService);
  private readonly toastService = inject(ToastService);

  //-- STATES ---------------------------------------------------------------
  protected readonly busy = signal<boolean>(false);

  // -- CRUD -----------------------------------------------------------------
  protected async register(form: RegisterForm): Promise<void> {
    if (this.busy()) return;

    this.busy.set(true);
    try {
      await firstValueFrom(this.authService.register({
        email: form.email.trim(),
        password: form.password,
      }));

      const user = await firstValueFrom(this.session.getUser(true));
      if (!user) throw new Error('No se pudo iniciar sesión');

      // El backend ya dejó la sesión iniciada: un usuario nuevo (rol "user") va al HOME.
      this.toastService.show('Cuenta creada correctamente');
      await this.router.navigateByUrl(ROUTES_CONSTANTS.HOME);
    } catch (error) {
      if (!(error instanceof HttpErrorResponse)) {
        this.errorService.show(error instanceof Error ? error.message : 'Error al registrar la cuenta');
      }
    } finally {
      this.busy.set(false);
    }
  }

  //-- METHODS --------------------------------------------------------------
  protected navigateToLogin(): void {
    this.router.navigate([ROUTES_CONSTANTS.LOGIN]);
  }
}
