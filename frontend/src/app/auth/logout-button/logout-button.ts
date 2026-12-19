import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-logout-button',
  templateUrl: './logout-button.html',
  styleUrl: './logout-button.css'
})
export class LogoutButtonComponent {
  protected readonly auth = inject(AuthService);
  protected readonly pending = signal(false);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected logout(): void {
    if (this.pending()) {
      return;
    }

    this.pending.set(true);
    this.auth.logout().pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.pending.set(false))
    ).subscribe({
      next: () => this.goToLogin(),
      error: () => this.goToLogin('Вы вышли на этом устройстве. Сервер не подтвердил завершение сессии.')
    });
  }

  private goToLogin(sessionMessage = ''): void {
    void this.router.navigate(['/login'], { replaceUrl: true, state: { sessionMessage } });
  }
}
