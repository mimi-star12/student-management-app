import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const requireSession: CanActivateFn = () => {
  return inject(AuthService).hasSession() || inject(Router).createUrlTree(['/login']);
};

export const requireAdmin: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.hasSession()) {
    return router.createUrlTree(['/login']);
  }

  return auth.isAdmin() || router.createUrlTree(['/students']);
};
