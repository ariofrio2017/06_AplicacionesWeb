import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth';

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function readXsrfCookie(): string | null {
  const match = document.cookie.match(/(^|;\s*)(XSRF-TOKEN)=([^;]*)/);
  return match ? decodeURIComponent(match[3]) : null;
}

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const headers: Record<string, string> = {};
  if (MUTATING_METHODS.has(req.method.toUpperCase())) {
    const xsrf = readXsrfCookie();
    if (xsrf && !req.headers.has('X-XSRF-TOKEN')) {
      headers['X-XSRF-TOKEN'] = xsrf;
    }
  }

  const authReq = req.clone({
    withCredentials: true,
    setHeaders: headers
  });

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      const isLoginRequest = req.url.includes('/api/auth/login');
      if (error.status === 401 && !isLoginRequest) {
        authService.handleSessionExpired();
        router.navigate(['/login'], { queryParams: { reason: 'expired' } });
      }
      return throwError(() => error);
    })
  );
};
