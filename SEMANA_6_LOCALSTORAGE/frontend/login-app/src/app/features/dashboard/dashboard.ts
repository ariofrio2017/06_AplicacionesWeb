import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../core/services/auth';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class DashboardComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly session = this.authService.session;
  readonly displayUsername = this.authService.currentUsername;
  readonly statusMessage = signal<string | null>(null);
  readonly errorMessage = signal<string | null>(null);
  readonly isLoggingOut = signal(false);

  checkSessionNow(): void {
    this.statusMessage.set(null);
    this.errorMessage.set(null);

    this.authService.validateSession().subscribe((valid) => {
      if (valid) {
        this.statusMessage.set('Sesión válida confirmada en el backend (HTTP 200).');
      } else {
        this.errorMessage.set('La sesión ya no está activa en el servidor.');
      }
    });
  }

  testAdminEndpoint(): void {
    this.statusMessage.set(null);
    this.errorMessage.set(null);

    this.authService.checkAdminAccess().subscribe({
      next: (res) => {
        this.statusMessage.set(res.message);
      },
      error: (err: HttpErrorResponse) => {
        if (err.status === 403) {
          this.errorMessage.set('Acceso denegado (HTTP 403): tu rol actual no tiene permisos de administrador.');
        } else if (err.status === 401) {
          this.errorMessage.set('No autenticado (HTTP 401): la sesión expiró.');
        } else {
          this.errorMessage.set(`Error al consultar recurso protegido (HTTP ${err.status}).`);
        }
      }
    });
  }

  logout(): void {
    this.isLoggingOut.set(true);
    this.authService
      .logout()
      .pipe(finalize(() => this.isLoggingOut.set(false)))
      .subscribe({
        next: () => {
          this.router.navigate(['/login']);
        }
      });
  }
}
