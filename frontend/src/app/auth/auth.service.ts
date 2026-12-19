import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { catchError, defer, finalize, map, Observable, of, shareReplay, switchMap, tap, throwError, timeout } from 'rxjs';

interface TokenPair {
  accessToken: string;
  refreshToken: string;
  tokenType: 'Bearer';
}

interface Session {
  accessToken: string | null;
  refreshToken: string | null;
  generation: number;
}

export interface UserProfile {
  username: string;
  email: string;
  role: 'USER' | 'ADMIN';
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly sessionState = signal<Session>({
    accessToken: sessionStorage.getItem('accessToken'),
    refreshToken: sessionStorage.getItem('refreshToken'),
    generation: 0
  });
  private refreshInFlight: { generation: number; request$: Observable<TokenPair> } | null = null;

  readonly session = this.sessionState.asReadonly();
  readonly hasSession = computed(() => {
    const { accessToken, refreshToken } = this.session();
    return Boolean(accessToken || refreshToken);
  });
  readonly isAdmin = computed(() => this.readRole(this.session().accessToken) === 'ADMIN');

  login(username: string, password: string) {
    return this.http.post<TokenPair>('/api/auth/login', { username, password }).pipe(
      tap(tokens => this.saveTokens(tokens, this.session().generation + 1))
    );
  }

  register(username: string, email: string, password: string) {
    return this.http.post('/api/auth/register', { username, email, password }, {
      responseType: 'text'
    });
  }

  getProfile() {
    return this.http.get<UserProfile>('/api/profile');
  }

  refreshTokens(): Observable<TokenPair> {
    const current = this.session();
    if (!current.refreshToken) {
      return throwError(() => new HttpErrorResponse({ status: 401 }));
    }

    if (this.refreshInFlight?.generation === current.generation) {
      return this.refreshInFlight.request$;
    }

    const request$ = this.http.post<TokenPair>('/api/auth/refresh', {
      refreshToken: current.refreshToken
    }).pipe(
      timeout(8000),
      tap({
        next: tokens => {
          if (this.session() === current) {
            this.saveTokens(tokens, current.generation);
          }
        },
        error: (error: unknown) => {
          if (this.session() === current && error instanceof HttpErrorResponse
              && [400, 401, 403].includes(error.status)) {
            this.clearSession();
          }
        }
      }),
      finalize(() => {
        if (this.refreshInFlight?.request$ === request$) {
          this.refreshInFlight = null;
        }
      }),
      shareReplay({ bufferSize: 1, refCount: false })
    );

    this.refreshInFlight = { generation: current.generation, request$ };
    return request$;
  }

  logout(): Observable<void> {
    return defer(() => {
      const current = this.session();
      const pending = this.refreshInFlight?.generation === current.generation
        ? this.refreshInFlight.request$
        : null;

      this.clearSession();

      // Если refresh уже ушёл, отзываем токен, который сервер выдаст взамен старого.
      const token$ = pending
        ? pending.pipe(map(tokens => tokens.refreshToken), catchError(() => of(current.refreshToken)))
        : of(current.refreshToken);

      return token$.pipe(
        switchMap(refreshToken => refreshToken
          ? this.http.post<void>('/api/auth/logout', { refreshToken }).pipe(timeout(8000))
          : of(void 0))
      );
    });
  }

  private saveTokens(tokens: TokenPair, generation: number): void {
    sessionStorage.setItem('accessToken', tokens.accessToken);
    sessionStorage.setItem('refreshToken', tokens.refreshToken);
    this.sessionState.set({
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      generation
    });
  }

  private clearSession(): void {
    sessionStorage.removeItem('accessToken');
    sessionStorage.removeItem('refreshToken');
    this.sessionState.set({
      accessToken: null,
      refreshToken: null,
      generation: this.session().generation + 1
    });
  }

  private readRole(token: string | null): UserProfile['role'] | null {
    const encoded = token?.split('.')[1];
    if (!encoded) {
      return null;
    }

    try {
      const base64 = encoded.replaceAll('-', '+').replaceAll('_', '/');
      const payload: unknown = JSON.parse(atob(base64));
      if (typeof payload === 'object' && payload !== null && 'role' in payload
          && (payload.role === 'USER' || payload.role === 'ADMIN')) {
        return payload.role;
      }
    } catch {
      return null;
    }

    return null;
  }
}
