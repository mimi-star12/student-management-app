import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize, switchMap } from 'rxjs';
import { AuthLayoutComponent } from '../auth-layout/auth-layout';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-register',
  imports: [AuthLayoutComponent, ReactiveFormsModule],
  styleUrl: '../auth-form.css',
  templateUrl: './register.html'
})
export class RegisterComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly loading = signal(false);
  readonly accountCreated = signal(false);
  readonly message = signal('');

  readonly form = inject(FormBuilder).nonNullable.group({
    username: ['', [
      Validators.required, Validators.minLength(3), Validators.maxLength(50),
      Validators.pattern(/^[A-Za-z0-9_]+$/)
    ]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(255)]],
    password: ['', [Validators.required, Validators.minLength(8), Validators.pattern(/\S/)]]
  });

  showError(field: 'username' | 'email' | 'password'): boolean {
    const control = this.form.controls[field];
    return control.touched && control.invalid;
  }

  submit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.loading() || this.accountCreated()) {
      return;
    }

    const { username, email, password } = this.form.getRawValue();
    this.loading.set(true);
    this.message.set('');

    this.auth.register(username, email, password).pipe(
      switchMap(() => {
        this.accountCreated.set(true);
        return this.auth.login(username, password);
      }),
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.loading.set(false))
    ).subscribe({
      next: () => void this.router.navigate(['/students']),
      error: (error: HttpErrorResponse) => {
        if (this.accountCreated()) {
          this.message.set('Аккаунт создан. Перейдите на вкладку «Вход» и войдите с новыми данными.');
        } else if (error.status === 409) {
          this.message.set('Такой логин или почта уже заняты.');
        } else if (error.status === 400) {
          this.message.set('Проверьте логин, почту и пароль.');
        } else if (error.status === 0) {
          this.message.set('Не удалось связаться с сервером.');
        } else {
          this.message.set('Не удалось зарегистрироваться. Попробуйте позже.');
        }
      }
    });
  }
}
