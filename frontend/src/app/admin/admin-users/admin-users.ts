import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, ElementRef, inject, OnInit, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { LogoutButtonComponent } from '../../auth/logout-button/logout-button';
import { AdminUser, AdminUsersService } from '../admin-users.service';

@Component({
  selector: 'app-admin-users',
  imports: [RouterLink, LogoutButtonComponent],
  templateUrl: './admin-users.html',
  styleUrl: './admin-users.css'
})
export class AdminUsersComponent implements OnInit {
  private readonly usersService = inject(AdminUsersService);
  private readonly destroyRef = inject(DestroyRef);

  readonly users = signal<AdminUser[]>([]);
  readonly loading = signal(true);
  readonly promotingId = signal<number | null>(null);
  readonly notice = signal('');
  private readonly statusMessage = viewChild.required<ElementRef<HTMLParagraphElement>>('statusMessage');
  readonly error = signal('');

  ngOnInit(): void {
    this.usersService.listUsers().pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.loading.set(false))
    ).subscribe({
      next: users => this.users.set(users),
      error: (error: HttpErrorResponse) => this.showError(error, 'Не удалось загрузить пользователей.')
    });
  }

  promote(user: AdminUser): void {
    if (this.promotingId() !== null || !window.confirm(`Назначить ${user.username} администратором?`)) {
      return;
    }

    this.notice.set('');
    this.error.set('');
    this.promotingId.set(user.id);
    this.usersService.promoteUser(user.id).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.promotingId.set(null))
    ).subscribe({
      next: updated => {
        this.users.update(users => users.map(user => user.id === updated.id ? updated : user));
        this.statusMessage().nativeElement.focus();
        this.notice.set(`${updated.username} теперь администратор.`);
      },
      error: (error: HttpErrorResponse) => this.showError(error, 'Не удалось назначить администратора.')
    });
  }

  private showError(error: HttpErrorResponse, fallback: string): void {
    if (error.status === 401) {
      this.error.set('Войди снова, чтобы продолжить.');
    } else if (error.status === 403) {
      this.error.set('Это действие недоступно для твоей учётной записи.');
    } else if (error.status === 404) {
      this.error.set('Пользователь не найден.');
    } else {
      this.error.set(fallback);
    }
  }
}
