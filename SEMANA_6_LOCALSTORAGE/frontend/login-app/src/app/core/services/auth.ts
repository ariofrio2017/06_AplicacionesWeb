import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, map, of, tap } from 'rxjs';
import { LoginPayload, SessionInfo } from '../models/auth.model';

const USERNAME_STORAGE_KEY = 'ui_display_username';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:5051/api/auth';

  private readonly _session = signal<SessionInfo>({
    isAuthenticated: false,
    username: this.readStoredUsername(),
    role: ''
  });

  readonly session = this._session.asReadonly();
  readonly isAuthenticated = computed(() => this._session().isAuthenticated);
  readonly currentUsername = computed(
    () => this._session().username || this.readStoredUsername()
  );
  readonly currentRole = computed(() => this._session().role);

  login(payload: LoginPayload): Observable<SessionInfo> {
    return this.http
      .post<SessionInfo>(`${this.apiUrl}/login`, payload, {
        withCredentials: true
      })
      .pipe(
        tap((res) => {
          this.writeStoredUsername(res.username);
          this._session.set({
            isAuthenticated: true,
            username: res.username,
            role: res.role,
            expiresAt: res.expiresAt ?? null
          });
        })
      );
  }

  validateSession(): Observable<boolean> {
    return this.http
      .get<SessionInfo>(`${this.apiUrl}/me`, {
        withCredentials: true
      })
      .pipe(
        map((res) => {
          if (res?.isAuthenticated) {
            this.writeStoredUsername(res.username);
            this._session.set({
              isAuthenticated: true,
              username: res.username,
              role: res.role,
              expiresAt: res.expiresAt ?? null
            });
            return true;
          }
          this.clearClientState(false);
          return false;
        }),
        catchError(() => {
          this.clearClientState(false);
          return of(false);
        })
      );
  }

  logout(): Observable<void> {
    const xsrfToken = this.getCookieValue('XSRF-TOKEN');
    const headers: Record<string, string> = {};
    if (xsrfToken) {
      headers['X-XSRF-TOKEN'] = xsrfToken;
    }

    return this.http
      .post<void>(`${this.apiUrl}/logout`, {}, {
        withCredentials: true,
        headers
      })
      .pipe(
        tap(() => this.clearClientState(true)),
        catchError(() => {
          this.clearClientState(true);
          return of(void 0);
        })
      );
  }

  checkAdminAccess(): Observable<{ message: string }> {
    return this.http.get<{ message: string }>(`${this.apiUrl}/admin-check`, {
      withCredentials: true
    });
  }

  handleSessionExpired(): void {
    this.clearClientState(false);
  }

  private readStoredUsername(): string {
    try {
      return localStorage.getItem(USERNAME_STORAGE_KEY) ?? '';
    } catch {
      return '';
    }
  }

  private writeStoredUsername(username: string): void {
    try {
      if (username) {
        localStorage.setItem(USERNAME_STORAGE_KEY, username);
      }
    } catch {
      // Ignorar si localStorage no está disponible
    }
  }

  private clearClientState(removeUsernameFromStorage: boolean): void {
    if (removeUsernameFromStorage) {
      try {
        localStorage.removeItem(USERNAME_STORAGE_KEY);
      } catch {
        // Ignorar
      }
    }

    this._session.set({
      isAuthenticated: false,
      username: removeUsernameFromStorage ? '' : this.readStoredUsername(),
      role: '',
      expiresAt: null
    });
  }

  private getCookieValue(name: string): string | null {
    const match = document.cookie.match(new RegExp('(^|;\\s*)(' + name + ')=([^;]*)'));
    return match ? decodeURIComponent(match[3]) : null;
  }
}
