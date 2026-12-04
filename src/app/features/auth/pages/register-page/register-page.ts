import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthGithubService } from '@core/services/auth-github-service';
import { AuthGoogleService } from '@core/services/auth-google-service';
import { AuthService } from '@core/services/auth-service';
import { ErrorService } from '@core/services/error-service';
import { SessionService } from '@core/services/session-service';
import { ToastService } from '@core/services/toast-service';
import { AuthRegisterComponent } from '@features/auth/components/auth-register-component/auth-register-component';
import { ROUTES_CONSTANTS } from '@shared/constants/routes-constant';

@Component({
  imports: [AuthRegisterComponent],
  selector: 'app-register-page',
  templateUrl: './register-page.html',
})
export class RegisterPage {
  //-- SERVICES --------------------------------------------------------------
  private readonly router = inject(Router);
  private readonly session = inject(SessionService);
  private readonly authGoogleService = inject(AuthGoogleService);
  private readonly authGithubService = inject(AuthGithubService);
  private readonly authService = inject(AuthService);
  private readonly errorService = inject(ErrorService);
  private readonly toastService = inject(ToastService);

  //-- STATES ---------------------------------------------------------------
  
  // FETCH-SERVICES-STATES --------------------------------------------------  

  // -- CRUD -----------------------------------------------------------------

  //-- METHODS --------------------------------------------------------------
  protected navigateToLogin(): void {
    this.router.navigate([ROUTES_CONSTANTS.LOGIN]);    
  }
}
