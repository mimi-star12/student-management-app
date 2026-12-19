import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  if (!request.url.startsWith('/api/') || request.url.startsWith('/api/auth/')) {
    return next(request);
  }

  const auth = inject(AuthService);
  const router = inject(Router);
  const original = auth.session();
  const withToken = (accessToken: string) => request.clone({
    setHeaders: { Authorization: `Bearer ${accessToken}` }
  });

  return next(original.accessToken ? withToken(original.accessToken) : request).pipe(
    catchError((error: HttpErrorResponse) => {
      const current = auth.session();
      if (error.status !== 401 || current.generation !== original.generation || !current.refreshToken) {
        return throwError(() => error);
      }

      // Другой запрос уже мог обновить пару, пока этот ждал ответа.
      if (current.refreshToken !== original.refreshToken && current.accessToken) {
        return next(withToken(current.accessToken));
      }

      return auth.refreshTokens().pipe(
        catchError((refreshError: unknown) => {
          if (!auth.hasSession()) {
            void router.navigate(['/login'], {
              replaceUrl: true,
              state: { sessionMessage: 'Сессия истекла. Войдите снова.' }
            });
          }
          return throwError(() => refreshError);
        }),
        switchMap(tokens => {
          const updated = auth.session();
          if (updated.generation !== original.generation || updated.refreshToken !== tokens.refreshToken) {
            return throwError(() => error);
          }

          return next(withToken(tokens.accessToken));
        })
      );
    })
  );
};
