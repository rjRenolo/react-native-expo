import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { map, filter, take, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Wait for auth state to be initialized, then check authentication
  return authService.authStateInitialized$.pipe(
    filter((initialized) => initialized), // Wait until initialized
    take(1),
    switchMap(() => of(authService.isAuthenticated())),
    map((isAuthenticated) => {
      if (isAuthenticated) {
        return true;
      }

      // Redirect to login if not authenticated
      router.navigate(['/auth/login']);
      return false;
    })
  );
};
