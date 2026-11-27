export interface LoginForm {
  email: string;
  password: string;
}

/** Datos del formulario de registro (incluye confirmPassword, solo para validar). */
export interface RegisterForm extends LoginForm {
  confirmPassword: string;
}