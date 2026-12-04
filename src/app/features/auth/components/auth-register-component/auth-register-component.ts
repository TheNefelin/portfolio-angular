import { Component, input, output, signal } from '@angular/core';
import { RegisterForm } from '@features/auth/models/auth-model';
import { LoadingComponent } from '@shared/components/loading-component/loading-component';
import { MessageErrorComponent } from '@shared/components/message-error-component/message-error-component';

@Component({
  imports: [LoadingComponent, MessageErrorComponent],
  selector: 'app-auth-register-component',
  templateUrl: './auth-register-component.html',
})
export class AuthRegisterComponent {
  //-- INPUTS / OUTPUTS ------------------------------------------------------
  readonly loading = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  protected readonly navigateToLogin = output<void>();
  protected readonly submitted = output<RegisterForm>();

  //-- STATES --------------------------------------------------------------
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly formData = signal<RegisterForm>({
    email: '',
    password: '',
    confirmPassword: '',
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

  protected updateConfirmPassword(value: string): void {
    this.formData.update(d => ({ ...d, confirmPassword: value }));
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

  private validate(d: RegisterForm): string | null {
    if (!d.email) return 'El email es obligatorio';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) return 'Formato de email inválido';
    if (!d.password) return 'La contraseña es obligatoria';
    if (d.password.length < 8) return 'La contraseña debe tener al menos 8 caracteres';
    if (d.password.length > 128) return 'La contraseña es demasiado larga';
    if (d.password !== d.confirmPassword) return 'Las contraseñas no coinciden';
    return null;
  }
}
