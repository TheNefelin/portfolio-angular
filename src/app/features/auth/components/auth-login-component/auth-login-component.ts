import { Component, input, output, signal } from '@angular/core';
import { LoginForm } from '@features/auth/models/auth-model';
import { LoadingComponent } from '@shared/components/loading-component/loading-component';
import { MessageErrorComponent } from '@shared/components/message-error-component/message-error-component';

@Component({
  imports: [LoadingComponent, MessageErrorComponent],
  selector: 'app-auth-login-component',
  templateUrl: './auth-login-component.html',
})
export class AuthLoginComponent {
  //-- INPUTS / OUTPUTS ------------------------------------------------------
  readonly loading = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly navigateToRegister = output<void>();
  protected readonly submitted = output<LoginForm>();

  //-- STATES --------------------------------------------------------------
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly formData = signal<LoginForm>({
    email: '',
    password: '',
  });

  //-- METHODS --------------------------------------------------------------
  protected updateEmail(value: string): void {
    this.formData.update(d => ({ ...d, email: value }));
    this.errorMessage.set(null);
  }

  protected updatePassword(value: string): void {
    this.formData.update(d => ({ ...d, password: value }));
    this.errorMessage.set(null);
  }
  
  protected submit(event: SubmitEvent): void {
    // Sin FormsModule, (ngSubmit) no se dispara: se usa (submit) nativo.
    event.preventDefault();
    const data = this.formData();
    const error = this.validate(data);

    if (error) {
      this.errorMessage.set(error);
      return;
    }

    this.errorMessage.set(null);
    this.submitted.emit(data);
  }

  private validate(d: LoginForm): string | null {
    if (!d.email) return 'El email es obligatorio';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) return 'Formato de email inválido';
    if (!d.password) return 'La contraseña es obligatoria';
    if (d.password.length > 128) return 'La contraseña es demasiado larga';
    return null;
  }  
}
