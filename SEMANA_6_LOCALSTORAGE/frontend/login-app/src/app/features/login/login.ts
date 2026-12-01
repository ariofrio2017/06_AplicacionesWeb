import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../core/services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly isSubmitting = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly infoMessage = signal<string | null>(null);

  readonly loginForm = this.fb.nonNullable.group({
    username: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  ngOnInit(): void {
    const reason = this.route.snapshot.queryParamMap.get('reason');
    if (reason === 'expired') {
      this.infoMessage.set('Tu sesión expiró o no está activa. Inicia sesión nuevamente.');
    }

    const storedUser = this.authService.currentUsername();
    if (storedUser && !this.loginForm.controls.username.value) {
      this.loginForm.controls.username.setValue(storedUser);
    }
  }

  onSubmit(): void {
    this.errorMessage.set(null);
    this.infoMessage.set(null);

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      this.errorMessage.set('Revisa los campos del formulario antes de continuar.');
      return;
    }

    this.isSubmitting.set(true);
    const { username, password } = this.loginForm.getRawValue();

    this.authService
      .login({ username: username.trim(), password })
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: () => {
          this.router.navigate(['/dashboard']);
        },
        error: (err: HttpErrorResponse) => {
          if (err.status === 400) {
            this.errorMessage.set('Solicitud inválida (400): verifica el formato de usuario y contraseña.');
          } else if (err.status === 401) {
            this.errorMessage.set('Credenciales incorrectas (401). Verifica tus datos e inténtalo de nuevo.');
          } else {
            this.errorMessage.set('No fue posible conectar con el servidor de autenticación. Intenta nuevamente.');
          }
        }
      });
  }
}
