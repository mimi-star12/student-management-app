import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AuthService, UserProfile } from '../auth.service';
import { LogoutButtonComponent } from '../logout-button/logout-button';

type ProfileState =
  | { kind: 'loading' }
  | { kind: 'ready'; profile: UserProfile }
  | { kind: 'error'; message: string; signIn: boolean };

function profileErrorMessage(status: number): string {
  switch (status) {
    case 0: return 'Не удалось связаться с сервером. Проверь подключение и попробуй ещё раз.';
    case 401: return 'Войди, чтобы увидеть свой профиль.';
    case 403: return 'Недостаточно прав для просмотра профиля.';
    case 404: return 'Профиль не найден.';
    default: return 'Не удалось загрузить профиль. Попробуй чуть позже.';
  }
}

@Component({
  selector: 'app-user-profile',
  imports: [RouterLink, LogoutButtonComponent],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class UserProfileComponent {
  private readonly auth = inject(AuthService);

  readonly state = toSignal(this.auth.getProfile().pipe(
    map((profile): ProfileState => ({ kind: 'ready', profile })),
    catchError((error: HttpErrorResponse) => of<ProfileState>({
      kind: 'error',
      message: profileErrorMessage(error.status),
      signIn: error.status === 401
    }))
  ), { initialValue: { kind: 'loading' } as ProfileState });
}
