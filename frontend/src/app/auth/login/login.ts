import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { finalize } from 'rxjs';
import { AuthService } from '../auth.service';
import { Router } from '@angular/router';
import { AuthLayoutComponent } from '../auth-layout/auth-layout';

@Component({
  selector: 'app-login',
  imports: [AuthLayoutComponent, ReactiveFormsModule],

  styleUrl: '../auth-form.css',
  templateUrl: './login.html'
})
export class LoginComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);


  readonly loading = signal(false);
  readonly message = signal(this.getSessionMessage());

  readonly form = new FormGroup({
    username: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required]
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required]
    })
  });

  private getSessionMessage(): string {
    const message: unknown = this.router.currentNavigation()?.extras.state?.['sessionMessage'];
    return typeof message === 'string' ? message : '';
  }

  submit(): void {
    this.form.markAllAsTouched();

    if (this.form.invalid || this.loading()) {
      return;
    }

    const { username, password } = this.form.getRawValue();

    this.message.set('');
    this.loading.set(true);

    this.authService.login(username, password)
      .pipe(
        finalize(() => this.loading.set(false))
      )
      .subscribe({
        next: () => {
          this.message.set('Вход выполнен');
          
          void this.router.navigate(['/students']);
        },
        error: (error: HttpErrorResponse) => {
          if (error.status === 401) {
            this.message.set('Неверное имя пользователя или пароль');
          } else if (error.status === 0) {
            this.message.set('Не удалось связаться с сервером');
          } else {
            this.message.set('Не удалось войти. Попробуйте позже');
          }
        }
      });
  }
}